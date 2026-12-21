import React, { useState, useEffect, useRef } from 'react';
import { Question } from '../types/game';
import { Sparkles, HelpCircle, CheckCircle2, XCircle, Timer, Zap, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sound } from '../utils/audio';

interface QuestionModalProps {
  question: Question;
  onAnswer: (selectedAnswer: number, isCorrect: boolean, reason?: 'wrong_answer' | 'timeout') => void;
  streak: number;
  difficulty?: 'santai' | 'mencabar';
}

const BUTTON_COLORS = [
  'from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 border-amber-600 text-amber-950',
  'from-sky-400 to-sky-500 hover:from-sky-300 hover:to-sky-400 border-sky-600 text-sky-950',
  'from-pink-400 to-pink-500 hover:from-pink-300 hover:to-pink-400 border-pink-600 text-pink-950',
  'from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 border-emerald-600 text-emerald-950',
];

export const QuestionModal: React.FC<QuestionModalProps> = ({
  question,
  onAnswer,
  streak,
  difficulty = 'santai',
}) => {
  const isHard = difficulty === 'mencabar';

  // Dynamic Timer (Pakej B + C):
  // Santai: 30s
  // Mencabar: 15s -> 12s -> 10s -> 8s based on streak
  const calculatedTimeLimit = isHard
    ? streak < 3
      ? 15
      : streak < 6
      ? 12
      : streak < 10
      ? 10
      : 8
    : 30;

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'wrong' | 'timeout'>('idle');
  const [showVisualHint, setShowVisualHint] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(calculatedTimeLimit);

  const timerRef = useRef<number | null>(null);
  const isAnsweredRef = useRef<boolean>(false);

  // Countdown Timer
  useEffect(() => {
    setTimeLeft(calculatedTimeLimit);
    isAnsweredRef.current = false;

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleTimeout();
          return 0;
        }
        if (prev <= 5) {
          sound.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [question.id, calculatedTimeLimit]);

  // Handle Timeout
  const handleTimeout = () => {
    if (isAnsweredRef.current) return;
    isAnsweredRef.current = true;
    setFeedbackState('timeout');
    sound.playWrong();

    setTimeout(() => {
      onAnswer(-1, false, 'timeout');
    }, 1400);
  };

  // Keyboard shortcut listener (keys 1, 2, 3, 4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (feedbackState !== 'idle') return;
      const key = e.key;
      if (['1', '2', '3', '4'].includes(key)) {
        const index = parseInt(key, 10) - 1;
        if (question.options[index] !== undefined) {
          handleSelect(question.options[index]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [feedbackState, question]);

  const handleSelect = (option: number) => {
    if (feedbackState !== 'idle' || isAnsweredRef.current) return;
    isAnsweredRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedOption(option);
    const isCorrect = option === question.answer;

    if (isCorrect) {
      setFeedbackState('correct');
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#FACC15', '#38BDF8', '#4ADE80', '#F472B6', '#A855F7'],
        });
      } catch {
        // fallback
      }

      setTimeout(() => {
        onAnswer(option, true);
      }, 700);
    } else {
      setFeedbackState('wrong');
      setTimeout(() => {
        onAnswer(option, false, 'wrong_answer');
      }, 1400);
    }
  };

  const timerPercentage = Math.max(0, Math.min(100, (timeLeft / calculatedTimeLimit) * 100));
  const isTimeCritical = timeLeft <= (isHard ? 3 : 5);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div className={`relative w-full max-w-lg bg-white/95 rounded-3xl p-3 sm:p-5 shadow-2xl border-4 ${
        isHard ? 'border-rose-400' : 'border-amber-300'
      } text-center transform transition-all scale-100 my-auto max-h-[96vh] flex flex-col justify-between`}>
        
        {/* Streak & Difficulty Badges */}
        <div className="flex items-center justify-center gap-2 mb-1">
          {streak > 1 && feedbackState === 'idle' && (
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-linear-to-r from-amber-400 to-orange-500 text-white rounded-full text-xs font-black shadow-md animate-bounce">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{streak}x Streak!</span>
            </div>
          )}

          {isHard && (
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-100 border border-rose-300 text-rose-800 rounded-full text-[11px] font-black">
              <Flame className="w-3 h-3 text-rose-600 fill-rose-600 animate-pulse" />
              <span>Refleks Pantas ({calculatedTimeLimit}s)</span>
            </div>
          )}
        </div>

        {/* Top Header & Dynamic Timer Bar */}
        <div className="mb-1.5">
          <div className="flex items-center justify-between mb-1 text-xs font-black">
            <span className="text-slate-500 uppercase tracking-wide">
              {isHard ? '⚡ Serangan Masa' : 'Zon Soalan Sifir'}
            </span>
            
            <div
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${
                isTimeCritical
                  ? 'bg-rose-100 border-rose-300 text-rose-700 animate-pulse'
                  : isHard
                  ? 'bg-orange-50 border-orange-200 text-orange-700'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-700'
              }`}
            >
              <Timer className={`w-3.5 h-3.5 ${isTimeCritical ? 'text-rose-600 animate-spin' : ''}`} />
              <span className="font-mono text-xs sm:text-sm font-black">{timeLeft}s</span>
            </div>
          </div>

          {/* Smooth Progress Bar */}
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden shadow-inner">
            <div
              className={`h-full transition-all duration-1000 ease-linear rounded-full ${
                isTimeCritical
                  ? 'bg-rose-500 animate-pulse'
                  : isHard
                  ? 'bg-linear-to-r from-orange-400 to-rose-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${timerPercentage}%` }}
            />
          </div>
        </div>

        {/* Math Question Display */}
        <div className="my-1.5 py-2.5 px-6 bg-amber-50 rounded-2xl border-2 border-amber-200 inline-block shadow-inner self-center">
          <div className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-800 tracking-wider font-['Fredoka',sans-serif]">
            {question.num1} × {question.num2} = ?
          </div>
        </div>

        {/* Visual Hint Helper (Only available in Mod Santai - Hidden in Mencabar) */}
        {!isHard && (
          <div className="my-1">
            {!showVisualHint ? (
              <button
                type="button"
                onClick={() => setShowVisualHint(true)}
                className="inline-flex items-center gap-1.5 text-xs text-sky-600 hover:text-sky-700 font-bold bg-sky-50 hover:bg-sky-100 px-3 py-0.5 rounded-full border border-sky-200 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Bantuan Visual (Kumpulan Bintang)</span>
              </button>
            ) : (
              <div className="bg-sky-50 rounded-xl p-2 border border-sky-200 max-h-20 overflow-y-auto">
                <div className="text-[11px] text-sky-800 font-bold mb-0.5">
                  {question.num1} kumpulan × {question.num2} biji:
                </div>
                <div className="flex flex-wrap justify-center gap-1 text-xs">
                  {Array.from({ length: Math.min(question.num1, 8) }).map((_, groupIdx) => (
                    <span
                      key={groupIdx}
                      className="inline-flex items-center px-1.5 py-0.5 bg-white rounded-md border border-sky-300 text-amber-500"
                    >
                      {'⭐'.repeat(Math.min(question.num2, 10))}
                    </span>
                  ))}
                  {question.num1 > 8 && (
                    <span className="text-[10px] text-slate-500 self-center">...</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Multiple Choice Option Buttons */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mt-1.5">
          {question.options.map((option, idx) => {
            let stateStyle = 'bg-linear-to-b ' + BUTTON_COLORS[idx % BUTTON_COLORS.length];
            let icon = null;

            if (feedbackState !== 'idle') {
              if (option === question.answer) {
                stateStyle = 'bg-linear-to-b from-emerald-500 to-green-600 border-emerald-700 text-white ring-4 ring-emerald-300 scale-102';
                icon = <CheckCircle2 className="w-5 h-5 text-white inline-block ml-1 animate-bounce" />;
              } else if (option === selectedOption && option !== question.answer) {
                stateStyle = 'bg-linear-to-b from-rose-500 to-red-600 border-rose-700 text-white animate-shake';
                icon = <XCircle className="w-5 h-5 text-white inline-block ml-1" />;
              } else {
                stateStyle = 'bg-slate-100 border-slate-300 text-slate-400 opacity-60';
              }
            }

            return (
              <button
                key={`${idx}-${option}`}
                type="button"
                disabled={feedbackState !== 'idle'}
                onClick={() => handleSelect(option)}
                className={`relative py-3.5 sm:py-4 px-3 rounded-2xl font-black text-xl sm:text-2xl transition-all duration-150 border-b-4 active:border-b-2 active:translate-y-1 cursor-pointer flex items-center justify-center gap-1 shadow-md font-['Fredoka',sans-serif] ${stateStyle}`}
              >
                <span className="absolute top-1.5 left-2 text-[10px] font-black opacity-50 bg-black/10 px-1.5 py-0.2 rounded-md">
                  {idx + 1}
                </span>
                <span>{option}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {/* Feedback Message Bar */}
        <div className="h-6 mt-2 flex items-center justify-center text-xs font-black">
          {feedbackState === 'correct' && (
            <span className="text-emerald-600 animate-in zoom-in-50">
              {isHard ? '⚡ Hebat & Pantas! +Masa & Skor!' : '🌟 Jawapan Tepat! Teruskan!'}
            </span>
          )}
          {feedbackState === 'wrong' && (
            <span className="text-rose-600 animate-in zoom-in-50">
              Jawapan betul ialah <strong className="underline text-sm ml-1 font-bold">{question.answer}</strong>
            </span>
          )}
          {feedbackState === 'timeout' && (
            <span className="text-rose-600 animate-in zoom-in-50">
              ⏱️ Masa Tamat! Jawapannya ialah <strong className="underline text-sm ml-1">{question.answer}</strong>
            </span>
          )}
        </div>

      </div>
    </div>
  );
};
