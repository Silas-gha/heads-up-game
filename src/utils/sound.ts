let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.16, delay = 0): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(gainVal, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function playSound(kind: 'click' | 'tick' | 'go' | 'correct' | 'pass' | 'bell', enabled: boolean): void {
  if (!enabled) return;
  try {
    switch (kind) {
      case 'click':
        playTone(640, 0.06, 'triangle', 0.1);
        break;
      case 'tick':
        playTone(520, 0.09, 'sine', 0.12);
        break;
      case 'go':
        playTone(523.25, 0.14, 'triangle', 0.15, 0);
        playTone(783.99, 0.22, 'triangle', 0.18, 0.09);
        break;
      case 'correct':
        playTone(587.33, 0.11, 'triangle', 0.16, 0);
        playTone(880, 0.18, 'triangle', 0.18, 0.08);
        break;
      case 'pass':
        playTone(380, 0.12, 'sawtooth', 0.08, 0);
        playTone(260, 0.16, 'sawtooth', 0.08, 0.07);
        break;
      case 'bell':
        playTone(880, 0.35, 'sine', 0.2, 0);
        playTone(1318.5, 0.45, 'sine', 0.14, 0.05);
        break;
    }
  } catch {
    // Ignore audio context restriction errors
  }
}
