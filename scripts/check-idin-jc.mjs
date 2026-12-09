import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const root = 'public/tools/digit-in-noise-test/';
function harness(active = true) {
  const store = new Map([['fixedNoiseGain', '0.15'], ['uiLang', 'english'], ['userInfo', '{"pid":"RESEARCH"}']]);
  const nodes = new Map();
  const node = id => {
    if (!nodes.has(id)) nodes.set(id, {
      value: '', checked: false, disabled: false, hidden: false, textContent: '', dataset: {}, style: {},
      handlers: {}, addEventListener(type, callback) { this.handlers[type] = callback; }, focus() {},
      setAttribute(key, value) { this[key] = value; }, removeAttribute(key) { delete this[key]; },
      children: [], append(...items) { this.children.push(...items); }, replaceChildren(...items) { this.children = items; }
    });
    return nodes.get(id);
  };
  const context = vm.createContext({
    Date, Intl, URLSearchParams, crypto: webcrypto, console: { log() {}, warn() {}, error() {} }, setTimeout, clearTimeout,
    location: { search: active ? '?project=jc' : '', href: '' },
    document: { documentElement: { dataset: {} }, getElementById: node, addEventListener() {}, createElement: tag => node(tag + nodes.size) },
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    addEventListener() {}
  });
  context.window = context;
  const run = path => vm.runInContext(fs.readFileSync(root + path, 'utf8'), context);
  run('js/jc-project.js');
  return { context, store, node, run };
}
function prepare(h) {
  const record = { projectId: 'jc-hearing-care', protocolVersion: h.context.dinProject.version,
    fixedNoiseGain: 1, stimLang: 'cantonese', confirmedAt: new Date().toISOString(), method: 'staff_confirmed_device_volume' };
  h.context.dinStorage.setItem('device_calibration', JSON.stringify(record));
  return record;
}
function fill(h, date = ['1950', '2', '28']) {
  h.node('jcId').value = '  JC-001  ';
  ['birthYear', 'birthMonth', 'birthDay'].forEach((id, i) => { h.node(id).value = date[i]; });
  h.node('jcForm').handlers.submit({ preventDefault() {} });
}
assert.equal(harness(false).context.dinProject, undefined);
const h = harness();
const { dinProject: p, dinStorage: storage } = h.context;
for (const date of ['1950-02-28', '2000-02-29']) assert.equal(p.validBirthDate(date), true);
for (const date of ['1950-02-30', '1900-02-29', '2000-13-01', '9999-01-01', '1899-01-01', '2000-2-1']) assert.equal(p.validBirthDate(date), false, date);
assert.equal(storage.getItem('fixedNoiseGain'), '1');
assert.equal(storage.getItem('uiLang'), 'cantonese');
h.run('js/jc-entry.js');
assert.equal(h.node('jcNext').disabled, true);
fill(h);
assert.equal(h.context.location.href, '');
assert.equal(storage.getItem('userInfo'), null);

const ready = harness();
const calibration = prepare(ready);
ready.run('js/jc-entry.js');
fill(ready, ['1950', '2', '30']);
assert.equal(ready.context.location.href, '');
fill(ready);
const user = ready.context.dinProject.read('userInfo');
assert.equal(user.pid, 'JC-001');
assert.equal(user.dateOfBirth, '1950-02-28');
assert.equal(user.stimLang, 'cantonese');
assert.deepEqual(Array.from(user.testConditions), ['3f', '3b']);
assert.equal('gender' in user || 'education' in user || 'age' in user, false);
assert.match(ready.context.location.href, /^test\.html.*project=jc$/);
assert.equal(ready.store.get('userInfo'), '{"pid":"RESEARCH"}');
assert.equal(ready.context.dinProject.validUser({ ...user, stimLang: 'mandarin' }), false);
assert.equal(ready.context.dinProject.validUser({ ...user, testConditions: ['3b', '3f'] }), false);

for (const complete of [false, true]) {
  const pending = harness(); prepare(pending);
  const old = { sessionId: 'pending-test', formalIdx: complete ? { '3f': 24, '3b': 24 } : { '3f': 2 }, trials: [] };
  pending.context.dinStorage.setItem('userInfo', JSON.stringify(user));
  pending.context.dinStorage.setItem('din_session', JSON.stringify(old));
  pending.run('js/jc-entry.js'); fill(pending);
  assert.equal(pending.context.location.href, '');
  assert.equal(pending.context.dinProject.read('din_session').sessionId, 'pending-test');
  assert.equal(pending.node('jcResume').hidden, false);
  pending.node('jcResume').handlers.click();
  assert.ok(pending.context.location.href.startsWith(complete ? 'results.html' : 'test.html'));
}

// Recovery uses durable snapshots, never discards an unfinished or unuploaded session.
for (const complete of [false, true]) {
  const recovery = harness();
  const deviceReceipt = prepare(recovery);
  const rs = recovery.context.dinStorage;
  const old = { sessionId: 'parked', formalIdx: complete ? { '3f': 24, '3b': 24 } : { '3f': 5 }, trials: [{response:'123'}] };
  const queue = { status: 'failed', payload: { meta: { completionMode: { '3f':'independent', '3b':'staff_assisted' } } } };
  rs.setItem('userInfo', JSON.stringify(user)); rs.setItem('din_session', JSON.stringify(old));
  rs.setItem('din_calibration', JSON.stringify(deviceReceipt)); rs.setItem('idin_result_upload_v1:parked', JSON.stringify(queue));
  recovery.run('js/jc-entry.js'); recovery.run('js/jc-recovery.js');
  assert.equal(recovery.node('jcNext').disabled, true);
  recovery.node('jcPark').handlers.click();
  recovery.node('jcParkSave').handlers.click();
  assert.equal(rs.getItem('session_archives_v1'), null, 'explicit staff acknowledgement required');
  recovery.node('jcParkAcknowledged').checked = true;
  recovery.node('jcParkAcknowledged').handlers.change();
  recovery.node('jcParkSave').handlers.click();
  const archive = JSON.parse(rs.getItem('session_archives_v1'))[0];
  assert.deepEqual(JSON.parse(archive.snapshot.din_session), old);
  assert.equal(archive.snapshot.userInfo, JSON.stringify(user));
  assert.equal(rs.getItem('din_session'), null);
  assert.equal(rs.getItem('userInfo'), null);
  assert.equal(rs.getItem('idin_result_upload_v1:parked'), JSON.stringify(queue));
  assert.deepEqual(JSON.parse(rs.getItem('device_calibration')), deviceReceipt);
  assert.equal(recovery.store.get('userInfo'), '{"pid":"RESEARCH"}');
  assert.equal(recovery.node('jcNext').disabled, false);
  recovery.run('js/jc-recovery.js');
  const restore = recovery.node('jcArchives').children[0].children[2];
  assert.equal(restore.disabled, false, 'archived record is recoverable after refresh');
  rs.setItem('userInfo', JSON.stringify({...user,pid:'NEW'}));
  restore.handlers.click();
  assert.equal(JSON.parse(rs.getItem('userInfo')).pid, 'NEW', 'restore cannot overwrite another unfinished participant');
  rs.removeItem('userInfo'); restore.handlers.click();
  assert.equal(rs.getItem('din_session'), JSON.stringify(old));
  assert.equal(rs.getItem('userInfo'), JSON.stringify(user));
  assert.equal(rs.getItem('idin_result_upload_v1:parked'), JSON.stringify(queue));
  assert.ok(JSON.parse(rs.getItem('session_archives_v1'))[0].restoredAt);
  recovery.node('jcResume').handlers.click();
  assert.ok(recovery.context.location.href.startsWith(complete ? 'results.html' : 'test.html'));
}
for (const failure of ['quota', 'changed']) {
  const recovery = harness(); prepare(recovery);
  const rs = recovery.context.dinStorage;
  rs.setItem('userInfo', JSON.stringify(user));
  rs.setItem('din_session', '{"sessionId":"protected","trials":[1,2]}');
  recovery.run('js/jc-entry.js'); recovery.run('js/jc-recovery.js');
  recovery.node('jcPark').handlers.click(); recovery.node('jcParkAcknowledged').checked = true;
  if (failure === 'changed') rs.setItem('din_session', '{"sessionId":"protected","trials":[1,2,3]}');
  else {
    const set = rs.setItem;
    rs.setItem = (key, value) => { if (key === 'session_archives_v1') throw new Error('quota'); set(key,value); };
  }
  const before = rs.getItem('din_session');
  recovery.node('jcParkSave').handlers.click();
  assert.equal(rs.getItem('din_session'), before);
  assert.equal(rs.getItem('userInfo'), JSON.stringify(user));
  assert.equal(rs.getItem('session_archives_v1'), null);
  assert.equal(recovery.node('jcNext').disabled, true);
}
console.log('PASS JC recovery: archive, refresh, restore, pending-upload preservation, quota failure and stale-page protection');

// Collect and retry the real upload payload, using a local stub rather than the server.
const session = { sessionId: 'jc-local-result', userInfo: user, conditionOrder: ['3f', '3b'],
  formalIdx: { '3f': 24, '3b': 24 }, trials: [{ condition: '3f', language: 'cantonese', practice: false }] };
ready.context.dinStorage.setItem('din_session', JSON.stringify(session));
ready.context.dinStorage.setItem('din_calibration', JSON.stringify({ confirmedAt: 'CHANGED-LATER' }));
ready.context.t = key => key;
ready.context.navigator = { userAgent: 'LOCAL-QA' };
ready.context.finalizeAndGetResults = () => ({ summary: {}, condResults: {}, trials: session.trials });
ready.context.addEventListener = () => {};
const results = fs.readFileSync(root + 'results.html', 'utf8');
ready.run('js/jc-results.js');
for (const script of results.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(script[1], ready.context);
const payload = vm.runInContext('collectResults().payload', ready.context);
assert.equal(payload.userInfo.dateOfBirth, '1950-02-28');
assert.equal(payload.meta.projectId, 'jc-hearing-care');
assert.equal(payload.meta.fixedNoiseGain, 1);
assert.equal(payload.meta.calibration.confirmedAt, calibration.confirmedAt, 'use participant calibration snapshot');
let sent;
ready.context.fetch = async (_url, options) => { sent = JSON.parse(options.body); throw new Error('offline'); };
await vm.runInContext('uploadRecord(ensureUploadRecord(null, collectResults().payload))', ready.context);
assert.equal(sent, undefined, 'JC results must not upload without completion modes');
assert.equal(ready.node('returnHome').disabled, true);
vm.runInContext('jcResults.init(() => currentUploadRecord, writeUploadRecord, renderUploadState)', ready.context);
function select(id) { ready.node(id).checked = true; ready.node(id).handlers.change(); }
select('jc3fAssisted');
select('jc3fIndependent');
assert.equal(ready.node('jc3fAssisted').checked, false, 'choices are mutually exclusive');
await vm.runInContext('uploadRecord(currentUploadRecord)', ready.context);
assert.equal(sent, undefined, 'both conditions are required');
select('jc3bAssisted');
assert.equal(ready.node('retryUpload').disabled, false);
vm.runInContext('ensureUploadRecord(null, collectResults().payload)', ready.context);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').payload.meta.completionMode['3b'], 'staff_assisted', 'draft survives refresh');
await vm.runInContext('uploadRecord(currentUploadRecord)', ready.context);
assert.equal(sent.userInfo.dateOfBirth, '1950-02-28');
assert.deepEqual(sent.meta.completionMode, { '3f': 'independent', '3b': 'staff_assisted' });
assert.ok(sent.meta.completionModeConfirmedAt);
assert.equal(ready.node('jc3fIndependent').disabled, true, 'freeze metadata after upload attempt for idempotent retry');
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'failed');
vm.runInContext('currentUploadRecord.status = "uploading"; writeUploadRecord(currentUploadRecord); ensureUploadRecord(null, collectResults().payload)', ready.context);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'failed', 'refresh after interrupted upload permits retry');
const firstSent = sent;
ready.context.fetch = async (_url, options) => { sent = JSON.parse(options.body); return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, id: 'LOCAL-ONLY' }) }; };
await vm.runInContext('uploadRecord(currentUploadRecord)', ready.context);
assert.deepEqual(sent.meta.completionMode, firstSent.meta.completionMode);
assert.equal(sent.meta.upload.uploadClientId, firstSent.meta.upload.uploadClientId);
assert.equal(sent.meta.completionModeConfirmedAt, firstSent.meta.completionModeConfirmedAt);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'saved');
assert.equal(ready.node('returnHome').disabled, false);
assert.equal(ready.store.has('idin_result_upload_v1:jc-local-result'), false, 'queue must be project scoped');
ready.run('js/jc-entry.js');
fill(ready, ['1960', '1', '1']);
assert.equal(ready.context.dinProject.read('userInfo').dateOfBirth, '1960-01-01');
assert.equal(ready.context.dinProject.read('din_session'), null);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'saved', 'starting next participant preserves saved queue');

const staff = harness();
let finishLoading;
staff.context.loadLanguageAudio = async (lang, { onProgress }) => {
  assert.equal(lang, 'cantonese'); onProgress({ loaded: 10, total: 11 });
  await new Promise(resolve => { finishLoading = resolve; });
  onProgress({ loaded: 11, total: 11 });
};
staff.context.audioContext = { sampleRate: 48000 };
staff.context.stopNoiseLoop = () => {};
staff.context.startNoiseLoop = async () => { throw new Error('blocked'); };
staff.run('js/jc-calibrate.js');
assert.equal(staff.node('jcPlayNoise').disabled, true);
assert.equal(staff.node('jcAudioProgress').value, 10);
assert.match(staff.node('jcAudioStatus').textContent, /噪音/);
finishLoading();
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(staff.node('jcPlayNoise').disabled, false);
assert.equal(staff.node('jcAudioProgress').value, 11);
assert.equal(staff.node('jcAudioLoading')['aria-busy'], 'false');
await staff.node('jcPlayNoise').handlers.click();
assert.equal(staff.node('jcStaffConfirm').disabled, true, 'failed playback cannot confirm calibration');
assert.equal(staff.context.dinProject.calibration(), null);
staff.context.startNoiseLoop = async lang => { assert.equal(lang, 'cantonese'); };
await staff.node('jcPlayNoise').handlers.click();
staff.node('jcStopNoise').handlers.click();
staff.node('jcStaffConfirm').checked = true;
staff.node('jcStaffConfirm').handlers.change();
staff.node('jcSaveCalibration').handlers.click();
assert.equal(staff.context.dinProject.calibration().fixedNoiseGain, 1);
assert.equal(staff.context.dinProject.calibration().audioContextSampleRate, 48000);
assert.equal(staff.store.get('fixedNoiseGain'), '0.15');

const loadingFailure = harness();
loadingFailure.context.loadLanguageAudio = async () => { throw new Error('offline'); };
loadingFailure.run('js/jc-calibrate.js');
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(loadingFailure.node('jcPlayNoise').disabled, true);
assert.equal(loadingFailure.node('jcRetryAudio').hidden, false);
assert.match(loadingFailure.node('jcAudioStatus').textContent, /未能載入/);
loadingFailure.context.loadLanguageAudio = async (_lang, { onProgress }) => onProgress({ loaded: 11, total: 11 });
await loadingFailure.node('jcRetryAudio').handlers.click();
assert.equal(loadingFailure.node('jcPlayNoise').disabled, false);
assert.equal(loadingFailure.node('jcRetryAudio').hidden, true);

// Expose only test-local hooks for the existing admin IIFE.
const admin = harness(false);
let exported;
admin.context.Blob = Blob;
admin.context.URL = { createObjectURL: blob => { exported = blob; return 'blob:local'; } };
admin.context.document.createElement = () => ({ click() {} });
admin.context.document.querySelector = selector => admin.node(selector.slice(1));
admin.node('detailDialog').showModal = () => {};
const adminSource = fs.readFileSync(root + 'admin.js', 'utf8');
const marker = '  // ===== Bootstrap =====';
assert.ok(adminSource.includes(marker));
vm.runInContext(adminSource.replace(marker, 'window.adminQA = { exportCurrentSummaryCSV, openDetail, setItems: items => { currentItems = items; } };\n' + marker), admin.context);
admin.context.adminQA.setItems([sent, { userInfo: { pid: 'OLD-RESEARCH' }, trials: [] }]);
admin.context.adminQA.exportCurrentSummaryCSV();
const csv = await exported.text();
assert.ok(csv.includes('"projectId","dateOfBirth","staffCalibrationConfirmedAt"'));
assert.ok(csv.includes('"jc-hearing-care","1950-02-28"'));
assert.ok(csv.includes('OLD-RESEARCH'));
assert.ok(csv.includes('"completionMode3f","completionMode3b"'));
assert.ok(csv.includes('"independent","staff_assisted"'));
admin.context.adminQA.openDetail(sent);
assert.ok(admin.node('dlgMain').innerHTML.includes('1950-02-28'));
assert.ok(admin.node('dlgMain').innerHTML.includes('jc-hearing-care'));
assert.ok(admin.node('dlgMain').innerHTML.includes('staff_assisted'));
assert.match(results, /if \(!window.dinProject && currentUploadRecord.status !== 'saved'\)/, 'research automatic upload remains unchanged');
console.log('PASS JC entry: DOB validation, calibration gate, fixed protocol, session recovery, isolated queue, matching metadata and upload retry');
console.log('PASS staff calibration failure/success, next-participant protection and admin DOB/project export');
