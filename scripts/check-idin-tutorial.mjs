import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Deterministic audio callbacks exercise the UI without a device or server access.
function harness(id, language, ready = true) {
  const nodes = new Map();
  let now = 0;
  let timerId = 0;
  const timers = new Map();
  const make = () => ({
    textContent: '', dataset: {}, hidden: false, open: false, children: [],
    style: { setProperty() {} }, classList: { values: new Set(), toggle() {}, add(value) { this.values.add(value); }, remove(value) { this.values.delete(value); } },
    handlers: {}, attributes: {},
    addEventListener(type, fn) { this.handlers[type] = fn; },
    setAttribute(key, value) { this.attributes[key] = value; },
    replaceChildren() { this.children = []; },
    appendChild(child) { this.children.push(child); },
    focus() {}, showModal() { this.open = true; }, close() { this.open = false; }
  });
  const node = key => { if (!nodes.has(key)) nodes.set(key, make()); return nodes.get(key); };
  const keys = Array.from({length:10}, (_,i) => { const key = make(); key.dataset.digit = String(i); return key; });
  node('guideKeypad').querySelectorAll = () => [...keys, node('guideDelete'), node('guideCheck')];
  const ctx = { id, nDigits: Number(id[0]), dir: id[1] === 'b' ? 'backward' : 'forward', firstCondition: true, seen: false, started: false };
  const records = [];
  let plays = 0;
  let sound;
  let finishSound;
  const audioCalls = [];
  const environment = {
    document: { getElementById: node, createElement: make, addEventListener() {} },
    addEventListener() {},
    setTimeout(fn, delay) { timers.set(++timerId, {fn, time:now+delay}); return timerId; },
    clearTimeout(id) { timers.delete(id); },
    localStorage: { getItem: () => language || 'english' },
    t: (key, vars = {}) => key + JSON.stringify(vars),
    dinUI: { stage: 'ready' },
    dinTutorialAudio: {
      ready: () => ready,
      play(digits, onDigit) {
        audioCalls.push(Array.from(digits));
        sound = onDigit;
        return new Promise(resolve => { finishSound = resolve; });
      },
      stop() { finishSound?.(false); finishSound = null; sound = null; }
    },
    getDinGuidanceContext: () => ctx,
    recordDinGuidance: action => { records.push(action); ctx.seen = true; },
    startTrialPlay: () => { plays++; }
  };
  environment.window = environment;
  if (language) vm.runInNewContext(fs.readFileSync('public/tools/digit-in-noise-test/js/i18n.js', 'utf8'), environment);
  vm.runInNewContext(fs.readFileSync('public/tools/digit-in-noise-test/js/tutorial.js', 'utf8'), environment);
  const click = key => node(key).handlers.click();
  const digit = value => node('guideKeypad').handlers.click({ target: { closest: () => ({ dataset: { digit: value } }) } });
  const advance = duration => {
    const end = now + duration;
    while (true) {
      const next = [...timers.entries()].sort((a,b) => a[1].time-b[1].time)[0];
      if (!next || next[1].time > end) break;
      now = next[1].time; timers.delete(next[0]); next[1].fn();
    }
    now = end;
  };
  const hear = index => sound({ index, digit: [2,7,4,1,9][index], duration: 0.5 });
  const finishAudio = async () => { finishSound?.(true); finishSound = null; await new Promise(setImmediate); };
  const finishDemo = async () => { await finishAudio(); advance(10000); };
  return { node, ctx, records, click, digit, environment, plays: () => plays, keys, advance, timers, hear, finishAudio, finishDemo, audioCalls };
}

for (const condition of ['2f', '2b', '3f', '3b', '5f']) {
  const h = harness(condition);
  const { environment: e, node, click, digit } = h;
  e.dinTutorial.offer();
  assert.equal(e.dinTutorial.isOpen(), true);
  assert.equal(node('dinStartChoice').open, true);
  assert.equal(node('dinTutorial').open, false, 'offering guidance must not start the tutorial');
  assert.equal(h.audioCalls.length, 0, 'choice screen must remain silent');
  assert.equal(h.plays(), 0);
  click('chooseTutorial');
  assert.equal(node('dinStartChoice').open, false);
  assert.equal(node('dinTutorial').open, true);
  assert.equal(node('guideHeard').children.length, h.ctx.nDigits);
  assert.equal(node('guideKeypad').hidden, false);
  assert.ok(h.keys.every(key => key.disabled), 'demonstration keypad cannot accept answers');
  const heard = [2,7,4,1,9].slice(0,h.ctx.nDigits);
  const shown = h.ctx.dir === 'backward' ? heard.slice().reverse() : heard;
  for (let i = 0; i < heard.length; i++) {
    if (i) h.advance(900);
    h.hear(i);
    assert.equal(h.keys[heard[i]].classList.values.has('guide-lit'), true);
    assert.equal(node('guideHeard').children[i].classList.values.has('guide-lit'), true);
  }
  assert.deepEqual(h.audioCalls[0], heard, 'backward still plays digits in heard order');
  await h.finishAudio();
  h.advance(650);
  assert.equal(node('dinTutorial').dataset.demoPhase, 'answer');
  for (let i = 0; i < shown.length; i++) {
    if (i) h.advance(900);
    assert.equal(h.keys[shown[i]].classList.values.has('guide-lit'), true, 'keyboard must light the required response order');
    assert.equal(node('guideExpected').children[i].classList.values.has('guide-lit'), true);
  }
  h.advance(2000);
  click('guideReplay');
  h.hear(0);
  assert.equal(node('dinTutorial').dataset.demoPhase, 'heard');
  assert.equal(h.keys[2].classList.values.has('guide-lit'), true);
  assert.equal(node('guideResult').hidden, false, 'every condition shows both heard and entered examples');
  assert.match(node('guideTitle').textContent, new RegExp(h.ctx.dir === 'backward' ? 'guideBackwardTitle' : 'guideForwardTitle'));
  if (h.ctx.dir === 'backward') {
    assert.match(node('guideText').textContent, /guideListenBackwardText/);
    assert.equal(node('guideResult').hidden, false);
    assert.equal(node('guideExpected').children.map(child => child.textContent).join(''), condition === '3b' ? '472' : '72');
  }
  click('guideNext');
  assert.equal(h.timers.size, 0, 'navigation cancels the demonstration timers');
  assert.ok(h.keys.every(key => key.disabled), 'second step plays and demonstrates before input');
  digit('0');
  assert.ok(node('guideAnswer').children.every(child => child.textContent === ''));
  h.hear(0);
  assert.equal(h.keys[2].classList.values.has('guide-lit'), true);
  await h.finishAudio();
  h.advance(650);
  for (let i = 0; i < shown.length; i++) {
    if (i) h.advance(900);
    assert.equal(node('guideAnswer').children.map(child => child.textContent).join(''), shown.slice(0,i+1).join(''));
    assert.equal(h.keys[shown[i]].classList.values.has('guide-lit'), true);
  }
  h.advance(2000);
  assert.ok(node('guideAnswer').children.every(child => child.textContent === ''), 'demo clears before participant input');
  assert.ok(h.keys.every(key => !key.disabled));
  node('guideKeypad').handlers.click({ target: { closest: () => ({ id: 'guideCheck', dataset: {} }) } });
  assert.match(node('guideFeedback').textContent, /guideIncomplete/);
  digit('0');
  node('dinTutorial').handlers.keydown({ key: 'Backspace', target: {}, preventDefault() {} });
  assert.ok(node('guideAnswer').children.every(child => child.textContent === ''));
  const values = [2, 7, 4, 1, 9].slice(0, h.ctx.nDigits);
  if (h.ctx.dir === 'backward') {
    for (const value of values) digit(String(value));
    node('dinTutorial').handlers.keydown({ key: 'Enter', target: {}, preventDefault() {} });
    assert.equal(node('dinTutorial').dataset.step, '1');
    assert.match(node('guideFeedback').textContent, /guideReverseReminder/);
    for (let i = 0; i < values.length; i++) node('dinTutorial').handlers.keydown({ key: 'Backspace', target: {}, preventDefault() {} });
    values.reverse();
  }
  for (const value of values) digit(String(value));
  assert.equal(h.plays(), 0);
  assert.equal(h.records.length, 0);
  node('dinTutorial').handlers.keydown({ key: 'Enter', target: { tagName: 'H2' }, preventDefault() {} });
  assert.match(node('guideTitle').textContent, /guideReadyTitle/);
  click('guideNext');
  click('guideNext');
  assert.equal(h.plays(), 1, 'double click must not start two trials');
  assert.deepEqual(h.records, ['completed']);
  e.dinTutorial.offer();
  assert.equal(e.dinTutorial.isOpen(), false, 'must remember this session');
  e.dinUI.stage = 'responding';
  click('reviewTutorial');
  assert.equal(e.dinTutorial.isOpen(), false, 'must not interrupt timed response');
  e.dinUI.stage = 'ready';
  click('reviewTutorial');
  click('guideSkip');
  assert.equal(h.plays(), 1, 'skip must not auto-play');
  h.ctx.seen = false;
  h.ctx.firstCondition = false;
  e.dinTutorial.offer();
  assert.equal(node('dinStartChoice').open, true, 'each new condition offers a choice');
  click('chooseTutorial');
  assert.equal(node('dinTutorial').dataset.step, '0');
  click('guideNext');
  assert.equal(h.plays(), 1, 'every later condition must include the input exercise');
  assert.equal(node('dinTutorial').dataset.step, '1');
  await h.finishDemo();
  for (const value of values) digit(String(value));
  node('dinTutorial').handlers.keydown({ key: 'Enter', target: {}, preventDefault() {} });
  click('guideNext');
  assert.equal(h.plays(), 2);
  assert.equal(h.records.at(-1), 'completed');
  h.ctx.seen = false;
  h.ctx.started = true;
  e.dinTutorial.offer();
  assert.equal(e.dinTutorial.isOpen(), false, 'existing sessions must resume without forced tutorial');
  click('reviewTutorial');
  click('guideNext');
  await h.finishDemo();
  for (const value of values) digit(String(value));
  node('dinTutorial').handlers.keydown({ key: 'Enter', target: {}, preventDefault() {} });
  assert.equal(node('guidePracticeDetails').hidden, true, 'mid-test review must not promise a new practice block');
  assert.match(node('guideNext').textContent, /guideReturn/);
  click('guideNext');
  assert.equal(h.plays(), 2, 'returning from mid-test review must not auto-play or restart practice');
  console.log('PASS tutorial', condition, 'input, reverse order, skip, replay, transitions, isolation');
}

for (const language of ['english', 'mandarin', 'cantonese']) {
 for (const condition of ['2f', '2b', '3f', '3b', '5f']) {
  const h = harness(condition, language);
  const backward = h.ctx.dir === 'backward';
  const rule = { english: backward ? /reverse order/ : /same order/, mandarin: backward ? /倒过来/ : /听到的顺序/, cantonese: backward ? /倒過來/ : /聽到的次序/ }[language];
  const heard = [2, 7, 4, 1, 9].slice(0, h.ctx.nDigits);
  const expected = backward ? heard.slice().reverse() : heard;
  const incorrect = expected.slice().reverse();
  h.ctx.firstCondition = false;
  h.environment.dinTutorial.offer();
  assert.equal(h.node('dinStartChoice').open, true);
  assert.ok(h.node('choiceCondition').textContent.includes(String(h.ctx.nDigits)));
  assert.notEqual(h.node('chooseTest').textContent, 'guideChooseTest');
  h.click('chooseTutorial');
  assert.equal(h.node('dinTutorial').dataset.step, '0');
  assert.match(h.node('guideText').textContent, rule);
  assert.ok(h.node('guideTitle').textContent.includes(String(h.ctx.nDigits)));
  assert.equal(h.node('guideExpected').children.map(child => child.textContent).join(''), expected.join(''));
  assert.equal(h.node('guidePracticeDetails').hidden, true);
  assert.equal(h.node('guideExample').hidden, false);
  h.click('guideNext');
  await h.finishDemo();
  assert.match(h.node('guideText').textContent, rule);
  assert.ok(h.node('guideText').textContent.includes(String(h.ctx.nDigits)));
  for (const digit of incorrect) h.digit(String(digit));
  h.node('dinTutorial').handlers.keydown({ key: 'Enter', target: {}, preventDefault() {} });
  const feedback = h.node('guideFeedback').textContent;
  assert.match(feedback, rule);
  assert.ok(feedback.includes(expected.join(' ')));
  assert.equal(h.plays(), 0);
  assert.equal(h.records.length, 0);
  for (let i = 0; i < h.ctx.nDigits; i++) h.node('dinTutorial').handlers.keydown({ key: 'Backspace', target: {}, preventDefault() {} });
  for (const digit of expected) h.digit(String(digit));
  h.node('dinTutorial').handlers.keydown({ key: 'Enter', target: {}, preventDefault() {} });
  assert.equal(h.node('dinTutorial').dataset.step, '2');
  assert.equal(h.node('guidePracticeDetails').hidden, false);
  assert.equal(h.node('guideExample').hidden, true, 'avoid repeating the heard example on the final step');
  assert.match(h.node('guideText').textContent, rule);
  assert.equal(h.plays(), 0, 'tutorial must not start scored stimuli before confirmation');
  console.log('PASS complete instructions and corrective feedback:', condition, language);
 }
}

const blocked = harness('3b', undefined, false);
blocked.environment.dinTutorial.offer();
assert.equal(blocked.audioCalls.length, 0, 'the choice screen never starts audio');
blocked.click('chooseTutorial');
assert.equal(blocked.audioCalls.length, 1);
blocked.click('guideSkip');
await Promise.resolve();
blocked.advance(10000);
assert.equal(blocked.timers.size, 0);
assert.ok(blocked.keys.every(key => !key.classList.values.has('guide-lit')));
assert.equal(blocked.plays(), 0);
console.log('PASS audio gesture fallback and skip cancellation');

const failed = harness('3b');
failed.environment.dinTutorialAudio.play = async () => { throw new Error('Playback unavailable'); };
failed.environment.dinTutorial.offer();
failed.click('chooseTutorial');
await new Promise(setImmediate);
assert.match(failed.node('guideDemoPhase').textContent, /guideAudioError/);
assert.match(failed.node('guideReplay').textContent, /guidePlayAudio/);
assert.equal(failed.timers.size, 0, 'failed playback must not run a silent answer animation');
failed.click('guideNext');
await new Promise(setImmediate);
assert.ok(failed.keys.every(key => !key.disabled), 'failed audio must not trap the participant');
assert.match(failed.node('guideDemoPhase').textContent, /guideAudioError/);
assert.equal(failed.plays(), 0);
console.log('PASS failed playback has a retry prompt and never runs a silent demonstration');

for (const condition of ['2f', '2b', '3f', '3b', '5f']) {
  const h = harness(condition);
  h.environment.dinTutorial.offer();
  h.environment.dinTutorial.offer();
  let prevented = false;
  h.node('dinStartChoice').handlers.cancel({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true, 'Escape must not accidentally bypass the start choice');
  assert.equal(h.environment.dinTutorial.isOpen(), true, 'choice blocks scored input/playback');
  h.click('chooseTest');
  h.click('chooseTest');
  h.click('chooseTutorial');
  assert.equal(h.plays(), 1, 'direct start is a single call to the existing practice/test flow');
  assert.equal(h.environment.dinTutorial.isOpen(), false);
  assert.equal(h.node('dinTutorial').open, false);
  assert.equal(h.audioCalls.length, 0);
  assert.deepEqual(h.records, ['skipped']);
  assert.equal(h.timers.size, 0);
  console.log('PASS tutorial choice and duplicate-safe direct start:', condition);
}
