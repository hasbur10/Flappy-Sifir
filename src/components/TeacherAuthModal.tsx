import React, { useState } from 'react';
import { 
  Lock, 
  X, 
  KeyRound, 
  AlertCircle, 
  ShieldCheck, 
  Sparkles,
  Info
} from 'lucide-react';
import { sound } from '../utils/audio';
import { verifyTeacherPin } from '../utils/storage';

interface TeacherAuthModalProps {
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export const TeacherAuthModal: React.FC<TeacherAuthModalProps> = ({
  isOpen,
  onSuccess,
  onClose,
}) => {
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [attempts, setAttempts] = useState<number>(0);

  if (!isOpen) return null;

  const handleKeyPress = (num: string) => {
    sound.playClick();
    if (pin.length < 8) {
      setPin((prev) => prev + num);
      setErrorMsg('');
    }
  };

  const handleDelete = () => {
    sound.playClick();
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const handleClear = () => {
    sound.playClick();
    setPin('');
    setErrorMsg('');
  };

  const handleVerify = () => {
    sound.playClick();
    if (!pin) {
      setErrorMsg('Sila masukkan kata laluan / PIN.');
      return;
    }

    const isValid = verifyTeacherPin(pin);
    if (isValid) {
      sound.playStreak();
      setPin('');
      setErrorMsg('');
      onSuccess();
    } else {
      sound.playWrong();
      setAttempts((prev) => prev + 1);
      setErrorMsg('Kata laluan salah! Sila cuba lagi.');
      setPin('');
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border-4 border-indigo-400 text-slate-800">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full cursor-pointer transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Lock Icon Header */}
        <div className="text-center mb-4">
          <div className="w-14 h-14 bg-indigo-100 border-4 border-indigo-200 rounded-2xl flex items-center justify-center mx-auto mb-2 text-indigo-600 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 font-['Fredoka',sans-serif]">
            Portal Guru
          </h3>
          <p className="text-xs text-slate-500 font-bold mt-0.5">
            Akses khas guru untuk pentaksiran PBD & analisis murid
          </p>
        </div>

        {/* PIN Input Display */}
        <div className="mb-4">
          <div className="flex items-center justify-center gap-2 bg-slate-100 border-2 border-slate-300 rounded-2xl py-3 px-4 shadow-inner">
            {pin.length === 0 ? (
              <span className="text-slate-400 text-sm font-bold">Masukkan Kod PIN</span>
            ) : (
              Array.from({ length: pin.length }).map((_, i) => (
                <span
                  key={i}
                  className="w-3.5 h-3.5 rounded-full bg-indigo-600 animate-in zoom-in-75"
                />
              ))
            )}
          </div>

          {errorMsg && (
            <div className="mt-2 text-xs font-bold text-rose-600 flex items-center justify-center gap-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Keypad Grid (Child-friendly large buttons) */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleKeyPress(digit)}
              className="py-3 bg-slate-50 hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-300 text-slate-800 font-black text-xl rounded-xl transition cursor-pointer active:scale-95 shadow-xs"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="py-3 bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-700 font-bold text-xs rounded-xl transition cursor-pointer active:scale-95"
          >
            Padam
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="py-3 bg-slate-50 hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-300 text-slate-800 font-black text-xl rounded-xl transition cursor-pointer active:scale-95 shadow-xs"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="py-3 bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 text-amber-700 font-bold text-xs rounded-xl transition cursor-pointer active:scale-95"
          >
            ⌫
          </button>
        </div>

        {/* Enter Button */}
        <button
          type="button"
          onClick={handleVerify}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base py-3 rounded-2xl shadow-lg border-b-4 border-indigo-800 cursor-pointer active:translate-y-0.5 flex items-center justify-center gap-2 transition"
        >
          <ShieldCheck className="w-5 h-5" />
          <span>MASUK DASHBOARD</span>
        </button>

        {/* Hint for initial teacher login */}
        <div className="mt-3 p-2 bg-indigo-50/70 rounded-xl border border-indigo-100 text-center">
          <p className="text-[11px] text-indigo-700 font-bold flex items-center justify-center gap-1">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>PIN Lalai Guru: <strong className="underline">1234</strong> (Boleh ditukar)</span>
          </p>
        </div>

      </div>
    </div>
  );
};
