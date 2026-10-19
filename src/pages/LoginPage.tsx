import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Flame, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  Loader2, 
  KeyRound
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signInWithEmail, signInWithOAuth, signInAsDemoUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const destination = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const res = await signInWithEmail(email, password);
    setIsLoading(false);

    if (res.success) {
      navigate(destination, { replace: true });
    } else {
      setErrorMessage(res.error || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleDemoAccess = () => {
    signInAsDemoUser();
    navigate(destination, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col justify-center items-center p-4 selection:bg-sky-500 selection:text-slate-900 relative overflow-hidden">
      {/* Background terminal grid glow */}
      <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-sky-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Terminal Container */}
      <div className="w-full max-w-md bg-[#121824] border border-[#1E293B] rounded-2xl p-6 sm:p-8 shadow-2xl relative z-10">
        {/* Terminal Header Bar */}
        <div className="flex items-center justify-between pb-6 border-b border-[#1E293B]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 px-3 py-1.5 rounded-lg shadow-md">
              <Flame className="w-5 h-5 text-amber-300 animate-pulse" />
              <span className="font-extrabold text-white text-sm tracking-wider uppercase">
                BHARAT QUANT
              </span>
              <span className="text-[10px] bg-slate-900/60 text-sky-300 font-mono px-1.5 py-0.5 rounded">
                PRO
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-[11px] font-mono text-emerald-400 uppercase font-semibold">
              SSL 256-Bit
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="mt-6 mb-6">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Terminal Access Portal
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Sign in to access real-time NSE/BSE quant intelligence & portfolios.
          </p>
        </div>

        {/* Supabase Status Banner */}
        <div className="mb-5 p-3 rounded-xl bg-[#0E131F] border border-[#1E293B] text-xs font-mono flex items-center justify-between text-slate-300">
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="truncate">Project: <strong className="text-sky-300">gqktxnmlphumjebxzwao</strong></span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-[#1A2234] text-slate-400 shrink-0">
            Supabase Auth
          </span>
        </div>

        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-950/60 border border-red-700/50 text-red-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1 font-sans leading-relaxed">
              {errorMessage}
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-300 mb-1.5">
              Terminal Identifier (Email)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="trader@quant.in"
                className="w-full bg-[#0B0E14] border border-[#2B384E] focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition font-sans"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-mono font-medium text-slate-300">
                Security Passkey
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-sky-400 hover:text-sky-300 font-sans transition"
              >
                Forgot passkey?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#0B0E14] border border-[#2B384E] focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-xl py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember me checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={e => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded bg-[#0B0E14] border-[#2B384E] text-sky-500 focus:ring-sky-500 accent-sky-500"
            />
            <label htmlFor="rememberMe" className="text-xs text-slate-400 cursor-pointer select-none">
              Keep encrypted session active for 30 days
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-sm rounded-xl shadow-lg transition duration-200 flex items-center justify-center gap-2 group cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Authenticating with Supabase...</span>
              </>
            ) : (
              <>
                <span>Enter Quant Terminal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </>
            )}
          </button>
        </form>

        {/* Demo Fast Access (Convenience Testing) */}
        <div className="mt-4 pt-4 border-t border-[#1E293B]">
          <button
            onClick={handleDemoAccess}
            className="w-full py-2.5 px-3 bg-[#161F30] hover:bg-[#1E293B] border border-[#2B384E] text-slate-300 hover:text-white text-xs font-mono rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            <span>Instant Demo Trader Login (1-Click)</span>
          </button>
        </div>

        {/* OAuth Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            onClick={() => signInWithOAuth('google')}
            className="py-2.5 px-3 bg-[#0B0E14] hover:bg-[#161F30] border border-[#1E293B] hover:border-slate-600 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5.1 3.7-8.8z" />
              <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.2s.7 5.5 1.9 7.9l3.7-2.9z" />
              <path fill="#34A853" d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16.5C3.7 20.2 7.5 23.5 12 23.5z" />
            </svg>
            <span>Google</span>
          </button>

          <button
            onClick={() => signInWithOAuth('github')}
            className="py-2.5 px-3 bg-[#0B0E14] hover:bg-[#161F30] border border-[#1E293B] hover:border-slate-600 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>GitHub</span>
          </button>
        </div>

        {/* Footer Link */}
        <div className="mt-6 pt-4 border-t border-[#1E293B] text-center text-xs text-slate-400">
          <span>Don't have a terminal account? </span>
          <Link to="/signup" className="text-sky-400 hover:text-sky-300 font-semibold underline underline-offset-4">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};
