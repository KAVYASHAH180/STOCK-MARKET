import React, { useState, useEffect, Suspense, lazy } from 'react';
import { IntroFallbackCSS } from './IntroFallbackCSS';
import { ArrowRight, Sparkles } from 'lucide-react';

const CandlestickScene3D = lazy(() => import('./CandlestickScene3D'));

interface IntroAnimationProps {
  onComplete: () => void;
}

export const IntroAnimation: React.FC<IntroAnimationProps> = ({ onComplete }) => {
  const [showSkip, setShowSkip] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const handleFinish = () => {
    if (isFadingOut) return;
    setIsFadingOut(true);
    sessionStorage.setItem('bharat_quant_intro_seen', 'true');
    setTimeout(() => {
      onComplete();
    }, 400); // 400ms CSS fade-out duration
  };

  useEffect(() => {
    // 1. Check prefers-reduced-motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setPrefersReducedMotion(true);
      const timer = setTimeout(handleFinish, 1200);
      return () => clearTimeout(timer);
    }

    // 2. Check WebGL availability
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGL(false);
      }
    } catch {
      setHasWebGL(false);
    }

    // 3. Show skip button after 500ms
    const skipTimer = setTimeout(() => {
      setShowSkip(true);
    }, 500);

    // 4. Auto-complete after 3.0 seconds
    const completeTimer = setTimeout(() => {
      handleFinish();
    }, 3000);

    // 5. Global keydown (Escape, Space, Enter) to skip
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(skipTimer);
      clearTimeout(completeTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div
      onClick={handleFinish}
      className={`fixed inset-0 z-50 bg-[#0B0E14] flex flex-col items-center justify-center select-none cursor-pointer transition-opacity duration-400 ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 3D Scene or CSS Fallback */}
      <div className="w-full h-full">
        {hasWebGL && !prefersReducedMotion ? (
          <Suspense fallback={<IntroFallbackCSS />}>
            <CandlestickScene3D />
          </Suspense>
        ) : (
          <IntroFallbackCSS />
        )}
      </div>

      {/* Floating Logo Overlay at bottom */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-20">
        <div className="flex items-center gap-2 text-xs font-mono text-sky-400 tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-300" />
          <span>Bharat Quant Terminal v2.5</span>
        </div>
        <div className="text-[11px] font-mono text-slate-500">
          NSE / BSE High-Frequency Quantitative Intelligence
        </div>
      </div>

      {/* Skip Button (appears after 0.5s) */}
      {showSkip && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleFinish();
          }}
          className="absolute top-6 right-6 z-30 px-3.5 py-1.5 rounded-full bg-[#121824]/80 hover:bg-[#1E293B] border border-[#2B384E] text-slate-300 hover:text-white text-xs font-mono flex items-center gap-2 transition backdrop-blur-md cursor-pointer animate-in fade-in duration-300 shadow-xl"
        >
          <span>Skip</span>
          <kbd className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700">
            Esc
          </kbd>
          <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
        </button>
      )}
    </div>
  );
};

export default IntroAnimation;
