export const VERSION = 'jc-tone-demo-20261211-1';
export const FREQUENCIES = [1000, 2000, 4000];
export const EARS = ['right', 'left'];
export const REFERENCE_RMS = 0.05;
export const NOISE_URL = '/tools/digit-in-noise-test/audio/cantonese/noise.wav';
export const TONE_SECONDS = 1;
export const RESPONSE_MS = 4000;

export function defaultOffsets() {
  return Object.fromEntries(EARS.map(ear => [ear, Object.fromEntries(FREQUENCIES.map(hz => [hz, -30]))]));
}

export function validateOffsets(offsets) {
  return EARS.every(ear => FREQUENCIES.every(hz => Number.isFinite(offsets?.[ear]?.[hz])
    && offsets[ear][hz] >= -60 && offsets[ear][hz] <= 0));
}

export function toneRms(offsetDb) {
  if (!Number.isFinite(offsetDb) || offsetDb < -60 || offsetDb > 0) throw new Error('Invalid digital offset');
  return REFERENCE_RMS * 10 ** (offsetDb / 20);
}

// Stereo samples route the full signal to one ear; no equal-power panning attenuation.
export function toneChannels(sampleRate, frequency, ear, offsetDb) {
  if (!Number.isFinite(sampleRate) || sampleRate < 16000 || !FREQUENCIES.includes(frequency) || !EARS.includes(ear)) throw new Error('Invalid tone');
  const count = Math.round(sampleRate * TONE_SECONDS);
  const channels = [new Float32Array(count), new Float32Array(count)];
  const samples = channels[ear === 'right' ? 1 : 0];
  const peak = Math.SQRT2 * toneRms(offsetDb);
  const ramp = Math.round(sampleRate * 0.02);
  for (let i = 0; i < count; i++) {
    const envelope = Math.min(1, i / ramp, (count - 1 - i) / ramp);
    samples[i] = peak * Math.sin(2 * Math.PI * frequency * i / sampleRate) * envelope;
  }
  return channels;
}

// Match iDIN normalizeAudioBuffer: RMS of the channel-averaged waveform, then one gain for all channels.
export function normalizeReference(channels) {
  if (!channels.length || !channels[0].length || channels.some(ch => ch.length !== channels[0].length)) throw new Error('Invalid reference');
  const mono = new Float32Array(channels[0].length);
  for (const ch of channels) for (let i = 0; i < mono.length; i++) mono[i] += ch[i];
  if (channels.length > 1) for (let i = 0; i < mono.length; i++) mono[i] /= channels.length;
  let sum = 0;
  for (const value of mono) sum += value * value;
  const rms = Math.sqrt(sum / channels[0].length);
  if (!Number.isFinite(rms) || rms < 1e-9) throw new Error('Silent reference');
  const gain = REFERENCE_RMS / rms;
  return channels.map(ch => Float32Array.from(ch, value => {
    const sample = value * gain;
    if (!Number.isFinite(sample) || Math.abs(sample) >= 1) throw new Error('Reference clipping');
    return sample;
  }));
}

export function makePlan() {
  const trials = EARS.flatMap(ear => FREQUENCIES.flatMap(frequency =>
    Array.from({length: 3}, (_, repeat) => ({ear, frequency, repeat: repeat + 1, catch: false}))));
  // Silent checks are an explicit demo quality-control choice, not a WHO-mandated rule.
  for (const index of [4, 11, 18]) trials.splice(index, 0, {catch: true, ear: null, frequency: null, repeat: null});
  return trials.map((trial, index) => ({...trial, index}));
}

export function summarize(trials) {
  const plan = makePlan();
  if (trials.length !== plan.length || trials.some((row, index) =>
    ['index', 'ear', 'frequency', 'repeat', 'catch'].some(key => row[key] !== plan[index][key]) || typeof row.heard !== 'boolean')) {
    return {complete: false, outcome: 'incomplete', perFrequency: []};
  }
  const falseAlarms = trials.filter(row => row.catch && row.heard).length;
  const perFrequency = EARS.flatMap(ear => FREQUENCIES.map(frequency => {
    const responses = trials.filter(row => !row.catch && row.ear === ear && row.frequency === frequency);
    const heard = responses.filter(row => row.heard).length;
    return {ear, frequency, heard, presentations: 3, pass: heard >= 2};
  }));
  return {complete: true, falseAlarms, perFrequency,
    outcome: falseAlarms >= 2 ? 'unreliable' : perFrequency.every(row => row.pass) ? 'demo_pass' : 'demo_recheck'};
}
