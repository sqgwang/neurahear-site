/* Teaching playback is separate from the scored stimulus renderer and session state. */
(() => {
  let generation = 0;
  let sources = [];
  let gain = null;
  let timer;
  let settle;
  const stop = () => {
    generation++;
    clearTimeout(timer);
    sources.forEach(source => { source.onended = null; try { source.stop(); } catch { /* Already ended. */ } source.disconnect(); });
    sources = [];
    gain?.disconnect(); gain = null;
    if (settle) { settle(false); settle = null; }
  };
  const play = async (digits, onDigit) => {
    stop();
    const run = generation;
    // Resume within the click gesture, before any fetch or decoding awaits.
    await resumeAudioContextForPlayback();
    if (run !== generation) return false;
    if (audioContext.state !== 'running') throw new Error('Audio not running');
    const storage = window.dinStorage || localStorage;
    const user = JSON.parse(storage.getItem('userInfo') || '{}');
    const language = window.dinProject ? 'cantonese' : user.stimLang;
    if (!language || !digits.length || digits.some(digit => !Number.isInteger(digit) || digit < 0 || digit > 9)) throw new Error('Invalid teaching audio');
    const cfg = await window.loadLanguageAudio(language);
    if (run !== generation) return false;
    const buffers = digits.map(digit => cfg.digitBuffers[digit]);
    let peak = 0;
    for (const buffer of buffers) {
      if (!buffer || !(buffer.duration > 0)) throw new Error('Missing digit audio');
      for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const samples = buffer.getChannelData(ch);
        for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
      }
    }
    const storedGain = Number.parseFloat(storage.getItem('fixedNoiseGain') || '1');
    const calibratedGain = Number.isFinite(storedGain) && storedGain > 0 ? storedGain : 1;
    gain = audioContext.createGain();
    gain.gain.value = Math.min(calibratedGain, peak > 0 ? 0.9 / peak : calibratedGain);
    gain.connect(audioContext.destination);
    const events = [];
    let at = audioContext.currentTime + 0.08;
    for (let i = 0; i < buffers.length; i++) {
      const source = audioContext.createBufferSource();
      source.buffer = buffers[i]; source.connect(gain);
      sources.push(source);
      events.push({ at, index: i, digit: digits[i], duration: buffers[i].duration });
      at += Math.max(0.9, buffers[i].duration + 0.3);
    }
    return new Promise((resolve, reject) => {
      settle = resolve;
      let cursor = 0;
      const tick = () => {
        if (run !== generation) return;
        if (audioContext.state !== 'running') {
          settle = null; stop(); reject(new Error('Audio interrupted')); return;
        }
        while (cursor < events.length && audioContext.currentTime >= events[cursor].at) onDigit(events[cursor++]);
        timer = setTimeout(tick, 25);
      };
      sources[sources.length - 1].onended = () => {
        if (run !== generation) return;
        clearTimeout(timer);
        sources.forEach(source => source.disconnect()); sources = [];
        gain?.disconnect(); gain = null; settle = null;
        resolve(true);
      };
      try { sources.forEach((source, i) => source.start(events[i].at)); tick(); }
      catch (error) { settle = null; stop(); reject(error); }
    });
  };
  window.dinTutorialAudio = { play, stop, ready: () => audioContext.state === 'running' };
})();
