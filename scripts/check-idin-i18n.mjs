import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = 'public/tools/digit-in-noise-test/';
const storage = new Map([
  ['userInfo', JSON.stringify({ stimLang: 'mandarin', testConditions: ['3f', '3b'] })],
  ['din_session', JSON.stringify({ language: 'mandarin', trials: [{ response: '123' }] })],
  ['fixedNoiseGain', '0.5']
]);
const originalStorage = new Map(storage);
const listeners = new Map();
const label = { dataset: { i18n: 'introTitle' }, hasAttribute: () => false };
const placeholder = {
  getAttribute: attr => attr === 'data-i18n' ? 'requiredPlaceholder' : 'placeholder',
  setAttribute(attr, value) { this[attr] = value; }
};
const title = {
  getAttribute: () => 'backspace',
  setAttribute(attr, value) { this[attr] = value; }
};
const nodes = new Map();
const context = vm.createContext({
  localStorage: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value))
  },
  CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
  document: {
    documentElement: {},
    querySelectorAll: selector => ({ '[data-i18n]': [label], '[data-i18n-attr]': [placeholder], '[data-i18n-title]': [title] })[selector] || [],
    getElementById: id => nodes.get(id) || null,
    addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(fn); },
    dispatchEvent(event) { for (const fn of listeners.get(event.type) || []) fn(event); }
  },
  fetch() { throw new Error('Changing interface language must not submit results'); }
});
context.window = context;
vm.runInContext(fs.readFileSync(root + 'js/i18n.js', 'utf8'), context);
const dictionaries = vm.runInContext('JSON.parse(JSON.stringify(translations))', context);
assert.deepEqual(Object.keys(dictionaries.cantonese).sort(), Object.keys(dictionaries.english).sort());
for (const [key, value] of Object.entries(dictionaries.english)) {
  const tokens = text => (text.match(/\{\w+\}/g) || []).sort();
  assert.ok(dictionaries.cantonese[key].trim(), key);
  assert.deepEqual(tokens(value), tokens(dictionaries.cantonese[key]), key);
}
for (const [lang, code] of [['cantonese', 'zh-HK'], ['mandarin', 'zh-CN'], ['english', 'en'], ['cantonese', 'zh-HK']]) {
  context.setUILanguage(lang);
  assert.equal(context.document.documentElement.lang, code);
  assert.equal(storage.get('uiLang'), lang);
  assert.equal(label.textContent, dictionaries[lang].introTitle);
  assert.equal(placeholder.placeholder, dictionaries[lang].requiredPlaceholder);
  assert.equal(title['aria-label'], dictionaries[lang].backspace);
  for (const [key, value] of originalStorage) assert.equal(storage.get(key), value, key);
}
assert.equal(context.t('enterCount', { count: 3 }), '請輸入 3 個數字。');
assert.equal(context.t('uploadSaved', { serverId: 'QA' }), '已儲存至伺服器。紀錄編號：QA');

for (const page of ['index', 'info', 'calibrate', 'test', 'results']) {
  const html = fs.readFileSync(root + page + '.html', 'utf8');
  const select = html.match(/<select\b[^>]*\bid="uiLang"[^>]*>([\s\S]*?)<\/select>/)[1];
  const options = [...select.matchAll(/<option\b[^>]*value="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(options, ['english', 'mandarin', 'cantonese'], page);
  assert.ok(html.includes('js/i18n.js?v=' + (page === 'test' ? 'idin-20261209-start-choice-1' : 'idin-20261209-jc-1')), page);
  assert.ok(html.includes('js/app.js?v=' + (page === 'test' ? 'idin-20261209-not-heard-1' : 'idin-20261209-jc-1')), page);
  for (const match of html.matchAll(/location\.href\s*=\s*'([^']+)'/g)) {
    assert.ok(match[1].endsWith('.html?v=idin-20261209-jc-1'), page + ': ' + match[1]);
  }
  for (const match of html.matchAll(/data-i18n(?:-title)?="([^"]+)"/g)) {
    assert.ok(dictionaries.cantonese[match[1]], page + ': ' + match[1]);
  }
}

// Exercise result-status language changes without running upload or touching a server.
const resultsHTML = fs.readFileSync(root + 'results.html', 'utf8');
assert.ok(fs.readFileSync(root + 'test.html', 'utf8').includes('js/tutorial.js?v=idin-20261209-start-choice-1'));
for (const script of resultsHTML.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(script[1], context);
for (const id of ['uploadPanel', 'uploadBadge', 'retryUpload']) nodes.set(id, { dataset: {}, style: {} });
vm.runInContext("currentUploadRecord = { status: 'saved', serverId: 'QA', attemptCount: 1 };", context);
const before = vm.runInContext('JSON.stringify(currentUploadRecord)', context);
context.setUILanguage('english');
assert.equal(nodes.get('uploadBadge').textContent, 'Saved to server. Record ID: QA');
context.setUILanguage('cantonese');
assert.equal(nodes.get('uploadBadge').textContent, '已儲存至伺服器。紀錄編號：QA');
assert.equal(vm.runInContext('JSON.stringify(currentUploadRecord)', context), before);
for (const match of fs.readFileSync(root + 'js/app.js', 'utf8').matchAll(/location\.href\s*=\s*'([^']+)'/g)) {
  assert.ok(match[1].endsWith('.html?v=idin-20261209-jc-1'), match[1]);
}
console.log('PASS iDIN three-language interfaces: complete dictionaries, placeholders, versioned page flow, zh-HK, upload status, unchanged stimulus/session/calibration data');
