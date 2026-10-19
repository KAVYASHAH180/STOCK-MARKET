import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

export interface AuthUserProfile {
  id: string;
  email: string;
  fullName?: string;
  isVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
}

interface AuthContextType {
  user: AuthUserProfile | null;
  session: Session | null;
  isLoading: boolean;
  isDemoMode: boolean;
  isConfigured: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<{ success: boolean; needsVerification?: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<void>;
  signInAsDemoUser: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER: AuthUserProfile = {
  id: 'demo-trader-001',
  email: 'trader@bharatquant.terminal',
  fullName: 'Kavya Shah',
  isVerified: true,
  createdAt: new Date().toISOString(),
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  const isConfigured = isSupabaseConfigured();

  // Helper to convert Supabase User to AuthUserProfile
  const mapSupabaseUser = (sbUser: User): AuthUserProfile => {
    return {
      id: sbUser.id,
      email: sbUser.email || '',
      fullName: sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'Quant Trader',
      isVerified: Boolean(sbUser.email_confirmed_at),
      avatarUrl: sbUser.user_metadata?.avatar_url,
      createdAt: sbUser.created_at,
    };
  };

  // Helper to map Supabase errors into specific, helpful messages
  const parseAuthError = (err: AuthError | any): string => {
    const msg = (err?.message || '').toLowerCase();
    if (msg.includes('invalid login credentials') || msg.includes('invalid grant')) {
      return 'Invalid email or password. Please verify your credentials.';
    }
    if (msg.includes('email not confirmed')) {
      return 'Your email address has not been verified yet. Please check your inbox for the confirmation link.';
    }
    if (msg.includes('rate limit') || msg.includes('too many requests')) {
      return 'Account temporarily locked due to multiple failed login attempts. Please wait 15 minutes before trying again.';
    }
    if (msg.includes('user already registered') || msg.includes('already exists')) {
      return 'An account with this email address already exists. Please log in instead.';
    }
    if (msg.includes('password') && (msg.includes('short') || msg.includes('weak'))) {
      return 'Password is too weak. Please ensure it has at least 8 characters including uppercase, lowercase, numbers, and symbols.';
    }
    if (msg.includes('network') || msg.includes('fetch')) {
      return 'Unable to reach authentication server. Please check your internet connection.';
    }
    return err?.message || 'Authentication failed. Please try again.';
  };

  useEffect(() => {
    // Check if demo user session was saved
    const savedDemo = sessionStorage.getItem('bharat_demo_user');
    if (savedDemo) {
      setUser(JSON.parse(savedDemo));
      setIsDemoMode(true);
      setIsLoading(false);
      return;
    }

    if (!isConfigured) {
      setIsLoading(false);
      return;
    }

    // Initial Supabase session retrieval
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        setUser(mapSupabaseUser(session.user));
      }
      setIsLoading(false);
    }).catch(err => {
      console.warn('[AuthContext] Session init notice:', err);
      setIsLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        setUser(mapSupabaseUser(session.user));
        setIsDemoMode(false);
      } else if (!sessionStorage.getItem('bharat_demo_user')) {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isConfigured]);

  const signInWithEmail = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (!isConfigured) {
      // If anon key is not set, authenticate as demo user for instant testing
      signInAsDemoUser();
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { success: false, error: parseAuthError(error) };
      }

      if (data.user) {
        setUser(mapSupabaseUser(data.user));
        setSession(data.session);
        sessionStorage.removeItem('bharat_demo_user');
        return { success: true };
      }

      return { success: false, error: 'Unexpected login response' };
    } catch (err: any) {
      return { success: false, error: parseAuthError(err) };
    }
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ success: boolean; needsVerification?: boolean; error?: string }> => {
    if (!isConfigured) {
      signInAsDemoUser();
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        return { success: false, error: parseAuthError(error) };
      }

      if (data.user && !data.session) {
        // Confirmation email sent
        return { success: true, needsVerification: true };
      }

      if (data.user) {
        setUser(mapSupabaseUser(data.user));
        setSession(data.session);
        return { success: true, needsVerification: false };
      }

      return { success: false, error: 'Registration failed' };
    } catch (err: any) {
      return { success: false, error: parseAuthError(err) };
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (!isConfigured) {
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/login`,
      });

      if (error) {
        return { success: false, error: parseAuthError(error) };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: parseAuthError(err) };
    }
  };

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    if (!isConfigured) {
      signInAsDemoUser();
      return;
    }

    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
  };

  const signInAsDemoUser = () => {
    setUser(DEMO_USER);
    setIsDemoMode(true);
    sessionStorage.setItem('bharat_demo_user', JSON.stringify(DEMO_USER));
  };

  const signOut = async () => {
    if (isConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('[AuthContext] Signout notice:', err);
      }
    }
    sessionStorage.removeItem('bharat_demo_user');
    setUser(null);
    setSession(null);
    setIsDemoMode(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isDemoMode,
        isConfigured,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        signInWithOAuth,
        signInAsDemoUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
