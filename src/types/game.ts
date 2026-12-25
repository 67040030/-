export type WordCategory =
  | 'nature'
  | 'everyday'
  | 'emotion'
  | 'learning'
  | 'travel'
  | 'science'
  | 'arts'
  | 'animals';

export interface VocabEntry {
  id: string;
  word: string;
  thai: string;
  englishDef: string;
  thaiDef: string;
  partOfSpeech: string;
  phonetic: string;
  category: WordCategory;
  example: string;
  isCustom?: boolean;
}

export type GameScreen = 'TITLE' | 'PLAYING' | 'RESULTS';

export interface QuestionRecord {
  entry: VocabEntry;
  initialRevealedIndices: number[];
  hintRevealedIndices: number[];
  incorrectAttempts: number;
  hintsUsed: number;
  solved: boolean;
  scoreDelta: number;
  playerGuesses: string[];
}

export interface FeedbackState {
  type: 'idle' | 'correct' | 'incorrect' | 'hint' | 'warning';
  message: string;
  subMessage?: string;
}
