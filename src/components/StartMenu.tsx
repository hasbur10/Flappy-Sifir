import React, { useState } from 'react';
import { 
  Trophy, 
  BookOpen, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Play, 
  User, 
  Sliders, 
  CheckSquare, 
  Square,
  Lock,
  ArrowRight,
  ArrowLeft,
  Download,
  Check,
} from 'lucide-react';
import { BirdSkinId } from '../types/game';
import { BIRD_SKINS } from '../data/skins';
import { sound } from '../utils/audio';
import { usePWAInstall } from '../utils/usePWAInstall';

interface StartMenuProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  selectedSifir: number | 'all' | number[];
  onSelectSifir: (sifir: number | 'all' | number[]) => void;
  selectedSkin: BirdSkinId;
  onSelectSkin: (skin: BirdSkinId) => void;
  onStartGame: () => void;
  onOpenLeaderboard: () => void;
  onOpenChart: () => void;
  onOpenTeacherPortal: () => void;
  difficulty: 'santai' | 'mencabar';
  onSelectDifficulty: (mode: 'santai' | 'mencabar') => void;
  isMuted: boolean;
  onToggleSound: () => void;
}

const CLASS_SUGGESTIONS = [
  '2 Arif',
  '2 Bestari',
  '2 Cemerlang',
  '3 Amanah',
  '3 Dinamik',
  '3 Gemilang',
  'Tahun 1',
  'Tahun 2',
  'Tahun 3',
];

export const StartMenu: React.FC<StartMenuProps> = ({
  playerName,
  onPlayerNameChange,
  selectedSifir,
  onSelectSifir,
  selectedSkin,
  onSelectSkin,
  onStartGame,
  onOpenLeaderboard,
  onOpenChart,
  onOpenTeacherPortal,
  difficulty,
  onSelectDifficulty,
  isMuted,
  onToggleSound,
}) => {
  // Step 1: Nama -> Step 2: Burung -> Step 3: Sifir -> Step 4: Mod Permainan
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [isMultiMode, setIsMultiMode] = useState<boolean>(Array.isArray(selectedSifir));
  const [customSelected, setCustomSelected] = useState<number[]>(
    Array.isArray(selectedSifir) ? selectedSifir : [2, 3, 5]
  );

  const { isInstallable, isInstalled, showIOSPrompt, setShowIOSPrompt, promptInstall } = usePWAInstall();

  const sifirList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const handleStart = () => {
    sound.playClick();
    onStartGame();
  };

  const handleNextStep = (next: 1 | 2 | 3 | 4) => {
    sound.playClick();
    setCurrentStep(next);
  };

  const handlePrevStep = (prev: 1 | 2 | 3 | 4) => {
    sound.playClick();
    setCurrentStep(prev);
  };

  const toggleMultiSifir = (num: number) => {
    sound.playClick();
    let updated: number[];
    if (customSelected.includes(num)) {
      if (customSelected.length === 1) return; // Keep at least one
      updated = customSelected.filter((n) => n !== num);
    } else {
      updated = [...customSelected, num].sort((a, b) => a - b);
    }
    setCustomSelected(updated);
    onSelectSifir(updated);
  };

  const handleSingleSifir = (num: number) => {
    sound.playClick();
    setIsMultiMode(false);
    onSelectSifir(num);
  };

  const handleAllSifir = () => {
    sound.playClick();
    setIsMultiMode(false);
    onSelectSifir('all');
  };

  const handleActivateMultiMode = () => {
    sound.playClick();
    setIsMultiMode(true);
    onSelectSifir(customSelected);
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white/95 backdrop-blur-md rounded-3xl p-4 sm:p-5 shadow-2xl border-4 border-amber-300 text-slate-800 my-auto max-h-[96vh] flex flex-col justify-between">
        
        {/* ============================================================== */}
        {/* TOP BAR: Clean & Compact                                       */}
        {/* ============================================================== */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-amber-200 gap-2">
          
          {/* Audio & Install App */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSound}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer border border-slate-300 shadow-xs"
              title={isMuted ? 'Buka Bunyi' : 'Senyapkan'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>

            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={promptInstall}
                className="flex items-center gap-1 px-2 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer animate-pulse"
                title="Pasang aplikasi pada telefon"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Pasang</span>
              </button>
            )}
          </div>

          {/* 4 Step Indicators */}
          <div className="flex items-center gap-1 sm:gap-1.5 bg-amber-50 px-2 py-1 rounded-full border border-amber-200 text-xs font-black">
            {[
              { step: 1 as const, label: 'Nama' },
              { step: 2 as const, label: 'Burung' },
              { step: 3 as const, label: 'Sifir' },
              { step: 4 as const, label: 'Mod' },
            ].map(({ step, label }, idx) => (
              <React.Fragment key={step}>
                {idx > 0 && <span className="text-amber-300 text-[10px]">➜</span>}
                <button
                  type="button"
                  onClick={() => handleNextStep(step)}
                  className={`px-2 py-0.5 rounded-full transition cursor-pointer flex items-center gap-1 ${
                    currentStep === step
                      ? 'bg-amber-500 text-white shadow-xs'
                      : currentStep > step
                      ? 'text-emerald-700 hover:bg-amber-100'
                      : 'text-slate-400'
                  }`}
                >
                  <span>{step}</span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
              </React.Fragment>
            ))}
          </div>

          {/* Skor, Jadual & Guru */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenLeaderboard();
              }}
              className="p-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 transition cursor-pointer text-xs font-black shadow-xs"
              title="Papan Skor"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenChart();
              }}
              className="p-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 transition cursor-pointer text-xs font-black shadow-xs"
              title="Jadual Sifir"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-600" />
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenTeacherPortal();
              }}
              className="p-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition cursor-pointer text-xs font-black shadow-xs flex items-center gap-1"
              title="Portal Guru"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* STEP 1: NAMA & KELAS                                           */}
        {/* ============================================================== */}
        {currentStep === 1 && (
          <div className="space-y-3 py-2">
            <div className="text-center">
              <span className="text-5xl block animate-bounce mb-1">🎒</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka',sans-serif]">
                Siapa Nama Kamu?
              </h2>
            </div>

            <div className="bg-sky-50 p-4 rounded-3xl border-2 border-sky-200 max-w-md mx-auto">
              <input
                type="text"
                value={playerName}
                maxLength={25}
                onChange={(e) => onPlayerNameChange(e.target.value)}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') handleNextStep(2);
                }}
                placeholder="Nama & Kelas (cth: Ali 2 Arif)"
                className="w-full bg-white px-4 py-3 rounded-2xl border-2 border-sky-300 font-black text-slate-800 text-base sm:text-lg focus:outline-none focus:ring-4 focus:ring-sky-200 text-center shadow-xs"
                autoFocus
              />

              {/* Pilihan Pantas Kelas */}
              <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                {CLASS_SUGGESTIONS.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      const trimmed = playerName.trim();
                      if (trimmed && !trimmed.toLowerCase().includes(cls.toLowerCase())) {
                        const firstName = trimmed.split(' ')[0];
                        onPlayerNameChange(`${firstName} ${cls}`);
                      } else {
                        onPlayerNameChange(`Murid ${cls}`);
                      }
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-sky-100 text-sky-800 font-bold text-xs rounded-xl border border-sky-200 transition cursor-pointer active:scale-95 shadow-xs"
                  >
                    + {cls}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => handleNextStep(2)}
                className="w-full bg-linear-to-r from-emerald-400 via-green-500 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-white font-black text-lg py-3.5 rounded-2xl shadow-md border-b-4 border-emerald-700 cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 transition"
              >
                <span>SETERUSNYA</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP 2: PILIH BURUNG                                           */}
        {/* ============================================================== */}
        {currentStep === 2 && (
          <div className="space-y-3 py-2">
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka',sans-serif]">
                Pilih Burung 🐥
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg mx-auto">
              {(Object.keys(BIRD_SKINS) as BirdSkinId[]).map((skinKey) => {
                const skin = BIRD_SKINS[skinKey];
                const isSelected = selectedSkin === skinKey;

                return (
                  <button
                    key={skinKey}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onSelectSkin(skinKey);
                    }}
                    className={`relative p-3 rounded-2xl border-3 text-center transition cursor-pointer flex flex-col items-center justify-between ${
                      isSelected
                        ? 'bg-amber-100/90 border-amber-500 shadow-md scale-105 ring-4 ring-amber-300'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 bg-emerald-500 text-white rounded-full p-0.5 shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}

                    <div className="text-5xl my-1 transform transition hover:scale-110 active:rotate-12">
                      {skin.emoji}
                    </div>

                    <div className="font-black text-slate-900 text-sm">
                      {skin.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 max-w-lg mx-auto pt-2">
              <button
                type="button"
                onClick={() => handlePrevStep(1)}
                className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm py-3 rounded-2xl border-2 border-slate-300 cursor-pointer flex items-center justify-center gap-1 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>KEMBALI</span>
              </button>

              <button
                type="button"
                onClick={() => handleNextStep(3)}
                className="w-2/3 bg-linear-to-r from-emerald-400 via-green-500 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-white font-black text-base py-3 rounded-2xl shadow-md border-b-4 border-emerald-700 cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 transition"
              >
                <span>SETERUSNYA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP 3: PILIH SIFIR (Tanpa Aras Asas/Sed/Lanjut, Ada Gabungan)  */}
        {/* ============================================================== */}
        {currentStep === 3 && (
          <div className="space-y-3 py-2">
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka',sans-serif]">
                Pilih Sifir 🎯
              </h2>
            </div>

            {/* Gabungan Mode Switch Bar */}
            <div className="flex items-center justify-between max-w-lg mx-auto px-1">
              <span className="text-xs font-black text-slate-700 uppercase">
                {isMultiMode ? 'Tandakan Sifir Pilihan:' : 'Tekan Satu Sifir:'}
              </span>

              <button
                type="button"
                onClick={() => {
                  if (isMultiMode) {
                    setIsMultiMode(false);
                    onSelectSifir(customSelected[0] || 2);
                  } else {
                    handleActivateMultiMode();
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition cursor-pointer border ${
                  isMultiMode
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{isMultiMode ? '✓ Mod Gabungan Aktif' : '🧩 Gabungan Sifir'}</span>
              </button>
            </div>

            {/* Sifir 1 to 12 Grid */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-w-lg mx-auto">
              {sifirList.map((num) => {
                const isSelected = isMultiMode
                  ? customSelected.includes(num)
                  : selectedSifir === num;

                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (isMultiMode) {
                        toggleMultiSifir(num);
                      } else {
                        handleSingleSifir(num);
                      }
                    }}
                    className={`py-2.5 px-1 rounded-2xl font-black text-sm transition border-b-3 cursor-pointer active:translate-y-0.5 flex flex-col items-center justify-center relative ${
                      isSelected
                        ? isMultiMode
                          ? 'bg-indigo-600 text-white border-indigo-800 shadow-sm ring-2 ring-indigo-300'
                          : 'bg-sky-500 text-white border-sky-700 shadow-sm ring-2 ring-sky-300'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    {isMultiMode && (
                      <span className="absolute top-1 right-1">
                        {isSelected ? (
                          <CheckSquare className="w-3.5 h-3.5 text-white" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-300" />
                        )}
                      </span>
                    )}
                    <span className="text-base sm:text-lg">Sifir</span>
                    <span className="text-xl sm:text-2xl -mt-1 font-['Fredoka',sans-serif]">{num}</span>
                  </button>
                );
              })}
            </div>

            {/* Campuran Semua Sifir Button */}
            <div className="max-w-lg mx-auto">
              <button
                type="button"
                onClick={handleAllSifir}
                className={`w-full py-2.5 px-3 rounded-2xl font-black text-sm transition border-b-3 cursor-pointer flex items-center justify-center gap-2 ${
                  selectedSifir === 'all'
                    ? 'bg-linear-to-r from-purple-500 to-indigo-600 text-white border-purple-800 shadow-sm ring-2 ring-purple-300'
                    : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border-purple-200'
                }`}
              >
                <span>🌟 Campuran Semua Sifir (1 - 12)</span>
              </button>
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-2 max-w-lg mx-auto pt-1">
              <button
                type="button"
                onClick={() => handlePrevStep(2)}
                className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm py-3 rounded-2xl border-2 border-slate-300 cursor-pointer flex items-center justify-center gap-1 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>KEMBALI</span>
              </button>

              <button
                type="button"
                onClick={() => handleNextStep(4)}
                className="w-2/3 bg-linear-to-r from-emerald-400 via-green-500 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-white font-black text-base py-3 rounded-2xl shadow-md border-b-4 border-emerald-700 cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 transition"
              >
                <span>SETERUSNYA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP 4: PILIH MOD PERMAINAN (Asingkan & Terakhir)               */}
        {/* ============================================================== */}
        {currentStep === 4 && (
          <div className="space-y-3 py-2">
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka',sans-serif]">
                Pilih Mod Permainan 🎮
              </h2>
            </div>

            {/* 2 Big Clear Cards for Modes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
              
              {/* Mod Santai */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSelectDifficulty('santai');
                }}
                className={`p-4 rounded-3xl border-3 text-center cursor-pointer transition flex flex-col items-center justify-between ${
                  difficulty === 'santai'
                    ? 'bg-emerald-50 border-emerald-500 shadow-md ring-4 ring-emerald-200'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-5xl my-1">🍃</span>
                <div className="text-lg font-black text-emerald-950 font-['Fredoka',sans-serif]">
                  Mod Santai
                </div>
                <div className="text-xs text-slate-500 font-bold mt-1">
                  Tiada had masa, belajar dengan tenang
                </div>
                {difficulty === 'santai' && (
                  <span className="mt-2 text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full">
                    ✓ Dipilih
                  </span>
                )}
              </button>

              {/* Mod Cabaran */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSelectDifficulty('mencabar');
                }}
                className={`p-4 rounded-3xl border-3 text-center cursor-pointer transition flex flex-col items-center justify-between ${
                  difficulty === 'mencabar'
                    ? 'bg-rose-50 border-rose-500 shadow-md ring-4 ring-rose-200'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-5xl my-1">🔥</span>
                <div className="text-lg font-black text-rose-950 font-['Fredoka',sans-serif]">
                  Mod Cabaran
                </div>
                <div className="text-xs text-rose-700 font-bold mt-1">
                  Refleks pantas (15s-8s), paip bergerak & kombo skor
                </div>
                {difficulty === 'mencabar' && (
                  <span className="mt-2 text-xs font-black text-rose-700 bg-rose-100 px-3 py-0.5 rounded-full">
                    ✓ Dipilih
                  </span>
                )}
              </button>

            </div>

            {/* Big Action Buttons */}
            <div className="space-y-2 max-w-lg mx-auto pt-2">
              <button
                type="button"
                onClick={handleStart}
                className="w-full bg-linear-to-r from-emerald-400 via-green-500 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-white font-black text-xl py-4 rounded-2xl shadow-xl border-b-6 border-emerald-700 cursor-pointer active:translate-y-1 active:border-b-2 flex items-center justify-center gap-2 transition animate-bounce"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>JOM MAIN! 🚀</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrevStep(3)}
                className="w-full text-slate-500 hover:text-slate-800 text-xs font-bold py-1.5 flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tukar Sifir</span>
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* COMPACT SUMMARY AT BOTTOM                                      */}
        {/* ============================================================== */}
        <div className="pt-2 mt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 font-bold">
          <div className="flex items-center gap-1.5">
            <span>{playerName.trim() || 'Murid Pintar'}</span>
            <span>{BIRD_SKINS[selectedSkin]?.emoji}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-sky-100 text-sky-800 px-2 py-0.5 rounded-md font-black">
              {selectedSifir === 'all'
                ? 'Semua Sifir'
                : Array.isArray(selectedSifir)
                ? `${selectedSifir.length} Sifir`
                : `Sifir ${selectedSifir}`}
            </span>
            <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-black">
              {difficulty === 'mencabar' ? '🔥 30s' : '🍃 Santai'}
            </span>
          </div>
        </div>

      </div>

      {/* iOS Safari PWA Install Modal Instructions */}
      {showIOSPrompt && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full border-4 border-emerald-400 text-center text-slate-800 shadow-2xl">
            <div className="text-4xl mb-2">📲</div>
            <h3 className="text-xl font-black mb-1 font-['Fredoka',sans-serif]">
              Pasang Pada iPhone / iPad
            </h3>

            <div className="bg-slate-50 p-3 rounded-2xl text-left text-xs space-y-2 mb-4 font-bold border border-slate-200">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 bg-sky-500 text-white rounded-full flex items-center justify-center text-[10px]">1</span>
                <span>Tekan butang <strong>Kongsi (Share 📤)</strong>.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 bg-sky-500 text-white rounded-full flex items-center justify-center text-[10px]">2</span>
                <span>Pilih <strong>'Tambah ke Skrin Utama' (Add to Home Screen ➕)</strong>.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSPrompt(false)}
              className="w-full py-2.5 bg-emerald-500 text-white rounded-xl font-black text-sm cursor-pointer shadow-md"
            >
              Faham
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
