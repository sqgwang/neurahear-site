import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Exercise the real state machine with a silent audio adapter and in-memory storage.
// Nothing is sent to a server, and the stimulus renderer itself is not altered.
async function runCondition(condition, project = false, notHeard = false) {
  const storage = new Map();
  if (project) {
    storage.set('userInfo', '{"pid":"RESEARCH-UNCHANGED"}');
    storage.set('din_session', '{"sessionId":"RESEARCH-UNCHANGED"}');
    storage.set('fixedNoiseGain', '0.2');
  }
  const originalStorage = new Map(storage);
  const elements = new Map();
  const getElement = id => {
    if (!elements.has(id)) elements.set(id, {
      textContent: '', style: {}, dataset: {}, disabled: false,
      classList: { add() {}, remove() {} }
    });
    return elements.get(id);
  };
  const context = vm.createContext({
    console, Date, Math, Promise, setTimeout, clearTimeout, URLSearchParams, Intl,
    addEventListener() {},
    localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, String(value))
    },
    location: { href: '', search: project ? '?project=jc' : '' },
    document: {
      documentElement: { dataset: {} },
      getElementById: getElement,
      querySelectorAll: () => [],
      addEventListener() {}
    },
    t: key => key,
    AudioContext: class {},
    testCondition: condition,
    testProject: project,
    testNotHeard: notHeard
  });
  context.window = context;
  if (project) vm.runInContext(fs.readFileSync('public/tools/digit-in-noise-test/js/jc-project.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('public/tools/digit-in-noise-test/js/app.js', 'utf8'), context);
  const result = await vm.runInContext(`(async () => {
    let answer = '';
    let playbackCount = 0;
    sleep = async () => {};
    resumeAudioContextForPlayback = async () => {};
    loadLanguageAudio = async language => { langBuffers[language] = {}; };
    renderMixedBufferAndPlay = async (_digits, snr) => {
      const before = session.trials.length;
      await submitInput('not_heard');
      if (session.trials.length !== before) throw new Error('Not-heard accepted during audio');
      if (!document.getElementById('notHeard').disabled) throw new Error('Not-heard button enabled during audio');
      playbackCount++;
      session.playbackEndedAt = Date.now();
      return { effectiveSNR: snr };
    };
    getCurrentInput = () => answer;
    updateBoxesFromString = value => { answer = value; };
    setInputBoxes = () => {};
    sessionStore.setItem('userInfo', JSON.stringify({
      pid: 'LOCAL-PROTOCOL-CHECK', stimLang: testProject ? 'cantonese' : 'mandarin',
      ...(testProject ? { projectId: 'jc-hearing-care', dateOfBirth: '1950-02-28',
        projectProtocolVersion: window.dinProject.version,
        calibration: { fixedNoiseGain: 1, protocolVersion: window.dinProject.version } } : {}),
      testConditions: Array.isArray(testCondition) ? testCondition : [testCondition]
    }));
    let guidanceOpen = false;
    const offered = [];
    window.dinTutorial = {
      isOpen: () => guidanceOpen,
      offer: () => { guidanceOpen = true; offered.push(window.getDinGuidanceContext().id); }
    };
    showConditionIntro();
    for (const condition of session.conditionOrder) {
    const guidance = window.getDinGuidanceContext();
    if (guidance.dir !== COND_DEFS[condition].dir || guidance.nDigits !== COND_DEFS[condition].nDigits)
      throw new Error('Tutorial direction or digit count differs from actual scoring');
    const beforeGuide = JSON.stringify(session.trials);
    const beforePlayback = playbackCount;
    await startTrialPlay();
    await submitInput('not_heard');
    if (playbackCount !== beforePlayback) throw new Error('Trial played under tutorial');
    if (canAcceptResponseInput()) throw new Error('Research input accepted under tutorial');
    window.recordDinGuidance('skipped');
    if (JSON.stringify(session.trials) !== beforeGuide) throw new Error('Tutorial changed research data');
    if (!window.getDinGuidanceContext().seen) throw new Error('Skip not remembered in this session');
    guidanceOpen = false;
    await submitInput('not_heard');
    if (JSON.stringify(session.trials) !== beforeGuide) throw new Error('Not-heard accepted before playback');
    await startTrialPlay();
    if (document.getElementById('notHeard').disabled) throw new Error('Not-heard button not enabled after playback');
    answer = '';
    const beforeEmpty = session.trials.length;
    await submitInput();
    if (session.trials.length !== beforeEmpty) throw new Error('Empty response was recorded');
    const expected = () => COND_DEFS[condition].dir === 'backward'
      ? session.currentDigits.slice().reverse().join('') : session.currentDigits.join('');
    answer = testNotHeard ? '1' : '0'.repeat(COND_DEFS[condition].nDigits);
    await submitInput(testNotHeard ? 'not_heard' : 'digits');
    if (session.practiceIdx[condition] !== 0) throw new Error('Incorrect practice advanced');
    for (let i = 0; i < N_PRACTICE; i++) {
      answer = expected();
      await submitInput(testNotHeard && i === 2 ? 'not_heard' : 'digits');
    }
    if (session.phase[condition] !== 'formal') throw new Error('Formal phase not reached');
    for (let i = 0; i < N_FORMAL; i++) {
      answer = i % 2 === 0 ? expected() : '0'.repeat(COND_DEFS[condition].nDigits);
      const previousCount = session.trials.length;
      const saving = submitInput(testNotHeard && i % 2 ? 'not_heard' : 'digits');
      await submitInput('not_heard');
      await saving;
      if (session.trials.length !== previousCount + 1) throw new Error('Double click duplicated a trial');
    }
    }
    return JSON.parse(JSON.stringify({
      trials: session.trials, offered, userInfo: session.userInfo, fixedNoiseGain,
      playbackCount, destination: location.href, result: finalizeAndGetResults()
    }));
  })()`, context);
  for (const [key, value] of originalStorage) assert.equal(storage.get(key), value, 'JC must not alter research storage: ' + key);
  return result;
}

(async () => {
  for (const condition of ['2f', '2b', '3f', '3b', '5f']) {
    const result = await runCondition(condition);
    assert.equal(result.destination, 'results.html?v=idin-20261209-jc-1');
    const formal = result.trials.filter(trial => !trial.practice);
    assert.equal(formal.length, 24);
    assert.equal(result.trials.filter(trial => trial.practice).length, 4);
    assert.equal(result.playbackCount, 28);
    assert.deepEqual(Array.from(formal, trial => trial.presentedSNR), Array.from({ length: 24 }, (_, i) => i % 2 ? -2 : 0));
    assert.equal(result.result.condResults[condition].SRT, -1);
    assert.ok(formal.every(trial => trial.uiVersion === 'idin-20261209-not-heard-1'));
    assert.equal(formal.filter(trial => trial.correct).length, 12);
    console.log('PASS', condition, 'practice retry, response validation, 24 trials, SNR steps, SRT, UI version');
    const withNotHeard = await runCondition(condition, false, true);
    const newFormal = withNotHeard.trials.filter(trial => !trial.practice);
    assert.equal(newFormal.length, 24);
    assert.equal(withNotHeard.result.condResults[condition].SRT, result.result.condResults[condition].SRT);
    assert.deepEqual(Array.from(newFormal, trial => trial.presentedSNR), Array.from(formal, trial => trial.presentedSNR));
    const optedOut = withNotHeard.trials.filter(trial => trial.responseType === 'not_heard');
    assert.equal(optedOut.length, 14);
    assert.ok(optedOut.every(trial => trial.response === '' && trial.correct === false && trial.rt_ms >= 0));
    assert.equal(optedOut[0].enteredBeforeNotHeard, '1');
    assert.ok(newFormal.filter(trial => trial.correct).every(trial => trial.responseType === 'digits'));
    console.log('PASS', condition, 'not-heard recording, partial input, practice rules, playback lock, duplicate prevention, unchanged incorrect-response SNR/SRT');
  }
  const order = ['3b', '5f', '2b', '3f', '2f'];
  const multiple = await runCondition(order);
  assert.deepEqual(Array.from(multiple.offered), order);
  assert.equal(multiple.destination, 'results.html?v=idin-20261209-jc-1');
  assert.equal(multiple.playbackCount, 28 * order.length);
  for (const condition of order) {
    assert.equal(multiple.result.condResults[condition].SRT, -1);
    assert.equal(multiple.result.condResults[condition].nFormalTrials, 24);
  }
  console.log('PASS mixed condition order, guidance gate, no tutorial trial records, unchanged per-condition SRT');
  const jc = await runCondition(['3f', '3b'], true);
  assert.deepEqual(Array.from(jc.offered), ['3f', '3b']);
  assert.equal(jc.destination, 'results.html?v=idin-20261209-jc-fresh-1&project=jc');
  assert.equal(jc.fixedNoiseGain, 1);
  assert.equal(jc.userInfo.dateOfBirth, '1950-02-28');
  assert.equal(jc.trials.filter(trial => !trial.practice).length, 48);
  assert.ok(jc.trials.every(trial => trial.language === 'cantonese'));
  assert.equal(jc.result.condResults['3f'].SRT, -1);
  assert.equal(jc.result.condResults['3b'].SRT, -1);
  console.log('PASS JC full protocol: Cantonese 3f then 3b, 48 formal trials, unity gain, DOB and isolated storage');
  for (const selected of ['3f', '3b']) {
    const single = await runCondition([selected], true);
    assert.deepEqual(Array.from(single.offered), [selected]);
    assert.equal(single.trials.filter(trial => !trial.practice).length, 24);
    assert.equal(single.result.condResults[selected].SRT, -1);
    assert.equal(single.result.summary.SRT3b_3, null);
    assert.equal(single.fixedNoiseGain, 1);
    assert.equal(single.destination, jc.destination);
  }
  console.log('PASS JC single forward/backward: guidance, practice, 24 formal trials and unchanged SRT calculation');
  const jcNotHeard = await runCondition(['3f', '3b'], true, true);
  assert.equal(jcNotHeard.trials.filter(trial => !trial.practice).length, 48);
  assert.equal(jcNotHeard.trials.filter(trial => !trial.practice && trial.responseType === 'not_heard').length, 24);
  assert.equal(jcNotHeard.result.condResults['3f'].SRT, -1);
  assert.equal(jcNotHeard.result.condResults['3b'].SRT, -1);
  console.log('PASS JC complete-only protocol with explicit not-heard responses');
  const admin = fs.readFileSync('public/tools/digit-in-noise-test/admin.js', 'utf8');
  const csv = vm.runInNewContext('(' + admin.slice(admin.indexOf('function trialsToCSV('), admin.indexOf('function srtSummary(')).trim() + ')');
  const legacy = { response: '274', correct: true, rt_ms: 1000 };
  const recent = { response: '', correct: false, responseType: 'not_heard', enteredBeforeNotHeard: '2', rt_ms: 500 };
  const rows = [legacy, recent];
  const before = JSON.stringify(rows);
  const lines = csv(rows).split('\n');
  const headers = lines[0].split(',');
  for (const field of ['responseType','enteredBeforeNotHeard','uiVersion']) assert.ok(headers.includes(field));
  assert.equal(lines[1].split(',')[headers.indexOf('responseType')], '""');
  assert.equal(lines[2].split(',')[headers.indexOf('responseType')], '"not_heard"');
  assert.equal(lines[2].split(',')[headers.indexOf('response')], '""');
  assert.equal(lines[2].split(',')[headers.indexOf('correct')], 'false');
  assert.equal(JSON.stringify(rows), before, 'export must not rewrite historical records');
  const results = fs.readFileSync('public/tools/digit-in-noise-test/results.html', 'utf8');
  const resultHeaders = results.match(/const headers = \[([\s\S]*?)\];/)[1];
  assert.ok(resultHeaders.includes("'responseType'"));
  assert.ok(resultHeaders.includes("'enteredBeforeNotHeard'"));
  console.log('PASS legacy/new trial CSV export preserves explicit opt-outs without rewriting old data');
})().catch(error => { console.error(error); process.exitCode = 1; });
