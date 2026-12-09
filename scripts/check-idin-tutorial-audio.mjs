import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('public/tools/digit-in-noise-test/js/tutorial-audio.js', 'utf8');
const flush = () => new Promise(setImmediate);
function harness({ project = true, calibratedGain = 1, loading = false, blocked = false } = {}) {
  const storage = new Map([['userInfo', JSON.stringify({ stimLang: 'mandarin' })], ['fixedNoiseGain', String(calibratedGain)], ['din_session', 'unchanged']]);
  const original = new Map(storage);
  const sources = [], gains = [], timers = new Map(), languages = [], order = [];
  let timerId = 0, release;
  const buffers = Array.from({ length: 10 }, (_, digit) => ({
    digit, duration: digit === 7 ? 1.2 : 0.5, numberOfChannels: 1,
    samples: Float32Array.from([0.2, -0.5, 0.3]),
    getChannelData() { return this.samples; }
  }));
  const pending = new Promise(resolve => { release = resolve; });
  const audioContext = {
    state: 'suspended', currentTime: 0, destination: {},
    createGain() {
      const gain = { gain: { value: 0 }, connect() {}, disconnect() { this.disconnected = true; } };
      gains.push(gain); return gain;
    },
    createBufferSource() {
      const node = { connect() {}, start(at) { this.at = at; }, stop() { this.stopped = true; }, disconnect() { this.disconnected = true; } };
      sources.push(node); return node;
    }
  };
  const environment = {
    audioContext,
    dinProject: project ? {} : null,
    localStorage: { getItem: key => storage.get(key) ?? null },
    resumeAudioContextForPlayback: async () => { order.push('resume'); if (!blocked) audioContext.state = 'running'; },
    loadLanguageAudio: async language => { order.push('load'); languages.push(language); if (loading) await pending; return { digitBuffers: buffers }; },
    setTimeout(fn) { timers.set(++timerId, fn); return timerId; },
    clearTimeout(id) { timers.delete(id); }
  };
  environment.window = environment;
  vm.runInNewContext(source, environment);
  const tick = time => {
    audioContext.currentTime = time;
    const callbacks = [...timers.values()]; timers.clear(); callbacks.forEach(fn => fn());
  };
  return { audio: environment.dinTutorialAudio, sources, gains, languages, order, buffers, release, tick, timers, storage, original, audioContext };
}

for (const project of [true, false]) {
  const h = harness({ project, calibratedGain: 3 });
  const events = [];
  const playback = h.audio.play([2,7,4], event => events.push(event));
  assert.deepEqual(h.order, ['resume'], 'resume happens immediately within the click gesture');
  await flush();
  assert.deepEqual(h.languages, [project ? 'cantonese' : 'mandarin']);
  assert.deepEqual(h.sources.map(node => node.buffer.digit), [2,7,4]);
  assert.equal(h.gains[0].gain.value, 1.8, 'cap peak for standalone teaching only');
  assert.equal(events.length, 0, 'highlight waits for the audio clock');
  for (let i = 0; i < h.sources.length; i++) {
    h.tick(h.sources[i].at);
    assert.equal(events.at(-1).digit, [2,7,4][i]);
    assert.equal(events.at(-1).index, i);
    if (i) assert.ok(h.sources[i].at >= h.sources[i-1].at + h.sources[i-1].buffer.duration + 0.29, 'long files never overlap');
  }
  h.sources.at(-1).onended();
  assert.equal(await playback, true);
  assert.equal(h.timers.size, 0);
  assert.ok(h.sources.every(node => node.disconnected));
  assert.ok(h.gains[0].disconnected);
  assert.deepEqual(h.storage, h.original, 'tutorial never changes calibration/session/participant data');
  assert.deepEqual(Array.from(h.buffers[2].samples), Array.from(Float32Array.from([0.2,-0.5,0.3])), 'original audio buffer unchanged');
}

const quiet = harness({ calibratedGain: 0.25 });
const quietPlayback = quiet.audio.play([2], () => {});
await flush();
assert.equal(quiet.gains[0].gain.value, 0.25);
quiet.audio.stop();
assert.equal(await quietPlayback, false);
assert.ok(quiet.sources.every(node => node.stopped && node.disconnected));
assert.equal(quiet.timers.size, 0);

const late = harness({ loading: true });
const canceled = late.audio.play([2,7,4], () => assert.fail('canceled audio callback'));
await flush();
late.audio.stop(); late.release();
assert.equal(await canceled, false);
assert.equal(late.sources.length, 0, 'late audio loading cannot start after closing/skipping');

const overlap = harness();
const first = overlap.audio.play([2,7,4], () => {});
await flush();
const second = overlap.audio.play([2,7,4], () => {});
await flush();
assert.equal(await first, false);
assert.ok(overlap.sources.slice(0,3).every(node => node.stopped));
overlap.audio.stop(); assert.equal(await second, false);

const blocked = harness({ blocked: true });
await assert.rejects(blocked.audio.play([2], () => {}), /Audio not running/);
assert.equal(blocked.sources.length, 0);
assert.equal(blocked.languages.length, 0);
await assert.rejects(harness().audio.play([11], () => {}), /Invalid teaching audio/);
const interrupted = harness();
const interruptedPlayback = interrupted.audio.play([2,7,4], () => {});
await flush();
interrupted.audioContext.state = 'suspended'; interrupted.tick(0.2);
await assert.rejects(interruptedPlayback, /Audio interrupted/);
assert.ok(interrupted.sources.every(node => node.stopped));
assert.equal(interrupted.timers.size, 0);
console.log('PASS tutorial recording playback, language, clock synchronization, no overlap, calibrated gain, cancellation, autoplay failure and data isolation');
