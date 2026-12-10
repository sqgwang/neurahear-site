/* Only completed JC sessions may outlive a return to the participant entry. */
(() => {
  if (!window.dinProject) return;
  const project = window.dinProject;
  const storage = window.dinStorage;
  const key = 'completed_sessions_v1';
  const activeKeys = ['userInfo', 'din_session', 'din_calibration'];
  const parse = raw => { try { return JSON.parse(raw || 'null'); } catch { return null; } };
  const read = () => {
    const rows = JSON.parse(storage.getItem(key) || '[]');
    if (!Array.isArray(rows)) throw new Error('Invalid completed-session queue');
    return rows;
  };
  const isSaved = id => project.read('idin_result_upload_v1:' + id)?.status === 'saved';
  const pending = () => read().filter(row => !isSaved(row.id));
  const prepareEntry = () => {
    const rows = read();
    const retain = snapshot => {
      const session = parse(snapshot?.din_session);
      if (!session?.sessionId || !project.complete(session, parse(snapshot.userInfo)) || isSaved(session.sessionId)) return;
      if (!rows.some(row => row.id === session.sessionId)) rows.push({ id: session.sessionId, snapshot, retainedAt: new Date().toISOString() });
    };
    // Preserve completed results left by the previous UI, including archived results.
    const legacy = project.read('session_archives_v1');
    if (Array.isArray(legacy)) legacy.forEach(row => retain(row.snapshot));
    retain(Object.fromEntries(activeKeys.map(name => [name, storage.getItem(name)])));
    const raw = JSON.stringify(rows);
    if (rows.length || storage.getItem(key)) {
      if (storage.getItem(key) !== raw) storage.setItem(key, raw);
      if (storage.getItem(key) !== raw) throw new Error('Completed-session verification failed');
    }
    activeKeys.forEach(name => storage.removeItem(name));
  };
  const restore = id => {
    const row = pending().find(item => item.id === id);
    if (!row || !project.complete(parse(row.snapshot.din_session), parse(row.snapshot.userInfo))) return false;
    activeKeys.forEach(name => row.snapshot[name] == null ? storage.removeItem(name) : storage.setItem(name, row.snapshot[name]));
    location.href = project.pageURL('results.html');
    return true;
  };
  window.jcCompleted = { prepareEntry, pending, restore };
})();
