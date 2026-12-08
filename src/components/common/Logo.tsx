import React from 'react';

interface LogoProps {
  compact?: boolean;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left group focus:outline-none"
    >
      <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-cyan-400 p-0.5 shadow-md shadow-violet-500/25 group-hover:scale-105 transition-transform">
        <div className="w-full h-full rounded-[14px] bg-[#0a0f2c] flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="11" stroke="url(#ccRing)" strokeWidth="2" />
            <path
              d="M20.8 11.2L17.9 17.9L11.2 20.8L14.1 14.1L20.8 11.2Z"
              fill="url(#ccNeedle)"
              stroke="#ffffff"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="16" r="1.7" fill="#ffffff" />
            <defs>
              <linearGradient id="ccRing" x1="5" y1="5" x2="27" y2="27" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8b5cf6" />
                <stop offset="1" stopColor="#06b6d4" />
              </linearGradient>
              <linearGradient id="ccNeedle" x1="11" y1="11" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22d3ee" />
                <stop offset="1" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      {!compact && (
        <div>
          <span className="block font-display font-extrabold tracking-tight text-lg sm:text-xl leading-none text-slate-900 dark:text-white">
            CAREER <span className="gradient-text">COMPASS</span>
          </span>
          <span className="block text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-cyan-300/90 tracking-wide mt-0.5">
            Discover Your Potential. Navigate Your Future.
          </span>
        </div>
      )}
    </button>
  );
};
