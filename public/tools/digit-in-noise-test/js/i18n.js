const languageStore = window.dinStorage || localStorage;
// js/i18n.js
const translations = {
  english: {
    introTitle: "Welcome to the integrated digit-in-noise test!",
    introText: "This test measures your ability to hear numbers in background noise. You will hear sequences of three digits and then repeat them.",
    introNote: "Please use wired headphones and be in a quiet room.",
    infoTitle: "Participant information",
    gender: "Gender (required)",
    age: "Age",
    education: "Education years (optional)",
    pid: "Participant ID (required)",
    stimLang: "Stimulus language (audio)",
    whichTest: "Which test?",
    calibTitle: "Calibration",
    calibText: "Please connect wired headphones. Use the slider to adjust the background noise until the noise is comfortably audible.",
    noiseGainLabel: "Noise level",
    resultsTitle: "Results"    
  },
  mandarin: {
    introTitle: "欢迎尝试噪声下数字整合测试！",
    introText: "该测试用于测量您在背景噪声下听取数字的能力。您将听到三位数字序列并重复它们。",
    introNote: "请使用有线耳机并在安静环境下进行测试。",
    infoTitle: "参与者信息",
    gender: "性别（必填）",
    age: "年龄",
    education: "受教育年数（选填）",
    pid: "测试编号（必填）",
    stimLang: "刺激语言（音频）",
    whichTest: "选择测试",
    calibTitle: "校准",
    calibText: "请连接有线耳机。用滑块调整背景噪声到一个舒适的音量。",
    noiseGainLabel: "噪声音量",
    resultsTitle: "测试结果"    
  }
};

function setUILanguage(lang) {
  document.documentElement.lang = ({ mandarin: 'zh-CN', cantonese: 'zh-HK', english: 'en' })[lang] || 'en';
  languageStore.setItem('uiLang', lang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const text = (translations[lang] && translations[lang][key]) || (translations['english'][key]) || key;
    if (!el.hasAttribute('data-i18n-attr')) el.textContent = text;
  });
}

// === i18n additions ===
// 1) 扩展翻译表（只增不改原 keys）
Object.assign(translations.english, {
  languageLabel: "Language",
  start: "Start test",
  researcherDashboard: "Researcher dashboard",
  proceed: "Proceed to calibration",
  setupRequired: "Please complete required fields and keep values in range.",
  readinessTitle: "Before continuing",
  readinessIntro: "Please confirm the testing setup. These checks help keep the online test data reliable.",
  readinessHeadphones: "I am using headphones or earphones.",
  readinessQuiet: "I am in a quiet environment.",
  readinessAudio: "My device volume is on and browser audio is allowed.",
  readinessRequired: "Please confirm the testing setup before continuing.",
  chooseConditions: "Select test conditions (check any)",
  condHelp: "You may select one or more conditions.",
  randomizeConditions: "Randomize selected condition order",
    randomizeConditionsHelp: "If enabled, the selected conditions will be completed once in a randomized order.",
    calibConfirm: "Confirm and Start Test",
    playNoise: "Play noise",
    stop: "Stop",
    calibAudioLoading: "Loading calibration audio. Please wait...",
    calibAudioLoadingProgress: "Loading calibration audio ({loaded}/{total})...",
    calibAudioReady: "Audio ready. Click Play noise to begin calibration.",
    calibAudioFailed: "Audio failed to load. Check the audio files or connection, then click Play noise to retry.",
    calibStartingNoise: "Starting noise playback...",
    calibNoisePlaying: "Noise is playing. Adjust the level until it is comfortably audible.",
    calibNoiseStopped: "Noise stopped. Click Play noise to listen again.",
    calibNoiseStartFailed: "Could not start playback. Click Play noise to try again.",
    calibAudioNotReady: "Please wait until audio is ready before continuing.",
    noiseDown: "-1 dB",
    noiseUp: "+1 dB",
    resetNoise: "Reset",
    noiseDbInput: "Noise adjustment (dB)",
    calibNumericHelp: "The value is saved for the rest of this test and applied equally to speech and noise.",
    calibAudibleConfirm: "I can hear the noise clearly and comfortably at this level.",
    calibRequirementLoading: "Wait until the calibration audio is ready.",
    calibRequirementPlay: "Play the noise once before confirming calibration.",
    calibRequirementConfirm: "Confirm that this level is clearly and comfortably audible.",
    calibRequirementComplete: "Calibration is confirmed. You can start the test.",
    calibRequirementMissing: "Please play the noise and confirm the calibrated level before continuing.",
    calibReconfirmAfterAdjustment: "Noise level changed. Please confirm the new level before continuing.",

    // test page
  condTitle: "Condition",
  play: "Play",
  ok: "OK",
  nextCond: "Next Condition",
  playHint: "After playback, type the digits and press OK.",
  backspace: "Backspace",
  progressTrial: "Trial {i}/{N}",
  introPractice: "{label} — Practice {p}/3. Click Play to start.",
  introFormal: "{label} — Trial {i}/{N}. Click Play to start.",
  testStateReady: "Ready",
  testStatePreparing: "Preparing",
  testStatePlaying: "Listening",
  testStateResponding: "Enter response",
  testStateSaving: "Saving",
  testStateError: "Check playback",

  // condition labels (for UI 展示)
  cond_2f: "2-digit forward",
  cond_2b: "2-digit backward",
  cond_3f: "3-digit forward",
  cond_3b: "3-digit backward",
  cond_5f: "5-digit forward",

  // results
  resultsTitle2: "Results",
  perCondMetrics: "Per-condition metrics",
  diffsTitle: "Differences",
  noCond: "No condition results to show.",
  noDiff: "No differences to show.",
  thCondition: "Condition",
  thSRT: "SRT (dB)",
  thRTAll: "RT (all) ms",
  thRTCorrect: "RT (correct) ms",
  dlJson: "Download JSON",
  dlCsv: "Download CSV (trials)",
  returnHome: "Return Home",
  uploadStatusTitle: "Server save status",
  retryUpload: "Retry upload",
  uploadPending: "Result is safely stored in this browser and waiting to upload.",
  uploadSaving: "Saving to server... Attempt {attempts}.",
  uploadSaved: "Saved to server. Record ID: {serverId}",
  uploadFailed: "Upload failed. The complete result is still stored in this browser.",
  uploadLeaveWarning: "The result has not been saved to the server yet. It is stored locally in this browser, but leaving now may make retry harder. Leave anyway?"
});
Object.assign(translations.mandarin, {
  languageLabel: "语言",
  start: "开始测试",
  researcherDashboard: "研究者后台",
  proceed: "进入校准",
  setupRequired: "请先完成所有必填项，并确保数值在允许范围内。",
  readinessTitle: "继续前请确认",
  readinessIntro: "请确认当前测试设置。这些检查有助于保证线上测试数据质量。",
  readinessHeadphones: "我正在使用耳机或入耳式耳机。",
  readinessQuiet: "我处在安静的测试环境中。",
  readinessAudio: "设备音量已开启，浏览器音频播放已允许。",
  readinessRequired: "继续前请先确认测试设置。",
  chooseConditions: "选择测试条件（可多选）",
  condHelp: "可以选择一个或多个条件。",
  randomizeConditions: "随机化已选择测试条件的顺序",
    randomizeConditionsHelp: "勾选后，已选择的测试条件会按一次性随机顺序完成。",
    calibConfirm: "确认并开始测试",
    playNoise: "播放噪声",
    stop: "停止",
    calibAudioLoading: "正在加载校准音频，请稍等...",
    calibAudioLoadingProgress: "正在加载校准音频（{loaded}/{total}）...",
    calibAudioReady: "音频已准备好。请点击“播放噪声”开始校准。",
    calibAudioFailed: "音频加载失败。请检查音频文件或网络连接，然后点击“播放噪声”重试。",
    calibStartingNoise: "正在启动噪声播放...",
    calibNoisePlaying: "噪声正在播放。请调整到舒适可听的音量。",
    calibNoiseStopped: "噪声已停止。点击“播放噪声”可再次试听。",
    calibNoiseStartFailed: "无法开始播放。请再次点击“播放噪声”重试。",
    calibAudioNotReady: "请等待音频准备好后再继续。",
    noiseDown: "-1 dB",
    noiseUp: "+1 dB",
    resetNoise: "重置",
    noiseDbInput: "噪声调整（dB）",
    calibNumericHelp: "该数值会用于本次测试后续所有试次，并同时作用于语音和噪声。",
    calibAudibleConfirm: "我能清楚且舒适地听到当前噪声音量。",
    calibRequirementLoading: "请等待校准音频准备好。",
    calibRequirementPlay: "请先播放一次噪声，再确认校准。",
    calibRequirementConfirm: "请确认当前音量清楚且舒适可听。",
    calibRequirementComplete: "校准已确认，可以开始测试。",
    calibRequirementMissing: "请先播放噪声并确认校准音量，然后再继续。",
    calibReconfirmAfterAdjustment: "噪声音量已改变。继续前请重新确认当前音量。",

  // test page
  condTitle: "测试条件",
  play: "播放",
  ok: "确定",
  nextCond: "进入下一个条件",
  playHint: "播放结束后，请输入数字并点击“确定”。",
  backspace: "退格",
  progressTrial: "第 {i}/{N} 条",
  introPractice: "{label} — 练习 {p}/3。点击“播放”开始。",
  introFormal: "{label} — 第 {i}/{N} 条。点击“播放”开始。",
  testStateReady: "准备",
  testStatePreparing: "准备音频",
  testStatePlaying: "聆听",
  testStateResponding: "输入答案",
  testStateSaving: "保存",
  testStateError: "检查播放",

  // condition labels
  cond_2f: "2位顺背",
  cond_2b: "2位倒背",
  cond_3f: "3位顺背",
  cond_3b: "3位倒背",
  cond_5f: "5位顺背",

  // results
  resultsTitle2: "测试结果",
  perCondMetrics: "各条件指标",
  diffsTitle: "差值",
  noCond: "暂无可显示的条件结果。",
  noDiff: "暂无可显示的差值。",
  thCondition: "条件",
  thSRT: "SRT（dB）",
  thRTAll: "平均反应时（全部）ms",
  thRTCorrect: "平均反应时（正确）ms",
  dlJson: "下载 JSON",
  dlCsv: "下载 CSV（试次）",
  returnHome: "返回首页",
  uploadStatusTitle: "服务器保存状态",
  retryUpload: "重新上传",
  uploadPending: "结果已安全保存在本浏览器中，等待上传。",
  uploadSaving: "正在保存到服务器... 第 {attempts} 次尝试。",
  uploadSaved: "已保存到服务器。记录 ID：{serverId}",
  uploadFailed: "上传失败。完整结果仍保存在本浏览器中。",
  uploadLeaveWarning: "结果还没有保存到服务器。目前它保存在本浏览器中，但现在离开会增加之后重试的难度。仍然离开吗？"
});

Object.assign(translations.english, {
  introTitle: 'Integrated digit-in-noise test',
  introText: 'Listen to the numbers, then enter them on the keypad. Follow the order shown on screen. Each test condition starts with practice.',
  calibTitle: 'Adjust the volume',
  calibText: 'Put on your wired headphones and play the noise. Adjust it until you can hear it clearly and comfortably.',
  noiseDown: 'Softer', noiseUp: 'Louder', fineAdjustment: 'Fine adjustment',
  calibConfirm: 'Continue to practice', backspace: 'Delete',
  practice: 'Practice', formal: 'Test', progressCount: '{i} / {N}',
  forwardRule: 'Enter the numbers in the order you hear them.',
  backwardRule: 'Enter the numbers in reverse order.',
  readyPrompt: 'Press Play when you are ready.',
  enterResponse: 'Enter the numbers, then press OK.',
  preparingAudio: 'Preparing audio. Please wait.',
  playingAudio: 'Listen to the numbers.',
  deviceError: 'Sound is not ready. Check your headphones and browser sound permission, then press Play.',
  playbackError: 'Playback failed. Press Play to try again.',
  missingInfo: 'Participant information is missing. Returning to setup.',
  loadError: 'Audio could not load. Check your connection, then press Play to retry.',
  unknownCondition: 'Test condition unavailable: {condition}',
  enterDigits: 'Please enter the numbers before pressing OK.',
  playFirst: 'Press Play first, then enter the numbers.',
  enterCount: 'Please enter {count} numbers.',
  practiceRetry: 'The answer is {answer}. Listen again in 2 seconds.',
  practiceComplete: 'Practice complete. The test starts in 2 seconds.',
  nextPractice: 'Next practice starts in 1 second.',
  allComplete: 'Test complete. Opening your results.',
  nextCondition: '{label}. Practice starts in 2 seconds.',
  nextTrial: 'Next numbers in 1 second.',
  requiredPlaceholder: 'Required'
});
Object.assign(translations.mandarin, {
  introTitle: '噪声下数字整合测试',
  introText: '听完数字后，在数字键盘上输入答案。请按照页面提示的顺序作答。每种测试开始前都有练习。',
  calibTitle: '调整音量',
  calibText: '请戴好有线耳机，点击“播放噪声”，将音量调到清楚、舒适可听的程度。',
  noiseDown: '轻一点', noiseUp: '响一点', fineAdjustment: '精细调整',
  calibConfirm: '进入练习', backspace: '删除',
  practice: '练习', formal: '正式测试', progressCount: '第 {i} / {N} 题',
  forwardRule: '请按听到的顺序输入数字。',
  backwardRule: '请把听到的数字倒过来输入。',
  readyPrompt: '准备好后，请点击“播放”。',
  enterResponse: '请输入数字，然后点击“确定”。',
  preparingAudio: '正在准备声音，请稍等。', playingAudio: '正在播放，请听数字。',
  deviceError: '声音尚未就绪。请检查耳机和浏览器声音权限，再点击“播放”。',
  playbackError: '播放失败，请点击“播放”重试。',
  missingInfo: '缺少参与者信息，正在返回填写页面。',
  loadError: '声音加载失败。请检查网络，再点击“播放”重试。',
  unknownCondition: '测试条件不可用：{condition}',
  enterDigits: '请先输入数字，再点击“确定”。',
  playFirst: '请先点击“播放”，听完后再输入数字。',
  enterCount: '请输入 {count} 个数字。',
  practiceRetry: '正确答案是 {answer}。2 秒后再听一次。',
  practiceComplete: '练习完成，2 秒后开始正式测试。',
  nextPractice: '1 秒后开始下一道练习。',
  allComplete: '测试完成，正在打开结果。',
  nextCondition: '{label}。2 秒后开始练习。',
  nextTrial: '1 秒后播放下一组数字。', requiredPlaceholder: '必填'
});

Object.assign(translations.english, {
  guideReview: 'Review instructions', guideSkip: 'Skip tutorial',
  guideStep: 'Step {step} of 3', guideNewCondition: 'Next part',
  guideListenTitle: 'Listen first', guideTryTitle: 'Try it',
  guideReadyTitle: 'Ready for practice',
  guideForwardTitle: '{count} numbers: same order',
  guideBackwardTitle: '{count} numbers: reverse order',
  guideListenText: 'Listen to all {count} numbers. When the sound stops, enter them in the same order: first number first.',
  guideListenBackwardText: 'Listen to all {count} numbers. When the sound stops, enter them in reverse order: last number first.',
  guideForwardReminder: 'Use the same order you heard: {answer}. Do not reverse it. Delete and try again.',
  guideReverseReminder: 'You entered the order you heard: {heard}. This test needs the reverse order: {answer}. Delete and try again.',
  guideExampleLabel: 'For example, you hear:', guideHeard: 'Example numbers: {digits}',
  guideSilent: 'This is a silent example. You will hear the numbers in practice.',
  guidePlayAudio: 'Play demonstration', guideStopAudio: 'Stop demonstration',
  guideAudioPreparing: 'Preparing the sound...', guideAudioPrompt: 'Tap Play demonstration to listen.',
  guideAudioError: 'Sound could not play. Check your headphones, then tap Play demonstration to retry.',
  guideAudioStopped: 'Stopped. Tap Play demonstration to listen again.',
  guideYourTurn: 'Your turn. Enter the numbers below.', guideDemoFinished: 'Now tap Try it.',
  guideAudioNote: 'This example has no noise and is not scored.',
  guideWatchFirst: 'Listen first, then watch the demonstration.',
  guideChoiceTitle: 'How would you like to begin?',
  guideChoiceNote: 'Both options include 3 practice trials before the test.',
  guideChooseTutorial: 'Start tutorial',
  guideChooseTest: 'Start test directly (with practice)',
  notHeard: "Can't hear any digits",
  notHeardHint: 'Heard some digits? Please guess.',
  guideForward: 'Enter all {count} numbers in the same order: first to last. Then tap OK.',
  guideBackward: 'Enter all {count} numbers in reverse order: last to first. Then tap OK.',
  guideReplay: 'Show again', guideNext: 'Try it', guideBack: 'Back',
  guideStart: 'Start practice', guideReturn: 'Return to test',
  guideTryHint: 'Tap the numbers, then OK. Delete corrects a mistake.',
  guideYourAnswer: 'Your answer: {answer}', guideEmpty: 'empty',
  guideAnswerLabel: 'You enter:',
  guideIncomplete: 'Enter all {count} numbers, then tap OK.',
  guideTryAgain: 'For this example, enter {answer}. Use Delete and try again.',
  guideNotScored: 'This example is not scored. You can skip the tutorial at any time.',
  guidePracticeDetails: 'First, 3 practice questions. The first 2 have no noise and repeat if you make a mistake. The third has noise. The test starts automatically after practice.',
  guideReadyText: 'If a number is hard to hear, give your best answer. Keep your headphones on and the volume unchanged.'
});
Object.assign(translations.mandarin, {
  guideReview: '查看操作说明', guideSkip: '跳过教程',
  guideStep: '第 {step} / 3 步', guideNewCondition: '下一部分',
  guideListenTitle: '先听完，再作答', guideTryTitle: '现在试一试',
  guideReadyTitle: '准备开始练习',
  guideForwardTitle: '{count} 个数字，按原顺序输入',
  guideBackwardTitle: '{count} 个数字，倒过来输入',
  guideListenText: '先听完 {count} 个数字。声音停止后，按听到的顺序输入：从第一个数字开始。',
  guideListenBackwardText: '先听完 {count} 个数字。声音停止后，倒过来输入：从最后一个数字开始。',
  guideForwardReminder: '这次要按听到的顺序输入：{answer}，不用倒过来。请删除后再试一次。',
  guideReverseReminder: '您按听到的顺序输入了 {heard}。这项测试要倒过来输入：{answer}。请删除后再试一次。',
  guideExampleLabel: '例如，您听到：', guideHeard: '示例数字：{digits}',
  guideSilent: '这里是无声示例，进入练习后会播放声音。',
  guidePlayAudio: '播放示范', guideStopAudio: '停止示范',
  guideAudioPreparing: '正在准备声音，请稍候。', guideAudioPrompt: '点“播放示范”，听一听。',
  guideAudioError: '声音未能播放。请检查耳机，再点“播放示范”重试。',
  guideAudioStopped: '已停止。点“播放示范”可再听一次。',
  guideYourTurn: '轮到您了，请在下方输入数字。', guideDemoFinished: '现在请点“试一试”。',
  guideAudioNote: '此示例没有噪声，也不计分。',
  guideWatchFirst: '先听一听，再看示范，暂时不用输入。',
  guideChoiceTitle: '请选择开始方式',
  guideChoiceNote: '两种方式都会先做 3 道练习，再进入正式测试。',
  guideChooseTutorial: '开始教学',
  guideChooseTest: '直接开始测试（含练习）',
  notHeard: '完全听不清',
  notHeardHint: '听到部分数字也请尽量猜。',
  guideForward: '把 {count} 个数字按听到的顺序输入：从第一个到最后一个，再点“确定”。',
  guideBackward: '把 {count} 个数字倒过来输入：从最后一个到第一个，再点“确定”。',
  guideReplay: '再看一次', guideNext: '试一试', guideBack: '上一步',
  guideStart: '开始练习', guideReturn: '返回测试',
  guideTryHint: '点击数字，再点“确定”。点错了可以用“删除”修改。',
  guideYourAnswer: '您的答案：{answer}', guideEmpty: '尚未输入',
  guideAnswerLabel: '您应该输入：',
  guideIncomplete: '请填满 {count} 个数字，再点“确定”。',
  guideTryAgain: '这个示例应输入 {answer}。可以点“删除”后再试一次。',
  guideNotScored: '这个示例不计分。您随时可以跳过教程。',
  guidePracticeDetails: '先做 3 道练习。前两道没有噪声，答错会再听一次；第三道有噪声。练习完成后，自动开始正式测试。',
  guideReadyText: '有些数字可能听不清，请尽量回答。请戴好耳机，保持音量不变。'
});

// 2) 简单取词 + 占位符替换
function t(key, vars) {
  const lang = languageStore.getItem('uiLang') || 'english';
  const fall = (translations['english'] && translations['english'][key]) || key;
  let s = (translations[lang] && translations[lang][key]) || fall;
  if (vars && typeof s === 'string') {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : `{${k}}`));
  }
  return s;
}
window.t = t;

// 3) 让 setUILanguage 支持属性翻译（不改函数名/签名）
const _origSetUILanguage = setUILanguage;
setUILanguage = function(lang) {
  _origSetUILanguage(lang);
  // 处理带 data-i18n-attr 的元素，如 title/placeholder 等
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const attr = el.getAttribute('data-i18n-attr');
    if (key && attr) {
      const val = (translations[lang] && translations[lang][key]) || (translations['english'][key]) || key;
      el.setAttribute(attr, val);
    }
  });
  // 触发一个事件，便于页面脚本在语言切换后刷新动态文案
  document.dispatchEvent(new CustomEvent('uiLanguageChanged', { detail: { lang }}));
};

// === Segmented language init (通用) ===
function initSegmentedLanguage() {
  const seg = document.getElementById('uiLangSeg');
  const select = document.getElementById('uiLang');
  if (!seg || !select) return;

  const radios = seg.querySelectorAll('input[name="segLang"]');
  const apply = (lang) => {
    if (select) select.value = lang;
    languageStore.setItem('uiLang', lang);
    setUILanguage(lang);
    radios.forEach(r => r.checked = (r.value === lang));
  };

  // 初始化：读取本地语言或当前下拉
  const saved = languageStore.getItem('uiLang') || select.value || 'english';
  apply(saved);

  // 分段切换 -> 应用语言
  seg.addEventListener('change', (e) => {
    if (e.target && e.target.name === 'segLang') apply(e.target.value);
  });

  // 下拉切换（兜底）-> 同步分段
  select.addEventListener('change', () => apply(select.value));
}
document.addEventListener('DOMContentLoaded', initSegmentedLanguage);

translations.english.infoHeading = translations.english.infoHeading || "Participant Information";
translations.mandarin.infoHeading = translations.mandarin.infoHeading || "参与者信息";

// Ensure info page strings exist
translations.english.infoTitle   = translations.english.infoTitle   || "Participant Information";
translations.mandarin.infoTitle  = translations.mandarin.infoTitle  || "参与者信息";
translations.english.infoHeading = translations.english.infoHeading || "Participant Information";
translations.mandarin.infoHeading= translations.mandarin.infoHeading|| "参与者信息";

// --- info page extra keys (ensure i18n works on options and labels) ---
translations.english.male = translations.english.male || "Male";
translations.mandarin.male = translations.mandarin.male || "男";

translations.english.female = translations.english.female || "Female";
translations.mandarin.female = translations.mandarin.female || "女";

translations.english.other = translations.english.other || "Other";
translations.mandarin.other = translations.mandarin.other || "其他";

translations.english.participantId = translations.english.participantId || "Participant ID";
translations.mandarin.participantId = translations.mandarin.participantId || "参与者编号";

translations.english.mandarin = translations.english.mandarin || "Mandarin";
translations.mandarin.mandarin = translations.mandarin.mandarin || "普通话";
translations.english.cantonese = translations.english.cantonese || "Cantonese";
translations.mandarin.cantonese = translations.mandarin.cantonese || "粤语";
translations.english.british_english = translations.english.british_english || "British_English";
translations.mandarin.british_english = translations.mandarin.british_english || "英国英语";
translations.english.american_english = translations.english.american_english || "American English";
translations.mandarin.american_english = translations.mandarin.american_english || "美国英语";
translations.english.taiwanese = translations.english.taiwanese || "Taiwanese";
translations.mandarin.taiwanese = translations.mandarin.taiwanese || "台语";
translations.english.ningboese = translations.english.ningboese || "Ningboese";
translations.mandarin.ningboese = translations.mandarin.ningboese || "宁波话";
translations.english.hangzhouese = translations.english.hangzhouese || "Hangzhouese";
translations.mandarin.hangzhouese = translations.mandarin.hangzhouese || "杭州话";
translations.english.min = translations.english.min || "Min";
translations.mandarin.min = translations.mandarin.min || "闽南语";
translations.english.fuzhouese = translations.english.fuzhouese || "Fuzhouese";
translations.mandarin.fuzhouese = translations.mandarin.fuzhouese || "福州话";

// Traditional Chinese interface for Cantonese-speaking participants; audio selection is independent.
translations.cantonese = {
  "introTitle": "噪音下數字整合測試",
  "introText": "聽完數字後，請在數字鍵盤上輸入答案，並按照畫面提示的順序作答。每種測試開始前都有練習。",
  "introNote": "請使用有線耳筒，並在安靜的環境下進行測試。",
  "infoTitle": "參加者資料",
  "gender": "性別（必填）",
  "age": "年齡",
  "education": "受教育年數（選填）",
  "pid": "參加者編號（必填）",
  "stimLang": "測試錄音語言",
  "whichTest": "選擇測試",
  "calibTitle": "調校音量",
  "calibText": "請戴好有線耳筒，點選「播放噪音」，將音量調至清楚、舒適可聽的程度。",
  "noiseGainLabel": "噪音音量",
  "resultsTitle": "測試結果",
  "languageLabel": "介面語言",
  "start": "開始測試",
  "proceed": "前往音量校準",
  "setupRequired": "請填寫所有必填項目，並確保數值在允許範圍內。",
  "readinessTitle": "繼續前請確認",
  "readinessIntro": "請確認目前的測試安排。這些檢查有助確保線上測試資料的可靠性。",
  "readinessHeadphones": "我正在使用耳筒或入耳式耳機。",
  "readinessQuiet": "我身處安靜的測試環境。",
  "readinessAudio": "裝置音量已開啟，並已允許瀏覽器播放聲音。",
  "readinessRequired": "繼續前，請先確認測試安排。",
  "chooseConditions": "選擇測試項目（可選多項）",
  "condHelp": "可以選擇一個或多個項目。",
  "randomizeConditions": "隨機排列所選測試項目的次序",
  "randomizeConditionsHelp": "選取後，各項測試會按隨機次序完成一次。",
  "calibConfirm": "進入練習",
  "playNoise": "播放噪音",
  "stop": "停止",
  "calibAudioLoading": "正在載入校準音訊，請稍候。",
  "calibAudioLoadingProgress": "正在載入校準音訊（{loaded}/{total}）…",
  "calibAudioReady": "音訊已準備好。請點選「播放噪音」開始校準。",
  "calibAudioFailed": "未能載入音訊。請檢查音訊檔案或網絡連線，再點選「播放噪音」重試。",
  "calibStartingNoise": "正在開始播放噪音…",
  "calibNoisePlaying": "正在播放噪音。請將音量調至清楚、舒適可聽的程度。",
  "calibNoiseStopped": "噪音已停止。點選「播放噪音」可再次試聽。",
  "calibNoiseStartFailed": "未能開始播放，請再次點選「播放噪音」。",
  "calibAudioNotReady": "請等待音訊準備好後再繼續。",
  "noiseDown": "小聲一點",
  "noiseUp": "大聲一點",
  "resetNoise": "重設",
  "noiseDbInput": "噪音調整（dB）",
  "calibNumericHelp": "此數值會用於本次測試的所有題目，並同時作用於語音和噪音。",
  "calibAudibleConfirm": "我能清楚且舒適地聽到目前的噪音。",
  "calibRequirementLoading": "請等待校準音訊準備好。",
  "calibRequirementPlay": "確認校準前，請先播放一次噪音。",
  "calibRequirementConfirm": "請確認目前的音量清楚且舒適可聽。",
  "calibRequirementComplete": "校準已確認，可以開始測試。",
  "calibRequirementMissing": "請先播放噪音並確認音量，然後再繼續。",
  "calibReconfirmAfterAdjustment": "噪音音量已更改，繼續前請重新確認。",
  "condTitle": "測試項目",
  "play": "播放",
  "ok": "確定",
  "nextCond": "下一個測試項目",
  "playHint": "播放結束後，請輸入數字並點選「確定」。",
  "backspace": "刪除",
  "progressTrial": "第 {i}/{N} 題",
  "introPractice": "{label}：練習 {p}/3。點選「播放」開始。",
  "introFormal": "{label}：第 {i}/{N} 題。點選「播放」開始。",
  "testStateReady": "準備就緒",
  "testStatePreparing": "準備聲音",
  "testStatePlaying": "聆聽",
  "testStateResponding": "輸入答案",
  "testStateSaving": "儲存中",
  "testStateError": "檢查播放",
  "cond_2f": "2 位數字順序回憶",
  "cond_2b": "2 位數字倒序回憶",
  "cond_3f": "3 位數字順序回憶",
  "cond_3b": "3 位數字倒序回憶",
  "cond_5f": "5 位數字順序回憶",
  "resultsTitle2": "測試結果",
  "perCondMetrics": "各項測試指標",
  "diffsTitle": "差值",
  "noCond": "暫無可顯示的測試結果。",
  "noDiff": "暫無可顯示的差值。",
  "thCondition": "測試項目",
  "thSRT": "SRT（dB）",
  "thRTAll": "平均反應時間（全部，ms）",
  "thRTCorrect": "平均反應時間（答對，ms）",
  "dlJson": "匯出 JSON",
  "dlCsv": "匯出 CSV（逐題紀錄）",
  "returnHome": "返回首頁",
  "fineAdjustment": "微調",
  "practice": "練習",
  "formal": "正式測試",
  "progressCount": "第 {i} / {N} 題",
  "forwardRule": "請按聽到的次序輸入數字。",
  "backwardRule": "請將聽到的數字倒過來輸入。",
  "readyPrompt": "準備好後，請點選「播放」。",
  "enterResponse": "請輸入數字，然後點選「確定」。",
  "preparingAudio": "正在準備聲音，請稍候。",
  "playingAudio": "正在播放，請留心聆聽數字。",
  "deviceError": "聲音尚未準備好。請檢查耳筒及瀏覽器的聲音權限，再點選「播放」。",
  "playbackError": "播放失敗，請點選「播放」重試。",
  "missingInfo": "缺少參加者資料，正在返回填寫頁面。",
  "loadError": "未能載入聲音。請檢查網絡連線，再點選「播放」重試。",
  "unknownCondition": "無法使用此測試項目：{condition}",
  "enterDigits": "請先輸入數字，再點選「確定」。",
  "playFirst": "請先點選「播放」，聽完後再輸入數字。",
  "enterCount": "請輸入 {count} 個數字。",
  "practiceRetry": "正確答案是 {answer}。2 秒後再聽一次。",
  "practiceComplete": "練習完成，2 秒後開始正式測試。",
  "nextPractice": "1 秒後開始下一道練習。",
  "allComplete": "測試完成，正在開啟結果。",
  "nextCondition": "{label}。2 秒後開始練習。",
  "nextTrial": "1 秒後播放下一組數字。",
  "requiredPlaceholder": "必填",
  "guideReview": "查看操作說明",
  "guideSkip": "跳過教學",
  "guideStep": "第 {step} / 3 步",
  "guideNewCondition": "下一部分",
  "guideListenTitle": "先聽完，再作答",
  "guideTryTitle": "現在試一試",
  "guideReadyTitle": "準備開始練習",
  "guideForwardTitle": "{count} 個數字，按原次序輸入",
  "guideBackwardTitle": "{count} 個數字，倒過來輸入",
  "guideListenText": "先聽完 {count} 個數字。聲音停止後，按聽到的次序輸入：從第一個數字開始。",
  "guideListenBackwardText": "先聽完 {count} 個數字。聲音停止後，倒過來輸入：從最後一個數字開始。",
  "guideForwardReminder": "這次要按聽到的次序輸入：{answer}，不用倒過來。請刪除後再試一次。",
  "guideReverseReminder": "您按聽到的次序輸入了 {heard}。此項測試需要倒過來輸入：{answer}。請刪除後再試一次。",
  "guideExampleLabel": "例如，您聽到：",
  "guideHeard": "示例數字：{digits}",
  "guideSilent": "這是無聲示例，進入練習後會播放聲音。",
  "guidePlayAudio": "播放示範", "guideStopAudio": "停止示範",
  "guideAudioPreparing": "正在準備聲音，請稍候。", "guideAudioPrompt": "點選「播放示範」，聽一聽。",
  "guideAudioError": "未能播放聲音。請檢查耳筒，再點選「播放示範」重試。",
  "guideAudioStopped": "已停止。點選「播放示範」可再聽一次。",
  "guideYourTurn": "輪到您了，請在下方輸入數字。", "guideDemoFinished": "現在請點選「試一試」。",
  "guideAudioNote": "此示例沒有噪音，亦不計分。",
  "guideWatchFirst": "先聽一聽，再看示範，暫時不用輸入。",
  "guideChoiceTitle": "請選擇開始方式",
  "guideChoiceNote": "兩種方式都會先做 3 道練習，再進入正式測試。",
  "guideChooseTutorial": "開始教學",
  "guideChooseTest": "直接開始測試（含練習）",
  "notHeard": "完全聽不清",
  "notHeardHint": "聽到部分數字也請盡量猜。",
  "guideForward": "把 {count} 個數字按聽到的次序輸入：從第一個到最後一個，再點選「確定」。",
  "guideBackward": "把 {count} 個數字倒過來輸入：從最後一個到第一個，再點選「確定」。",
  "guideReplay": "再看一次",
  "guideNext": "試一試",
  "guideBack": "上一步",
  "guideStart": "開始練習",
  "guideReturn": "返回測試",
  "guideTryHint": "點選數字，再選「確定」。輸入錯誤時，可用「刪除」修改。",
  "guideYourAnswer": "您的答案：{answer}",
  "guideEmpty": "尚未輸入",
  "guideAnswerLabel": "您應該輸入：",
  "guideIncomplete": "請輸入全部 {count} 個數字，再選「確定」。",
  "guideTryAgain": "此示例應輸入 {answer}。可點選「刪除」後再試一次。",
  "guideNotScored": "此示例不計分。您隨時可以跳過教學。",
  "guidePracticeDetails": "先做 3 道練習。前兩道沒有噪音，答錯會再聽一次；第三道有噪音。練習完成後，自動開始正式測試。",
  "guideReadyText": "有些數字可能聽不清，請盡量回答。請戴好耳筒，保持音量不變。",
  "infoHeading": "參加者資料",
  "male": "男",
  "female": "女",
  "other": "其他",
  "participantId": "參加者編號",
  "cantonese": "粵語",
  "researcherDashboard": "研究者後台",
  "uploadStatusTitle": "伺服器儲存狀態",
  "retryUpload": "重新上傳",
  "uploadPending": "結果已儲存在此瀏覽器，正等待上傳。",
  "uploadSaving": "正在儲存至伺服器… 第 {attempts} 次嘗試。",
  "uploadSaved": "已儲存至伺服器。紀錄編號：{serverId}",
  "uploadFailed": "上傳失敗。完整結果仍保留在此瀏覽器。",
  "uploadLeaveWarning": "結果尚未儲存至伺服器，目前只保留在此瀏覽器。離開後可能較難重新上傳。確定離開嗎？",
  "mandarin": "普通話",
  "british_english": "英國英語",
  "american_english": "美國英語",
  "taiwanese": "台灣話",
  "ningboese": "寧波話",
  "hangzhouese": "杭州話",
  "min": "閩南語",
  "fuzhouese": "福州話"
};

// 只翻译 title 的轻量扩展：不会改元素的 innerHTML
(function () {
  if (typeof window.setUILanguage !== 'function') return;
  const _orig = window.setUILanguage;
  window.setUILanguage = function (lang) {
    _orig(lang);
    const dict = translations[lang] || translations.english;
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      const val = (dict && dict[key]) || key;
      el.setAttribute('title', val);
      el.setAttribute('aria-label', val);
    });
  };
})();

