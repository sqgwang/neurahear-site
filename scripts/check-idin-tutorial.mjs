import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// A small DOM adapter runs the actual tutorial without audio or server access.
function harness(id, language) {
  const nodes = new Map();
  const make = () => ({
    textContent: '', dataset: {}, hidden: false, open: false, children: [],
    style: { setProperty() {} }, classList: { toggle() {}, add() {}, remove() {} },
    handlers: {}, attributes: {},
    addEventListener(type, fn) { this.handlers[type] = fn; },
    setAttribute(key, value) { this.attributes[key] = value; },
    replaceChildren() { this.children = []; },
    appendChild(child) { this.children.push(child); },
    focus() {}, showModal() { this.open = true; }, close() { this.open = false; }
  });
  const node = key => { if (!nodes.has(key)) nodes.set(key, make()); return nodes.get(key); };
  const ctx = { id, nDigits: Number(id[0]), dir: id[1] === 'b' ? 'backward' : 'forward', firstCondition: true, seen: false, started: false };
  const records = [];
  let plays = 0;
  const environment = {
    document: { getElementById: node, createElement: make, addEventListener() {} },
    localStorage: { getItem: () => language || 'english' },
    t: (key, vars = {}) => key + JSON.stringify(vars),
    dinUI: { stage: 'ready' },
    getDinGuidanceContext: () => ctx,
    recordDinGuidance: action => { records.push(action); ctx.seen = true; },
    startTrialPlay: () => { plays++; }
  };
  environment.window = environment;
  if (language) vm.runInNewContext(fs.readFileSync('public/tools/digit-in-noise-test/js/i18n.js', 'utf8'), environment);
  vm.runInNewContext(fs.readFileSync('public/tools/digit-in-noise-test/js/tutorial.js', 'utf8'), environment);
  const click = key => node(key).handlers.click();
  const digit = value => node('guideKeypad').handlers.click({ target: { closest: () => ({ dataset: { digit: value } }) } });
  return { node, ctx, records, click, digit, environment, plays: () => plays };
}

for (const condition of ['2f', '2b', '3f', '3b', '5f']) {
  const h = harness(condition);
  const { environment: e, node, click, digit } = h;
  e.dinTutorial.offer();
  assert.equal(e.dinTutorial.isOpen(), true);
  assert.equal(node('guideHeard').children.length, h.ctx.nDigits);
  assert.equal(node('guideResult').hidden, false, 'every condition shows both heard and entered examples');
  assert.match(node('guideTitle').textContent, new RegExp(h.ctx.dir === 'backward' ? 'guideBackwardTitle' : 'guideForwardTitle'));
  if (h.ctx.dir === 'backward') {
    assert.match(node('guideText').textContent, /guideListenBackwardText/);
    assert.equal(node('guideResult').hidden, false);
    assert.equal(node('guideExpected').children.map(child => child.textContent).join(''), condition === '3b' ? '472' : '72');
  }
  click('guideNext');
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
  assert.equal(node('dinTutorial').dataset.step, '0');
  click('guideNext');
  assert.equal(h.plays(), 1, 'every later condition must include the input exercise');
  assert.equal(node('dinTutorial').dataset.step, '1');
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
  assert.equal(h.node('dinTutorial').dataset.step, '0');
  assert.match(h.node('guideText').textContent, rule);
  assert.ok(h.node('guideTitle').textContent.includes(String(h.ctx.nDigits)));
  assert.equal(h.node('guideExpected').children.map(child => child.textContent).join(''), expected.join(''));
  assert.equal(h.node('guidePracticeDetails').hidden, true);
  assert.equal(h.node('guideExample').hidden, false);
  h.click('guideNext');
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
  assert.equal(h.plays(), 0, 'silent tutorial must not start audio before confirmation');
  console.log('PASS complete instructions and corrective feedback:', condition, language);
 }
}
