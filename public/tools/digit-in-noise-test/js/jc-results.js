(() => {
  if (!window.dinProject) return;
  const el = id => document.getElementById(id);
  const conditions = ['3f', '3b'];
  const options = { Independent: 'independent', Assisted: 'staff_assisted' };
  const selected = payload => window.dinProject.selectedConditions(payload?.meta?.conditionOrder, payload?.userInfo?.testConditions);
  const valid = record => selected(record?.payload).length > 0 && selected(record?.payload).every(cond => Object.values(options).includes(record?.payload?.meta?.completionMode?.[cond]));
  const canUpload = record => valid(record) || (record?.attemptCount > 0 && !record.payload.meta?.completionMode);
  const formatSrt = (value, signed = false) => {
    if (!Number.isFinite(value)) return '—';
    const formatted = value.toFixed(2);
    if (formatted === '-0.00') return '0.00';
    return signed && value > 0 && formatted !== '0.00' ? '+' + formatted : formatted;
  };
  const renderSrt = payload => {
    const section = el('jcSrtSummary');
    if (!section) return;
    const chosen = selected(payload);
    el('jcSrtForwardRow').hidden = !chosen.includes('3f');
    el('jcSrtBackwardRow').hidden = !chosen.includes('3b');
    el('jcSrtDifferenceRow').hidden = chosen.length !== 2;
    section.dataset.single = String(chosen.length === 1);
    const conditions = Array.isArray(payload.perCondition) ? payload.perCondition : [];
    el('jcResultId').textContent = payload.participantId || payload.userInfo?.pid || '—';
    el('jcSrtForward').textContent = formatSrt(conditions.find(row => row?.condition === '3f')?.SRT);
    el('jcSrtBackward').textContent = formatSrt(conditions.find(row => row?.condition === '3b')?.SRT);
    // Display the persisted/uploaded difference, not an independently recalculated value.
    el('jcSrtDifference').textContent = formatSrt(payload.diffs?.SRT3b_3, true);
    section.hidden = false;
  };
  const render = record => {
    renderSrt(record.payload);
    el('jcCompletion').hidden = false;
    const locked = record.status === 'saved' || record.attemptCount > 0;
    for (const cond of conditions) {
      const included = selected(record.payload).includes(cond);
      el(`jc${cond}Completion`).hidden = !included;
      for (const [suffix, value] of Object.entries(options)) {
        const input = el(`jc${cond}${suffix}`);
        input.checked = record.payload.meta?.completionMode?.[cond] === value;
        input.disabled = locked || !included;
      }
    }
    const button = el('retryUpload');
    el('returnHome').disabled = record.status !== 'saved';
    button.removeAttribute('data-i18n');
    button.textContent = record.attemptCount > 0 ? '重新上傳結果' : '上傳結果';
    button.disabled = !canUpload(record) || record.status === 'uploading';
    el('jcCompletionStatus').textContent = locked
      ? (valid(record) ? '完成方式已確認。' : '這份舊記錄沒有填寫完成方式。')
      : valid(record) ? '已勾選。請按「上傳結果」。' : '請勾選所選測試的完成方式。';
    if (record.status === 'pending') el('uploadBadge').textContent = '結果暫存在這個瀏覽器，尚未上傳至伺服器。';
    if (record.status === 'saved') el('uploadBadge').textContent = '結果已成功儲存至伺服器，可以開始下一位。';
    if (record.status === 'failed') el('jcCompletionStatus').textContent += ' 為免重複記錄不一致，重試會使用同一組資料。';
  };
  window.jcResults = {
    render,
    // Allow retrying older queued records without inventing retrospective answers.
    canUpload,
    init(getRecord, save, update) {
      for (const cond of conditions) {
        for (const [suffix, value] of Object.entries(options)) {
          el(`jc${cond}${suffix}`).addEventListener('change', () => {
            const record = getRecord();
            if (record.status === 'saved' || record.attemptCount > 0 || !selected(record.payload).includes(cond)) { update(record); return; }
            const previous = { ...record.payload.meta.completionMode };
            record.payload.meta.completionMode = { ...previous, [cond]: el(`jc${cond}${suffix}`).checked ? value : null };
            try { save(record); update(record); }
            catch {
              record.payload.meta.completionMode = previous;
              update(record);
              el('jcCompletionStatus').textContent = '未能儲存選項，請通知工作人員檢查瀏覽器儲存空間。';
            }
          });
        }
      }
    }
  };
})();
