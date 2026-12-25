interface ProgressBarProps {
  total: number;
  currentIndex: number;
  solvedMap: boolean[];
}

export function ProgressBar({
  total,
  currentIndex,
  solvedMap,
}: ProgressBarProps) {
  const completedCount = solvedMap.filter(Boolean).length;
  const percent = Math.round((completedCount / total) * 100);

  return (
    <div className="w-full" aria-label={`Progress: ${completedCount} of ${total} completed`}>
      <div className="flex items-center justify-between text-xs text-indigo-200/75 mb-2">
        <span className="tabular-nums font-medium">
          Question {Math.min(currentIndex + 1, total)} of {total}
        </span>
        <span className="tabular-nums">
          {completedCount}/{total} completed ({percent}%)
        </span>
      </div>

      <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
        {Array.from({ length: total }, (_, idx) => {
          const isSolved = solvedMap[idx] ?? false;
          const isCurrent = idx === currentIndex && !isSolved;

          let barColor = 'bg-indigo-200/12';
          if (isSolved) {
            barColor =
              'bg-gradient-to-r from-cyan-400 to-violet-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]';
          } else if (isCurrent) {
            barColor = 'bg-violet-400/70';
          }

          return (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all duration-300 ${barColor}`}
              title={`Question ${idx + 1}: ${isSolved ? 'Solved' : isCurrent ? 'Current' : 'Upcoming'}`}
            />
          );
        })}
      </div>
    </div>
  );
}
