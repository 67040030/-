let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay restrictions silently
    });
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  startTimeOffset: number,
  type: OscillatorType = 'sine',
  peakGain = 0.09
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startTimeOffset;

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCorrectSound(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.16, 0, 'triangle', 0.08);
  playTone(659.25, 0.18, 0.08, 'triangle', 0.08);
  playTone(783.99, 0.28, 0.16, 'sine', 0.1);
}

export function playIncorrectSound(muted: boolean): void {
  if (muted) return;
  playTone(220, 0.14, 0, 'sine', 0.07);
  playTone(185, 0.18, 0.09, 'sine', 0.06);
}

export function playHintSound(muted: boolean): void {
  if (muted) return;
  playTone(587.33, 0.12, 0, 'sine', 0.06);
  playTone(880, 0.14, 0.06, 'sine', 0.05);
}

export function playFinishSound(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.16, 0, 'triangle', 0.07);
  playTone(659.25, 0.16, 0.1, 'triangle', 0.07);
  playTone(783.99, 0.18, 0.2, 'triangle', 0.08);
  playTone(1046.5, 0.36, 0.32, 'sine', 0.1);
}
