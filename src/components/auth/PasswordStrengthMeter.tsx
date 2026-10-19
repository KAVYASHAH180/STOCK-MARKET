import React from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
}

export const getPasswordStrength = (password: string) => {
  let score = 0;
  const checks = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  if (checks.length) score++;
  if (checks.lowercase && checks.uppercase) score++;
  if (checks.number) score++;
  if (checks.special) score++;

  let label = 'Weak';
  let color = 'bg-red-500';
  let textColor = 'text-red-400';

  if (score === 2) {
    label = 'Fair';
    color = 'bg-amber-500';
    textColor = 'text-amber-400';
  } else if (score === 3) {
    label = 'Good';
    color = 'bg-sky-400';
    textColor = 'text-sky-400';
  } else if (score >= 4) {
    label = 'Strong';
    color = 'bg-emerald-400';
    textColor = 'text-emerald-400';
  }

  return { score, label, color, textColor, checks };
};

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  if (!password) return null;

  const { score, label, color, textColor, checks } = getPasswordStrength(password);

  return (
    <div className="space-y-2 mt-2">
      {/* 4-Segment Strength Bar */}
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4].map(seg => (
          <div
            key={seg}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              score >= seg ? color : 'bg-[#1E293B]'
            }`}
          />
        ))}
        <span className={`text-[11px] font-mono font-bold uppercase ml-2 ${textColor}`}>
          {label}
        </span>
      </div>

      {/* Requirement Checkpoints */}
      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono pt-1 text-slate-400">
        <div className={`flex items-center gap-1.5 ${checks.length ? 'text-emerald-400' : 'text-slate-500'}`}>
          {checks.length ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
          <span>8+ characters</span>
        </div>
        <div className={`flex items-center gap-1.5 ${checks.lowercase && checks.uppercase ? 'text-emerald-400' : 'text-slate-500'}`}>
          {checks.lowercase && checks.uppercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
          <span>Upper & lowercase</span>
        </div>
        <div className={`flex items-center gap-1.5 ${checks.number ? 'text-emerald-400' : 'text-slate-500'}`}>
          {checks.number ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
          <span>1+ number (0-9)</span>
        </div>
        <div className={`flex items-center gap-1.5 ${checks.special ? 'text-emerald-400' : 'text-slate-500'}`}>
          {checks.special ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
          <span>1+ symbol (!@#$)</span>
        </div>
      </div>
    </div>
  );
};
