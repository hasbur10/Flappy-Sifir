export type GameState = 
  | 'START_MENU' 
  | 'PLAYING' 
  | 'QUESTION_PAUSE' 
  | 'GAME_OVER' 
  | 'LEADERBOARD';

export type BirdSkinId = 'yellow' | 'blue' | 'pink' | 'green';

export type DifficultyMode = 'santai' | 'mencabar';

export interface BirdSkin {
  id: BirdSkinId;
  name: string;
  bodyColor: string;
  bellyColor: string;
  wingColor: string;
  beakColor: string;
  emoji: string;
}

export interface Question {
  id: string;
  num1: number; // e.g. 4
  num2: number; // e.g. 3
  answer: number; // 12
  options: number[]; // e.g. [12, 11, 14, 16]
  sifir: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  sifirChoice: string; // e.g. "Sifir 3" or "Campuran" or "Sifir [2, 3, 5]"
  correctAnswers: number;
  maxStreak: number;
  timestamp: number;
  dateFormatted: string;
  skinId?: BirdSkinId;
  difficulty?: DifficultyMode;
}

export interface MistakeRecord {
  id: string;
  num1: number;
  num2: number;
  correctAnswer: number;
  studentAnswer: number;
  sifir: number;
  timestamp: number;
  reason?: 'wrong_answer' | 'timeout' | 'obstacle_collision';
}

export interface SifirMasteryStat {
  sifir: number;
  correct: number;
  total: number;
  percentage: number;
}

export interface GameStats {
  score: number;
  streak: number;
  maxStreak: number;
  lives: number;
  totalAnswered: number;
  correctAnswers: number;
  sifirChoice: number | 'all' | number[];
  flightStars: number;
  difficulty: DifficultyMode;
  mistakes: MistakeRecord[];
  masteryStats: SifirMasteryStat[];
  gameOverReason?: 'no_lives' | 'timeout' | 'obstacle_hit';
}

// Student Assessment Session for Teacher Admin Portal
export interface StudentSessionRecord {
  id: string;
  playerName: string;
  sifirChoice: string;
  score: number;
  totalAnswered: number;
  accuracy: number;
  maxStreak: number;
  difficulty: DifficultyMode;
  tpLevel: string; // e.g. "TP3", "TP4", "TP5", "TP6"
  tpDescription: string;
  mistakes: MistakeRecord[];
  masteryStats: SifirMasteryStat[];
  timestamp: number;
  dateFormatted: string;
}
