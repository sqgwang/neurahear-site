(() => {
  const project = window.dinProject;
  const storage = window.dinStorage;
  const el = id => document.getElementById(id);
  const message = text => { el('jcStatus').textContent = text; };
  const unfinished = () => {
    const saved = project.read('din_session');
    const resultRecord = saved && project.read('idin_result_upload_v1:' + saved.sessionId);
    return !!(storage.getItem('din_session') || storage.getItem('userInfo')) && (!project.complete(saved) || resultRecord?.status !== 'saved');
  };
  const refresh = () => {
    const pending = unfinished();
    const prepared = project.calibration();
    el('jcNext').disabled = !prepared || pending;
    el('jcResume').hidden = !pending;
    el('jcResume').textContent = project.complete(project.read('din_session')) ? '儲存上次測試結果' : '繼續上次測試';
    message(pending ? '有上次測試尚未完成或上傳。請繼續測試，或由工作人員在下方暫存後開始新測試。'
      : !prepared ? '請先由工作人員完成設備聲音檢查。' : '');
  };
  window.jcEntry = { unfinished, refresh };
  refresh();
  el('jcResume').addEventListener('click', () => {
    if (!project.validUser(project.read('userInfo'))) {
      message('上次測試資料不完整，請由工作人員先暫存並下載備份，再開始新測試。'); return;
    }
    location.href = project.pageURL(project.complete(project.read('din_session')) ? 'results.html' : 'test.html');
  });
  el('jcForm').addEventListener('submit', event => {
    event.preventDefault();
    const pid = el('jcId').value.trim();
    const year = el('birthYear').value.trim();
    const month = el('birthMonth').value.trim();
    const day = el('birthDay').value.trim();
    const dateOfBirth = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    if (!pid) { message('請填寫參加者 ID。'); el('jcId').focus(); return; }
    if (!/^\d{4}$/.test(year) || !/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(day) || !project.validBirthDate(dateOfBirth)) {
      message('請填寫有效的出生日期，並確認年、月、日。'); el('birthYear').focus(); return;
    }
    const calibration = project.calibration();
    if (!calibration) { message('請先由工作人員完成設備聲音檢查。'); return; }
    if (unfinished()) {
      el('jcResume').hidden = false;
      message('此瀏覽器有尚未完成或儲存的測試，請先繼續上次測試，或請工作人員協助。');
      el('jcResume').focus(); return;
    }
    el('jcNext').disabled = true;
    try {
      const userInfo = {
        pid, dateOfBirth, projectId: 'jc-hearing-care', projectProtocolVersion: project.version,
        stimLang: 'cantonese', testConditions: ['3f', '3b'], conditionOrderOriginal: ['3f', '3b'],
        randomizeConditions: false, conditionOrderMode: 'project_fixed_forward_then_backward',
        conditionOrderGeneratedAt: new Date().toISOString(), calibration
      };
      storage.setItem('userInfo', JSON.stringify(userInfo));
      storage.setItem('din_calibration', JSON.stringify(calibration));
      storage.removeItem('din_session');
      location.href = project.pageURL('test.html');
    } catch {
      message('未能在此瀏覽器儲存資料，請通知工作人員。');
      el('jcNext').disabled = false;
    }
  });
})();
