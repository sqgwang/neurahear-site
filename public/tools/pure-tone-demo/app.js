import { VERSION, FREQUENCIES, EARS, REFERENCE_RMS, NOISE_URL, RESPONSE_MS,
  validateOffsets, toneChannels, toneRms, normalizeReference, makePlan, summarize } from './protocol.js?v=20261211-1';

const el = id => document.getElementById(id);
const screens = ['setup', 'guide', 'listening', 'paused', 'results'];
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
let context, reference, referenceHash, loading = false;
let source = null, previewToken = 0, runToken = 0;
let mode = 'setup', returnMode = 'practice', pending = null, index = 0;
let session = null, report = null, practiceSucceeded = false;
const timers = new Set();
const plan = makePlan();
const show = name => screens.forEach(id => { el(id).hidden = id !== name; });
const later = (callback, ms) => {
  const id = setTimeout(() => { timers.delete(id); callback(); }, ms);
  timers.add(id);
  return id;
};
const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
function stopSource() {
  if (!source) return;
  source.onended = null;
  try { source.stop(); } catch { /* Already ended. */ }
  source.disconnect();
  source = null;
}
function stopAll() {
  runToken++;
  previewToken++;
  clearTimers();
  pending = null;
  stopSource();
  el('stopAudio').disabled = true;
}
function getContext() {
  if (!context) {
    if (!AudioContextClass) throw new Error('Web Audio unavailable');
    context = new AudioContextClass();
    context.addEventListener('statechange', () => {
      if (context.state !== 'running' && ['practice', 'formal'].includes(mode)) pause('聲音播放被中斷，這次呈現不會計分。請檢查耳筒後繼續。');
    });
  }
  return context;
}
async function resumeAudio() {
  const audio = getContext();
  let timeout;
  try {
    await Promise.race([audio.resume(), new Promise((_, reject) => {
      timeout = setTimeout(() => reject(new Error('Audio resume timeout')), 2500);
    })]);
    if (audio.state !== 'running') throw new Error('Audio unavailable');
  } finally { clearTimeout(timeout); }
}
function makeBuffer(channels) {
  const buffer = context.createBuffer(channels.length, channels[0].length, context.sampleRate);
  channels.forEach((samples, channel) => buffer.copyToChannel(samples, channel));
  return buffer;
}
function playBuffer(buffer, when = context.currentTime, duration = buffer.duration) {
  if (context.state !== 'running') throw new Error('Audio interrupted');
  stopSource();
  source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start(when);
  source.stop(when + duration);
  return source;
}
function offsetsFromForm() {
  return Object.fromEntries(EARS.map(ear => [ear, Object.fromEntries(FREQUENCIES.map(hz => {
    const input = el(ear + hz);
    return [hz, input.value.trim() === '' ? NaN : Number(input.value)];
  }))]));
}
function setupReady() {
  for (const id of ['begin', 'playNoise', 'previewRight', 'previewLeft']) el(id).disabled = !reference || loading;
}
async function loadReference() {
  if (loading) return;
  loading = true;
  reference = null;
  setupReady();
  el('retryLoad').hidden = true;
  el('loadProgress').removeAttribute('value');
  el('loadStatus').textContent = '正在載入 JC 粵語參考噪音…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    getContext();
    const response = await fetch(NOISE_URL, {signal: controller.signal});
    if (!response.ok) throw new Error('Reference unavailable');
    const bytes = await response.arrayBuffer();
    el('loadStatus').textContent = '噪音已下載，正在準備播放…';
    referenceHash = window.crypto?.subtle
      ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), value => value.toString(16).padStart(2, '0')).join('') : null;
    const decoded = await context.decodeAudioData(bytes);
    reference = makeBuffer(normalizeReference(Array.from({length: decoded.numberOfChannels}, (_, ch) => decoded.getChannelData(ch))));
    el('loadProgress').max = 1;
    el('loadProgress').value = 1;
    el('loadStatus').textContent = '參考噪音已準備好。';
  } catch {
    el('loadStatus').textContent = '未能載入聲音。請檢查網絡及瀏覽器，再重試。';
    el('loadProgress').value = 0;
    el('retryLoad').hidden = false;
  } finally {
    clearTimeout(timeout);
    loading = false;
    setupReady();
  }
}
async function preview(ear = null) {
  if (!reference || loading || mode !== 'setup') return;
  stopAll();
  const token = previewToken;
  const offsets = offsetsFromForm();
  if (ear && !validateOffsets(offsets)) { el('audioStatus').textContent = '請輸入 −60 至 0 dB 之間的數字幅度差。'; return; }
  for (const id of ['playNoise', 'previewRight', 'previewLeft', 'begin']) el(id).disabled = true;
  el('stopAudio').disabled = false;
  if (!ear) el('referenceConfirmed').checked = false;
  try {
    await resumeAudio();
    if (token !== previewToken || mode !== 'setup') return;
    const hz = Number(el('previewFrequency').value);
    const buffer = ear ? makeBuffer(toneChannels(context.sampleRate, hz, ear, offsets[ear][hz])) : reference;
    const duration = ear ? 1 : Math.min(10, buffer.duration);
    el('audioStatus').textContent = ear ? `正在試聽${ear === 'right' ? '右' : '左'}耳 ${hz} Hz。` : '參考噪音播放中，最多 10 秒。';
    const active = playBuffer(buffer, context.currentTime, duration);
    active.onended = () => {
      if (token !== previewToken) return;
      active.disconnect(); source = null;
      el('audioStatus').textContent = '聲音已停止。';
      el('stopAudio').disabled = true;
      setupReady();
    };
  } catch {
    if (token !== previewToken) return;
    stopAll();
    el('audioStatus').textContent = '未能播放。請檢查耳筒及聲音權限。';
    setupReady();
  }
}
el('retryLoad').addEventListener('click', loadReference);
el('playNoise').addEventListener('click', () => preview());
el('previewRight').addEventListener('click', () => preview('right'));
el('previewLeft').addEventListener('click', () => preview('left'));
el('stopAudio').addEventListener('click', () => { stopAll(); setupReady(); el('audioStatus').textContent = '聲音已停止。'; });

const today = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
el('birthDate').max = today;
el('entryForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (mode !== 'setup' || !reference || !el('entryForm').reportValidity()) return;
  const offsets = offsetsFromForm(), pid = el('participantId').value.trim(), birth = el('birthDate').value;
  if (!pid || !validateOffsets(offsets) || (birth && (birth < '1900-01-01' || birth > today))) {
    el('entryStatus').textContent = '請檢查 ID、日期及純音幅度設定。'; return;
  }
  mode = 'preparing';
  stopAll();
  el('begin').disabled = true;
  try {
    const token = runToken;
    await resumeAudio();
    if (token !== runToken || document.hidden) { mode = 'setup'; setupReady(); return; }
    session = {
      id: `tone_demo_${Date.now()}`, version: VERSION, demoOnly: true, clinicalUse: false,
      participant: {id: pid, dateOfBirth: birth || null}, deviceLabel: el('deviceId').value.trim(),
      startedAt: new Date().toISOString(), sampleRate: context.sampleRate,
      reference: {url: NOISE_URL, sha256: referenceHash, digitalRms: REFERENCE_RMS, fixedNoiseGain: 1,
        staffAttestedNoiseLevelDbA: 65, measuredBySoftware: false, attestedAt: new Date().toISOString()},
      toneCalibration: {status: 'uncalibrated_demo', actualDbHL: null, digitalOffsetsDb: offsets},
      protocol: {frequenciesHz: FREQUENCIES, ears: EARS, toneSeconds: 1, rampMs: 20,
        presentationsPerFrequency: 3, minimumResponses: 2, responseWindowMs: RESPONSE_MS,
        silentChecks: 3, unreliableAtFalseAlarms: 2},
      interruptions: [], earlyPresses: 0, trials: []
    };
    report = null; index = 0; practiceSucceeded = false;
    mode = 'guide'; show('guide');
    el('practiceStart').disabled = false;
    window.scrollTo(0, 0);
  } catch {
    mode = 'setup'; setupReady();
    el('entryStatus').textContent = '未能啟動聲音，請檢查耳筒及瀏覽器權限後再試。';
  }
});

function listenLayout(practice) {
  show('listening');
  el('phaseLabel').textContent = practice ? '練習' : '聆聽測試';
  el('progressText').textContent = practice ? '' : `${index} / ${plan.length}`;
  el('testProgress').hidden = practice;
  el('testProgress').value = index;
  el('listenTitle').textContent = '請留心聽';
  el('listenStatus').textContent = '聽到聲音便按一下，沒有聽到就等候。';
  el('heard').disabled = false;
  el('pause').hidden = false;
  el('practiceAgain').hidden = true;
  el('startFormal').hidden = true;
  el('responseAck').textContent = '';
}
function pause(reason = '已停止聲音。準備好後，會重新呈現未完成的這一次。') {
  if (!['practice', 'formal', 'starting'].includes(mode)) return;
  returnMode = mode === 'starting' ? returnMode : mode;
  mode = 'paused';
  if (session) session.interruptions.push({at: new Date().toISOString(), nextTrialIndex: index, reason});
  stopAll();
  el('pauseReason').textContent = reason;
  el('resume').disabled = false;
  show('paused');
}
async function startListening(practice) {
  returnMode = practice ? 'practice' : 'formal';
  mode = 'starting';
  stopAll();
  const token = runToken;
  el('practiceStart').disabled = true;
  el('resume').disabled = true;
  listenLayout(practice);
  el('heard').disabled = true;
  try {
    await resumeAudio();
    if (token !== runToken || mode !== 'starting') return;
    let countdown = 3;
    const tick = () => {
      if (token !== runToken || mode !== 'starting') return;
      if (countdown === 0) {
        mode = practice ? 'practice' : 'formal';
        listenLayout(practice);
        queueTrial(); return;
      }
      el('listenStatus').textContent = `${countdown} 秒後開始，請準備。`;
      countdown--;
      later(tick, 1000);
    };
    tick();
  } catch {
    if (token === runToken) pause('聲音未能啟動。請檢查耳筒及聲音權限，再按繼續。');
  }
}
function queueTrial() {
  const practice = mode === 'practice';
  if (!practice && mode !== 'formal') return;
  if (!practice && index === plan.length) { finish(); return; }
  const token = runToken;
  pending = null;
  el('responseAck').textContent = '';
  el('progressText').textContent = practice ? '' : `${index} / ${plan.length}`;
  el('testProgress').value = index;
  // No visual change at tone onset or during silent checks.
  later(() => {
    if (token !== runToken) return;
    try {
      if (context.state !== 'running') throw new Error('Audio interrupted');
      const trial = practice ? {ear: 'right', frequency: 1000, catch: false, index: -1} : plan[index];
      const offset = trial.catch ? null : session.toneCalibration.digitalOffsetsDb[trial.ear][trial.frequency];
      const digitalOffsetDb = practice ? Math.min(0, offset + 10) : offset;
      const start = context.currentTime + 0.03;
      pending = {...trial, digitalOffsetDb, digitalPlateauRms: trial.catch ? 0 : toneRms(digitalOffsetDb),
        audioStart: start, heard: false, responseMs: null, presentedAt: new Date().toISOString()};
      if (!trial.catch) playBuffer(makeBuffer(toneChannels(context.sampleRate, trial.frequency, trial.ear, digitalOffsetDb)), start);
      later(() => completeTrial(token, practice), RESPONSE_MS + 30);
    } catch { pause('聲音播放未完成，這次不計分。請檢查設備後繼續。'); }
  }, 1000 + Math.random() * 1000);
}
function completeTrial(token, practice) {
  if (token !== runToken || !pending || !['formal', 'practice'].includes(mode)) return;
  if (context.state !== 'running') { pause('聲音被中斷，這次不計分。請檢查設備後繼續。'); return; }
  stopSource();
  const trial = {...pending};
  delete trial.audioStart;
  pending = null;
  if (practice) {
    practiceSucceeded = trial.heard;
    mode = 'practiceDone';
    el('heard').disabled = true;
    el('pause').hidden = true;
    el('practiceAgain').hidden = false;
    el('startFormal').hidden = !practiceSucceeded;
    el('listenTitle').textContent = practiceSucceeded ? '練習完成' : '我們再試一次';
    el('listenStatus').textContent = practiceSucceeded ? '接下來的聲音會較輕。聽到才按，不用猜。' : '未收到反應。請工作人員確認耳筒、音量及操作，再練習。';
    el('responseAck').textContent = '';
  } else {
    session.trials.push(trial);
    index++;
    queueTrial();
  }
}
el('heard').addEventListener('click', () => {
  if (!['formal', 'practice'].includes(mode)) return;
  if (!pending || context.currentTime < pending.audioStart) { session.earlyPresses++; return; }
  if (pending.heard || context.currentTime - pending.audioStart > RESPONSE_MS / 1000) return;
  pending.heard = true;
  pending.responseMs = Math.round((context.currentTime - pending.audioStart) * 1000);
  el('responseAck').textContent = '已收到，請繼續聆聽。';
});
el('practiceStart').addEventListener('click', () => { if (mode === 'guide') startListening(true); });
el('practiceAgain').addEventListener('click', () => { if (mode === 'practiceDone') startListening(true); });
el('startFormal').addEventListener('click', () => { if (mode === 'practiceDone' && practiceSucceeded) startListening(false); });
el('pause').addEventListener('click', () => pause());
el('resume').addEventListener('click', () => { if (mode === 'paused') startListening(returnMode === 'practice'); });
function finish() {
  const summary = summarize(session.trials);
  if (!summary.complete) { pause('記錄不完整，請工作人員重新開始。'); return; }
  stopAll();
  mode = 'results';
  report = {...session, completedAt: new Date().toISOString(), summary};
  show('results');
  el('resultTitle').textContent = summary.outcome === 'demo_pass' ? '演示：所有頻率有足夠反應'
    : summary.outcome === 'unreliable' ? '演示：反應需要重新確認' : '演示：部分頻率需複測';
  el('resultDescription').textContent = summary.outcome === 'unreliable'
    ? '多次在沒有聲音時按下按鈕，這次結果不判為通過或未通過。請重新講解後再體驗。'
    : '以下只反映本次未校準純音的反應，不代表正式聽力篩查結果。';
  el('resultIdentity').textContent = `演示 ID：${session.participant.id}`;
  el('resultRows').replaceChildren();
  for (const frequency of FREQUENCIES) {
    const row = document.createElement('tr'), heading = document.createElement('th');
    heading.scope = 'row'; heading.textContent = `${frequency} Hz`; row.append(heading);
    for (const ear of EARS) {
      const result = summary.perFrequency.find(item => item.ear === ear && item.frequency === frequency);
      const cell = document.createElement('td'), count = document.createElement('strong'), label = document.createElement('span');
      count.textContent = `${result.heard} / 3`;
      label.textContent = summary.outcome === 'unreliable' ? '反應待確認' : result.pass ? '演示通過' : '演示需複測';
      cell.className = result.pass && summary.outcome !== 'unreliable' ? 'pass' : 'recheck';
      cell.append(count, label); row.append(cell);
    }
    el('resultRows').append(row);
  }
  el('qualityNote').textContent = `靜音檢查誤按：${summary.falseAlarms} / 3。聲音呈現前按下：${session.earlyPresses} 次。`;
  window.scrollTo(0, 0);
}
function reset() {
  stopAll();
  mode = 'setup'; session = null; report = null; index = 0;
  el('participantId').value = 'DEMO-001'; el('birthDate').value = '';
  el('entryStatus').textContent = ''; el('audioStatus').textContent = '';
  el('referenceConfirmed').checked = false;
  show('setup'); setupReady(); window.scrollTo(0, 0);
}
for (const id of ['exit', 'exitPaused']) el(id).addEventListener('click', () => {
  if (confirm('結束這次體驗？未完成的演示不會保存。')) reset();
});
el('restart').addEventListener('click', reset);
el('download').addEventListener('click', () => {
  if (mode !== 'results' || !report?.summary.complete) return;
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url; link.download = report.id + '.json'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (['practice', 'formal', 'starting'].includes(mode)) pause('畫面已離開，聲音已停止。請返回後繼續。');
    else { stopAll(); setupReady(); }
  }
});
window.addEventListener('pagehide', () => {
  if (['practice', 'formal', 'starting'].includes(mode)) pause('頁面已離開，這次呈現未計分。');
  else stopAll();
});
loadReference();
