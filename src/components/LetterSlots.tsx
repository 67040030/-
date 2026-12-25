interface LetterSlotsProps {
  word: string;
  initialRevealedIndices: number[];
  hintRevealedIndices: number[];
  solved: boolean;
}

export function LetterSlots({
  word,
  initialRevealedIndices,
  hintRevealedIndices,
  solved,
}: LetterSlotsProps) {
  const letters = word.split('');
  const initialSet = new Set(initialRevealedIndices);
  const hintSet = new Set(hintRevealedIndices);

  const isLong = letters.length >= 9;
  const tileSizeClass = isLong
    ? 'w-8 h-11 sm:w-11 sm:h-13 md:w-12 md:h-14 text-lg sm:text-2xl'
    : 'w-10 h-12 sm:w-13 sm:h-15 md:w-14 md:h-16 text-xl sm:text-3xl';

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 md:gap-3"
      aria-label={
        solved
          ? `Completed word: ${word}`
          : `Hidden word with ${letters.length} letters`
      }
    >
      {letters.map((char, index) => {
        const isInitial = initialSet.has(index);
        const isHint = hintSet.has(index);
        const isVisible = solved || isInitial || isHint;

        let surfaceClass =
          'bg-[#0a0f24]/90 border-indigo-300/20 text-indigo-300/45';
        if (solved) {
          surfaceClass =
            'bg-gradient-to-b from-cyan-400/25 to-violet-500/25 border-cyan-300/60 text-white shadow-[0_8px_24px_-8px_rgba(34,211,238,0.45)]';
        } else if (isHint) {
          surfaceClass =
            'bg-cyan-500/18 border-cyan-400/60 text-cyan-200 shadow-[0_6px_18px_-6px_rgba(34,211,238,0.35)]';
        } else if (isInitial) {
          surfaceClass =
            'bg-violet-500/18 border-violet-300/45 text-slate-50 shadow-[0_6px_18px_-6px_rgba(139,92,246,0.3)]';
        }

        return (
          <div
            key={`${word}-${index}`}
            className={`${tileSizeClass} relative flex items-center justify-center rounded-xl border font-display font-bold select-none transition-colors duration-200 ${surfaceClass} ${
              solved
                ? 'animate-tile-flip'
                : isHint
                  ? 'animate-tile-reveal'
                  : ''
            }`}
            style={{
              animationDelay: solved ? `${index * 45}ms` : '0ms',
            }}
          >
            {isVisible ? (
              <span>{char}</span>
            ) : (
              <span
                aria-hidden="true"
                className="block w-4 sm:w-5 h-[3px] rounded-full bg-indigo-300/35 translate-y-2"
              />
            )}
            <span className="sr-only">
              {isVisible ? char : 'hidden letter'}
            </span>
          </div>
        );
      })}
    </div>
  );
}
