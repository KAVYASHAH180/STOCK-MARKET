import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Flame, Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2 rounded-xl shadow-lg">
          <Flame className="w-6 h-6 text-amber-300 animate-pulse" />
          <span className="font-extrabold text-white text-base tracking-wider uppercase">
            BHARAT QUANT
          </span>
          <span className="text-xs bg-slate-900/60 text-sky-300 font-mono px-2 py-0.5 rounded">
            PRO
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 font-mono text-xs">
          <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
          <span>Verifying encrypted terminal session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect to /login preserving the destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
