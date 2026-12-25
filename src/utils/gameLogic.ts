import type { VocabEntry } from '../types/game';

export const SESSION_LENGTH = 10;
export const STARTING_SCORE = 100;
export const POINTS_CORRECT = 10;
export const POINTS_INCORRECT = 2;
export const POINTS_HINT = 1;
export const MAX_HINTS = 3;

/**
 * Selects up to `count` unique random vocabulary entries without duplicates
 * using a Fisher-Yates shuffle.
 */
export function pickSessionWords(
  pool: VocabEntry[],
  count: number = SESSION_LENGTH
): VocabEntry[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

/**
 * Determines the initial revealed letter positions:
 * - Words with 5 letters or fewer: exactly 2 random positions (capped below word length).
 * - Words longer than 5 letters: exactly 3 random positions.
 */
export function getInitialRevealedIndices(word: string): number[] {
  const length = word.length;
  const targetRevealCount = length <= 5 ? 2 : 3;
  const revealCount = Math.min(targetRevealCount, Math.max(1, length - 1));

  const indices = Array.from({ length }, (_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, revealCount).sort((a, b) => a - b);
}

/**
 * Finds the next hidden letter index scanning strictly from left to right.
 * Returns null when every position is already revealed.
 */
export function getNextHintIndex(
  wordLength: number,
  revealedSet: Set<number>
): number | null {
  for (let i = 0; i < wordLength; i += 1) {
    if (!revealedSet.has(i)) {
      return i;
    }
  }
  return null;
}

/**
 * Normalizes a player's text guess by trimming outer spaces and uppercasing.
 */
export function normalizeGuess(input: string): string {
  return input.trim().toUpperCase();
}

/**
 * Accurate case-insensitive and whitespace-trimmed spelling check.
 */
export function isCorrectGuess(input: string, targetWord: string): boolean {
  const cleaned = normalizeGuess(input);
  if (!cleaned) return false;
  return cleaned === targetWord.trim().toUpperCase();
}

/**
 * Keeps score from ever dropping below zero.
 */
export function clampScore(score: number): number {
  return Math.max(0, score);
}

/**
 * Calculates accuracy across all submitted attempts (correct / total attempts).
 */
export function calculateAccuracy(
  correctAnswers: number,
  incorrectAttempts: number
): number {
  const totalAttempts = correctAnswers + incorrectAttempts;
  if (totalAttempts === 0) return 0;
  return Math.round((correctAnswers / totalAttempts) * 100);
}

export interface PerformanceTier {
  title: string;
  englishMessage: string;
  thaiMessage: string;
}

export function getPerformanceTier(
  finalScore: number,
  accuracy: number
): PerformanceTier {
  if (finalScore >= 190 && accuracy >= 90) {
    return {
      title: 'Vocabulary Champion',
      englishMessage: 'Remarkable command of English vocabulary with sharp precision.',
      thaiMessage: 'ยอดเยี่ยมมาก! คุณแม่นยำคำศัพท์ภาษาอังกฤษในระดับที่น่าประทับใจสุด ๆ',
    };
  }
  if (finalScore >= 165) {
    return {
      title: 'Strong Communicator',
      englishMessage: 'Great consistency and smart use of definitions across all 10 words.',
      thaiMessage: 'เก่งมาก! คุณอ่านความหมายและสะกดคำได้แม่นยำสม่ำเสมอตลอดทั้งเกม',
    };
  }
  if (finalScore >= 130) {
    return {
      title: 'Rising Learner',
      englishMessage: 'Solid progress! Review the missed spellings to push your score even higher.',
      thaiMessage: 'ทำได้ดีเลย! ลองทบทวนคำที่พลาดสักนิด รอบหน้าคะแนนพุ่งแน่นอน',
    };
  }
  return {
    title: 'Keep Exploring',
    englishMessage: 'Every round builds stronger memory. Try another set of 10 words!',
    thaiMessage: 'เริ่มต้นได้ดีแล้ว! การฝึกซ้ำช่วยให้จำคำศัพท์ได้แม่นขึ้น ลองเล่นอีกรอบนะ',
  };
}
