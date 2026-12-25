import { BookOpen, Play } from 'lucide-react';
import {
  MAX_HINTS,
  POINTS_CORRECT,
  POINTS_HINT,
  POINTS_INCORRECT,
  SESSION_LENGTH,
  STARTING_SCORE,
} from '../utils/gameLogic';

interface TitleScreenProps {
  wordBankCount: number;
  usingCustomBank: boolean;
  onStartGame: () => void;
  onOpenWordBank: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/gwc_hero_art_1798195825261.jpg';

export function TitleScreen({
  wordBankCount,
  usingCustomBank,
  onStartGame,
  onOpenWordBank,
}: TitleScreenProps) {
  return (
    <section className="w-full max-w-5xl mx-auto">
      <div className="surface-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left copy and primary action */}
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
          <div>
            <p className="text-sm font-medium text-cyan-300/90 mb-3">
              GWC – English Vocabulary Challenge
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.1] [text-wrap:balance]">
              The Gemini Word Challenge
            </h1>
            <p className="mt-4 text-base text-indigo-100/80 leading-relaxed max-w-xl">
              Guess hidden English words using bilingual English and Thai
              definitions. Unveil letters strategically, build spelling mastery,
              and earn illustrated reveals with every solved word.
            </p>
            <p className="mt-2 font-thai text-sm text-indigo-200/70">
              ฝึกทายคำศัพท์ภาษาอังกฤษจากคำอธิบายทั้งสองภาษา พร้อมคำใบ้เปิดอักษรและภาพประกอบคำศัพท์
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 font-display font-bold text-base shadow-[0_12px_30px_-10px_rgba(34,211,238,0.6)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1026]"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Challenge
              </button>

              <button
                type="button"
                onClick={onOpenWordBank}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-indigo-200/20 bg-white/[0.04] hover:bg-white/[0.09] text-indigo-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <BookOpen className="w-4 h-4 text-violet-300" />
                Word Bank ({wordBankCount})
              </button>
            </div>

            {/* Clean unboxed rule summary */}
            <div className="pt-5 border-t border-indigo-200/12 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="font-mono tabular-nums text-lg font-semibold text-white">
                  {SESSION_LENGTH} words
                </div>
                <div className="text-xs text-indigo-200/65">Per session</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg font-semibold text-cyan-300">
                  {STARTING_SCORE} pts
                </div>
                <div className="text-xs text-indigo-200/65">Starting score</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg font-semibold text-emerald-300">
                  +{POINTS_CORRECT} / -{POINTS_INCORRECT}
                </div>
                <div className="text-xs text-indigo-200/65">Correct / Wrong</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg font-semibold text-violet-300">
                  {MAX_HINTS} hints
                </div>
                <div className="text-xs text-indigo-200/65">
                  -{POINTS_HINT} pt each
                </div>
              </div>
            </div>

            {usingCustomBank && (
              <p className="text-xs text-cyan-300/90">
                Using your custom imported classroom vocabulary list ({wordBankCount} words).
              </p>
            )}
          </div>
        </div>

        {/* Right visual artwork */}
        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#090e24] overflow-hidden border-t lg:border-t-0 lg:border-l border-indigo-200/12">
          <img
            src={HERO_IMAGE_PATH}
            alt="Open glowing book with floating ceramic letter tiles along cyan and violet light arcs"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d22]/85 via-transparent to-transparent" />
          <div className="pointer-events-none absolute bottom-5 left-6 right-6 text-xs text-indigo-100/80 flex items-center justify-between gap-2">
            <span>Short words: 2 letters shown</span>
            <span aria-hidden="true">·</span>
            <span>Long words: 3 letters shown</span>
          </div>
        </div>
      </div>
    </section>
  );
}
