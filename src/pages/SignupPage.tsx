import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PasswordStrengthMeter, getPasswordStrength } from '../components/auth/PasswordStrengthMeter';
import { 
  Flame, 
  Lock, 
  Mail, 
  User, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Loader2 
} from 'lucide-react';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { signUpWithEmail } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!agreeTerms) {
      setErrorMessage('You must accept the terms and SEBI risk disclaimer to proceed.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    const { score } = getPasswordStrength(password);
    if (score < 2) {
      setErrorMessage('Password is too weak. Please include numbers, mixed cases, and special characters.');
      return;
    }

    setIsLoading(true);

    const res = await signUpWithEmail(email, password, fullName);
    setIsLoading(false);

    if (res.success) {
      if (res.needsVerification) {
        setSuccessNotice(
          `Verification email dispatched to ${email}. Please check your inbox and confirm your email before logging in.`
        );
      } else {
        navigate('/', { replace: true });
      }
    } else {
      setErrorMessage(res.error || 'Failed to create terminal account.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col justify-center items-center p-4 selection:bg-sky-500 selection:text-slate-900 relative overflow-hidden">
      {/* Background terminal grid glow */}
      <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-sky-600/10 rounded-full blur-3xl pointer-events-none" />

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
                REGISTER
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
            <span className="text-[11px] font-mono text-sky-400 uppercase font-semibold">
              Trader Onboarding
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="mt-6 mb-5">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Create Quant Account
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Register to unlock customized watchlists, saved portfolios, and alerts.
          </p>
        </div>

        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-950/60 border border-red-700/50 text-red-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1 font-sans leading-relaxed">{errorMessage}</div>
          </div>
        )}

        {/* Success Alert Banner */}
        {successNotice && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/50 text-emerald-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1 font-sans leading-relaxed">
              <strong className="block font-bold mb-1">Account Created Successfully!</strong>
              {successNotice}
              <Link
                to="/login"
                className="mt-3 inline-block font-semibold px-3 py-1.5 bg-emerald-500 text-slate-950 rounded-lg text-xs hover:bg-emerald-400 transition"
              >
                Proceed to Login →
              </Link>
            </div>
          </div>
        )}

        {/* Signup Form */}
        {!successNotice && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-mono font-medium text-slate-300 mb-1.5">
                Full Name / Entity
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Kavya Shah"
                  className="w-full bg-[#0B0E14] border border-[#2B384E] focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition font-sans"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-mono font-medium text-slate-300 mb-1.5">
                Email Address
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

            {/* Password */}
            <div>
              <label className="block text-xs font-mono font-medium text-slate-300 mb-1.5">
                Security Passkey (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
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

              {/* Password Strength Meter */}
              <PasswordStrengthMeter password={password} />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-mono font-medium text-slate-300 mb-1.5">
                Confirm Security Passkey
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repeat passkey"
                  className="w-full bg-[#0B0E14] border border-[#2B384E] focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition font-mono"
                />
              </div>
            </div>

            {/* Terms & SEBI disclaimer checkbox */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="agreeTerms"
                required
                checked={agreeTerms}
                onChange={e => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded bg-[#0B0E14] border-[#2B384E] text-sky-500 focus:ring-sky-500 accent-sky-500"
              />
              <label htmlFor="agreeTerms" className="text-[11px] text-slate-400 cursor-pointer select-none leading-relaxed">
                I understand Bharat Quant Terminal is an analytical tool and not SEBI-registered investment advice.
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
                  <span>Registering Profile...</span>
                </>
              ) : (
                <>
                  <span>Create Terminal Account</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Footer Link */}
        <div className="mt-6 pt-4 border-t border-[#1E293B] text-center text-xs text-slate-400">
          <span>Already registered? </span>
          <Link to="/login" className="text-sky-400 hover:text-sky-300 font-semibold underline underline-offset-4">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};
