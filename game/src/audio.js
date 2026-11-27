// Gobble Run — all sound is synthesized with WebAudio, no audio files.
// Short oscillator envelopes make the gobbles, clucks, thuds and fanfares,
// so the game ships zero sound assets and still has a voice.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      ensure();
    },
    jump() {
      tone(420, 0.16, 'square', 0.08, 720);
    },
    doubleJump() {
      tone(520, 0.14, 'square', 0.08, 900);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.12, 1320);
      tone(1320, 0.12, 'sine', 0.08, 1760, 0.06);
    },
    thud() {
      tone(160, 0.22, 'sawtooth', 0.16, 60);
      tone(90, 0.25, 'triangle', 0.14, 45, 0.02);
    },
    gobble() {
      // Three quick low blips, like a startled turkey.
      tone(300, 0.09, 'square', 0.1, 210);
      tone(280, 0.09, 'square', 0.1, 190, 0.11);
      tone(340, 0.12, 'square', 0.1, 230, 0.22);
    },
    hide() {
      tone(500, 0.3, 'sine', 0.06, 240);
    },
    tension() {
      // Two-note pulse while the farmer is close behind.
      tone(196, 0.12, 'sawtooth', 0.05, 185);
      tone(185, 0.12, 'sawtooth', 0.05, 175, 0.14);
    },
    dash() {
      tone(220, 0.2, 'sawtooth', 0.07, 660);
    },
    caught() {
      tone(392, 0.25, 'triangle', 0.14, 370);
      tone(311, 0.25, 'triangle', 0.14, 294, 0.22);
      tone(233, 0.5, 'triangle', 0.14, 180, 0.44);
    },
    escaped() {
      // A little pardon fanfare.
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, f, i * 0.13));
      tone(1319, 0.5, 'sine', 0.08, 1319, 0.55);
    },
    stageClear() {
      tone(659, 0.15, 'triangle', 0.1, 659);
      tone(988, 0.25, 'triangle', 0.1, 988, 0.12);
    },
  };
}
