import { useState } from 'react';
import { Award, CheckCircle2, Eye, RotateCcw } from 'lucide-react';
import type { QuestionRecord } from '../types/game';
import { calculateAccuracy, getPerformanceTier } from '../utils/gameLogic';
import { WordIllustration } from './WordIllustration';

interface ResultsScreenProps {
  finalScore: number;
  records: QuestionRecord[];
  hintsUsed: number;
  onPlayAgain: () => void;
}

export function ResultsScreen({
  finalScore,
  records,
  hintsUsed,
  onPlayAgain,
}: ResultsScreenProps) {
  const [showReview, setShowReview] = useState(false);

  const correctAnswers = records.filter((r) => r.solved).length;
  const incorrectAttempts = records.reduce(
    (sum, r) => sum + r.incorrectAttempts,
    0
  );
  const accuracy = calculateAccuracy(correctAnswers, incorrectAttempts);
  const tier = getPerformanceTier(finalScore, accuracy);

  return (
    <section className="w-full max-w-4xl mx-auto space-y-6 animate-celebrate">
      <div className="surface-card rounded-3xl p-7 sm:p-10 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-violet-500/25 border border-cyan-300/35 text-cyan-300 mb-5">
          <Award className="w-8 h-8" />
        </div>

        <p className="text-sm font-medium text-cyan-300 mb-1">
          Session Complete · {tier.title}
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tabular-nums">
          {finalScore} points
        </h2>

        <p className="mt-3 text-base text-indigo-100/85 max-w-xl mx-auto">
          {tier.englishMessage}
        </p>
        <p className="mt-1 font-thai text-sm text-indigo-200/75 max-w-xl mx-auto">
          {tier.thaiMessage}
        </p>

        {/* Key metrics */}
        <div className="mt-8 pt-7 border-t border-indigo-200/12 grid grid-cols-2 sm:grid-cols-4 gap-5">
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-emerald-300">
              {correctAnswers}/{records.length}
            </div>
            <div className="text-xs text-indigo-200/65 mt-1">
              Correct Answers
            </div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-rose-300">
              {incorrectAttempts}
            </div>
            <div className="text-xs text-indigo-200/65 mt-1">
              Incorrect Attempts
            </div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-violet-300">
              {hintsUsed}
            </div>
            <div className="text-xs text-indigo-200/65 mt-1">Hints Used</div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-cyan-300">
              {accuracy}%
            </div>
            <div className="text-xs text-indigo-200/65 mt-1">Accuracy</div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 font-display font-bold text-sm sm:text-base shadow-[0_12px_30px_-10px_rgba(34,211,238,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <RotateCcw className="w-4 h-4" />
            PLAY AGAIN
          </button>

          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-indigo-200/20 bg-white/[0.04] hover:bg-white/[0.09] text-indigo-100 font-semibold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <Eye className="w-4 h-4 text-cyan-300" />
            {showReview ? 'HIDE REVIEW' : 'REVIEW ANSWERS'}
          </button>
        </div>
      </div>

      {/* Review answers list */}
      {showReview && (
        <div className="surface-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-indigo-200/12">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Answer Review
              </h3>
              <p className="text-xs text-indigo-200/65 mt-0.5">
                All {records.length} vocabulary words from this session
              </p>
            </div>
            <span className="font-mono text-xs text-cyan-300 tabular-nums">
              {correctAnswers} solved
            </span>
          </div>

          <div className="divide-y divide-indigo-200/10">
            {records.map((rec, idx) => (
              <div
                key={rec.entry.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <span className="font-mono text-xs text-indigo-200/50 w-5 shrink-0 tabular-nums">
                    {idx + 1}.
                  </span>
                  <WordIllustration entry={rec.entry} compact />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="font-display text-lg font-bold text-white">
                        {rec.entry.word}
                      </span>
                      <span className="font-thai text-base font-medium text-cyan-300">
                        {rec.entry.thai}
                      </span>
                    </div>
                    <p className="text-xs text-indigo-200/75 mt-0.5 line-clamp-2">
                      {rec.entry.englishDef}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-8 sm:pl-0 text-xs text-indigo-200/70 shrink-0 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {rec.incorrectAttempts === 0 ? 'First try' : `${rec.incorrectAttempts} miss${rec.incorrectAttempts > 1 ? 'es' : ''}`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {rec.hintsUsed} hint{rec.hintsUsed === 1 ? '' : 's'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-mono font-semibold ${
                      rec.scoreDelta >= 0 ? 'text-cyan-300' : 'text-rose-300'
                    }`}
                  >
                    {rec.scoreDelta >= 0 ? `+${rec.scoreDelta}` : rec.scoreDelta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
