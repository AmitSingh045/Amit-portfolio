/**
 * Soft plucked strings, made on the spot: a burst of noise that runs round a
 * short loop and loses its edge each time (Karplus and Strong, 1983).
 */

const SECONDS = 1.6;
/** Five notes that sound well in any order. */
const SCALE = [0, 3, 5, 7, 10];
const LOWEST = 146.83;

let context: AudioContext | null = null;
let out: GainNode | null = null;
const strings = new Map<number, AudioBuffer>();

/** Must be called from a click, or the browser keeps it silent. */
export function openSound() {
  if (!context) {
    context = new AudioContext();
    out = context.createGain();
    out.gain.value = 0.22;
    out.connect(context.destination);
  }
  void context.resume();
}

export function closeSound() {
  void context?.suspend();
}

function string(at: AudioContext, step: number): AudioBuffer {
  const known = strings.get(step);
  if (known) return known;
  const semitones = SCALE[step % SCALE.length] + 12 * Math.floor(step / SCALE.length);
  const loop = Math.round(at.sampleRate / (LOWEST * 2 ** (semitones / 12)));
  const buffer = at.createBuffer(1, Math.round(at.sampleRate * SECONDS), at.sampleRate);
  const data = buffer.getChannelData(0);
  let soft = 0;
  for (let i = 0; i < loop; i++) {
    // Already dulled a little, like a finger and not a pick.
    soft += (Math.random() * 2 - 1 - soft) * 0.35;
    data[i] = soft;
  }
  for (let i = loop; i < data.length; i++) {
    data[i] = 0.4975 * (data[i - loop] + data[i - loop + 1]);
  }
  for (let i = 0; i < data.length; i++) data[i] *= 1 - i / data.length;
  strings.set(step, buffer);
  return buffer;
}

/** Plays a note. Higher steps are higher notes. */
export function note(step: number, loudness = 1, delay = 0) {
  if (!context || !out || context.state === "suspended") return;
  const source = context.createBufferSource();
  const level = context.createGain();
  level.gain.value = loudness;
  source.buffer = string(context, step);
  source.connect(level).connect(out);
  source.start(context.currentTime + delay);
}
