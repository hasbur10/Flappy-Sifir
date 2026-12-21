import React, { useState } from 'react';
import { Trophy, X, Filter, Globe2, RefreshCw } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { sound } from '../utils/audio';
import { PodiumTop3 } from './PodiumTop3';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  onClose: () => void;
  onClear?: () => void;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  entries,
  onClose,
  onRefresh,
  isLoading = false,
}) => {
  const [filter, setFilter] = useState<string>('Semua');

  // Filter options
  const filterOptions = [
    'Semua',
    'Campuran',
    'Sifir 2',
    'Sifir 3',
    'Sifir 4',
    'Sifir 5',
    'Sifir 6',
    'Sifir 7',
    'Sifir 8',
    'Sifir 9',
  ];

  const filtered = entries.filter((item) => {
    if (filter === 'Semua') return true;
    return item.sifirChoice === filter;
  });

  const top10 = filtered.slice(0, 15);

  const getRankBadge = (index: number) => {
    if (index === 0) return <span className="text-xl">🥇</span>;
    if (index === 1) return <span className="text-xl">🥈</span>;
    if (index === 2) return <span className="text-xl">🥉</span>;
    return (
      <span className="w-6 h-6 flex items-center justify-center font-black text-xs text-slate-500 bg-slate-200 rounded-full">
        {index + 1}
      </span>
    );
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-2 sm:p-5 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-xl bg-white/95 rounded-3xl p-4 sm:p-6 shadow-2xl border-4 border-amber-300 max-h-[92vh] flex flex-col text-slate-800">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 rounded-2xl text-amber-600">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-black text-slate-900 font-['Fredoka',sans-serif]">
                  Papan Skor Global
                </h2>
                <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-300">
                  <Globe2 className="w-3 h-3 text-emerald-600" />
                  <span>Cloud Diselaraskan</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 font-bold">
                Pentas podium juara murid dari seluruh kelas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {onRefresh && (
              <button
                type="button"
                title="Muat semula skor terkini"
                onClick={() => {
                  sound.playClick();
                  onRefresh();
                }}
                disabled={isLoading}
                className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-full cursor-pointer transition disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full cursor-pointer transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
          {filterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                sound.playClick();
                setFilter(opt);
              }}
              className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition cursor-pointer ${
                filter === opt
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Podium Top 3 */}
        {filtered.length > 0 && (
          <div className="mb-2 shrink-0">
            <PodiumTop3
              topEntries={filtered.slice(0, 3)}
              showRivalTracker={false}
            />
          </div>
        )}

        {/* List of Entries */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 my-1">
          {top10.length === 0 ? (
            <div className="py-8 text-center text-slate-400 font-bold">
              <Trophy className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-sm">Belum ada rekod untuk kategori ini.</p>
              <p className="text-xs text-slate-400 mt-1">Jadilah pemain pertama yang cipta rekod!</p>
            </div>
          ) : (
            top10.map((entry, idx) => {
              const isTop3 = idx < 3;
              return (
                <div
                  key={entry.id || idx}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition ${
                    idx === 0
                      ? 'bg-amber-50/80 border-amber-300 shadow-xs'
                      : isTop3
                      ? 'bg-slate-50/90 border-slate-200'
                      : 'bg-white border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 flex justify-center">
                      {getRankBadge(idx)}
                    </div>
                    <div>
                      <div className="font-black text-slate-800 text-sm sm:text-base">
                        {entry.playerName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-bold flex items-center gap-2">
                        <span className="bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded-md">
                          {entry.sifirChoice}
                        </span>
                        {entry.difficulty && (
                          <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                            entry.difficulty === 'mencabar'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {entry.difficulty === 'mencabar' ? '🔥 30s' : '🍃 Santai'}
                          </span>
                        )}
                        <span>{entry.dateFormatted}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl sm:text-2xl font-black text-amber-600 font-['Fredoka',sans-serif]">
                      {entry.correctAnswers} <span className="text-xs text-slate-500 font-sans">betul</span>
                    </div>
                    {entry.maxStreak > 1 && (
                      <div className="text-[11px] font-bold text-amber-700">
                        ⚡ {entry.maxStreak}x streak
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>🔒 Pengurusan rekod dikawal selia melalui Portal Guru.</span>
          </div>

          <div className="font-bold text-slate-500">
            Jumlah rekod: {entries.length}
          </div>
        </div>

      </div>
    </div>
  );
};
