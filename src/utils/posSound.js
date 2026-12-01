let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone({ freq = 520, endFreq = null, duration = 0.045, type = 'triangle', gain = 0.06, delay = 0 }) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  vol.gain.setValueAtTime(0.0001, now);
  vol.gain.exponentialRampToValueAtTime(gain, now + 0.006);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export function createSoundPlayer(isEnabled) {
  const safe = (fn) => {
    if (!isEnabled()) return;
    try {
      fn();
    } catch {
      // Ignore autoplay restrictions before first gesture
    }
  };

  return {
    tap: () => safe(() => tone({ freq: 620, endFreq: 380, duration: 0.032, type: 'sine', gain: 0.045 })),
    open: () =>
      safe(() => {
        tone({ freq: 440, endFreq: 680, duration: 0.06, type: 'triangle', gain: 0.05 });
        tone({ freq: 680, endFreq: 880, duration: 0.05, type: 'sine', gain: 0.035, delay: 0.035 });
      }),
    back: () => safe(() => tone({ freq: 520, endFreq: 310, duration: 0.048, type: 'sine', gain: 0.045 })),
    select: (added = true) =>
      safe(() =>
        tone({
          freq: added ? 740 : 420,
          endFreq: added ? 960 : 300,
          duration: 0.055,
          type: 'triangle',
          gain: 0.05,
        })
      ),
    print: () =>
      safe(() => {
        for (let i = 0; i < 6; i++) {
          tone({ freq: 260 + (i % 2) * 90, endFreq: 180, duration: 0.024, type: 'square', gain: 0.018, delay: i * 0.042 });
        }
      }),
    boot: () =>
      safe(() => {
        tone({ freq: 523.25, duration: 0.07, type: 'triangle', gain: 0.045, delay: 0 });
        tone({ freq: 659.25, duration: 0.07, type: 'triangle', gain: 0.045, delay: 0.075 });
        tone({ freq: 783.99, duration: 0.11, type: 'sine', gain: 0.04, delay: 0.15 });
      }),
  };
}
