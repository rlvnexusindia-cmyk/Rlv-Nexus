// Procedural Web Audio API synthesizer for Diwali skyshot launch whistles, booms, and crackles.
// Zero external audio assets required.

let sharedAudioCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
    noiseBufferCache = null;
  }
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const length = ctx.sampleRate * 1.5;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

/**
 * Call synchronously inside a user click/submit event to unlock audio playback cleanly.
 */
export function unlockFireworksAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

export function playSkyshotLaunchSound(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;

  // 1. Rising rocket whoosh (bandpass-filtered noise)
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = getNoiseBuffer(ctx);

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.Q.setValueAtTime(2.6, now);
  bandpass.frequency.setValueAtTime(420, now);
  bandpass.frequency.exponentialRampToValueAtTime(2100, now + 0.42);

  const whooshGain = ctx.createGain();
  whooshGain.gain.setValueAtTime(0.001, now);
  whooshGain.gain.linearRampToValueAtTime(0.14, now + 0.06);
  whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

  noiseSrc.connect(bandpass);
  bandpass.connect(whooshGain);
  whooshGain.connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.46);

  // 2. Subtle high skyshot whistle
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(680 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(1850 + Math.random() * 300, now + 0.4);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.001, now);
  oscGain.gain.linearRampToValueAtTime(0.045, now + 0.08);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.44);
}

export function playFireworkBurstSound(muted: boolean, intensity = 1): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const vol = Math.min(Math.max(intensity, 0.5), 1.3);

  // 1. Sub-bass boom thump
  const boomOsc = ctx.createOscillator();
  boomOsc.type = 'sine';
  boomOsc.frequency.setValueAtTime(118, now);
  boomOsc.frequency.exponentialRampToValueAtTime(28, now + 0.42);

  const boomGain = ctx.createGain();
  boomGain.gain.setValueAtTime(0.32 * vol, now);
  boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

  boomOsc.connect(boomGain);
  boomGain.connect(ctx.destination);
  boomOsc.start(now);
  boomOsc.stop(now + 0.48);

  // 2. Atmospheric burst crack
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = getNoiseBuffer(ctx);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(2400, now);
  lowpass.frequency.exponentialRampToValueAtTime(280, now + 0.58);

  const burstGain = ctx.createGain();
  burstGain.gain.setValueAtTime(0.28 * vol, now);
  burstGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

  noiseSrc.connect(lowpass);
  lowpass.connect(burstGain);
  burstGain.connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.62);

  // 3. Staggered Diwali sparkler crackles after the main boom
  const crackleCount = 6;
  for (let i = 0; i < crackleCount; i++) {
    const offset = 0.08 + i * 0.055 + Math.random() * 0.04;
    const crackleSrc = ctx.createBufferSource();
    crackleSrc.buffer = getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200 + Math.random() * 1400, now + offset);

    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0.001, now + offset);
    crackleGain.gain.linearRampToValueAtTime(0.09 * vol, now + offset + 0.006);
    crackleGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.055);

    crackleSrc.connect(hp);
    hp.connect(crackleGain);
    crackleGain.connect(ctx.destination);
    crackleSrc.start(now + offset);
    crackleSrc.stop(now + offset + 0.065);
  }
}

export function playCelebrationChime(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6 celebratory arpeggio
  notes.forEach((freq, idx) => {
    const start = now + idx * 0.085;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.075, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.48);
  });
}
