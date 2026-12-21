import { Question } from '../types/game';

/**
 * Generates multiplication questions for Tahap 1 & 2 (Sifir 1 hingga 12).
 * Supports:
 * - Single number (e.g. 3)
 * - Array of numbers (e.g. [2, 3, 5] from custom selection)
 * - 'all' (All mixed 1 to 12)
 * - Enhanced Pakej B + C smart distractors in 'mencabar' mode.
 */
export function generateQuestion(
  sifirChoice: number | 'all' | number[],
  previousQuestions: string[] = [],
  difficulty: 'santai' | 'mencabar' = 'santai'
): Question {
  let table: number;

  if (Array.isArray(sifirChoice)) {
    if (sifirChoice.length === 0) {
      table = 2; // fallback
    } else {
      table = sifirChoice[Math.floor(Math.random() * sifirChoice.length)];
    }
  } else if (sifirChoice === 'all') {
    const tables = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 12];
    table = tables[Math.floor(Math.random() * tables.length)];
  } else {
    table = sifirChoice;
  }

  // Multiplier between 1 and 12
  let multiplier: number = Math.floor(Math.random() * 12) + 1;
  let attempts = 0;
  while (previousQuestions.includes(`${table}x${multiplier}`) && attempts < 10) {
    multiplier = Math.floor(Math.random() * 12) + 1;
    attempts++;
  }

  const answer = table * multiplier;
  const optionsSet = new Set<number>();
  optionsSet.add(answer);

  // Distractor strategies:
  const candidateDistractors: number[] = [];

  if (difficulty === 'mencabar') {
    // ==============================================================
    // PAKEJ B: SMART DISTRACTORS (Menguji ketelitian & daya ingatan)
    // ==============================================================
    
    // 1. Adjacent Multiples (Very tempting: e.g. 7x8=56, distractor 7x7=49, 7x9=63)
    if (multiplier > 1) candidateDistractors.push(table * (multiplier - 1));
    if (multiplier < 12) candidateDistractors.push(table * (multiplier + 1));
    if (multiplier > 2) candidateDistractors.push(table * (multiplier - 2));
    if (multiplier < 11) candidateDistractors.push(table * (multiplier + 2));

    // 2. Neighboring Table Multiples (e.g. 6x8=48, 8x8=64 for 7x8)
    if (table > 1) candidateDistractors.push((table - 1) * multiplier);
    if (table < 12) candidateDistractors.push((table + 1) * multiplier);

    // 3. Reversed Digits (e.g. 24 -> 42, 54 -> 45, 63 -> 36, 18 -> 81)
    if (answer >= 10 && answer < 100) {
      const reversed = parseInt(answer.toString().split('').reverse().join(''), 10);
      if (reversed !== answer && reversed > 0 && reversed <= 144) {
        candidateDistractors.push(reversed);
      }
    }

    // 4. Close off-by-one or off-by-two that look authentic
    candidateDistractors.push(answer + 1);
    if (answer - 1 > 0) candidateDistractors.push(answer - 1);
    candidateDistractors.push(answer + 2);
    if (answer - 2 > 0) candidateDistractors.push(answer - 2);

    // 5. Classic kid confusion (Addition instead of Multiplication: a + b)
    const sumMistake = table + multiplier;
    if (sumMistake !== answer && sumMistake > 0) {
      candidateDistractors.push(sumMistake);
    }
  } else {
    // Mod Santai Standard Distractors
    if (multiplier > 1) candidateDistractors.push(table * (multiplier - 1));
    if (multiplier < 12) candidateDistractors.push(table * (multiplier + 1));
    
    const sumMistake = table + multiplier;
    if (sumMistake !== answer && sumMistake > 0) {
      candidateDistractors.push(sumMistake);
    }

    candidateDistractors.push(answer + 1);
    if (answer - 1 > 0) candidateDistractors.push(answer - 1);
    candidateDistractors.push(answer + 2);
    if (answer - 2 > 0) candidateDistractors.push(answer - 2);
  }

  // Shuffle candidates and pick 3 unique distractors
  const shuffledCandidates = candidateDistractors
    .filter(val => val > 0 && val !== answer)
    .sort(() => Math.random() - 0.5);

  for (const candidate of shuffledCandidates) {
    optionsSet.add(candidate);
    if (optionsSet.size >= 4) break;
  }

  // Fallback if needed
  let delta = 1;
  while (optionsSet.size < 4) {
    const fallback = answer + delta;
    if (fallback > 0) optionsSet.add(fallback);
    delta = delta > 0 ? -delta : -delta + 1;
  }

  const options = Array.from(optionsSet).sort(() => Math.random() - 0.5);

  return {
    id: `${table}x${multiplier}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    num1: table,
    num2: multiplier,
    answer,
    options,
    sifir: table,
  };
}
