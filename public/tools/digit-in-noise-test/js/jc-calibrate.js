(() => {
  const el = id => document.getElementById(id);
  let playing = false;
  let loaded = false;
  const previous = window.dinProject.calibration();
  if (previous) el('jcCalibrationStatus').textContent = '上次確認：' + new Date(previous.confirmedAt).toLocaleString('zh-HK', { timeZone: 'Asia/Hong_Kong' });
  const load = async () => {
    el('jcRetryAudio').hidden = true;
    el('jcPlayNoise').disabled = true;
    try {
      await window.loadLanguageAudio('cantonese', { onProgress: ({ loaded, total }) => {
        el('jcAudioStatus').textContent = `正在載入粵語聲音（${loaded}/${total}）…`;
      } });
      loaded = true;
      el('jcAudioStatus').textContent = '聲音已準備好。請播放噪音並調整平板音量。';
      el('jcPlayNoise').disabled = false;
    } catch {
      el('jcAudioStatus').textContent = '未能載入聲音，請檢查網絡後重試。';
      el('jcRetryAudio').hidden = false;
    }
  };
  el('jcRetryAudio').addEventListener('click', load);
  el('jcPlayNoise').addEventListener('click', async () => {
    if (!loaded) return;
    playing = false;
    el('jcPlayNoise').disabled = true;
    el('jcStaffConfirm').checked = false;
    el('jcStaffConfirm').disabled = true;
    el('jcSaveCalibration').disabled = true;
    try {
      // Rechecking invalidates the old confirmation until staff save the new one.
      window.dinStorage.removeItem('device_calibration');
      await window.startNoiseLoop('cantonese');
      playing = true;
      el('jcStaffConfirm').disabled = false;
      el('jcStopNoise').disabled = false;
      el('jcAudioStatus').textContent = '正在播放噪音。請用平板音量按鍵調整。';
    } catch {
      el('jcAudioStatus').textContent = '未能播放，請檢查耳筒及聲音權限，再試一次。';
      el('jcPlayNoise').disabled = false;
    }
  });
  el('jcStopNoise').addEventListener('click', () => {
    window.stopNoiseLoop();
    el('jcStopNoise').disabled = true;
    el('jcPlayNoise').disabled = false;
    el('jcAudioStatus').textContent = '噪音已停止。確認後請儲存。';
  });
  el('jcStaffConfirm').addEventListener('change', () => {
    el('jcSaveCalibration').disabled = !playing || !el('jcStaffConfirm').checked;
  });
  el('jcSaveCalibration').addEventListener('click', () => {
    if (!playing || !el('jcStaffConfirm').checked) return;
    window.stopNoiseLoop();
    try {
      window.dinStorage.setItem('device_calibration', JSON.stringify({
        projectId: 'jc-hearing-care', protocolVersion: window.dinProject.version,
        confirmedAt: new Date().toISOString(), stimLang: 'cantonese', fixedNoiseGain: 1,
        method: 'staff_confirmed_device_volume', physicalVolumeReadable: false,
        audioContextSampleRate: audioContext.sampleRate
      }));
      location.href = window.dinProject.pageURL('jc.html');
    } catch { el('jcCalibrationStatus').textContent = '未能儲存，請檢查瀏覽器的儲存空間後重試。'; }
  });
  window.addEventListener('pagehide', () => window.stopNoiseLoop());
  load();
})();
