'use strict';

const studyFlow = (() => {
  let phase = 'video', session = null, units = [], picks = [], initialized = false;
  let available = new Map(), pendingStudy = false;
  let segmentTab = 'phrases', customRange = null;
  const interval = clip => Math.round(clip.a * 1000) + ':' + Math.round(clip.b * 1000);
  const grade = score => score.toLocaleString('pt-BR', {maximumFractionDigits:1});
  const musicCue = /^(?:(?:background|soft|upbeat|instrumental|dramatic|piano)\s+)*music(?: (?:playing|plays|starts|ends|fades)(?: (?:in|out|softly))?)?$/i;
  const soundEffect = /^(?:(?:audience |crowd )?(?:applause|clapping|laughs?|laughter|cheering)|silence|inaudible|(?:background )?noise|footsteps|door (?:opens|closes)|(?:dog )?barking|(?:phone )?ringing|sound of .+)$/i;
  const everyday = /\b(?:hi|hello|thanks?|please|sorry|good (?:morning|afternoon|evening|night)|excuse me|how are you|my name|see you|would like|can (?:you|I)|where is|how much)\b/i;

  function keyForSelection() {
    const rec = lesson?.recommendation;
    return mediaKey + '.selection.v2.' + (rec ? interval(rec) : 'video');
  }
  function storedSelection() {
    try {
      const stored = JSON.parse(localStorage.getItem(keyForSelection()));
      if (Array.isArray(stored)) return stored;
      const older = JSON.parse(localStorage.getItem(mediaKey + '.selection.v1'));
      // Old clips belonged to the whole video's workspace. Only reuse them for that scope.
      if (!lesson.recommendation && older?.scope === 'clips' && Array.isArray(older.clips)) return older.clips;
    } catch {}
    return null;
  }
  function saveSelection() {
    if (!mediaKey || received) return;
    try { localStorage.setItem(keyForSelection(),JSON.stringify(picks.map(({a,b,name}) => ({a,b,name})))); } catch {}
  }
  function asUnit(clip) {
    if (!Number.isFinite(clip?.a) || !Number.isFinite(clip.b) || clip.a < 0) return null;
    const rec = lesson.recommendation;
    if (rec && lesson.captionCoverage !== 'full' && (clip.a < rec.a || clip.b > rec.b)) return null;
    const a = clip.a, b = Math.min(clip.b, duration);
    if (b <= a) return null;
    const exact = available.get(interval({a,b}));
    const text = exact?.text || clip.text || DuoImport.textFor(lesson.cues, a, b);
    if (!DuoPhrases.hasSpeech(text)) return null;
    const name = clip.name || exact?.name || (clip.number ? 'Trecho ' + clip.number : 'Trecho personalizado');
    return {a,b,text,name};
  }
  function soundOnly(label) {
    const cleaned = label.replace(/[♪♫.!]/g,'').trim();
    return musicCue.test(cleaned) || soundEffect.test(cleaned);
  }
  function practiceScore(unit) {
    const speech = unit.text.replace(/\[[^\]]*\]|\([^)]*\)/g, note => soundOnly(note.slice(1,-1)) ? ' ' : note);
    const words = speech.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu);
    if (!words || soundOnly(speech)) return null;
    const short = words.length <= 12 && unit.b - unit.a <= 12;
    const brevity = short ? Math.min(words.length,2) * 2 : 0;
    return brevity + (speech.includes('?') ? 2 : 0) + (everyday.test(speech) ? 2 : 0);
  }
  function defaultSelection() {
    const options = [...available.values()];
    if (lesson.recommendation) return options;
    const speech = options.map(unit => ({unit,score:practiceScore(unit)})).filter(entry => entry.score !== null);
    const count = Math.min(5, Math.ceil(speech.length / 2));
    const best = [];
    // Choose one line per chronological block. For equally useful lines prefer the first,
    // middle or last anchor of that block so the suggestions span the conversation.
    speech.forEach(({unit,score}, index) => {
      const position = count > 1 ? index * (count - 1) / (speech.length - 1) : 0;
      const block = Math.round(position);
      const weight = score - Math.abs(position - block);
      if (!best[block] || weight > best[block].weight) best[block] = {unit,weight};
    });
    return best.map(entry => entry.unit);
  }
  function render() {
    const inVideo = phase === 'video', inSegment = phase === 'segment', inStudy = phase === 'study';
    const hasVideo = Boolean(lesson) && !failed, canStudy = hasVideo && (!initialized || picks.length > 0);
    $('studio').dataset.phase = phase;
    $('videoStep').hidden = !inVideo;
    $('segmentStep').hidden = $('selectTools').hidden = !inSegment;
    $('setupCaptions').hidden = !inStudy;
    $('preview').disabled = !initialized || !hasVideo;
    $('studyStep').hidden = $('studyTools').hidden = $('resultStep').hidden = !inStudy;
    $('lessonStage').hidden = inVideo;
    $('quickStudy').disabled = !canStudy;
    $('goSegment').disabled = !hasVideo;
    $('startStudy').disabled = !canStudy || !initialized;
    $('prevUnit').disabled = !session || session.index === 0;
    const lastUnit = !!session && session.index === units.length-1;
    $('nextUnit').disabled = !session || lastUnit;
    $('nextUnit').hidden = lastUnit;
    $('finishStudy').hidden = !lastUnit;
    const n = picks.length;
    const summary = !lesson ? '' : failed ? 'O vídeo não está disponível.' : !initialized ? 'Aguardando a duração do vídeo…' :
      n === 1 ? '1 trecho selecionado.' : n + ' trechos selecionados.';
    $('videoSummary').textContent = summary;
    $('scopeSummary').textContent = initialized && !n ? 'Marque pelo menos um trecho para estudar.' : summary;
    for (const button of document.querySelectorAll('.stepper [data-step]')) {
      if (button.dataset.step === phase) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
      button.disabled = button.dataset.step === 'segment' ? !hasVideo :
        button.dataset.step === 'study' ? !canStudy : false;
    }
    refreshShare();
  }
  function setPhase(next, focus = true) {
    if (phase === 'segment' && next !== 'segment' && segmentTab === 'custom' && duration > 0) {
      customRange = {a:start, b:finish};
    }
    if (phase === 'study' && next !== 'study') DuoPractice.close();
    if (next !== 'study') pendingStudy = false;
    stopSequence(); stopPlayer();
    phase = next; render();
    if (phase !== 'study') refreshCaptions();
    if (focus) {
      const title = next === 'video' ? ($('source').hidden ? $('videoStepTitle') : $('importTitle')) :
        next === 'segment' ? $('segmentTitle') : $('studyTitle');
      title?.focus({preventScroll:true});
      document.querySelector('.stepper')?.scrollIntoView({block:'start'});
    }
  }
  function reset() {
    units = []; session = null; picks = []; available = new Map(); initialized = false;
    $('resultStep').open = false;
    setPhase('video',false);
    customRange = null;
    switchSegmentTab('phrases');
  }
  function mediaReady() {
    available = new Map();
    const rec = lesson.recommendation;
    phrases.forEach((phrase, i) => {
      const a = rec ? Math.max(phrase.start,rec.a) : phrase.start;
      const b = rec ? Math.min(phrase.end,rec.b) : phrase.end;
      if (b <= a) return;
      const unit = {a,b,text:phrase.text,name:'Fala ' + (i+1)};
      available.set(interval(unit),unit);
    });
    if (!initialized) {
      // An invitation always takes precedence over this browser's earlier selections.
      const initial = received?.clips ?? storedSelection() ?? defaultSelection();
      picks = initial.map(clip => {
        const unit = asUnit(clip);
        if (unit && received && clip.id) unit.sharedId = clip.id;
        return unit;
      }).filter(Boolean);
      initialized = true;
    } else {
      picks = picks.map(clip => {
        const unit = asUnit(clip);
        return unit ? {...unit, sharedId:clip.sharedId} : null;
      }).filter(Boolean);
    }
    render();
    if (phase === 'study' && pendingStudy) {
      queueMicrotask(() => {
        if (!pendingStudy || phase !== 'study' || !initialized) return;
        if (picks.length) startStudy();
        else showSegment();
      });
    }
  }
  function contains(clip) {
    const sharedId = received?.clips.some(c => c.id === clip.id) ? clip.id : null;
    return picks.some(p => sharedId ? p.sharedId === sharedId : interval(p) === interval(clip));
  }
  function pick(clip, include) {
    const unit = asUnit(clip);
    if (include && !unit) { say('Escolha um intervalo que contenha uma fala em inglês.'); return false; }
    const key = interval(clip);
    const sharedId = received?.clips.some(c => c.id === clip.id) ? clip.id : null;
    if (include && !contains(clip)) {
      if (sharedId) unit.sharedId = sharedId;
      picks.push(unit);
    } else if (!include) {
      picks = picks.filter(p => sharedId ? p.sharedId !== sharedId : interval(p) !== key);
    }
    for (const box of document.querySelectorAll('input[data-interval="' + key + '"]')) {
      box.checked = box.dataset.sharedId ? picks.some(p => p.sharedId === box.dataset.sharedId) :
        picks.some(p => interval(p) === key);
    }
    session = null; units = []; saveSelection(); render();
    return true;
  }
  function checkbox(clip, title) {
    const box = document.createElement('input');
    box.type = 'checkbox'; box.className = 'clip-choice'; box.dataset.interval = interval(clip);
    if (received?.clips.some(c => c.id === clip.id)) box.dataset.sharedId = clip.id;
    box.checked = contains(clip); box.disabled = failed || !duration || !asUnit(clip);
    box.setAttribute('aria-label', 'Incluir ' + title + ' no estudo');
    box.onchange = () => pick(clip,box.checked);
    return box;
  }
  function rename(clip) {
    for (const item of picks) if (interval(item) === interval(clip)) item.name = clipName(clip);
    saveSelection();
  }
  function showVideo(focus = true) { setPhase('video',focus); }
  function switchSegmentTab(next, focus = false) {
    if (phase === 'segment' && segmentTab !== next && duration && !failed) {
      if (segmentTab === 'custom') customRange = {a:start, b:finish};
      stopSequence(); stopPlayer();
      if (next === 'custom' && customRange && canPreview(customRange)) {
        applyClip(customRange); positionSelection();
      }
    }
    segmentTab = next;
    for (const [tab, panel] of [['phrases','segmentPhrases'],['custom','segmentCustom']]) {
      const button = $(tab + 'Tab'), activeTab = tab === next;
      button.setAttribute('aria-selected',String(activeTab));
      button.tabIndex = activeTab ? 0 : -1;
      $(panel).hidden = !activeTab;
      if (focus && activeTab) button.focus();
    }
  }
  function showSegment(focus = true) {
    if (!lesson) return;
    setPhase('segment',focus);
    if (!failed && duration) {
      const restore = segmentTab === 'custom' && customRange && canPreview(customRange);
      if (restore) applyClip(customRange);
      setMode(restore || lesson.recommendation || received ? 'selected' : 'whole');
      if (restore || lesson.recommendation || received) positionSelection();
    }
  }
  function openUnit(index) {
    if (!session || !units[index]) return;
    stopSequence(); stopPlayer();
    session.go(index);
    const unit = units[index];
    applyClip(unit); setMode('selected');
    positionSelection();
    $('unitPosition').textContent = 'Trecho ' + (index + 1) + ' de ' + units.length;
    $('unitName').textContent = unit.name + ' · ' + fmt(start) + ' – ' + fmt(finish);
    render(); DuoPractice.open();
  }
  function startStudy(index) {
    if (!lesson || failed || (initialized && !picks.length)) return;
    if (!initialized) {
      pendingStudy = true; setPhase('study');
      $('unitPosition').textContent = 'Carregando os trechos…';
      $('unitName').textContent = 'Se necessário, dê play para carregar o vídeo.';
      renderResults();
      return;
    }
    pendingStudy = false;
    if (!session) { units = picks.slice(); session = DuoSession.create(mediaKey, units); }
    setPhase('study'); openUnit(index ?? session.index);
    renderResults();
  }
  function resultRow(result) {
    const unit = units[result.index], row = document.createElement('div'), copy = document.createElement('div');
    row.className = 'result-row';
    const title = document.createElement('strong'); title.textContent = unit.name;
    const detail = document.createElement('small');
    const tags = [];
    if (result.listen) tags.push('Escuta concluída');
    if (result.voice) tags.push('Voz comparada');
    if (result.shadow) tags.push('Repetição concluída');
    if (result.dictation) tags.push(result.dictation.correct + '/' + result.dictation.total + ' palavras certas' +
      (result.dictation.extra ? ' · ' + result.dictation.extra + ' a mais' : ''));
    detail.textContent = [fmt(unit.a) + ' – ' + fmt(unit.b), ...tags].join(' · ');
    copy.append(title,detail);
    const score = document.createElement('span');
    score.textContent = result.score === null ? (result.completed ? 'Sem ditado' : 'Pendente') : grade(result.score) + ' / 10';
    const review = document.createElement('button'); review.type='button'; review.className='small-button';
    review.textContent = result.completed ? 'Revisar' : 'Praticar';
    review.setAttribute('aria-label', review.textContent + ' ' + unit.name);
    review.onclick = () => { $('resultStep').open = false; startStudy(result.index); };
    row.append(copy,score,review); return row;
  }
  function renderResults() {
    const report = session?.summary();
    $('gradeValue').textContent = report?.score == null ? '—' : grade(report.score) + ' / 10';
    $('gradeExplain').textContent = report?.score == null ? 'Faça um ditado para receber sua nota.' :
      report.correct + ' de ' + report.expected + ' palavras corretas' + (report.extra ? ', com ' + report.extra + ' a mais' : '') +
      '. A nota usa a última resposta de cada ditado feito. Palavras extras reduzem a nota.';
    const n = report?.total || 0;
    $('completedUnits').textContent = (report?.completed || 0) + ' de ' + n;
    $('answeredUnits').textContent = (report?.answered || 0) + ' de ' + n;
    $('voiceUnits').textContent = (report?.results.filter(r => r.voice > 0).length || 0) + ' de ' + n;
    const rows = document.createDocumentFragment();
    report?.results.forEach(r => rows.append(resultRow(r)));
    $('resultRows').replaceChildren(rows);
  }
  function record(attempt) {
    if (phase === 'study' && session) {
      session.record(attempt);
      if ($('resultStep').open) renderResults();
    }
  }
  function init() {
    for (const tab of ['phrases','custom']) {
      const button = $(tab + 'Tab');
      button.onclick = () => switchSegmentTab(tab);
      button.onkeydown = event => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 'phrases' : event.key === 'End' ? 'custom' :
          tab === 'phrases' ? 'custom' : 'phrases';
        switchSegmentTab(next,true);
      };
    }
    $('goSegment').onclick = () => showSegment();
    $('startStudy').onclick = $('quickStudy').onclick = () => startStudy();
    $('prevUnit').onclick = () => {
      openUnit(session.index - 1);
      if ($('prevUnit').disabled) $('nextUnit').focus({preventScroll:true});
    };
    $('nextUnit').onclick = () => {
      openUnit(session.index + 1);
      if ($('nextUnit').hidden) $('finishStudy').focus({preventScroll:true});
    };
    $('finishStudy').onclick = () => {
      $('resultStep').open = true;
      renderResults();
      $('resultTitle').focus();
      $('resultStep').scrollIntoView({block:'start'});
    };
    if ($('editSelection')) $('editSelection').onclick = () => showSegment();
    $('resultStep').addEventListener('toggle', () => { if ($('resultStep').open) renderResults(); });
    document.querySelector('.stepper').addEventListener('click', event => {
      const button = event.target.closest('button[data-step]');
      if (!button || button.disabled || button.dataset.step === phase) return;
      if (button.dataset.step === 'study') startStudy();
      else if (button.dataset.step === 'segment') showSegment();
      else { if (lesson) showImporter(false); showVideo(); }
    });
    render();
  }
  return {init,reset,mediaReady,render,checkbox,pick,rename,record,startStudy,showVideo,showSegment,
    get studying(){return phase === 'study';},get phase(){return phase;},
    get selection(){return units[session?.index] || null;},get selectedClips(){return picks.map(clip => ({...clip}));},
    returnToSelection: () => showVideo(false)};
})();
