// All sound is synthesised with WebAudio — no audio files, no network.
// A little plucky bass line keeps time under the run; every effect is a
// short oscillator or noise burst so it stays light and cheerful.
export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;
  // A simple autumn walk: A minor pentatonic-ish, played as soft plucks.
  const BASS_LINE = [110, 0, 130.81, 0, 98, 0, 146.83, 0, 110, 0, 164.81, 0, 130.81, 0, 98, 0];
  const PLUCK_LINE = [440, 0, 523.25, 659.25, 0, 523.25, 440, 0, 392, 0, 440, 523.25, 0, 392, 0, 0];

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type = 'sine', vol = 0.5, when = 0, slideTo = null) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol = 0.4, when = 0, lowpass = 1200) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  function pluck(freq, when, vol = 0.5) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t0);
    osc.stop(t0 + 0.3);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    startMusic() {
      if (!ensure() || musicTimer) return;
      musicStep = 0;
      musicTimer = window.setInterval(() => {
        if (muted) return;
        const bass = BASS_LINE[musicStep % BASS_LINE.length];
        const pluckNote = PLUCK_LINE[musicStep % PLUCK_LINE.length];
        if (bass) pluck(bass, 0, 0.6);
        if (pluckNote) pluck(pluckNote, 0, 0.35);
        musicStep += 1;
      }, 210);
    },
    stopMusic() {
      if (musicTimer) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    click() {
      tone(660, 0.07, 'triangle', 0.35);
    },
    jump() {
      tone(280, 0.16, 'sine', 0.4, 0, 560);
    },
    land() {
      noise(0.08, 0.25, 0, 500);
    },
    corn() {
      tone(880, 0.09, 'triangle', 0.45);
      tone(1318, 0.12, 'triangle', 0.35, 0.06);
    },
    feather() {
      [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.14, 'triangle', 0.35, i * 0.07));
    },
    nearMiss() {
      tone(1200, 0.08, 'square', 0.18, 0, 1800);
    },
    hurt() {
      tone(220, 0.25, 'sawtooth', 0.4, 0, 90);
      noise(0.18, 0.35, 0, 800);
    },
    gobble() {
      // Three quick low "gob-bob-bob" blips, like a turkey clearing its throat.
      [0, 0.11, 0.22].forEach((t, i) => {
        tone(190 - i * 20, 0.1, 'square', 0.28, t, 120);
      });
    },
    alarm() {
      tone(740, 0.12, 'square', 0.22);
      tone(740, 0.12, 'square', 0.22, 0.16);
    },
    whistle() {
      tone(2400, 0.35, 'sine', 0.22, 0, 1600);
    },
    thud() {
      noise(0.12, 0.4, 0, 300);
      tone(90, 0.15, 'sine', 0.5, 0, 55);
    },
    hide() {
      noise(0.25, 0.25, 0, 900);
      tone(520, 0.2, 'triangle', 0.3, 0.05, 780);
    },
    escaped() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.28, 'triangle', 0.4, i * 0.11));
      noise(0.5, 0.12, 0.4, 4000);
    },
    caught() {
      [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.25, i * 0.22));
      tone(98, 0.7, 'sawtooth', 0.3, 0.9, 65);
    },
  };
}
