import React from 'react';
import { Volume2, VolumeX, Pause, Play, Home, Zap } from 'lucide-react';

interface GameHUDProps {
  score: number;
  lives: number;
  maxLives: number;
  streak: number;
  sifirLabel: string;
  isPaused: boolean;
  onTogglePause: () => void;
  onQuitToMenu: () => void;
  onFlap: () => void;
  isMuted: boolean;
  onToggleSound: () => void;
  flightProgress: number;
  flightStars: number;
  difficulty?: 'santai' | 'mencabar';
}

export const GameHUD: React.FC<GameHUDProps> = ({
  score,
  lives,
  maxLives,
  streak,
  sifirLabel,
  isPaused,
  onTogglePause,
  onQuitToMenu,
  onFlap,
  isMuted,
  onToggleSound,
  difficulty = 'santai',
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-2 sm:p-4 pt-[max(8px,env(safe-area-inset-top))]">
      
      {/* ============================================================== */}
      {/* TOP BAR: Single Row, Non-Wrapping, 100% Mobile Visible         */}
      {/* ============================================================== */}
      <div className="flex items-center justify-between w-full gap-1.5 sm:gap-3 pointer-events-auto">
        
        {/* Left: Hearts (Lives) & Sifir Label */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 bg-white/95 backdrop-blur-md px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-2xl shadow-md border-2 border-amber-200 shrink-0">
          {/* Hearts */}
          <div className="flex items-center gap-0.5 sm:gap-1 text-base sm:text-xl">
            {Array.from({ length: maxLives }).map((_, i) => (
              <span
                key={i}
                className={`transition-transform inline-block ${
                  i < lives
                    ? 'text-rose-500 scale-100 animate-pulse'
                    : 'text-slate-300 scale-90 opacity-40'
                }`}
              >
                {i < lives ? '❤️' : '🤍'}
              </span>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-200" />

          {/* Sifir label */}
          <div className="text-[11px] sm:text-xs font-black text-amber-900 bg-amber-100 px-1.5 sm:px-2 py-0.5 rounded-lg">
            {sifirLabel}
          </div>

          {/* Difficulty Badge (Desktop/Tablet only to save mobile space) */}
          <div
            className={`hidden md:flex text-[11px] font-black px-2 py-0.5 rounded-lg border items-center gap-1 ${
              difficulty === 'mencabar'
                ? 'bg-rose-100 text-rose-800 border-rose-300'
                : 'bg-emerald-100 text-emerald-800 border-emerald-300'
            }`}
          >
            <span>{difficulty === 'mencabar' ? '🔥 Cabaran Pantas' : '🍃 Santai'}</span>
          </div>
        </div>

        {/* Center: Math Score & Streak Combo */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur-md px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-2xl shadow-md border-2 border-sky-300 shrink-0">
          <span className="text-sm sm:text-lg">🏆</span>
          <span className="text-sm sm:text-lg font-black text-slate-800 font-['Fredoka',sans-serif]">
            {score}
          </span>

          {streak > 1 && (
            <div className="flex items-center gap-0.5 bg-amber-400 text-amber-950 font-black text-[10px] sm:text-xs px-1.5 py-0.5 rounded-md shadow-xs animate-bounce">
              <Zap className="w-3 h-3 fill-current" />
              <span>{streak}x</span>
            </div>
          )}
        </div>

        {/* Right: Controls (Pause, Sound, Menu) - ALWAYS PROMINENT */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          
          {/* Pause Button - Bright & High Priority */}
          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Jeda / Sambung"
            className={`p-2 sm:p-2.5 rounded-xl sm:rounded-2xl shadow-md border-2 font-black transition-transform active:scale-90 cursor-pointer flex items-center justify-center ${
              isPaused
                ? 'bg-amber-500 border-amber-600 text-white animate-pulse'
                : 'bg-white/95 hover:bg-white text-slate-800 border-amber-300'
            }`}
            title="Jeda / Sambung"
          >
            {isPaused ? (
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current text-white" />
            ) : (
              <Pause className="w-4 h-4 sm:w-5 sm:h-5 text-slate-800" />
            )}
          </button>

          {/* Sound Button */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Buka / Tutup Bunyi"
            className="p-2 sm:p-2.5 bg-white/95 hover:bg-white text-slate-700 hover:text-slate-900 rounded-xl sm:rounded-2xl shadow-md border-2 border-slate-200 transition-transform active:scale-90 cursor-pointer flex items-center justify-center"
            title="Bunyi"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
            )}
          </button>

          {/* Home / Menu Button */}
          <button
            type="button"
            onClick={onQuitToMenu}
            aria-label="Kembali ke Menu"
            className="p-2 sm:p-2.5 bg-white/95 hover:bg-white text-slate-700 hover:text-slate-900 rounded-xl sm:rounded-2xl shadow-md border-2 border-slate-200 transition-transform active:scale-90 cursor-pointer flex items-center justify-center"
            title="Menu Utama"
          >
            <Home className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* BOTTOM BAR: Jump Button (Touch / Mobile Friendly)              */}
      {/* ============================================================== */}
      <div className="flex justify-between items-end pb-1 sm:pb-2 pointer-events-auto">
        <div className="hidden sm:block bg-black/40 backdrop-blur-xs text-white px-3 py-1.5 rounded-xl text-xs font-semibold">
          💡 Tekan <span className="underline font-bold">Spacebar</span> atau <span className="underline font-bold">Klik Skrin</span> untuk melompat!
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFlap();
          }}
          className="ml-auto bg-linear-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-95 text-amber-950 font-black text-base sm:text-xl px-5 sm:px-7 py-2.5 sm:py-4 rounded-3xl shadow-xl border-4 border-amber-300 flex items-center gap-2 cursor-pointer transition-transform"
        >
          <span>LOMPAT!</span>
          <span className="text-lg sm:text-2xl">🚀</span>
        </button>
      </div>

    </div>
  );
};
