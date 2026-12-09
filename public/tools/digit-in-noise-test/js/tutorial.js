/* Independent teaching: never call the scored stimulus renderer or submitInput. */
(() => {
  const dialog = document.getElementById('dinTutorial');
  if (!dialog) return;
  const el = id => document.getElementById(id);
  const choice = el('dinStartChoice');
  let context;
  let step = 0;
  let answer = '';
  let feedback = '';
  let review = false;
  let timers = [];
  let demoGeneration = 0;
  let demoBusy = false;
  const buttons = Array.from(el('guideKeypad').querySelectorAll('button'));
  const stopDemo = () => {
    demoGeneration++;
    demoBusy = false;
    window.dinTutorialAudio?.stop();
    timers.forEach(clearTimeout); timers = [];
    [...buttons, ...el('guideHeard').children, ...el('guideExpected').children, ...el('guideAnswer').children].forEach(node => node.classList.remove('guide-lit'));
  };
  const later = (fn, delay) => { timers.push(setTimeout(fn, delay)); };
  const digits = () => [2, 7, 4, 1, 9].slice(0, context.nDigits);
  const expected = () => (context.dir === 'backward' ? digits().reverse() : digits()).join('');
  const setDemoBusy = busy => {
    demoBusy = busy;
    buttons.forEach(button => { button.disabled = step !== 1 || busy; });
    el('guideReplay').textContent = t(busy ? 'guideStopAudio' : 'guidePlayAudio');
  };
  const demo = async () => {
    stopDemo();
    if (!dialog.open || step === 2) return;
    const run = demoGeneration;
    setDemoBusy(true);
    if (step === 1) { answer = ''; feedback = ''; renderAnswer(); }
    dialog.dataset.demoPhase = 'heard';
    el('guideDemoPhase').textContent = t('guideAudioPreparing');
    const flash = (node, button, duration = 650) => {
      node?.classList.add('guide-lit'); button?.classList.add('guide-lit');
      later(() => { node?.classList.remove('guide-lit'); button?.classList.remove('guide-lit'); }, duration);
    };
    const keyFor = digit => buttons.find(button => button.dataset.digit === String(digit));
    try {
      const finished = await window.dinTutorialAudio.play(digits(), ({ index, digit, duration }) => {
        if (run !== demoGeneration) return;
        el('guideDemoPhase').textContent = t('guideExampleLabel');
        flash(el('guideHeard').children[index], keyFor(digit), Math.max(250, duration * 1000));
      });
      if (run !== demoGeneration || !finished) return;
    } catch {
      if (run !== demoGeneration) return;
      stopDemo(); setDemoBusy(false);
      if (step === 1) renderAnswer();
      el('guideDemoPhase').textContent = t('guideAudioError');
      return;
    }
    const answerStart = 650;
    later(() => {
      dialog.dataset.demoPhase = 'answer';
      el('guideDemoPhase').textContent = t('guideAnswerLabel');
    }, answerStart);
    Array.from(expected()).forEach((digit, i) => later(() => {
      if (step === 1) drawDigits(el('guideAnswer'), expected().slice(0, i + 1), context.nDigits);
      flash(el(step === 1 ? 'guideAnswer' : 'guideExpected').children[i], keyFor(digit));
    }, answerStart + i * 900));
    later(() => flash(null, el('guideCheck')), answerStart + context.nDigits * 900);
    later(() => {
      setDemoBusy(false);
      if (step === 1) { answer = ''; renderAnswer(); }
      el('guideDemoPhase').textContent = t(step === 1 ? 'guideYourTurn' : 'guideDemoFinished');
    }, answerStart + context.nDigits * 900 + 1000);
  };
  const drawDigits = (target, values, count) => {
    target.replaceChildren();
    for (let i = 0; i < count; i++) {
      const box = document.createElement('span');
      box.textContent = values[i] ?? '';
      box.style.setProperty('--digit-index', i);
      target.appendChild(box);
    }
  };
  const renderAnswer = () => {
    drawDigits(el('guideAnswer'), answer, context.nDigits);
    el('guideAnswer').setAttribute('aria-label', t('guideYourAnswer', { answer: answer.split('').join(' ') || t('guideEmpty') }));
    el('guideFeedback').textContent = t(demoBusy ? 'guideWatchFirst' : feedback || 'guideTryHint', { answer: expected().split('').join(' '), heard: digits().join(' '), count: context.nDigits });
    el('guideFeedback').dataset.tone = feedback ? 'warning' : '';
  };
  const render = (focus = true, playOnOpen = false) => {
    stopDemo();
    dialog.dataset.step = String(step);
    el('guideStep').textContent = t('guideStep', { step: step + 1 });
    el('guideTitle').textContent = t(step === 0
      ? (context.dir === 'backward' ? 'guideBackwardTitle' : 'guideForwardTitle')
      : ['guideListenTitle', 'guideTryTitle', 'guideReadyTitle'][step], { count: context.nDigits });
    el('guideText').textContent = step === 0
      ? t(context.dir === 'backward' ? 'guideListenBackwardText' : 'guideListenText', { count: context.nDigits })
      : t(context.dir === 'backward' ? 'guideBackward' : 'guideForward', { count: context.nDigits });
    el('guideExampleLabel').textContent = t('guideExampleLabel');
    el('guideExample').hidden = step === 2;
    drawDigits(el('guideHeard'), digits(), context.nDigits);
    el('guideHeard').setAttribute('aria-label', t('guideHeard', { digits: digits().join(' ') }));
    el('guideReplay').hidden = step === 2;
    el('guideKeypad').hidden = step === 2;
    el('guideDemoPhase').hidden = step === 2;
    setDemoBusy(false);
    el('guideTry').hidden = step !== 1;
    const showExampleAnswer = step !== 1;
    el('guideResult').hidden = !showExampleAnswer;
    if (showExampleAnswer) {
      drawDigits(el('guideExpected'), expected(), context.nDigits);
      el('guideExpected').setAttribute('aria-label', t('guideYourAnswer', { answer: expected().split('').join(' ') }));
    }
    el('guideNote').textContent = step === 0 ? t('guideAudioNote') : step === 1 ? t('guideNotScored')
      : t('guideReadyText', { answer: expected().split('').join(' ') });
    el('guidePracticeDetails').hidden = step !== 2 || (review && context.started);
    el('guidePracticeDetails').textContent = t('guidePracticeDetails');
    el('guideBack').hidden = step === 0;
    el('guideNext').hidden = step === 1;
    el('guideNext').textContent = t(step === 2 ? (review && context.started ? 'guideReturn' : 'guideStart') : 'guideNext');
    if (step === 1) renderAnswer();
    if (step < 2) {
      el('guideDemoPhase').textContent = t('guideAudioPrompt');
      if (playOnOpen || step === 1 || window.dinTutorialAudio?.ready()) demo();
    }
    if (focus) {
      dialog.scrollTop = 0;
      el('guideTitle').focus({ preventScroll: true });
    }
  };
  const open = (isReview = false, playOnOpen = false) => {
    if (dialog.open || choice?.open || !['ready', 'error'].includes(window.dinUI?.stage)) return;
    context = window.getDinGuidanceContext();
    if (!context) return;
    review = isReview;
    // Rehearse each new rule and digit count, including forward tests after backward tests.
    step = 0;
    answer = '';
    feedback = '';
    dialog.showModal();
    render(true, playOnOpen);
  };
  const close = (action, start = false) => {
    if (!dialog.open) return;
    window.recordDinGuidance(action);
    dialog.close();
    stopDemo();
    el('playTrial').focus({ preventScroll: true });
    if (start) window.startTrialPlay();
  };
  const check = () => {
    if (answer === expected()) {
      step = 2;
      render();
    } else {
      feedback = answer.length !== context.nDigits ? 'guideIncomplete'
        : context.dir === 'backward' && answer === digits().join('') ? 'guideReverseReminder'
          : context.dir === 'forward' && answer === digits().reverse().join('') ? 'guideForwardReminder' : 'guideTryAgain';
      renderAnswer();
    }
  };
  const input = value => {
    if (answer.length < context.nDigits) answer += value;
    feedback = '';
    renderAnswer();
  };
  const remove = () => { answer = answer.slice(0, -1); feedback = ''; renderAnswer(); };
  el('guideSkip').addEventListener('click', () => close('skipped'));
  dialog.addEventListener('cancel', event => { event.preventDefault(); close('skipped'); });
  el('guideNext').addEventListener('click', () => {
    if (step === 2) close('completed', !(review && context.started));
    else { step++; render(); }
  });
  el('guideBack').addEventListener('click', () => { step--; render(); });
  el('guideReplay').addEventListener('click', () => {
    if (demoBusy) {
      stopDemo(); setDemoBusy(false);
      if (step === 1) { answer = ''; renderAnswer(); }
      el('guideDemoPhase').textContent = t('guideAudioStopped');
    } else demo();
  });
  el('guideKeypad').addEventListener('click', event => {
    if (!dialog.open || step !== 1 || demoBusy) return;
    const button = event.target.closest('button');
    if (button?.dataset.digit != null) input(button.dataset.digit);
    else if (button?.id === 'guideDelete') remove();
    else if (button?.id === 'guideCheck') check();
  });
  dialog.addEventListener('keydown', event => {
    if (step !== 1 || demoBusy || event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^\d$/.test(event.key)) { event.preventDefault(); input(event.key); }
    else if (['Backspace', 'Delete'].includes(event.key)) { event.preventDefault(); remove(); }
    // Preserve native Enter/Space activation on navigation and keypad buttons.
    else if (event.key === 'Enter' && event.target.tagName !== 'BUTTON') { event.preventDefault(); check(); }
  });
  el('reviewTutorial').addEventListener('click', () => open(true));
  const renderChoice = () => {
    const current = window.getDinGuidanceContext();
    if (!current) return;
    el('choiceTitle').textContent = t('guideChoiceTitle');
    el('choiceCondition').textContent = t(current.dir === 'backward' ? 'guideBackwardTitle' : 'guideForwardTitle', { count: current.nDigits });
    el('choicePracticeNote').textContent = t('guideChoiceNote');
    el('chooseTutorial').textContent = t('guideChooseTutorial');
    el('chooseTest').textContent = t('guideChooseTest');
  };
  el('chooseTutorial')?.addEventListener('click', () => {
    if (!choice.open || !['ready', 'error'].includes(window.dinUI?.stage)) return;
    choice.close();
    open(false, true);
  });
  el('chooseTest')?.addEventListener('click', () => {
    if (!choice.open || !['ready', 'error'].includes(window.dinUI?.stage)) return;
    choice.close();
    window.recordDinGuidance('skipped');
    window.startTrialPlay();
  });
  choice?.addEventListener('cancel', event => event.preventDefault());
  document.addEventListener('uiLanguageChanged', () => {
    if (dialog.open) render(false);
    if (choice?.open) renderChoice();
  });
  window.addEventListener('pagehide', () => {
    stopDemo(); setDemoBusy(false);
    if (dialog.open) {
      if (step === 1) { answer = ''; renderAnswer(); }
      el('guideDemoPhase').textContent = t('guideAudioStopped');
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dialog.open && demoBusy) {
      stopDemo(); setDemoBusy(false);
      if (step === 1) { answer = ''; renderAnswer(); }
      el('guideDemoPhase').textContent = t('guideAudioStopped');
    }
  });
  window.dinTutorial = {
    isOpen: () => dialog.open || !!choice?.open,
    offer: () => {
      const current = window.getDinGuidanceContext();
      if (current && !current.seen && !current.started && !dialog.open && !choice?.open
        && ['ready', 'error'].includes(window.dinUI?.stage)) {
        if (!choice) { open(); return; }
        renderChoice();
        choice.showModal();
        el('choiceTitle').focus({ preventScroll: true });
      }
    }
  };
})();
