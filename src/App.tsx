import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEFAULT_VOCABULARY } from './data/vocabulary';
import type {
  FeedbackState,
  GameScreen,
  QuestionRecord,
  VocabEntry,
} from './types/game';
import {
  MAX_HINTS,
  POINTS_CORRECT,
  POINTS_HINT,
  POINTS_INCORRECT,
  SESSION_LENGTH,
  STARTING_SCORE,
  clampScore,
  getInitialRevealedIndices,
  getNextHintIndex,
  isCorrectGuess,
  pickSessionWords,
} from './utils/gameLogic';
import {
  playCorrectSound,
  playFinishSound,
  playHintSound,
  playIncorrectSound,
} from './utils/sound';
import { ConfettiBurst } from './components/ConfettiBurst';
import { LetterSlots } from './components/LetterSlots';
import { ProgressBar } from './components/ProgressBar';
import { ResultsScreen } from './components/ResultsScreen';
import { TitleScreen } from './components/TitleScreen';
import { WordBankModal } from './components/WordBankModal';
import { WordIllustration } from './components/WordIllustration';

const ENCOURAGING_MESSAGES: Array<{ en: string; th: string }> = [
  {
    en: 'Nice try! Check the English and Thai clues and spell it once more.',
    th: 'เกือบถูกแล้ว ลองอ่านคำใบ้ทั้งสองภาษาแล้วสะกดใหม่อีกครั้งนะ',
  },
  {
    en: 'Not quite yet — take another look at the revealed letter positions.',
    th: 'ยังไม่ถูก ลองสังเกตตำแหน่งตัวอักษรที่เปิดอยู่แล้วลองอีกครั้ง',
  },
  {
    en: 'Keep going! You can use a letter hint if you get stuck.',
    th: 'สู้ ๆ นะ! หากยังไม่แน่ใจ สามารถกดปุ่มใบ้ตัวอักษรได้',
  },
  {
    en: 'Close effort — double-check every vowel and consonant carefully.',
    th: 'ลองเช็กสระและพยัญชนะทีละตัวอีกนิด คุณทำได้แน่นอน',
  },
];

function createSessionRecords(pool: VocabEntry[]): QuestionRecord[] {
  const chosen = pickSessionWords(pool, SESSION_LENGTH);
  return chosen.map((entry) => ({
    entry,
    initialRevealedIndices: getInitialRevealedIndices(entry.word),
    hintRevealedIndices: [],
    incorrectAttempts: 0,
    hintsUsed: 0,
    solved: false,
    scoreDelta: 0,
    playerGuesses: [],
  }));
}

export default function App() {
  const [wordBank, setWordBank] = useState<VocabEntry[]>(DEFAULT_VOCABULARY);
  const [usingCustomBank, setUsingCustomBank] = useState(false);
  const [showWordBank, setShowWordBank] = useState(false);

  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [records, setRecords] = useState<QuestionRecord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(STARTING_SCORE);
  const [remainingHints, setRemainingHints] = useState(MAX_HINTS);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<FeedbackState>({
    type: 'idle',
    message: '',
  });
  const [shakeKey, setShakeKey] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [muted, setMuted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const submitLockRef = useRef(false);

  const totalQuestions = records.length || SESSION_LENGTH;
  const currentRecord = records[currentIndex];
  const hintsUsedTotal = MAX_HINTS - remainingHints;

  const solvedMap = useMemo(() => records.map((r) => r.solved), [records]);

  const startNewSession = useCallback(
    (poolOverride?: VocabEntry[]) => {
      const targetPool = poolOverride ?? wordBank;
      const freshRecords = createSessionRecords(targetPool);
      submitLockRef.current = false;
      setRecords(freshRecords);
      setCurrentIndex(0);
      setScore(STARTING_SCORE);
      setRemainingHints(MAX_HINTS);
      setGuess('');
      setFeedback({ type: 'idle', message: '' });
      setScreen('PLAYING');
      setConfettiKey(0);
      setShakeKey(0);
    },
    [wordBank]
  );

  // Focus input on new question or next button after solving
  useEffect(() => {
    if (screen !== 'PLAYING' || !currentRecord) return;
    if (currentRecord.solved) {
      const timer = window.setTimeout(() => {
        nextBtnRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    } else {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [screen, currentIndex, currentRecord?.solved]);

  const canUseHint = useMemo(() => {
    if (!currentRecord || currentRecord.solved || remainingHints <= 0) {
      return false;
    }
    const revealed = new Set([
      ...currentRecord.initialRevealedIndices,
      ...currentRecord.hintRevealedIndices,
    ]);
    return getNextHintIndex(currentRecord.entry.word.length, revealed) !== null;
  }, [currentRecord, remainingHints]);

  function handleSubmitAnswer(e: FormEvent) {
    e.preventDefault();
    if (!currentRecord || currentRecord.solved || submitLockRef.current) {
      return;
    }

    const trimmed = guess.trim();
    if (!trimmed) {
      setFeedback({
        type: 'warning',
        message: 'Please enter a word before submitting.',
        subMessage: 'กรุณาพิมพ์คำศัพท์ก่อนกดส่งคำตอบ',
      });
      setShakeKey((k) => k + 1);
      inputRef.current?.focus();
      return;
    }

    submitLockRef.current = true;
    const isMatch = isCorrectGuess(trimmed, currentRecord.entry.word);

    if (isMatch) {
      playCorrectSound(muted);
      setScore((prev) => clampScore(prev + POINTS_CORRECT));
      setRecords((prev) =>
        prev.map((rec, idx) =>
          idx === currentIndex && !rec.solved
            ? {
                ...rec,
                solved: true,
                scoreDelta: rec.scoreDelta + POINTS_CORRECT,
                playerGuesses: [...rec.playerGuesses, trimmed.toUpperCase()],
              }
            : rec
        )
      );
      setFeedback({
        type: 'correct',
        message: `Correct! +${POINTS_CORRECT} points`,
        subMessage: 'เก่งมาก! คุณสะกดคำนี้ได้ถูกต้อง',
      });
      setConfettiKey((k) => k + 1);
      // Release lock briefly after state commit; solved guard keeps question locked permanently
      window.setTimeout(() => {
        submitLockRef.current = false;
      }, 120);
    } else {
      playIncorrectSound(muted);
      const nextAttemptCount = currentRecord.incorrectAttempts;
      const msg =
        ENCOURAGING_MESSAGES[nextAttemptCount % ENCOURAGING_MESSAGES.length];

      setScore((prev) => clampScore(prev - POINTS_INCORRECT));
      setRecords((prev) =>
        prev.map((rec, idx) =>
          idx === currentIndex && !rec.solved
            ? {
                ...rec,
                incorrectAttempts: rec.incorrectAttempts + 1,
                scoreDelta: rec.scoreDelta - POINTS_INCORRECT,
                playerGuesses: [...rec.playerGuesses, trimmed.toUpperCase()],
              }
            : rec
        )
      );
      setFeedback({
        type: 'incorrect',
        message: `${msg.en} (-${POINTS_INCORRECT} pts)`,
        subMessage: msg.th,
      });
      setShakeKey((k) => k + 1);
      inputRef.current?.select();
      window.setTimeout(() => {
        submitLockRef.current = false;
      }, 120);
    }
  }

  function handleUnveilLetter() {
    if (!currentRecord || currentRecord.solved || remainingHints <= 0) {
      return;
    }

    const revealedSet = new Set([
      ...currentRecord.initialRevealedIndices,
      ...currentRecord.hintRevealedIndices,
    ]);
    const nextIdx = getNextHintIndex(currentRecord.entry.word.length, revealedSet);
    if (nextIdx === null) {
      return;
    }

    playHintSound(muted);
    const revealedChar = currentRecord.entry.word[nextIdx];

    setRemainingHints((prev) => Math.max(0, prev - 1));
    setScore((prev) => clampScore(prev - POINTS_HINT));
    setRecords((prev) =>
      prev.map((rec, idx) =>
        idx === currentIndex && !rec.solved
          ? {
              ...rec,
              hintsUsed: rec.hintsUsed + 1,
              hintRevealedIndices: [...rec.hintRevealedIndices, nextIdx],
              scoreDelta: rec.scoreDelta - POINTS_HINT,
            }
          : rec
      )
    );
    setFeedback({
      type: 'hint',
      message: `Hint used: unveiled letter "${revealedChar}" at position ${nextIdx + 1} (-${POINTS_HINT} pt)`,
      subMessage: `เปิดตัวอักษร "${revealedChar}" ในตำแหน่งที่ ${nextIdx + 1} แล้ว`,
    });
    inputRef.current?.focus();
  }

  function handleNextQuestion() {
    if (!currentRecord || !currentRecord.solved) return;

    if (currentIndex + 1 >= records.length) {
      playFinishSound(muted);
      setScreen('RESULTS');
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setGuess('');
    setFeedback({ type: 'idle', message: '' });
  }

  function handleApplyCustomBank(entries: VocabEntry[]) {
    setWordBank(entries);
    setUsingCustomBank(true);
    if (screen === 'PLAYING' || screen === 'RESULTS') {
      startNewSession(entries);
    }
  }

  function handleResetDefaultBank() {
    setWordBank(DEFAULT_VOCABULARY);
    setUsingCustomBank(false);
    if (screen === 'PLAYING' || screen === 'RESULTS') {
      startNewSession(DEFAULT_VOCABULARY);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setScreen('TITLE')}
          className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <div className="font-display font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-cyan-200 transition-colors whitespace-nowrap">
            THE GEMINI WORD CHALLENGE
          </div>
          <div className="text-[11px] sm:text-xs text-indigo-200/70 whitespace-nowrap">
            GWC – English Vocabulary Challenge
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {screen === 'PLAYING' && (
            <button
              type="button"
              onClick={() => setShowWordBank(true)}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-lg text-xs font-medium text-indigo-200/80 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Word Bank
            </button>
          )}
          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={muted ? 'Sound muted' : 'Sound on'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-indigo-200/15 bg-white/[0.04] hover:bg-white/[0.09] text-indigo-100/80 hover:text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {muted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col justify-center">
        {screen === 'TITLE' && (
          <TitleScreen
            wordBankCount={wordBank.length}
            usingCustomBank={usingCustomBank}
            onStartGame={() => startNewSession()}
            onOpenWordBank={() => setShowWordBank(true)}
          />
        )}

        {screen === 'PLAYING' && currentRecord && (
          <div className="w-full max-w-3xl mx-auto space-y-5">
            {/* Compact HUD Bar */}
            <div className="surface-subtle rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-5 sm:gap-7">
                <div>
                  <div className="text-[11px] text-indigo-200/60">Question</div>
                  <div className="font-mono tabular-nums text-lg font-semibold text-white">
                    {currentIndex + 1}/{totalQuestions}
                  </div>
                </div>
                <div className="h-7 w-px bg-indigo-200/12" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-indigo-200/60">Score</div>
                  <div className="font-mono tabular-nums text-lg font-semibold text-cyan-300">
                    {score}
                  </div>
                </div>
                <div className="h-7 w-px bg-indigo-200/12" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-indigo-200/60">
                    Hints Left
                  </div>
                  <div className="font-mono tabular-nums text-lg font-semibold text-violet-300">
                    {remainingHints}/{MAX_HINTS}
                  </div>
                </div>
              </div>

              <div className="text-xs text-indigo-200/65 tabular-nums">
                {currentRecord.entry.word.length} letters
              </div>
            </div>

            {/* Progress Bar */}
            <ProgressBar
              total={totalQuestions}
              currentIndex={currentIndex}
              solvedMap={solvedMap}
            />

            {/* Active Question Card */}
            <section className="surface-card relative rounded-3xl p-6 sm:p-8 lg:p-9 overflow-hidden">
              {currentRecord.solved && confettiKey > 0 && (
                <ConfettiBurst key={confettiKey} />
              )}

              {/* Hidden word slots */}
              <div className="text-center mb-7">
                <p className="text-xs text-indigo-200/65 mb-4">
                  {currentRecord.solved
                    ? 'Word completed!'
                    : 'Fill in the missing letters to solve this word'}
                </p>
                <LetterSlots
                  word={currentRecord.entry.word}
                  initialRevealedIndices={currentRecord.initialRevealedIndices}
                  hintRevealedIndices={currentRecord.hintRevealedIndices}
                  solved={currentRecord.solved}
                />
              </div>

              {/* Dual Definitions (English + Thai shown simultaneously) */}
              <div className="pt-6 border-t border-indigo-200/12 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <div className="text-xs font-semibold text-cyan-300 mb-1.5">
                    Definition (English)
                  </div>
                  <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">
                    {currentRecord.entry.englishDef}
                  </p>
                </div>
                <div className="md:border-l md:border-indigo-200/12 md:pl-6">
                  <div className="text-xs font-semibold text-violet-300 mb-1.5">
                    Definition (Thai)
                  </div>
                  <p className="font-thai text-sm sm:text-[15px] text-slate-100 leading-relaxed">
                    {currentRecord.entry.thaiDef}
                  </p>
                </div>
              </div>

              {/* Feedback banner */}
              {feedback.type !== 'idle' && (
                <div
                  key={feedback.type === 'incorrect' ? `err-${shakeKey}` : feedback.message}
                  role="status"
                  aria-live="polite"
                  className={`mt-6 rounded-2xl px-4 py-3 flex items-start gap-3 text-sm ${
                    feedback.type === 'correct'
                      ? 'bg-emerald-500/12 border border-emerald-400/35 text-emerald-200'
                      : feedback.type === 'incorrect'
                        ? 'bg-rose-500/12 border border-rose-400/35 text-rose-200 animate-shake'
                        : feedback.type === 'hint'
                          ? 'bg-cyan-500/12 border border-cyan-400/35 text-cyan-100'
                          : 'bg-amber-500/12 border border-amber-400/35 text-amber-200'
                  }`}
                >
                  {feedback.type === 'correct' ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-300" />
                  ) : feedback.type === 'hint' ? (
                    <Eye className="w-5 h-5 shrink-0 mt-0.5 text-cyan-300" />
                  ) : (
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium">{feedback.message}</div>
                    {feedback.subMessage && (
                      <div className="font-thai text-xs opacity-85 mt-0.5">
                        {feedback.subMessage}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Answer Input OR Illustrated Reveal */}
              {!currentRecord.solved ? (
                <form
                  onSubmit={handleSubmitAnswer}
                  className="mt-6 space-y-4"
                  noValidate
                >
                  <div>
                    <label htmlFor="answer-input" className="sr-only">
                      Type the English word
                    </label>
                    <input
                      ref={inputRef}
                      id="answer-input"
                      type="text"
                      value={guess}
                      onChange={(e) => setGuess(e.target.value)}
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      placeholder="Type the complete English word..."
                      className="w-full h-13 px-4 rounded-xl bg-[#090d22] border border-indigo-200/20 text-white placeholder:text-indigo-200/40 font-display text-lg tracking-wider text-center uppercase focus:outline-none focus:ring-2 focus:ring-cyan-400/75 focus:border-cyan-400/70 transition-all"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="submit"
                      className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-10px_rgba(34,211,238,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    >
                      <Send className="w-4 h-4" />
                      SUBMIT ANSWER
                    </button>

                    <button
                      type="button"
                      onClick={handleUnveilLetter}
                      disabled={!canUseHint}
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-violet-400/35 bg-violet-500/12 hover:bg-violet-500/22 text-violet-100 font-display font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-violet-500/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                    >
                      <Eye className="w-4 h-4 text-cyan-300" />
                      UNVEIL A LETTER
                      <span className="font-mono text-xs text-violet-200/80 tabular-nums">
                        ({remainingHints})
                      </span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-6 space-y-5 animate-celebrate">
                  <WordIllustration entry={currentRecord.entry} />

                  <div className="flex justify-end">
                    <button
                      ref={nextBtnRef}
                      type="button"
                      onClick={handleNextQuestion}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 font-display font-bold text-sm sm:text-base shadow-[0_12px_28px_-10px_rgba(34,211,238,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    >
                      {currentIndex + 1 >= totalQuestions
                        ? 'VIEW RESULTS'
                        : 'NEXT QUESTION'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {screen === 'RESULTS' && (
          <ResultsScreen
            finalScore={score}
            records={records}
            hintsUsed={hintsUsedTotal}
            onPlayAgain={() => startNewSession()}
          />
        )}
      </main>

      {/* Minimal footer */}
      <footer className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-200/45">
        <span>The Gemini Word Challenge</span>
        <span>Browser-side vocabulary practice · English & Thai</span>
      </footer>

      {showWordBank && (
        <WordBankModal
          activePool={wordBank}
          usingCustomBank={usingCustomBank}
          onApplyCustomBank={handleApplyCustomBank}
          onResetDefaultBank={handleResetDefaultBank}
          onClose={() => setShowWordBank(false)}
        />
      )}
    </div>
  );
}
