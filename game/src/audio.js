// Gobble Dash — every sound is synthesized with WebAudio, no audio files.
// A small plucked autumn melody loops quietly under the game; one-shot
// effects (gobble, jump, pickup, alert, caught, escape) are short
// oscillator envelopes. Nothing here loads over the network.

const MELODY = [
  // [midi note, beats] — a gentle harvest-tune loop in C major pentatonic.
  [72, 1], [69, 1], [67, 1], [69, 1], [72, 2],
  [76, 1], [74, 1], [72, 1], [69, 1], [67, 2],
  [64, 1], [67, 1], [69, 1], [67, 1], [64, 2],
  [67, 1], [69, 1], [72, 1], [76, 1], [79, 2],
];
const BEAT_SECONDS = 0.24;

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function createSoundEngine() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let melodyIndex = 0;
  let nextNoteTime = 0;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, start, duration, type, volume, slideTo) {
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function scheduleMelodyNote() {
    if (!ctx || muted) return;
    const [midi, beats] = MELODY[melodyIndex];
    const freq = midiToFreq(midi);
    const when = Math.max(nextNoteTime, ctx.currentTime + 0.02);
    // Pluck: triangle lead plus a soft octave below.
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.9, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + beats * BEAT_SECONDS * 0.95);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(when);
    osc.stop(when + beats * BEAT_SECONDS);
    melodyIndex = (melodyIndex + 1) % MELODY.length;
    nextNoteTime = when + beats * BEAT_SECONDS;
  }

  function startMusic() {
    if (!ensureContext() || musicTimer) return;
    nextNoteTime = ctx.currentTime + 0.1;
    melodyIndex = 0;
    musicTimer = window.setInterval(() => {
      if (!ctx || muted) return;
      while (nextNoteTime < ctx.currentTime + 0.35) scheduleMelodyNote();
    }, 120);
  }

  function stopMusic() {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  const effects = {
    unlock() { ensureContext(); startMusic(); },
    jump() {
      if (!ensureContext()) return;
      tone(280, ctx.currentTime, 0.16, 'sine', 0.5, 620);
    },
    dash() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      tone(900, now, 0.1, 'sawtooth', 0.12, 300);
      tone(1400, now + 0.03, 0.08, 'sawtooth', 0.08, 500);
    },
    pickup() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      tone(880, now, 0.09, 'sine', 0.45);
      tone(1318, now + 0.07, 0.12, 'sine', 0.45);
    },
    feather() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      [1046, 1318, 1568].forEach((freq, i) => tone(freq, now + i * 0.07, 0.14, 'sine', 0.4));
    },
    gobble() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      // The turkey's own "gobble-gobble": three quick descending chirps.
      for (let i = 0; i < 3; i += 1) {
        tone(620 - i * 90, now + i * 0.11, 0.09, 'square', 0.16, 380 - i * 60);
      }
    },
    alert() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      tone(392, now, 0.12, 'square', 0.3);
      tone(523, now + 0.11, 0.18, 'square', 0.3);
    },
    hurt() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      tone(220, now, 0.22, 'sawtooth', 0.35, 110);
      tone(180, now + 0.05, 0.2, 'square', 0.2, 90);
    },
    caught() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      // Comic sad trombone: four descending notes.
      [311, 294, 277, 233].forEach((freq, i) => tone(freq, now + i * 0.22, 0.24, 'sawtooth', 0.3));
    },
    escape() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      [523, 659, 784, 1046, 1318].forEach((freq, i) => tone(freq, now + i * 0.1, 0.22, 'triangle', 0.45));
    },
    stageClear() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      [659, 784, 1046].forEach((freq, i) => tone(freq, now + i * 0.09, 0.18, 'triangle', 0.4));
    },
    sizzle() {
      if (!ensureContext()) return;
      const now = ctx.currentTime;
      tone(1200, now, 0.3, 'sawtooth', 0.06, 500);
    },
    click() {
      if (!ensureContext()) return;
      tone(700, ctx.currentTime, 0.05, 'sine', 0.35);
    },
  };

  return {
    ...effects,
    startMusic,
    stopMusic,
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.55;
      return muted;
    },
    isMuted() { return muted; },
  };
}
