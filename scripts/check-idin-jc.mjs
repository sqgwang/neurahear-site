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
      children: [], append(...items) { this.children.push(...items); }, replaceChildren(...items) { this.children = items; },
      appendChild(item) { this.children.push(item); }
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
  run('js/jc-completed.js');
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
assert.equal(ready.node('jcSelect3f').checked, true, 'default is forward only');
assert.equal(ready.node('jcSelect3b').checked, false);
ready.node('jcSelect3b').checked = true;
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

const formalTrials = (conditions = ['3f','3b']) => conditions.flatMap(condition => Array.from({length:24}, (_,i) => ({
  condition, practice:false, language:'cantonese', trialIndexInCond:i
})));
for (const complete of [false, true]) {
  const pending = harness(); const receipt = prepare(pending);
  const old = { sessionId:'previous-test', formalIdx: complete ? {'3f':24,'3b':24} : {'3f':2},
    trials:complete ? formalTrials() : formalTrials().slice(0,2) };
  pending.context.dinStorage.setItem('userInfo',JSON.stringify(user));
  pending.context.dinStorage.setItem('din_session',JSON.stringify(old));
  pending.run('js/jc-entry.js');
  assert.equal(pending.context.dinStorage.getItem('din_session'),null);
  assert.equal(pending.context.dinStorage.getItem('userInfo'),null);
  assert.equal(pending.node('jcNext').disabled,false);
  assert.equal(pending.context.jcCompleted.pending().length,complete ? 1 : 0);
  assert.equal(pending.context.dinStorage.getItem('session_archives_v1'),null,'no incomplete archive is created');
  assert.equal(pending.store.get('userInfo'),'{"pid":"RESEARCH"}');
  assert.equal(pending.context.dinStorage.getItem('device_calibration'),JSON.stringify(receipt));
  if (complete) {
    pending.node('jcCompletedList').children[0].handlers.click();
    assert.ok(pending.context.location.href.startsWith('results.html'));
    assert.equal(pending.context.dinStorage.getItem('din_session'),JSON.stringify(old));
    pending.run('js/jc-entry.js');
    assert.equal(pending.context.jcCompleted.pending().length,1,'refresh does not duplicate completed results');
  }
  fill(pending);
  assert.ok(pending.context.location.href.startsWith('test.html'),'old results never block the next participant');
  assert.equal(pending.context.dinStorage.getItem('din_session'),null);
}
const countsOnly = { formalIdx:{'3f':24,'3b':24}, trials:[] };
assert.equal(p.complete(countsOnly),false,'counter alone is not a completed test');
assert.equal(p.complete({...countsOnly,trials:formalTrials().slice(0,47)}),false);
assert.equal(p.complete({...countsOnly,trials:formalTrials()}),true);
assert.equal(p.complete({...countsOnly,trials:{}}),false);
assert.equal(p.complete({...countsOnly,trials:[...formalTrials(),{practice:false,condition:'2f'}]}),false);
for (const chosen of [['3f'], ['3b'], ['3f','3b']]) {
  const single = harness(); prepare(single); single.run('js/jc-entry.js');
  single.node('jcSelect3f').checked = chosen.includes('3f');
  single.node('jcSelect3b').checked = chosen.includes('3b');
  fill(single);
  const participant = single.context.dinProject.read('userInfo');
  assert.deepEqual(Array.from(participant.testConditions), chosen);
  assert.equal(single.context.dinProject.validUser(participant), true);
  const completed = {sessionId:'selected-test', conditionOrder:chosen, userInfo:participant,
    formalIdx:Object.fromEntries(chosen.map(id=>[id,24])), trials:formalTrials(chosen)};
  assert.equal(p.complete(completed), true);
  assert.equal(p.complete({...completed,trials:completed.trials.slice(0,-1)}), false);
  assert.equal(p.complete({...completed,conditionOrder:[]}), false);
  if (chosen.length === 1) {
    assert.equal(p.complete({...completed,userInfo:{testConditions:['3f','3b']}}), false, 'partial dual test cannot become a single test');
    assert.equal(p.complete({formalIdx:completed.formalIdx,trials:completed.trials}), false, 'legacy records default to both, never single');
  }
  single.context.dinStorage.setItem('din_session',JSON.stringify(completed));
  single.run('js/jc-entry.js');
  assert.equal(single.context.jcCompleted.pending().length,1);
  assert.equal(single.node('jcSelect3f').checked,true,'next participant defaults to forward');
  assert.equal(single.node('jcSelect3b').checked,false);
  assert.equal(single.context.jcCompleted.restore('selected-test'),true);
  assert.deepEqual(Array.from(single.context.dinProject.read('userInfo').testConditions),chosen);
}
const empty = harness(); prepare(empty); empty.run('js/jc-entry.js');
empty.node('jcSelect3f').checked = false;
fill(empty);
assert.equal(empty.context.location.href,'');
assert.equal(empty.context.dinProject.read('userInfo'),null);
assert.match(empty.node('jcStatus').textContent,/至少/);
empty.node('jcSelect3b').checked = true;
empty.node('jcSelect3b').handlers.change();
assert.equal(empty.node('jcStatus').textContent,'');
for (const invalid of [[],['3b','3f'],['3f','3f'],['2f'],null]) assert.equal(p.validConditions(invalid),false);
const interrupted = harness(); prepare(interrupted);
interrupted.context.dinStorage.setItem('userInfo',JSON.stringify(user));
interrupted.context.dinStorage.setItem('din_session',JSON.stringify({sessionId:'interrupted',trials:formalTrials().slice(0,3)}));
interrupted.run('js/jc-project.js');
await interrupted.context.prepareJcTest();
assert.ok(interrupted.context.location.href.startsWith('jc.html'),'reloading a partial attempt returns to a fresh entry');
interrupted.run('js/jc-entry.js');
assert.equal(interrupted.context.dinStorage.getItem('din_session'),null);
assert.equal(interrupted.context.jcCompleted.pending().length,0);
const noSpace = harness(); prepare(noSpace);
noSpace.context.dinStorage.setItem('userInfo',JSON.stringify(user));
const completeSession = {...countsOnly,sessionId:'must-preserve',trials:formalTrials()};
noSpace.context.dinStorage.setItem('din_session',JSON.stringify(completeSession));
const set = noSpace.context.dinStorage.setItem;
noSpace.context.dinStorage.setItem = (key,value) => {
  if (key === 'completed_sessions_v1') throw new Error('quota');
  set(key,value);
};
noSpace.run('js/jc-entry.js');
assert.equal(noSpace.context.dinStorage.getItem('din_session'),JSON.stringify(completeSession));
assert.equal(noSpace.node('jcNext').disabled,true,'a complete result must not be lost on quota failure');
console.log('PASS JC fresh-entry policy: discard incomplete, preserve complete, unblock new tests, verify all 48 formal trials');

// Collect and retry the real upload payload, using a local stub rather than the server.
const session = { sessionId: 'jc-local-result', userInfo: user, conditionOrder: ['3f', '3b'],
  formalIdx: { '3f': 24, '3b': 24 }, trials: formalTrials() };
ready.context.dinStorage.setItem('din_session', JSON.stringify(session));
ready.context.dinStorage.setItem('din_calibration', JSON.stringify({ confirmedAt: 'CHANGED-LATER' }));
ready.context.t = key => key;
ready.context.navigator = { userAgent: 'LOCAL-QA' };
ready.context.finalizeAndGetResults = () => ({ summary: { SRT3b_3: 2.25 },
  condResults: { '3f': { SRT: -9.75 }, '3b': { SRT: -7.5 } }, trials: session.trials });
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
assert.equal(ready.node('jcSrtSummary').hidden, false, 'results are visible before upload');
assert.equal(ready.node('jcResultId').textContent, 'JC-001');
assert.equal(ready.node('jcSrtForward').textContent, '-9.75');
assert.equal(ready.node('jcSrtBackward').textContent, '-7.50');
assert.equal(ready.node('jcSrtDifference').textContent, '+2.25');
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
const completeRaw = ready.context.dinStorage.getItem('din_session');
ready.context.dinStorage.setItem('din_session',JSON.stringify({...session,trials:session.trials.slice(0,47)}));
await vm.runInContext('uploadRecord(ensureUploadRecord(null, collectResults().payload))', ready.context);
assert.equal(sent,undefined,'incomplete JC results must not reach the server even with completion modes');
ready.context.dinStorage.setItem('din_session',completeRaw);
vm.runInContext('ensureUploadRecord(null, collectResults().payload)', ready.context);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').payload.meta.completionMode['3b'], 'staff_assisted', 'draft survives refresh');
await vm.runInContext('uploadRecord(currentUploadRecord)', ready.context);
assert.equal(sent.userInfo.dateOfBirth, '1950-02-28');
assert.deepEqual(sent.meta.completionMode, { '3f': 'independent', '3b': 'staff_assisted' });
assert.ok(sent.meta.completionModeConfirmedAt);
assert.equal(ready.node('jc3fIndependent').disabled, true, 'freeze metadata after upload attempt for idempotent retry');
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'failed');
assert.equal(ready.node('jcSrtDifference').textContent, '+2.25', 'failed upload must not hide results');
vm.runInContext('currentUploadRecord.status = "uploading"; writeUploadRecord(currentUploadRecord); ensureUploadRecord(null, collectResults().payload)', ready.context);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'failed', 'refresh after interrupted upload permits retry');
const firstSent = sent;
ready.context.fetch = async (_url, options) => { sent = JSON.parse(options.body); return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, id: 'LOCAL-ONLY' }) }; };
await vm.runInContext('uploadRecord(currentUploadRecord)', ready.context);
assert.deepEqual(sent.meta.completionMode, firstSent.meta.completionMode);
assert.equal(sent.meta.upload.uploadClientId, firstSent.meta.upload.uploadClientId);
assert.equal(sent.meta.completionModeConfirmedAt, firstSent.meta.completionModeConfirmedAt);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'saved');
assert.equal(ready.node('jcSrtForward').textContent, sent.perCondition.find(row => row.condition === '3f').SRT.toFixed(2));
assert.equal(ready.node('jcSrtBackward').textContent, sent.perCondition.find(row => row.condition === '3b').SRT.toFixed(2));
assert.equal(ready.node('jcSrtDifference').textContent, '+' + sent.diffs.SRT3b_3.toFixed(2));
assert.equal(ready.node('returnHome').disabled, false);
assert.equal(ready.store.has('idin_result_upload_v1:jc-local-result'), false, 'queue must be project scoped');
ready.run('js/jc-entry.js');
fill(ready, ['1960', '1', '1']);
assert.equal(ready.context.dinProject.read('userInfo').dateOfBirth, '1960-01-01');
assert.equal(ready.context.dinProject.read('din_session'), null);
assert.equal(ready.context.dinProject.read('idin_result_upload_v1:jc-local-result').status, 'saved', 'starting next participant preserves saved queue');

const display = harness(); display.run('js/jc-results.js');
for (const [forward, backward, difference, expected] of [
  [-9.75, -7.5, 2.25, ['-9.75','-7.50','+2.25']],
  [-7.5, -9.75, -2.25, ['-7.50','-9.75','-2.25']],
  [0, -0, 0, ['0.00','0.00','0.00']],
  [null, undefined, null, ['—','—','—']],
  [NaN, Infinity, -Infinity, ['—','—','—']],
  [-9, -7, 1.23, ['-9.00','-7.00','+1.23']]
]) {
  const record = { status:'pending', attemptCount:0, payload:{ participantId:'LOCAL',meta:{},
    perCondition:[null,{condition:'3b',SRT:backward},{condition:'3f',SRT:forward}], diffs:{SRT3b_3:difference} } };
  const original = JSON.stringify(record);
  display.context.jcResults.render(record);
  assert.deepEqual(['jcSrtForward','jcSrtBackward','jcSrtDifference'].map(id=>display.node(id).textContent),expected);
  assert.equal(JSON.stringify(record),original,'result display must not alter persisted/uploaded values');
}
const researchDisplay = harness(false); researchDisplay.run('js/jc-results.js');
for (const cond of ['3f','3b']) {
  const single = harness(); prepare(single); single.run('js/jc-entry.js');
  single.node('jcSelect3f').checked = cond === '3f';
  single.node('jcSelect3b').checked = cond === '3b';
  fill(single);
  const participant = single.context.dinProject.read('userInfo');
  const session = {sessionId:'single-'+cond,conditionOrder:[cond],userInfo:participant,
    formalIdx:{[cond]:24},trials:formalTrials([cond])};
  single.context.dinStorage.setItem('din_session',JSON.stringify(session));
  single.context.t = key=>key;
  single.context.navigator = {userAgent:'LOCAL-QA'};
  single.context.finalizeAndGetResults = ()=>({summary:{},condResults:{[cond]:{SRT:-9}},trials:session.trials});
  single.run('js/jc-results.js');
  for (const script of results.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(script[1],single.context);
  let uploaded;
  single.context.fetch = async (_url,options)=>{
    uploaded = JSON.parse(options.body);
    return {ok:true,status:200,text:async()=>JSON.stringify({ok:true,id:'LOCAL-ONLY'})};
  };
  await vm.runInContext('uploadRecord(ensureUploadRecord(null,collectResults().payload))',single.context);
  assert.equal(uploaded,undefined);
  assert.equal(single.node('jcSrtForwardRow').hidden,cond !== '3f');
  assert.equal(single.node('jcSrtBackwardRow').hidden,cond !== '3b');
  assert.equal(single.node('jcSrtDifferenceRow').hidden,true);
  const other = cond === '3f' ? '3b' : '3f';
  assert.equal(single.node(`jc${other}Completion`).hidden,true);
  vm.runInContext('jcResults.init(() => currentUploadRecord,writeUploadRecord,renderUploadState)',single.context);
  single.node(`jc${cond}Independent`).checked = true;
  single.node(`jc${cond}Independent`).handlers.change();
  assert.equal(single.node('retryUpload').disabled,false);
  await vm.runInContext('uploadRecord(currentUploadRecord)',single.context);
  assert.deepEqual(uploaded.meta.conditionOrder,[cond]);
  assert.deepEqual(uploaded.meta.completionMode,{[cond]:'independent'});
  assert.equal(uploaded.trials.length,24);
  assert.equal(single.node('returnHome').disabled,false);
}
console.log('PASS JC selection, single-condition result display, completion mode and manual upload');
assert.equal(researchDisplay.context.jcResults,undefined,'research result tables remain unchanged');
console.log('PASS JC SRT summary before/after upload, backward-minus-forward sign, zero/missing values and persisted-payload isolation');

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
