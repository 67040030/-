import type { CSSProperties } from 'react';

const PARTICLES = [
  { left: '12%', color: '#22d3ee', drift: '-36px', spin: '-320deg', delay: '0ms' },
  { left: '22%', color: '#a78bfa', drift: '-22px', spin: '280deg', delay: '60ms' },
  { left: '34%', color: '#67e8f9', drift: '-10px', spin: '-240deg', delay: '30ms' },
  { left: '46%', color: '#c4b5fd', drift: '14px', spin: '360deg', delay: '90ms' },
  { left: '54%', color: '#38bdf8', drift: '-16px', spin: '-400deg', delay: '20ms' },
  { left: '66%', color: '#34d399', drift: '28px', spin: '300deg', delay: '70ms' },
  { left: '78%', color: '#818cf8', drift: '36px', spin: '-280deg', delay: '40ms' },
  { left: '88%', color: '#22d3ee', drift: '22px', spin: '380deg', delay: '10ms' },
  { left: '28%', color: '#f472b6', drift: '-28px', spin: '260deg', delay: '110ms' },
  { left: '72%', color: '#facc15', drift: '18px', spin: '-340deg', delay: '120ms' },
];

export function ConfettiBurst() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-48 overflow-hidden z-20"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="animate-confetti absolute top-2 w-2.5 h-2.5 rounded-sm"
          style={
            {
              left: p.left,
              backgroundColor: p.color,
              animationDelay: p.delay,
              '--drift-x': p.drift,
              '--spin': p.spin,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
