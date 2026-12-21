import React, { useState, useEffect } from 'react';
import { 
  RotateCcw, 
  Home, 
  Trophy, 
  Award, 
  Zap, 
  HeartCrack, 
  AlertCircle, 
  CheckCircle2, 
  BarChart3, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { GameStats, LeaderboardEntry, BirdSkinId } from '../types/game';
import { sound } from '../utils/audio';
import { PodiumTop3 } from './PodiumTop3';

interface GameOverModalProps {
  stats: GameStats;
  playerName: string;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  onOpenLeaderboard: () => void;
  leaderboardEntries?: LeaderboardEntry[];
  skinId?: BirdSkinId;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  playerName,
  onPlayAgain,
  onBackToMenu,
  onOpenLeaderboard,
  leaderboardEntries = [],
}) => {
  const [activeTab, setActiveTab] = useState<'podium' | 'diagnostics'>('podium');

  // Compute top 3 and player rank from leaderboard
  const sortedEntries = [...leaderboardEntries].sort((a, b) => b.correctAnswers - a.correctAnswers);
  const top3 = sortedEntries.slice(0, 3);
  
  // Find current player rank in sorted list
  const playerRankIndex = sortedEntries.findIndex(
    (e) => e.playerName.toLowerCase() === playerName.toLowerCase() && e.correctAnswers === stats.correctAnswers
  );
  const currentRank = playerRankIndex !== -1 ? playerRankIndex + 1 : undefined;
  const isTop3 = currentRank !== undefined && currentRank >= 1 && currentRank <= 3;

  useEffect(() => {
    if (!isTop3) {
      sound.playGameOver();
    }
  }, [isTop3]);

  let encouragementMessage = 'Usaha lagi, jangan putus asa!';
  let emoji = '💪';
  if (isTop3) {
    encouragementMessage = 'Luar biasa! Kamu kini berdiri gagah di Podium Juara!';
    emoji = '👑';
  } else if (stats.correctAnswers >= 15) {
    encouragementMessage = 'Hebat sekali! Ingatan sifir kamu sangat pantas!';
    emoji = '🔥';
  } else if (stats.correctAnswers >= 8) {
    encouragementMessage = 'Bagus! Sedikit lagi latihan untuk masuk ke Top 3!';
    emoji = '⭐';
  }

  const accuracy = stats.totalAnswered > 0
    ? Math.round((stats.correctAnswers / stats.totalAnswered) * 100)
    : 0;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-2 sm:p-4 bg-slate-900/80 backdrop-blur-xs animate-in zoom-in-95 duration-200 overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white/95 rounded-3xl p-4 sm:p-6 shadow-2xl border-4 border-rose-400 text-center my-auto max-h-[95vh] flex flex-col">
        
        {/* Top Header Badge */}
        <div className="mx-auto w-12 h-12 bg-rose-100 border-3 border-rose-300 rounded-full flex items-center justify-center -mt-9 sm:-mt-10 shadow-lg mb-1 shrink-0">
          {isTop3 ? (
            <Trophy className="w-6 h-6 text-amber-500 fill-amber-400 animate-bounce" />
          ) : (
            <HeartCrack className="w-6 h-6 text-rose-500" />
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight font-['Fredoka',sans-serif]">
          {isTop3 ? '🎉 PENCAPAIAN PODIUM JUARA!' : 'PERMAINAN TAMAT'}
        </h2>

        <div className="text-xs font-bold text-slate-500 mb-2 flex items-center justify-center gap-2">
          <span>Pemain: <strong className="text-sky-600 font-black">{playerName}</strong></span>
          <span className="text-slate-300">•</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
            stats.difficulty === 'mencabar' 
              ? 'bg-rose-100 text-rose-800 border border-rose-200' 
              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          }`}>
            {stats.difficulty === 'mencabar' ? '🔥 Cabaran Pantas' : '🍃 Mod Santai'}
          </span>
        </div>

        {/* Tab Switcher: Podium Juara vs Analisis Kesilapan */}
        <div className="flex bg-slate-100 p-1 rounded-2xl mb-2.5 shrink-0 border border-slate-200">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('podium');
            }}
            className={`flex-1 py-1.5 px-3 rounded-xl font-black text-xs sm:text-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'podium'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-amber-300'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>Pentas Juara Top 3 & Skor</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab('diagnostics');
            }}
            className={`flex-1 py-1.5 px-3 rounded-xl font-black text-xs sm:text-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'diagnostics'
                ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-indigo-300'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            <span>Analisis Kesilapan</span>
            {stats.mistakes.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center">
                {stats.mistakes.length}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: PODIUM JUARA TOP 3 & SKOR */}
        {activeTab === 'podium' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
            
            {/* 3D Olympic-style Podium */}
            <PodiumTop3
              topEntries={top3}
              currentPlayerName={playerName}
              currentScore={stats.correctAnswers}
              currentRank={currentRank}
              onViewAll={onOpenLeaderboard}
              showRivalTracker={true}
            />

            {/* Motivation banner */}
            <div className="px-3 py-1.5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center gap-2">
              <span className="text-base">{emoji}</span>
              <span>{encouragementMessage}</span>
            </div>

            {/* Player's Performance Grid */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-2 flex flex-col items-center">
                <Award className="w-3.5 h-3.5 text-sky-600 mb-0.5" />
                <span className="text-[10px] text-slate-500 font-bold uppercase">Markah</span>
                <span className="text-xl sm:text-2xl font-black text-sky-700 font-['Fredoka',sans-serif]">
                  {stats.correctAnswers}
                </span>
              </div>

              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-2 flex flex-col items-center">
                <Zap className="w-3.5 h-3.5 text-amber-600 mb-0.5" />
                <span className="text-[10px] text-slate-500 font-bold uppercase">Streak Max</span>
                <span className="text-xl sm:text-2xl font-black text-amber-700 font-['Fredoka',sans-serif]">
                  {stats.maxStreak}x
                </span>
              </div>

              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-2 flex flex-col items-center">
                <Trophy className="w-3.5 h-3.5 text-emerald-600 mb-0.5" />
                <span className="text-[10px] text-slate-500 font-bold uppercase">Ketepatan</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-700 font-['Fredoka',sans-serif]">
                  {accuracy}%
                </span>
              </div>
            </div>

            {stats.flightStars > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-black">
                <span>⭐</span>
                <span>{stats.flightStars} Bintang Penerbangan Dikumpul!</span>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DIAGNOSTICS & ERROR ANALYTICS (PBD GURU) */}
        {activeTab === 'diagnostics' && (
          <div className="flex-1 overflow-y-auto text-left space-y-2.5 pr-1 py-1">
            
            {/* Sifir Mastery Progress Bars */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  <span>Tahap Penguasaan Sifir (PBD)</span>
                </span>
                <span className="text-[10px] font-bold text-slate-400">Sasaran: 80%+</span>
              </div>

              {stats.masteryStats.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-2">
                  Tiada data soalan direkodkan.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {stats.masteryStats.map((item) => {
                    const isMastered = item.percentage >= 80;
                    const needsHelp = item.percentage < 60;
                    return (
                      <div key={item.sifir} className="space-y-0.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-700">Sifir {item.sifir}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-500">
                              {item.correct}/{item.total} betul
                            </span>
                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] font-black ${
                                isMastered
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : needsHelp
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.percentage}% {needsHelp ? '• Bimbingan' : isMastered ? '• Cemerlang' : '• Baik'}
                            </span>
                          </div>
                        </div>

                        {/* Progress bar */}
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isMastered
                                ? 'bg-emerald-500'
                                : needsHelp
                                ? 'bg-rose-500'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* List of Specific Mistakes */}
            <div className="bg-rose-50/60 p-3 rounded-2xl border border-rose-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-rose-900 uppercase tracking-wide flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>Senarai Soalan Tersilap ({stats.mistakes.length})</span>
                </span>
                <span className="text-[10px] text-rose-600 font-bold">Untuk Latihan Semula</span>
              </div>

              {stats.mistakes.length === 0 ? (
                <div className="p-3 bg-white rounded-xl text-center border border-emerald-200">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                  <div className="text-xs font-black text-emerald-800">Hebat! Tiada kesilapan direkodkan!</div>
                  <div className="text-[11px] text-emerald-600">Semua soalan yang dijawab adalah tepat!</div>
                </div>
              ) : (
                <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                  {stats.mistakes.map((m, idx) => (
                    <div
                      key={m.id || idx}
                      className="flex items-center justify-between p-1.5 bg-white rounded-xl border border-rose-100 text-xs shadow-xs"
                    >
                      <div className="font-bold text-slate-800 text-[11px]">
                        <span className="text-slate-400 mr-1">#{idx + 1}</span>
                        <span>{m.num1} × {m.num2} = ?</span>
                      </div>

                      <div className="flex items-center gap-1.5 font-bold text-[11px]">
                        {m.reason === 'timeout' ? (
                          <span className="text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-300">
                            ⏱️ Masa Habis
                          </span>
                        ) : m.reason === 'obstacle_collision' ? (
                          <span className="text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-300">
                            💥 Langgar Paip
                          </span>
                        ) : (
                          <span className="text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200">
                            Jawab: <span className="line-through">{m.studentAnswer}</span>
                          </span>
                        )}
                        <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-300 font-black">
                          Betul: {m.correctAnswer}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2 mt-2.5 pt-2.5 border-t border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onPlayAgain();
            }}
            className="w-full bg-linear-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-black text-base sm:text-lg py-3 rounded-2xl shadow-lg border-b-4 border-green-700 cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 transition animate-bounce"
            style={{ animationDuration: '2s' }}
          >
            <RotateCcw className="w-5 h-5" />
            <span>MAIN LAGI SEKARANG!</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenLeaderboard();
              }}
              className="flex items-center justify-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold py-2 rounded-xl border border-amber-300 text-xs sm:text-sm cursor-pointer transition"
            >
              <Trophy className="w-4 h-4 text-amber-600" />
              <span>Semua Kedudukan</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onBackToMenu();
              }}
              className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl border border-slate-300 text-xs sm:text-sm cursor-pointer transition"
            >
              <Home className="w-4 h-4" />
              <span>Menu Utama</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
