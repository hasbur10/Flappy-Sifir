import React, { useEffect } from 'react';
import { Trophy, Crown, Medal, Sparkles, TrendingUp, Zap, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LeaderboardEntry, BirdSkinId } from '../types/game';
import { BIRD_SKINS } from '../data/skins';
import { sound } from '../utils/audio';

interface PodiumTop3Props {
  topEntries: LeaderboardEntry[];
  currentPlayerName?: string;
  currentScore?: number;
  currentRank?: number;
  onViewAll?: () => void;
  showRivalTracker?: boolean;
}

export const PodiumTop3: React.FC<PodiumTop3Props> = ({
  topEntries,
  currentPlayerName,
  currentScore = 0,
  currentRank,
  onViewAll,
  showRivalTracker = true,
}) => {
  const first = topEntries[0];
  const second = topEntries[1];
  const third = topEntries[2];

  const isCurrentPlayerInTop3 = 
    currentRank !== undefined && currentRank >= 1 && currentRank <= 3;

  // Trigger celebration on mount if in Top 3
  useEffect(() => {
    if (isCurrentPlayerInTop3) {
      sound.playFanfare();
      try {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.5 },
          colors: ['#FACC15', '#38BDF8', '#4ADE80', '#F472B6', '#F59E0B'],
        });
      } catch {
        // fallback
      }
    }
  }, [isCurrentPlayerInTop3]);

  // Helper to render animated bird avatar on the podium
  const renderBirdAvatar = (skinId?: BirdSkinId, isWinner: boolean = false) => {
    const skin = (skinId && BIRD_SKINS[skinId]) || BIRD_SKINS['yellow'];
    return (
      <div className={`relative flex items-center justify-center transition-transform ${isWinner ? 'scale-110' : 'scale-100'}`}>
        <svg
          viewBox="0 0 60 50"
          className="w-11 h-11 sm:w-13 sm:h-13 drop-shadow-md animate-bounce"
          style={{ animationDuration: isWinner ? '1.2s' : '1.8s' }}
        >
          {/* Bird Body */}
          <ellipse cx="28" cy="26" rx="20" ry="16" fill={skin.bodyColor} stroke="#000" strokeWidth="2.5" />
          {/* Bird Belly */}
          <ellipse cx="23" cy="30" rx="13" ry="10" fill={skin.bellyColor} />
          {/* Eye */}
          <circle cx="37" cy="20" r="7" fill="#FFF" stroke="#000" strokeWidth="2" />
          <circle cx="39" cy="20" r="3.5" fill="#000" />
          <circle cx="40.5" cy="18.5" r="1.2" fill="#FFF" />
          {/* Beak */}
          <polygon points="44,22 55,27 44,32" fill={skin.beakColor} stroke="#000" strokeWidth="2" />
          {/* Wing */}
          <ellipse cx="18" cy="25" rx="9" ry="6" fill={skin.wingColor} stroke="#000" strokeWidth="2" />
        </svg>
      </div>
    );
  };

  // Check gap to 3rd place for Rival Tracker
  const thirdScore = third ? third.correctAnswers : 0;
  const pointsToPassThird = Math.max(1, thirdScore - currentScore + 1);

  return (
    <div className="w-full bg-linear-to-b from-amber-500/10 via-sky-500/5 to-purple-500/10 rounded-3xl p-3 sm:p-4 border-2 border-amber-300 shadow-inner">
      
      {/* Header Banner */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Trophy className="w-5 h-5 text-amber-500 fill-amber-400" />
          <h3 className="text-sm sm:text-base font-black text-slate-800 tracking-wide font-['Fredoka',sans-serif]">
            PENTAS PODIUM JUARA TOP 3
          </h3>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onViewAll();
            }}
            className="text-[11px] sm:text-xs font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer hover:underline"
          >
            <span>Semua Kedudukan</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Top 3 Player Podium Display */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 items-end pt-3 pb-1">
        
        {/* ============================================================== */}
        {/* 2ND PLACE (SILVER - LEFT)                                      */}
        {/* ============================================================== */}
        <div className="flex flex-col items-center">
          {second ? (
            <>
              {/* Badge & Avatar */}
              <div className="relative mb-1 text-center">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-lg drop-shadow">
                  🥈
                </span>
                {renderBirdAvatar(second.skinId, false)}
                {currentPlayerName && second.playerName.toLowerCase() === currentPlayerName.toLowerCase() && (
                  <span className="bg-sky-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full border border-white shadow-xs">
                    ANDA
                  </span>
                )}
              </div>

              {/* Name & Score */}
              <div className="text-[11px] sm:text-xs font-black text-slate-800 truncate max-w-[85px] sm:max-w-[110px]">
                {second.playerName}
              </div>
              <div className="text-[10px] sm:text-[11px] font-black text-slate-500">
                🏆 {second.correctAnswers} <span className="text-[9px] font-semibold text-slate-400">markah</span>
              </div>

              {/* Step */}
              <div className="w-full h-16 sm:h-20 bg-linear-to-b from-slate-200 via-slate-300 to-slate-400 rounded-t-2xl border-t-4 border-l-2 border-r-2 border-slate-300 shadow-md flex flex-col items-center justify-start pt-1.5 mt-1">
                <span className="text-xl sm:text-2xl font-black text-slate-600 font-['Fredoka',sans-serif]">
                  2
                </span>
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-tighter hidden sm:block">
                  Wira Sifir
                </span>
              </div>
            </>
          ) : (
            <div className="w-full h-16 bg-slate-100 rounded-t-2xl border-t-2 border-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold">
              Kosong
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* 1ST PLACE (GOLD - CENTER - TALLEST)                            */}
        {/* ============================================================== */}
        <div className="flex flex-col items-center z-10">
          {first ? (
            <>
              {/* Crown & Avatar */}
              <div className="relative mb-1 text-center">
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-amber-500 fill-amber-400 drop-shadow animate-bounce" />
                </div>
                {renderBirdAvatar(first.skinId, true)}
                {currentPlayerName && first.playerName.toLowerCase() === currentPlayerName.toLowerCase() && (
                  <span className="bg-amber-500 text-white text-[9px] font-black px-2 py-0.2 rounded-full border border-white shadow-xs animate-pulse">
                    ⭐ JUARA ⭐
                  </span>
                )}
              </div>

              {/* Name & Score */}
              <div className="text-xs sm:text-sm font-black text-amber-950 truncate max-w-[95px] sm:max-w-[130px]">
                {first.playerName}
              </div>
              <div className="text-[11px] sm:text-xs font-black text-amber-700">
                🏆 {first.correctAnswers} <span className="text-[10px] font-semibold text-amber-600">markah</span>
              </div>

              {/* Step */}
              <div className="w-full h-22 sm:h-28 bg-linear-to-b from-amber-300 via-yellow-400 to-amber-500 rounded-t-2xl border-t-4 border-l-2 border-r-2 border-yellow-200 shadow-lg flex flex-col items-center justify-start pt-2 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-amber-950 font-['Fredoka',sans-serif]">
                  1
                </span>
                <span className="text-[10px] font-black text-amber-900 uppercase tracking-tight flex items-center gap-0.5">
                  <Sparkles className="w-3 h-3 text-amber-900 fill-amber-900 hidden sm:inline" />
                  <span>Raja Sifir</span>
                </span>
              </div>
            </>
          ) : (
            <div className="w-full h-22 bg-amber-50 rounded-t-2xl border-t-2 border-amber-200 flex items-center justify-center text-[10px] text-amber-400 font-bold">
              Belum Ada Juara
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* 3RD PLACE (BRONZE - RIGHT)                                     */}
        {/* ============================================================== */}
        <div className="flex flex-col items-center">
          {third ? (
            <>
              {/* Badge & Avatar */}
              <div className="relative mb-1 text-center">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-lg drop-shadow">
                  🥉
                </span>
                {renderBirdAvatar(third.skinId, false)}
                {currentPlayerName && third.playerName.toLowerCase() === currentPlayerName.toLowerCase() && (
                  <span className="bg-amber-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full border border-white shadow-xs">
                    ANDA
                  </span>
                )}
              </div>

              {/* Name & Score */}
              <div className="text-[11px] sm:text-xs font-black text-slate-800 truncate max-w-[85px] sm:max-w-[110px]">
                {third.playerName}
              </div>
              <div className="text-[10px] sm:text-[11px] font-black text-amber-800">
                🏆 {third.correctAnswers} <span className="text-[9px] font-semibold text-amber-700">markah</span>
              </div>

              {/* Step */}
              <div className="w-full h-12 sm:h-16 bg-linear-to-b from-amber-600 via-amber-700 to-amber-800 rounded-t-2xl border-t-4 border-l-2 border-r-2 border-amber-500 shadow-md flex flex-col items-center justify-start pt-1 mt-1 text-amber-100">
                <span className="text-xl sm:text-2xl font-black font-['Fredoka',sans-serif]">
                  3
                </span>
                <span className="text-[9px] font-black uppercase tracking-tighter hidden sm:block">
                  Bintang Sifir
                </span>
              </div>
            </>
          ) : (
            <div className="w-full h-12 bg-slate-100 rounded-t-2xl border-t-2 border-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold">
              Kosong
            </div>
          )}
        </div>

      </div>

      {/* ============================================================== */}
      {/* RIVAL TARGET TRACKER (If player is ranked #4 or lower)         */}
      {/* ============================================================== */}
      {showRivalTracker && !isCurrentPlayerInTop3 && third && (
        <div className="mt-2.5 bg-white/95 rounded-2xl p-2.5 sm:p-3 border border-indigo-200 shadow-xs text-left">
          <div className="flex items-center justify-between gap-1 mb-1.5">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-black text-slate-800">
                Cabaran Memintas Top 3:
              </span>
            </div>
            {currentRank !== undefined && (
              <span className="text-[10px] font-black bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-300">
                Kedudukan Anda: #{currentRank}
              </span>
            )}
          </div>

          <p className="text-[11px] sm:text-xs text-slate-600 font-bold leading-snug">
            🔥 Hanya <strong className="text-rose-600 text-xs sm:text-sm font-black underline">{pointsToPassThird} markah lagi</strong> untuk memintas <strong className="text-indigo-700">{third.playerName}</strong> dan menaiki Podium No. 3!
          </p>

          {/* Target Progress Bar */}
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-500">Anda: {currentScore}</span>
            <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-linear-to-r from-sky-400 to-indigo-600 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min(100, Math.round((currentScore / Math.max(1, thirdScore)) * 100))}%` 
                }}
              />
            </div>
            <span className="text-[10px] font-black text-amber-700">Podium: {thirdScore}</span>
          </div>
        </div>
      )}

      {/* Podium Champion Celebration Banner */}
      {isCurrentPlayerInTop3 && (
        <div className="mt-2.5 bg-linear-to-r from-amber-400 via-yellow-300 to-amber-500 text-amber-950 rounded-2xl p-2 sm:p-2.5 text-center font-black text-xs sm:text-sm shadow-md animate-pulse border-2 border-amber-300 flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-900 fill-amber-900" />
          <span>TAHNIAH! ANDA BERJAYA MENCAPAI PODIUM TOP 3!</span>
          <Sparkles className="w-4 h-4 text-amber-900 fill-amber-900" />
        </div>
      )}

    </div>
  );
};
