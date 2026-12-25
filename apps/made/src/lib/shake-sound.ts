import type { StopState } from "@/components/line-track";

/** Seconds each proof step lasts, so four steps can be counted by ear. */
export const STEP_SECONDS = 0.75;

declare global {
  interface Navigator {
    audioSession?: { type: string };
  }
}

/** Call from a tap: browsers keep a context silent until a person presses something. */
export function openAudio() {
  // An iPhone with its ring switch off mutes web audio, and every entry would then
  // sound proved. The playback session plays regardless of the switch.
  if (navigator.audioSession) navigator.audioSession.type = "playback";

  return new AudioContext({ latencyHint: "interactive" });
}

function noise(context: AudioContext, seconds: number) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate);
  const samples = buffer.getChannelData(0);

  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  return buffer;
}

function decay(context: AudioContext, at: number, peak: number, seconds: number) {
  const gain = context.createGain();

  gain.gain.setValueAtTime(peak, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  gain.connect(context.destination);

  return gain;
}

// Gaps widen as the seeds settle after the throw.
const SEED_FALLS = [0, 0.06, 0.13, 0.21, 0.31, 0.43];

function rattle(context: AudioContext, at: number) {
  const grain = noise(context, 0.06);

  for (const [index, fall] of SEED_FALLS.entries()) {
    const source = context.createBufferSource();
    const shell = context.createBiquadFilter();

    source.buffer = grain;
    shell.type = "bandpass";
    shell.frequency.value = 3200 + (index % 3) * 900;
    shell.Q.value = 1.6;
    source.connect(shell).connect(decay(context, at + fall, 1.1 - index * 0.12, 0.055));
    source.start(at + fall);
  }
}

function thud(context: AudioContext, at: number) {
  // Phone speakers drop most sound under about 200 Hz, so the body starts above
  // that and a dull knock of filtered noise carries the hit.
  const body = context.createOscillator();

  body.type = "triangle";
  body.frequency.setValueAtTime(230, at);
  body.frequency.exponentialRampToValueAtTime(75, at + 0.16);
  body.connect(decay(context, at, 0.85, 0.26));
  body.start(at);
  body.stop(at + 0.27);

  const knock = context.createBufferSource();
  const wood = context.createBiquadFilter();

  knock.buffer = noise(context, 0.08);
  wood.type = "lowpass";
  wood.frequency.value = 420;
  knock.connect(wood).connect(decay(context, at, 0.9, 0.07));
  knock.start(at);
}

export function sound(context: AudioContext, state: StopState, at: number) {
  if (state === "not") rattle(context, at);

  if (state === "unchecked") thud(context, at);
}
