/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  GameState, 
  BirdSkinId, 
  Question, 
  LeaderboardEntry, 
  GameStats, 
  MistakeRecord, 
  SifirMasteryStat,
  DifficultyMode
} from './types/game';
import { FlappyCanvas } from './components/FlappyCanvas';
import { StartMenu } from './components/StartMenu';
import { QuestionModal } from './components/QuestionModal';
import { GameHUD } from './components/GameHUD';
import { GameOverModal } from './components/GameOverModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { SifirChartModal } from './components/SifirChartModal';
import { TeacherAuthModal } from './components/TeacherAuthModal';
import { TeacherDashboardModal } from './components/TeacherDashboardModal';
import { sound } from './utils/audio';
import { generateQuestion } from './utils/mathGenerator';
import {
  getLocalLeaderboard,
  fetchCloudLeaderboard,
  saveScore,
  clearLeaderboard,
  getLastPlayerName,
  saveLastPlayerName,
  getLastSkin,
  saveLastSkin,
  saveStudentSession,
  getLastDifficulty,
  saveLastDifficulty,
} from './utils/storage';
import { Play } from 'lucide-react';

export default function App() {
  // Game states
  const [gameState, setGameState] = useState<GameState>('START_MENU');
  const [playerName, setPlayerName] = useState<string>(getLastPlayerName());
  // Can be a single number (e.g. 2), an array of numbers (e.g. [2, 3, 5]), or 'all'
  const [selectedSifir, setSelectedSifir] = useState<number | 'all' | number[]>(2);
  const [selectedSkin, setSelectedSkin] = useState<BirdSkinId>(getLastSkin());
  const [difficulty, setDifficulty] = useState<DifficultyMode>(getLastDifficulty());
  
  // Gameplay stats
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [lives, setLives] = useState<number>(5);
  const maxLives = 5;
  const [totalAnswered, setTotalAnswered] = useState<number>(0);
  const [flightStars, setFlightStars] = useState<number>(0);
  const [flightProgress, setFlightProgress] = useState<number>(0);
  const [resumeFlightToken, setResumeFlightToken] = useState<number>(0);
  
  // Diagnostic tracking for Teacher PBD
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const sifirAnswerCountRef = useRef<Record<number, { correct: number; total: number }>>({});

  // Math Question & History
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const recentQuestionsRef = useRef<string[]>([]);

  // Modals & Pause
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showChart, setShowChart] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(sound.isMuted);

  // Teacher Protected Portal Modals
  const [showTeacherAuth, setShowTeacherAuth] = useState<boolean>(false);
  const [showTeacherDashboard, setShowTeacherDashboard] = useState<boolean>(false);

  // Leaderboard data
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [isLeaderboardLoading, setIsLeaderboardLoading] = useState<boolean>(false);

  // Canvas flap ref
  const triggerFlapRef = useRef<(() => void) | null>(null);

  const refreshLeaderboard = async () => {
    setIsLeaderboardLoading(true);
    try {
      const cloudData = await fetchCloudLeaderboard();
      setLeaderboardEntries(cloudData);
    } catch {
      setLeaderboardEntries(getLocalLeaderboard());
    } finally {
      setIsLeaderboardLoading(false);
    }
  };

  // Load initial leaderboard immediately from local cache, then sync from Cloud
  useEffect(() => {
    setLeaderboardEntries(getLocalLeaderboard());
    refreshLeaderboard();
  }, []);

  // Save changes to player name and skin
  const handlePlayerNameChange = (name: string) => {
    setPlayerName(name);
    saveLastPlayerName(name);
  };

  const handleSelectSkin = (skin: BirdSkinId) => {
    setSelectedSkin(skin);
    saveLastSkin(skin);
  };

  const handleSelectDifficulty = (mode: DifficultyMode) => {
    setDifficulty(mode);
    saveLastDifficulty(mode);
  };

  // Keyboard navigation & controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (gameState === 'PLAYING' && !isPaused) {
          triggerFlapRef.current?.();
        }
      } else if (e.code === 'KeyP') {
        if (gameState === 'PLAYING') {
          setIsPaused((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, isPaused]);

  // Start new game
  const handleStartGame = () => {
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setLives(maxLives);
    setTotalAnswered(0);
    setFlightStars(0);
    setFlightProgress(0);
    setMistakes([]);
    sifirAnswerCountRef.current = {};
    setResumeFlightToken((prev) => prev + 1);
    recentQuestionsRef.current = [];
    setIsPaused(false);
    setGameState('PLAYING');
  };

  // When bird reaches the Math Gate
  const handleReachGate = useCallback(() => {
    if (gameState !== 'PLAYING') return;

    const newQuestion = generateQuestion(selectedSifir, recentQuestionsRef.current, difficulty);
    recentQuestionsRef.current.push(`${newQuestion.num1}x${newQuestion.num2}`);
    if (recentQuestionsRef.current.length > 8) {
      recentQuestionsRef.current.shift();
    }

    setCurrentQuestion(newQuestion);
    setGameState('QUESTION_PAUSE');
  }, [gameState, selectedSifir, difficulty]);

  // Trigger game over helper
  const triggerGameOver = (currentMistakes: MistakeRecord[], currentAnswered: number) => {
    let sifirChoiceStr = 'Campuran';
    if (Array.isArray(selectedSifir)) {
      sifirChoiceStr = `Sifir ${selectedSifir.join(', ')}`;
    } else if (selectedSifir !== 'all') {
      sifirChoiceStr = `Sifir ${selectedSifir}`;
    }

    const updated = saveScore(
      playerName,
      sifirChoiceStr,
      score,
      maxStreak,
      selectedSkin,
      difficulty
    );
    setLeaderboardEntries(updated);

    const computedMastery: SifirMasteryStat[] = Object.keys(sifirAnswerCountRef.current).map((key) => {
      const sifirNum = parseInt(key, 10);
      const data = sifirAnswerCountRef.current[sifirNum];
      const percentage = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
      return {
        sifir: sifirNum,
        correct: data.correct,
        total: data.total,
        percentage,
      };
    }).sort((a, b) => a.sifir - b.sifir);

    saveStudentSession(
      playerName,
      sifirChoiceStr,
      score,
      currentAnswered,
      maxStreak,
      currentMistakes,
      computedMastery,
      difficulty
    );

    setGameState('GAME_OVER');
    setCurrentQuestion(null);
  };

  // Obstacle Collision in Mencabar Mode: Subtract 1 life
  const handleHitObstacle = useCallback(() => {
    if (gameState !== 'PLAYING' || difficulty !== 'mencabar') return;

    setStreak(0);
    const newLives = lives - 1;
    setLives(newLives);

    if (newLives <= 0) {
      triggerGameOver(mistakes, totalAnswered);
    }
  }, [gameState, difficulty, lives, mistakes, totalAnswered, playerName, selectedSifir, score, maxStreak, selectedSkin]);

  // Handle Question Answer
  const handleAnswer = (selectedOption: number, isCorrect: boolean, reason?: 'wrong_answer' | 'timeout') => {
    const updatedAnswered = totalAnswered + 1;
    setTotalAnswered(updatedAnswered);

    let currentMistakes = mistakes;
    if (currentQuestion) {
      const s = currentQuestion.sifir;
      if (!sifirAnswerCountRef.current[s]) {
        sifirAnswerCountRef.current[s] = { correct: 0, total: 0 };
      }
      sifirAnswerCountRef.current[s].total += 1;

      if (isCorrect) {
        sifirAnswerCountRef.current[s].correct += 1;
      } else {
        const newMistake: MistakeRecord = {
          id: `mistake_${Date.now()}`,
          num1: currentQuestion.num1,
          num2: currentQuestion.num2,
          correctAnswer: currentQuestion.answer,
          studentAnswer: selectedOption,
          sifir: currentQuestion.sifir,
          timestamp: Date.now(),
          reason: reason || 'wrong_answer',
        };
        currentMistakes = [newMistake, ...mistakes];
        setMistakes(currentMistakes);
      }
    }

    if (isCorrect) {
      sound.playCorrect();
      // Pakej C: Streak combo bonus points in Mencabar mode
      const pointsEarned = difficulty === 'mencabar' && streak >= 3 ? 2 : 1;
      const newScore = score + pointsEarned;
      const newStreak = streak + 1;
      setScore(newScore);
      setStreak(newStreak);
      if (newStreak > maxStreak) {
        setMaxStreak(newStreak);
      }

      if (newStreak > 1 && newStreak % 3 === 0) {
        sound.playStreak();
      }

      if (typeof (window as unknown as { __flappyTriggerCelebration?: () => void }).__flappyTriggerCelebration === 'function') {
        (window as unknown as { __flappyTriggerCelebration?: () => void }).__flappyTriggerCelebration?.();
      }

      setGameState('PLAYING');
      setCurrentQuestion(null);
      setResumeFlightToken((prev) => prev + 1);
    } else {
      sound.playWrong();
      const newLives = lives - 1;
      setLives(newLives);
      setStreak(0);

      if (typeof (window as unknown as { __flappyTriggerMistake?: () => void }).__flappyTriggerMistake === 'function') {
        (window as unknown as { __flappyTriggerMistake?: () => void }).__flappyTriggerMistake?.();
      }

      if (newLives <= 0) {
        triggerGameOver(currentMistakes, updatedAnswered);
      } else {
        setGameState('PLAYING');
        setCurrentQuestion(null);
        setResumeFlightToken((prev) => prev + 1);
      }
    }
  };

  const handleToggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const handleClearLeaderboard = () => {
    clearLeaderboard();
    setLeaderboardEntries([]);
  };

  // Human-readable sifir label for HUD
  let sifirLabel = 'Campuran (1-12)';
  if (Array.isArray(selectedSifir)) {
    sifirLabel = `Sifir (${selectedSifir.join(', ')})`;
  } else if (selectedSifir !== 'all') {
    sifirLabel = `Sifir ${selectedSifir}`;
  }

  // Calculate mastery statistics for Teacher PBD tab
  const masteryStats: SifirMasteryStat[] = Object.keys(sifirAnswerCountRef.current).map((key) => {
    const sifirNum = parseInt(key, 10);
    const data = sifirAnswerCountRef.current[sifirNum];
    const percentage = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
    return {
      sifir: sifirNum,
      correct: data.correct,
      total: data.total,
      percentage,
    };
  }).sort((a, b) => a.sifir - b.sifir);

  const currentStats: GameStats = {
    score,
    streak,
    maxStreak,
    lives,
    totalAnswered,
    correctAnswers: score,
    sifirChoice: selectedSifir,
    flightStars,
    difficulty,
    mistakes,
    masteryStats,
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-900 flex items-center justify-center select-none font-['Nunito',sans-serif]">
      
      {/* Game Window Container (Landscape optimized 16:9 / responsive) */}
      <div className="relative w-full h-full max-w-[1440px] max-h-[900px] overflow-hidden bg-sky-200 shadow-2xl flex flex-col sm:rounded-3xl border-0 sm:border-8 border-amber-400">
        
        {/* Core Canvas Flappy Engine */}
        <FlappyCanvas
          gameState={gameState}
          skinId={selectedSkin}
          onReachGate={handleReachGate}
          triggerFlapRef={triggerFlapRef}
          isPaused={isPaused}
          score={score}
          onCollectStar={() => setFlightStars((prev) => prev + 1)}
          onProgressChange={setFlightProgress}
          resumeFlightToken={resumeFlightToken}
          difficulty={difficulty}
          onHitObstacle={handleHitObstacle}
        />

        {/* Start Menu Overlay */}
        {gameState === 'START_MENU' && (
          <StartMenu
            playerName={playerName}
            onPlayerNameChange={handlePlayerNameChange}
            selectedSifir={selectedSifir}
            onSelectSifir={setSelectedSifir}
            selectedSkin={selectedSkin}
            onSelectSkin={handleSelectSkin}
            difficulty={difficulty}
            onSelectDifficulty={handleSelectDifficulty}
            onStartGame={handleStartGame}
            onOpenLeaderboard={() => {
              refreshLeaderboard();
              setShowLeaderboard(true);
            }}
            onOpenChart={() => setShowChart(true)}
            onOpenTeacherPortal={() => setShowTeacherAuth(true)}
            isMuted={isMuted}
            onToggleSound={handleToggleSound}
          />
        )}

        {/* In-Game Heads-Up Display (Lives, Score, Streak, Jump Button, Difficulty) */}
        {(gameState === 'PLAYING' || gameState === 'QUESTION_PAUSE') && (
          <GameHUD
            score={score}
            lives={lives}
            maxLives={maxLives}
            streak={streak}
            sifirLabel={sifirLabel}
            difficulty={difficulty}
            isPaused={isPaused}
            onTogglePause={() => setIsPaused((prev) => !prev)}
            onQuitToMenu={() => {
              sound.playClick();
              setGameState('START_MENU');
            }}
            onFlap={() => triggerFlapRef.current?.()}
            isMuted={isMuted}
            onToggleSound={handleToggleSound}
            flightProgress={flightProgress}
            flightStars={flightStars}
          />
        )}

        {/* Pause Overlay */}
        {isPaused && gameState === 'PLAYING' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white/95 rounded-3xl p-6 sm:p-8 text-center border-4 border-amber-300 shadow-2xl">
              <h2 className="text-3xl font-black text-slate-800 mb-2 font-['Fredoka',sans-serif]">
                PERMAINAN DIJEDA
              </h2>
              <p className="text-slate-600 text-sm font-semibold mb-6">
                Berehat sebentar sebelum meneruskan cabaran!
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black text-base flex items-center gap-2 cursor-pointer shadow-lg active:scale-95"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>SAMBUNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(false);
                    setGameState('START_MENU');
                  }}
                  className="px-5 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-2xl font-bold text-sm cursor-pointer"
                >
                  Keluar ke Menu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question Modal with Dynamic Timer (Pakej B + C) */}
        {gameState === 'QUESTION_PAUSE' && currentQuestion && (
          <QuestionModal
            question={currentQuestion}
            onAnswer={handleAnswer}
            streak={streak}
            difficulty={difficulty}
          />
        )}

        {/* Game Over Modal with PBD Diagnostic Analysis & Top 3 Podium */}
        {gameState === 'GAME_OVER' && (
          <GameOverModal
            stats={currentStats}
            playerName={playerName}
            onPlayAgain={handleStartGame}
            onBackToMenu={() => setGameState('START_MENU')}
            onOpenLeaderboard={() => {
              refreshLeaderboard();
              setShowLeaderboard(true);
            }}
            leaderboardEntries={leaderboardEntries}
            skinId={selectedSkin}
          />
        )}

        {/* Leaderboard Modal */}
        {showLeaderboard && (
          <LeaderboardModal
            entries={leaderboardEntries}
            onClose={() => setShowLeaderboard(false)}
            onClear={handleClearLeaderboard}
            onRefresh={refreshLeaderboard}
            isLoading={isLeaderboardLoading}
          />
        )}

        {/* Jadual Sifir Modal */}
        {showChart && (
          <SifirChartModal
            initialSifir={typeof selectedSifir === 'number' ? selectedSifir : 2}
            onClose={() => setShowChart(false)}
          />
        )}

        {/* Teacher Password Auth Modal */}
        {showTeacherAuth && (
          <TeacherAuthModal
            isOpen={showTeacherAuth}
            onSuccess={() => {
              setShowTeacherAuth(false);
              setShowTeacherDashboard(true);
            }}
            onClose={() => setShowTeacherAuth(false)}
          />
        )}

        {/* Teacher Admin Dashboard Modal */}
        {showTeacherDashboard && (
          <TeacherDashboardModal
            isOpen={showTeacherDashboard}
            onClose={() => setShowTeacherDashboard(false)}
          />
        )}

      </div>
    </div>
  );
}
