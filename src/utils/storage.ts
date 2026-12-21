import { 
  LeaderboardEntry, 
  BirdSkinId, 
  StudentSessionRecord, 
  MistakeRecord, 
  SifirMasteryStat, 
  DifficultyMode 
} from '../types/game';
import { db } from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  deleteDoc 
} from 'firebase/firestore';

const LEADERBOARD_KEY = 'flappy_sifir_leaderboard_v1';
const PLAYER_NAME_KEY = 'flappy_sifir_player_name';
const BIRD_SKIN_KEY = 'flappy_sifir_bird_skin';
const TEACHER_PIN_KEY = 'flappy_sifir_teacher_pin';
const TEACHER_STUDENT_SESSIONS_KEY = 'flappy_sifir_teacher_sessions_v1';
const DIFFICULTY_KEY = 'flappy_sifir_difficulty';

const DEFAULT_TEACHER_PIN = '1234';

// Seed default initial leaderboard with friendly peer names
const INITIAL_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'seed-1',
    playerName: 'Afiq 3 Amanah',
    sifirChoice: 'Sifir 3',
    correctAnswers: 15,
    maxStreak: 8,
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    dateFormatted: 'Hari ini',
    skinId: 'yellow',
    difficulty: 'santai',
  },
  {
    id: 'seed-2',
    playerName: 'Siti 2 Bestari',
    sifirChoice: 'Sifir 5',
    correctAnswers: 12,
    maxStreak: 6,
    timestamp: Date.now() - 1000 * 60 * 60 * 5,
    dateFormatted: 'Hari ini',
    skinId: 'pink',
    difficulty: 'mencabar',
  },
  {
    id: 'seed-3',
    playerName: 'Rayyan 2 Cemerlang',
    sifirChoice: 'Campuran',
    correctAnswers: 10,
    maxStreak: 5,
    timestamp: Date.now() - 1000 * 60 * 60 * 24,
    dateFormatted: 'Semalam',
    skinId: 'blue',
    difficulty: 'mencabar',
  },
  {
    id: 'seed-4',
    playerName: 'Mei Ling 3 Dinamik',
    sifirChoice: 'Sifir 4',
    correctAnswers: 8,
    maxStreak: 4,
    timestamp: Date.now() - 1000 * 60 * 60 * 26,
    dateFormatted: 'Semalam',
    skinId: 'green',
    difficulty: 'santai',
  },
];

// Initial seeded student assessment records for teacher dashboard
const INITIAL_STUDENT_SESSIONS: StudentSessionRecord[] = [
  {
    id: 'session-seed-1',
    playerName: 'Afiq 3 Amanah',
    sifirChoice: 'Sifir 3',
    score: 15,
    totalAnswered: 16,
    accuracy: 94,
    maxStreak: 8,
    difficulty: 'santai',
    tpLevel: 'TP6',
    tpDescription: 'Cemerlang & Amat Menguasai',
    mistakes: [
      {
        id: 'm1',
        num1: 3,
        num2: 9,
        correctAnswer: 27,
        studentAnswer: 24,
        sifir: 3,
        timestamp: Date.now() - 1000 * 60 * 60 * 2,
      },
    ],
    masteryStats: [{ sifir: 3, correct: 15, total: 16, percentage: 94 }],
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    dateFormatted: 'Hari ini, 10:15 AM',
  },
  {
    id: 'session-seed-2',
    playerName: 'Siti 2 Bestari',
    sifirChoice: 'Sifir 5',
    score: 12,
    totalAnswered: 14,
    accuracy: 86,
    maxStreak: 6,
    difficulty: 'mencabar',
    tpLevel: 'TP5',
    tpDescription: 'Sangat Baik & Mahir',
    mistakes: [
      {
        id: 'm2',
        num1: 5,
        num2: 8,
        correctAnswer: 40,
        studentAnswer: 35,
        sifir: 5,
        timestamp: Date.now() - 1000 * 60 * 60 * 5,
      },
      {
        id: 'm3',
        num1: 5,
        num2: 12,
        correctAnswer: 60,
        studentAnswer: 55,
        sifir: 5,
        timestamp: Date.now() - 1000 * 60 * 60 * 5,
      },
    ],
    masteryStats: [{ sifir: 5, correct: 12, total: 14, percentage: 86 }],
    timestamp: Date.now() - 1000 * 60 * 60 * 5,
    dateFormatted: 'Hari ini, 09:30 AM',
  },
  {
    id: 'session-seed-3',
    playerName: 'Rayyan 2 Cemerlang',
    sifirChoice: 'Sifir 2, 3, 5',
    score: 10,
    totalAnswered: 15,
    accuracy: 67,
    maxStreak: 5,
    difficulty: 'mencabar',
    tpLevel: 'TP3',
    tpDescription: 'Mencapai Tahap Minimum (Perlu Bimbingan)',
    mistakes: [
      {
        id: 'm4',
        num1: 3,
        num2: 7,
        correctAnswer: 21,
        studentAnswer: 24,
        sifir: 3,
        timestamp: Date.now() - 1000 * 60 * 60 * 24,
      },
      {
        id: 'm5',
        num1: 5,
        num2: 9,
        correctAnswer: 45,
        studentAnswer: 40,
        sifir: 5,
        timestamp: Date.now() - 1000 * 60 * 60 * 24,
      },
      {
        id: 'm6',
        num1: 3,
        num2: 8,
        correctAnswer: 24,
        studentAnswer: 21,
        sifir: 3,
        timestamp: Date.now() - 1000 * 60 * 60 * 24,
      },
    ],
    masteryStats: [
      { sifir: 2, correct: 4, total: 4, percentage: 100 },
      { sifir: 3, correct: 3, total: 6, percentage: 50 },
      { sifir: 5, correct: 3, total: 5, percentage: 60 },
    ],
    timestamp: Date.now() - 1000 * 60 * 60 * 24,
    dateFormatted: 'Semalam, 02:45 PM',
  },
  {
    id: 'session-seed-4',
    playerName: 'Mei Ling 3 Dinamik',
    sifirChoice: 'Sifir 4',
    score: 8,
    totalAnswered: 10,
    accuracy: 80,
    maxStreak: 4,
    difficulty: 'santai',
    tpLevel: 'TP4',
    tpDescription: 'Tahap Memuaskan',
    mistakes: [
      {
        id: 'm7',
        num1: 4,
        num2: 6,
        correctAnswer: 24,
        studentAnswer: 28,
        sifir: 4,
        timestamp: Date.now() - 1000 * 60 * 60 * 26,
      },
      {
        id: 'm8',
        num1: 4,
        num2: 9,
        correctAnswer: 36,
        studentAnswer: 32,
        sifir: 4,
        timestamp: Date.now() - 1000 * 60 * 60 * 26,
      },
    ],
    masteryStats: [{ sifir: 4, correct: 8, total: 10, percentage: 80 }],
    timestamp: Date.now() - 1000 * 60 * 60 * 26,
    dateFormatted: 'Semalam, 11:20 AM',
  },
];

// Helper to sanitize alphanumeric IDs for Firestore rules: '^[a-zA-Z0-9_\-]+$'
function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '_');
}

// -------------------------------------------------------------
// LEADERBOARD (Synced with Cloud Firestore & fallback localStorage)
// -------------------------------------------------------------
export function getLocalLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(INITIAL_ENTRIES));
      return INITIAL_ENTRIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.sort((a, b) => b.correctAnswers - a.correctAnswers);
    }
    return INITIAL_ENTRIES;
  } catch {
    return INITIAL_ENTRIES;
  }
}

export async function fetchCloudLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const leaderboardCol = collection(db, 'leaderboard');
    const q = query(leaderboardCol, orderBy('correctAnswers', 'desc'), limit(50));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const cloudEntries: LeaderboardEntry[] = [];
      snapshot.forEach((d) => {
        const data = d.data() as LeaderboardEntry;
        cloudEntries.push(data);
      });

      // Update local cache
      try {
        localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(cloudEntries));
      } catch {
        // ignore
      }
      return cloudEntries;
    }

    const wasCleared = localStorage.getItem('flappy_leaderboard_cleared') === 'true';
    if (wasCleared) {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify([]));
      return [];
    }

    // If cloud collection is completely empty and never cleared, populate seed entries to Cloud
    for (const seed of INITIAL_ENTRIES) {
      try {
        await setDoc(doc(db, 'leaderboard', sanitizeId(seed.id)), seed);
      } catch {
        // ignore
      }
    }
    return getLocalLeaderboard();
  } catch (error) {
    console.warn('Error fetching cloud leaderboard, falling back to local:', error);
    return getLocalLeaderboard();
  }
}

export function saveScore(
  playerName: string,
  sifirChoice: string,
  correctAnswers: number,
  maxStreak: number,
  skinId: BirdSkinId = 'yellow',
  difficulty: DifficultyMode = 'santai'
): LeaderboardEntry[] {
  const current = getLocalLeaderboard();
  
  const now = new Date();
  const dateFormatted = `${now.getDate()}/${now.getMonth() + 1} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const rawId = `score_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const cleanId = sanitizeId(rawId);

  const newEntry: LeaderboardEntry = {
    id: cleanId,
    playerName: (playerName.trim() || 'Murid Pintar').substring(0, 50),
    sifirChoice: sifirChoice.substring(0, 45),
    correctAnswers,
    maxStreak,
    timestamp: Date.now(),
    dateFormatted,
    skinId,
    difficulty,
  };

  const updated = [...current, newEntry]
    .sort((a, b) => b.correctAnswers - a.correctAnswers)
    .slice(0, 50);

  // 1. Save to local storage for instant offline resilience
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save score to localStorage', e);
  }

  // 2. Sync to Cloud Firestore so other devices see it immediately!
  setDoc(doc(db, 'leaderboard', cleanId), newEntry).catch((err) => {
    console.warn('Cloud leaderboard sync failed (offline or network):', err);
  });

  return updated;
}

export async function clearLeaderboard(): Promise<void> {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify([]));
    localStorage.setItem('flappy_leaderboard_cleared', 'true');
  } catch (e) {
    console.error('Failed to clear leaderboard', e);
  }

  // Clear cloud documents
  try {
    const leaderboardCol = collection(db, 'leaderboard');
    const snapshot = await getDocs(leaderboardCol);
    const deletePromises = snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref));
    await Promise.all(deletePromises);
  } catch (err) {
    console.warn('Failed to clear cloud leaderboard:', err);
  }
}

// -------------------------------------------------------------
// TEACHER PASSWORD / PIN MANAGEMENT
// -------------------------------------------------------------
export function getTeacherPin(): string {
  try {
    return localStorage.getItem(TEACHER_PIN_KEY) || DEFAULT_TEACHER_PIN;
  } catch {
    return DEFAULT_TEACHER_PIN;
  }
}

export function saveTeacherPin(newPin: string): boolean {
  try {
    if (!newPin || newPin.trim().length < 4) return false;
    localStorage.setItem(TEACHER_PIN_KEY, newPin.trim());
    return true;
  } catch {
    return false;
  }
}

export function verifyTeacherPin(inputPin: string): boolean {
  const currentPin = getTeacherPin();
  return inputPin.trim() === currentPin.trim();
}

// -------------------------------------------------------------
// TEACHER STUDENT SESSIONS & PBD PERFORMANCE STORAGE
// -------------------------------------------------------------
export function getLocalStudentSessions(): StudentSessionRecord[] {
  try {
    const raw = localStorage.getItem(TEACHER_STUDENT_SESSIONS_KEY);
    const wasCleared = localStorage.getItem('flappy_teacher_cleared') === 'true';

    if (!raw) {
      if (wasCleared) {
        return [];
      }
      localStorage.setItem(TEACHER_STUDENT_SESSIONS_KEY, JSON.stringify(INITIAL_STUDENT_SESSIONS));
      return INITIAL_STUDENT_SESSIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.sort((a, b) => b.timestamp - a.timestamp);
    }
    return wasCleared ? [] : INITIAL_STUDENT_SESSIONS;
  } catch {
    return [];
  }
}

export const getStudentSessions = getLocalStudentSessions;

export async function fetchCloudStudentSessions(): Promise<StudentSessionRecord[]> {
  try {
    const sessionsCol = collection(db, 'student_sessions');
    const q = query(sessionsCol, orderBy('timestamp', 'desc'), limit(100));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const cloudSessions: StudentSessionRecord[] = [];
      snapshot.forEach((d) => {
        cloudSessions.push(d.data() as StudentSessionRecord);
      });

      try {
        localStorage.setItem(TEACHER_STUDENT_SESSIONS_KEY, JSON.stringify(cloudSessions));
      } catch {
        // ignore
      }
      return cloudSessions;
    }

    // If Cloud collection is empty and teacher has cleared or initialized
    const wasCleared = localStorage.getItem('flappy_teacher_cleared') === 'true';
    if (wasCleared) {
      localStorage.setItem(TEACHER_STUDENT_SESSIONS_KEY, JSON.stringify([]));
      return [];
    }

    return getLocalStudentSessions();
  } catch (error) {
    console.warn('Error fetching cloud student sessions:', error);
    return getLocalStudentSessions();
  }
}

export function saveStudentSession(
  playerName: string,
  sifirChoice: string,
  score: number,
  totalAnswered: number,
  maxStreak: number,
  mistakes: MistakeRecord[],
  masteryStats: SifirMasteryStat[],
  difficulty: DifficultyMode = 'santai'
): StudentSessionRecord[] {
  const accuracy = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;

  // Compute Tahap Penguasaan (TP) KSSR KPM
  let tpLevel = 'TP3';
  let tpDescription = 'Mencapai Tahap Minimum';
  if (accuracy >= 90 && score >= 10) {
    tpLevel = 'TP6';
    tpDescription = 'Cemerlang & Amat Menguasai';
  } else if (accuracy >= 80) {
    tpLevel = 'TP5';
    tpDescription = 'Sangat Baik & Mahir';
  } else if (accuracy >= 70) {
    tpLevel = 'TP4';
    tpDescription = 'Tahap Memuaskan';
  } else if (accuracy >= 50) {
    tpLevel = 'TP3';
    tpDescription = 'Tahap Minimum (Perlu Bimbingan)';
  } else if (accuracy >= 30) {
    tpLevel = 'TP2';
    tpDescription = 'Tahap Asas (Perlu Pemulihan)';
  } else {
    tpLevel = 'TP1';
    tpDescription = 'Tahu Mengenal Sifir Asas';
  }

  const now = new Date();
  const dateFormatted = `${now.toLocaleDateString('ms-MY')}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const rawId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const cleanId = sanitizeId(rawId);

  const newSession: StudentSessionRecord = {
    id: cleanId,
    playerName: (playerName.trim() || 'Murid Tanpa Nama').substring(0, 50),
    sifirChoice: sifirChoice.substring(0, 45),
    score,
    totalAnswered,
    accuracy,
    maxStreak,
    difficulty,
    tpLevel,
    tpDescription,
    mistakes,
    masteryStats,
    timestamp: Date.now(),
    dateFormatted,
  };

  const current = getLocalStudentSessions();
  const updated = [newSession, ...current].slice(0, 100);

  try {
    localStorage.setItem(TEACHER_STUDENT_SESSIONS_KEY, JSON.stringify(updated));
    localStorage.removeItem('flappy_teacher_cleared');
  } catch (e) {
    console.error('Failed to save student session to localStorage', e);
  }

  // Sync to Cloud Firestore
  setDoc(doc(db, 'student_sessions', cleanId), newSession).catch((err) => {
    console.warn('Failed to sync student session to cloud:', err);
  });

  return updated;
}

// Delete an individual student session (Local + Cloud Firestore)
export async function deleteStudentSession(sessionId: string): Promise<StudentSessionRecord[]> {
  const current = getLocalStudentSessions();
  const updated = current.filter((s) => s.id !== sessionId);

  try {
    localStorage.setItem(TEACHER_STUDENT_SESSIONS_KEY, JSON.stringify(updated));
    if (updated.length === 0) {
      localStorage.setItem('flappy_teacher_cleared', 'true');
    }
  } catch (e) {
    console.error('Failed to update localStorage after session delete', e);
  }

  // Delete from Cloud Firestore
  try {
    await deleteDoc(doc(db, 'student_sessions', sanitizeId(sessionId)));
  } catch (err) {
    console.warn('Failed to delete student session from cloud:', err);
  }

  return updated;
}

// Delete all student sessions (Local + Cloud Firestore)
export async function clearAllStudentSessions(): Promise<void> {
  try {
    localStorage.setItem(TEACHER_STUDENT_SESSIONS_KEY, JSON.stringify([]));
    localStorage.setItem('flappy_teacher_cleared', 'true');
  } catch (e) {
    console.error('Failed to clear student sessions in localStorage', e);
  }

  // Delete all from Cloud Firestore
  try {
    const sessionsCol = collection(db, 'student_sessions');
    const snapshot = await getDocs(sessionsCol);
    const deletePromises = snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref));
    await Promise.all(deletePromises);
  } catch (err) {
    console.warn('Failed to clear student sessions from cloud:', err);
  }
}

export const clearStudentSessions = clearAllStudentSessions;

// -------------------------------------------------------------
// DIFFICULTY SETTINGS
// -------------------------------------------------------------
export function getLastDifficulty(): DifficultyMode {
  try {
    return (localStorage.getItem(DIFFICULTY_KEY) as DifficultyMode) || 'santai';
  } catch {
    return 'santai';
  }
}

export function saveLastDifficulty(diff: DifficultyMode): void {
  try {
    localStorage.setItem(DIFFICULTY_KEY, diff);
  } catch {
    // ignore
  }
}

// -------------------------------------------------------------
// PLAYER & SKIN SETTINGS
// -------------------------------------------------------------
export function getLastPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || 'Ali 2 Gemilang';
  } catch {
    return 'Ali 2 Gemilang';
  }
}

export function saveLastPlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name);
  } catch {
    // ignore
  }
}

export function getLastSkin(): BirdSkinId {
  try {
    return (localStorage.getItem(BIRD_SKIN_KEY) as BirdSkinId) || 'yellow';
  } catch {
    return 'yellow';
  }
}

export function saveLastSkin(skin: BirdSkinId): void {
  try {
    localStorage.setItem(BIRD_SKIN_KEY, skin);
  } catch {
    // ignore
  }
}
