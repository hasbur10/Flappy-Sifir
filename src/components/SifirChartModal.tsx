import React, { useState } from 'react';
import { BookOpen, X, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface SifirChartModalProps {
  onClose: () => void;
  initialSifir?: number;
}

export const SifirChartModal: React.FC<SifirChartModalProps> = ({
  onClose,
  initialSifir = 2,
}) => {
  const [activeSifir, setActiveSifir] = useState<number>(initialSifir);

  const multipliers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const tables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white/95 rounded-3xl p-5 sm:p-7 shadow-2xl border-4 border-sky-300 max-h-[92vh] flex flex-col text-slate-800">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-100 rounded-2xl text-sky-600">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-['Fredoka',sans-serif]">
                Jadual Sifir Matematik (1 - 12)
              </h2>
              <p className="text-xs text-slate-500 font-bold">
                Kaji dan hafal sifir sebelum berlepas!
              </p>
            </div>
          </div>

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

        {/* Tab Buttons for Sifir 1 to 12 */}
        <div className="py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {tables.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveSifir(t);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black shrink-0 transition cursor-pointer ${
                activeSifir === t
                  ? 'bg-sky-500 text-white shadow-md scale-105'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Sifir {t}
            </button>
          ))}
        </div>

        {/* Active Sifir Card Display */}
        <div className="flex-1 overflow-y-auto p-2 bg-sky-50/50 rounded-2xl border border-sky-100">
          <div className="text-center mb-3">
            <div className="inline-flex items-center gap-1 text-sm font-black text-sky-900 bg-sky-100 px-3 py-1 rounded-full">
              <Sparkles className="w-4 h-4 text-sky-500" />
              <span>Sifir {activeSifir}</span>
            </div>
          </div>

          {/* Grid of 12 Equations */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {multipliers.map((m) => {
              const res = activeSifir * m;
              return (
                <div
                  key={m}
                  className="bg-white p-2.5 rounded-xl border border-sky-200 shadow-xs flex items-center justify-between font-bold hover:border-sky-400 transition"
                >
                  <span className="text-slate-600 text-sm">
                    {activeSifir} × {m} =
                  </span>
                  <span className="text-lg font-black text-sky-700 font-['Fredoka',sans-serif]">
                    {res}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-black cursor-pointer shadow-md"
          >
            Selesai Kaji Semula
          </button>
        </div>

      </div>
    </div>
  );
};
