(() => {
  const project = window.dinProject;
  const storage = window.dinStorage;
  const el = id => document.getElementById(id);
  const message = text => { el('jcStatus').textContent = text; };
  const selectionMessage = '請至少勾選一項測試：順序或倒序。';
  let entryReady = false;
  const prepareEntry = () => {
    entryReady = false;
    el('jcNext').disabled = true;
    try {
      window.jcCompleted.prepareEntry();
      ['jcId', 'birthYear', 'birthMonth', 'birthDay'].forEach(id => { el(id).value = ''; });
      el('jcSelect3f').checked = true;
      el('jcSelect3b').checked = false;
      entryReady = true;
      el('jcNext').disabled = !project.calibration();
      message(project.calibration() ? '' : '請先由工作人員完成設備聲音檢查。');
      const pending = window.jcCompleted.pending();
      el('jcCompleted').hidden = !pending.length;
      el('jcCompletedList').replaceChildren();
      for (const row of pending) {
        let user = null;
        try { user = JSON.parse(row.snapshot.userInfo); } catch { /* Keep the result available for staff. */ }
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'secondary';
        button.textContent = `處理已完成結果：${user?.pid || row.id}`;
        button.addEventListener('click', () => {
          try { window.jcCompleted.restore(row.id); }
          catch { message('未能開啟結果，請通知工作人員。原有完整結果仍保留。'); }
        });
        el('jcCompletedList').appendChild(button);
      }
    } catch {
      message('未能保留已完成的結果。請通知工作人員檢查瀏覽器儲存空間，勿清除瀏覽器資料。');
    }
  };
  prepareEntry();
  ['3f', '3b'].forEach(id => el('jcSelect' + id).addEventListener('change', () => {
    if (el('jcStatus').textContent === selectionMessage && (el('jcSelect3f').checked || el('jcSelect3b').checked)) message('');
  }));
  window.addEventListener('pageshow', event => { if (event.persisted) prepareEntry(); });
  el('jcForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!entryReady) return;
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
    const testConditions = ['3f', '3b'].filter(id => el('jcSelect' + id).checked);
    if (!testConditions.length) { message(selectionMessage); el('jcSelect3f').focus(); return; }
    el('jcNext').disabled = true;
    try {
      window.jcCompleted.prepareEntry();
      const userInfo = {
        pid, dateOfBirth, projectId: 'jc-hearing-care', projectProtocolVersion: project.version,
        sessionPolicy: 'complete_only_single_sitting',
        stimLang: 'cantonese', testConditions, conditionOrderOriginal: testConditions.slice(),
        randomizeConditions: false, conditionOrderMode: 'project_fixed_forward_then_backward',
        conditionOrderGeneratedAt: new Date().toISOString(), calibration
      };
      storage.setItem('userInfo', JSON.stringify(userInfo));
      storage.setItem('din_calibration', JSON.stringify(calibration));
      location.href = project.pageURL('test.html');
    } catch {
      message('未能在此瀏覽器儲存資料，請通知工作人員。');
      el('jcNext').disabled = false;
    }
  });
})();
