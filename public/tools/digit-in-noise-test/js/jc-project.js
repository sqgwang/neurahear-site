/* Project-specific storage and routing; the research app remains the default. */
(() => {
  const active = document.documentElement.dataset.project === 'jc'
    || new URLSearchParams(location.search).get('project') === 'jc';
  if (!active) return;
  const prefix = 'idin_jc_v1:';
  const version = 'idin-20261209-jc-1';
  const storage = {
    getItem(key) {
      if (key === 'fixedNoiseGain') return '1';
      if (key === 'uiLang') return 'cantonese';
      return localStorage.getItem(prefix + key);
    },
    setItem(key, value) { localStorage.setItem(prefix + key, String(value)); },
    removeItem(key) { localStorage.removeItem(prefix + key); }
  };
  const read = key => {
    try { return JSON.parse(storage.getItem(key) || 'null'); } catch { return null; }
  };
  const pageURL = name => `${name}?v=idin-20261209-jc-fresh-1&project=jc`;
  const today = () => {
    const parts = new Intl.DateTimeFormat('en', {
      timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
  };
  const validBirthDate = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
      && value >= '1900-01-01' && value <= today();
  };
  const calibration = () => {
    const record = read('device_calibration');
    return record?.projectId === 'jc-hearing-care' && record?.fixedNoiseGain === 1
      && record?.stimLang === 'cantonese' && record?.protocolVersion === version
      && Number.isFinite(Date.parse(record.confirmedAt)) ? record : null;
  };
  const validConditions = value => ['["3f"]', '["3b"]', '["3f","3b"]'].includes(JSON.stringify(value));
  // Missing selection metadata belongs to the original two-condition protocol.
  const selectedConditions = (...candidates) => {
    const selections = candidates.filter(value => value !== undefined);
    if (!selections.length) return ['3f', '3b'];
    if (!selections.every(value => validConditions(value) && JSON.stringify(value) === JSON.stringify(selections[0]))) return [];
    return selections[0].slice();
  };
  const validUser = user => !!user && typeof user.pid === 'string' && !!user.pid.trim()
    && user.projectId === 'jc-hearing-care' && validBirthDate(user.dateOfBirth)
    && user.stimLang === 'cantonese' && validConditions(user.testConditions)
    && user.calibration?.fixedNoiseGain === 1 && user.calibration?.protocolVersion === version;
  const complete = (session, user) => {
    if (!Array.isArray(session?.trials)) return false;
    const conditions = selectedConditions(session.conditionOrder, session.userInfo?.testConditions, user?.testConditions);
    const formal = session.trials.filter(trial => trial?.practice === false);
    return conditions.length > 0 && formal.length === 24 * conditions.length && conditions.every(id => session?.formalIdx?.[id] === 24
      && formal.filter(trial => trial.condition === id).length === 24);
  };
  const previousAttempt = read('din_session');
  const interrupted = !!previousAttempt && !complete(previousAttempt, read('userInfo'));
  window.dinStorage = storage;
  window.dinProject = { prefix, version, read, pageURL, today, validBirthDate, calibration, validUser, validConditions, selectedConditions, complete };
  window.prepareJcTest = async () => {
    if (interrupted) { location.href = pageURL('jc.html'); return; }
    if (!validUser(read('userInfo')) || !calibration()) {
      location.href = pageURL('jc.html');
      return;
    }
    if (complete(read('din_session'), read('userInfo'))) { location.href = pageURL('results.html'); return; }
    const play = document.getElementById('playTrial');
    const review = document.getElementById('reviewTutorial');
    const status = document.getElementById('statusMsg');
    play.disabled = true;
    review.disabled = true;
    window.jcAudioReady = false;
    window.dinUI.stage = 'preparing';
    try {
      await window.loadLanguageAudio('cantonese', { onProgress: ({ loaded, total }) => {
        status.textContent = `正在準備聲音（${loaded}/${total}），請稍候。`;
      } });
      window.jcAudioReady = true;
      review.disabled = false;
      showConditionIntro();
    } catch {
      window.dinUI.stage = 'error';
      status.textContent = '未能載入聲音，請檢查網絡，再點選「播放」重試。';
      play.disabled = false;
    }
  };
  document.documentElement.dataset.project = 'jc';
  window.addEventListener('pageshow', event => {
    if (event.persisted && document.getElementById('playTrial')) location.reload();
  });
  document.addEventListener('DOMContentLoaded', () => {
    const selector = document.getElementById('uiLang');
    if (selector) {
      selector.value = 'cantonese';
      const holder = selector.closest('.lang-switch');
      if (holder) holder.hidden = true;
    }
    const brand = document.querySelector('.brand');
    if (brand) {
      const image = brand.querySelector('img');
      brand.replaceChildren();
      if (image) brand.appendChild(image);
      brand.appendChild(document.createTextNode('JC Hearing Care'));
    }
    const title = document.getElementById('pageTitle');
    if (title) { title.removeAttribute('data-i18n'); title.textContent = '測試完成，多謝參與'; }
    const home = document.getElementById('returnHome');
    if (home) { home.removeAttribute('data-i18n'); home.textContent = '下一位參加者'; }
    const exit = document.getElementById('jcExit');
    if (exit) {
      exit.hidden = false;
      exit.addEventListener('click', () => {
        if (confirm('返回首頁會結束本次測試。未完成的測試不會保存。確定返回？')) location.href = pageURL('jc.html');
      });
    }
  });
})();
