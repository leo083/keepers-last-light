// All sound is synthesized with the WebAudio API: oscillators and filtered
// noise, no audio files. Audio starts on the first user gesture; M mutes.
export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let seaStarted = false;

  function ensure() {
    if (context !== null) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  function unlock() {
    if (ensure() && context.state === 'suspended') context.resume();
    startSea();
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + when;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, filterFreq, when = 0) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + when;
    const length = Math.max(1, Math.floor(context.sampleRate * dur));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const gain = context.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(t0);
  }

  function startSea() {
    if (!ensure() || seaStarted) return;
    seaStarted = true;
    try {
      const length = context.sampleRate * 3;
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        // Brown-ish noise: a slow wander, like distant surf.
        last = (last + (Math.random() * 2 - 1) * 0.02) * 0.998;
        data[i] = last * 3;
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      const gain = context.createGain();
      gain.gain.value = 0.05;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start();
    } catch {
      // Ambience is optional; a failure here must never break the game.
    }
  }

  function play(name) {
    if (muted) return;
    if (!ensure()) return;
    if (name === 'click') tone(660, 0.09, 'sine', 0.12);
    else if (name === 'pickup') {
      tone(523, 0.12, 'triangle', 0.16);
      tone(784, 0.2, 'triangle', 0.16, 0.09);
    } else if (name === 'lock') {
      noiseBurst(0.08, 0.25, 900);
      tone(180, 0.12, 'square', 0.1, 0.07);
      tone(520, 0.1, 'triangle', 0.12, 0.16);
    } else if (name === 'strike') {
      noiseBurst(0.25, 0.35, 2600);
      tone(392, 0.3, 'sine', 0.14, 0.1);
    } else if (name === 'chord') {
      tone(261.6, 1.6, 'triangle', 0.14);
      tone(329.6, 1.6, 'triangle', 0.14);
      tone(392.0, 1.8, 'triangle', 0.14);
      tone(523.3, 2.0, 'sine', 0.1, 0.1);
    } else if (name === 'horn') {
      tone(110, 1.4, 'sawtooth', 0.07, 0, 98);
      tone(164.8, 1.4, 'sawtooth', 0.05, 0.05, 146);
    }
  }

  function toggleMute() {
    muted = !muted;
    if (master !== null) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return { unlock, play, toggleMute, isMuted: () => muted };
}
