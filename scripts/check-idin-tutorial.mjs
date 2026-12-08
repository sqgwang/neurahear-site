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
  assert.match(node('guideTitle').textContent, new RegExp('cond_' + condition));
  click('guideNext');
  if (h.ctx.dir === 'backward') {
    assert.equal(h.plays(), 1, 'later backward conditions must include the reversal exercise');
    assert.equal(node('dinTutorial').dataset.step, '1');
    for (const value of values) digit(String(value));
    node('dinTutorial').handlers.keydown({ key: 'Enter', target: {}, preventDefault() {} });
    click('guideNext');
  }
  assert.equal(h.plays(), 2);
  assert.equal(h.records.at(-1), h.ctx.dir === 'backward' ? 'completed' : 'acknowledged');
  h.ctx.seen = false;
  h.ctx.started = true;
  e.dinTutorial.offer();
  assert.equal(e.dinTutorial.isOpen(), false, 'existing sessions must resume without forced tutorial');
  console.log('PASS tutorial', condition, 'input, reverse order, skip, replay, transitions, isolation');
}

for (const [language, rule] of [['english', /reverse order/], ['mandarin', /倒过来/], ['cantonese', /倒過來/]]) {
  const h = harness('3b', language);
  h.ctx.firstCondition = false;
  h.environment.dinTutorial.offer();
  assert.equal(h.node('dinTutorial').dataset.step, '0');
  assert.match(h.node('guideText').textContent, rule);
  h.click('guideNext');
  for (const digit of ['2', '7', '4']) h.digit(digit);
  h.node('dinTutorial').handlers.keydown({ key: 'Enter', target: {}, preventDefault() {} });
  const feedback = h.node('guideFeedback').textContent;
  assert.match(feedback, rule);
  assert.ok(feedback.includes('2 7 4') && feedback.includes('4 7 2'));
  assert.equal(h.plays(), 0);
  assert.equal(h.records.length, 0);
  console.log('PASS backward instruction and corrective feedback in', language);
}
