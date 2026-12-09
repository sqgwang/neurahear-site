(() => {
  if (!window.dinProject || !window.jcEntry) return;
  const storage = window.dinStorage;
  const project = window.dinProject;
  const el = id => document.getElementById(id);
  const archiveKey = 'session_archives_v1';
  const activeKeys = ['userInfo', 'din_session', 'din_calibration'];
  const parse = raw => { try { return JSON.parse(raw || 'null'); } catch { return null; } };
  const archives = () => {
    const raw = storage.getItem(archiveKey);
    const rows = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(rows) || rows.some(row => !row || !row.id || !row.snapshot)) throw new Error('Invalid archive');
    return rows;
  };
  const snapshot = () => Object.fromEntries(activeKeys.map(key => [key, storage.getItem(key)]));
  const apply = data => activeKeys.forEach(key => data[key] == null ? storage.removeItem(key) : storage.setItem(key, data[key]));
  const saveArchives = rows => {
    const raw = JSON.stringify(rows);
    storage.setItem(archiveKey, raw);
    if (storage.getItem(archiveKey) !== raw) throw new Error('Archive verification failed');
  };
  const uploadFor = row => row.uploadKey ? project.read(row.uploadKey) : null;
  const message = text => { el('jcRecoveryStatus').textContent = text; };
  let proposed = null;
  const render = () => {
    window.jcEntry.refresh();
    const pending = window.jcEntry.unfinished();
    el('jcRecovery').hidden = false;
    el('jcPark').hidden = !pending;
    const user = project.read('userInfo');
    el('jcPendingSummary').textContent = pending ? `上次參加者 ID：${user?.pid || '未填寫／無法讀取'}` : '沒有需要處理的進行中測試。';
    el('jcArchives').replaceChildren();
    const rows = archives();
    el('jcRecovery').hidden = !pending && !rows.length;
    el('jcArchivesTitle').hidden = !rows.length;
    el('jcArchivesNote').hidden = !rows.length;
    for (const row of rows.slice().reverse()) {
      const item = document.createElement('section');
      item.className = 'jc-archive-row';
      const title = document.createElement('h3');
      title.textContent = 'ID：' + (parse(row.snapshot.userInfo)?.pid || '未填寫／無法讀取');
      const state = document.createElement('p');
      const saved = uploadFor(row)?.status === 'saved';
      state.textContent = new Date(row.archivedAt).toLocaleString('zh-HK', { timeZone: 'Asia/Hong_Kong' })
        + ' · ' + (saved ? '已上傳至伺服器' : row.restoredAt ? '已恢復至測試流程' : '僅存於本機，未上傳');
      const restore = document.createElement('button');
      restore.type = 'button'; restore.className = 'secondary';
      restore.textContent = project.complete(parse(row.snapshot.din_session)) ? '恢復並上傳結果' : '恢復上次測試';
      restore.disabled = !!(pending || saved || row.restoredAt || !project.validUser(parse(row.snapshot.userInfo)));
      restore.addEventListener('click', () => restoreArchive(row.id));
      const download = document.createElement('button');
      download.type = 'button'; download.className = 'secondary'; download.textContent = '下載備份';
      download.addEventListener('click', () => {
        const data = { ...row, uploadRecord: row.uploadKey ? storage.getItem(row.uploadKey) || row.uploadRecord : null };
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        const link = document.createElement('a'); link.href = url; link.download = `jc-backup-${row.id}.json`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
      item.append(title, state, restore, download); el('jcArchives').append(item);
    }
  };
  const restoreArchive = id => {
    if (window.jcEntry.unfinished()) { message('請先處理目前的測試，再恢復其他記錄。'); return; }
    const before = snapshot();
    try {
      const rows = archives();
      const row = rows.find(item => item.id === id);
      if (!row || row.restoredAt || uploadFor(row)?.status === 'saved') { render(); return; }
      if (!project.validUser(parse(row.snapshot.userInfo))) { message('這份記錄資料不完整，請先下載備份交由研究人員處理。'); return; }
      if (row.uploadKey && row.uploadRecord && !storage.getItem(row.uploadKey)) storage.setItem(row.uploadKey, row.uploadRecord);
      apply(row.snapshot);
      row.restoredAt = new Date().toISOString();
      saveArchives(rows);
    } catch {
      try { apply(before); } catch { /* The complete snapshot remains in the archive. */ }
      message('未能恢復，原暫存記錄仍保留。請下載備份並通知研究人員。'); return;
    }
    render();
    message('已恢復。請按「繼續上次測試」或「儲存上次測試結果」。');
    el('jcResume').focus();
  };
  el('jcPark').addEventListener('click', () => {
    proposed = snapshot();
    el('jcParkConfirm').hidden = false;
    el('jcParkAcknowledged').checked = false;
    el('jcParkSave').disabled = true;
    message('');
  });
  el('jcParkCancel').addEventListener('click', () => { proposed = null; el('jcParkConfirm').hidden = true; });
  el('jcParkAcknowledged').addEventListener('change', () => { el('jcParkSave').disabled = !el('jcParkAcknowledged').checked; });
  el('jcParkSave').addEventListener('click', () => {
    if (!proposed || !el('jcParkAcknowledged').checked) return;
    if (JSON.stringify(proposed) !== JSON.stringify(snapshot())) {
      el('jcParkConfirm').hidden = true; proposed = null;
      render(); message('測試資料剛有變更。請關閉其他測試分頁，再重新確認。'); return;
    }
    if (!window.jcEntry.unfinished()) { render(); return; }
    const before = proposed;
    try {
      const rows = archives();
      const session = parse(before.din_session);
      const uploadKey = session?.sessionId ? 'idin_result_upload_v1:' + session.sessionId : null;
      const row = { version: 1, id: crypto.randomUUID(), archivedAt: new Date().toISOString(),
        snapshot: before, uploadKey, uploadRecord: uploadKey ? storage.getItem(uploadKey) : null };
      // Write and verify the full snapshot before releasing any active-session keys.
      saveArchives([...rows, row]);
      apply({});
    } catch {
      try { apply(before); } catch { /* Archive, if written, still contains every active key. */ }
      message('未能完成暫存，沒有放行新測試。請勿清除瀏覽器資料，並通知研究人員。'); return;
    }
    proposed = null; el('jcParkConfirm').hidden = true;
    render(); message('上次測試已保留在下方。現在可填寫資料，開始新測試；建議先下載備份。');
    el('jcId').focus();
  });
  try { render(); } catch { message('無法讀取暫存記錄。請勿清除瀏覽器資料，並通知研究人員。'); }
})();
