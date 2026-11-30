'use strict';

const studyFlow = (() => {
  let phase = 'select', scope = 'clips', session = null, units = [];
  let watching = false;
  let picks = new Map(), byInterval = new Map();
  const interval = clip => Math.round(clip.a * 1000) + ':' + Math.round(clip.b * 1000);
  const grade = score => score.toLocaleString('pt-BR', {maximumFractionDigits:1});
  const choiceKey = () => mediaKey + '.selection.v1';
  const count = () => scope === 'all' ? phrases.length : picks.size;

  function asUnit(clip) {
    if (!Number.isFinite(clip?.a) || !Number.isFinite(clip?.b) || clip.a < 0 || clip.a >= duration || clip.b <= clip.a) return null;
    const exact = byInterval.get(interval(clip));
    const text = exact?.text || clip.text || DuoImport.textFor(lesson.cues,clip.a,Math.min(clip.b,duration));
    if (!text?.trim()) return null;
    return {a:clip.a,b:Math.min(clip.b,duration),name:clip.name || exact?.name || clipName(clip),text};
  }
  function persistSelection() {
    if (!mediaKey || received) return;
    const clips = Array.from(picks.values(), ({a,b,name}) => ({a,b,name}));
    try { localStorage.setItem(choiceKey(),JSON.stringify({scope,clips})); } catch {}
  }
  function render() {
    const select = phase === 'select', study = phase === 'study';
    $('studio').dataset.phase = phase;
    $('watchAll').hidden = !study || scope !== 'all';
    $('watchAll').textContent = watching ? 'Voltar ao trecho' : 'Assistir ao vídeo inteiro';
    $('selectStep').hidden = $('selectTools').hidden = !select;
    $('studyStep').hidden = $('studyTools').hidden = !study;
    $('resultStep').hidden = phase !== 'results';
    $('lessonStage').hidden = phase === 'results';
    $('setupEditing').hidden = $('clipTools').hidden = !select || scope !== 'clips';
    $('scopeClips').setAttribute('aria-pressed', String(scope === 'clips'));
    $('scopeAllTitle').textContent = lesson?.recommendation ? 'Clipe inteiro' : 'Vídeo inteiro';
    $('scopeAllHint').textContent = lesson?.recommendation ? 'Estude todas as falas deste trecho recomendado.' : 'Estude todas as falas, na ordem do vídeo.';
    $('scopeAll').setAttribute('aria-pressed', String(scope === 'all'));
    $('startStudy').disabled = failed || !duration || !count();
    const n = count();
    $('scopeSummary').textContent = !lesson ? 'Importe um vídeo para começar.' : !duration ? '' :
      scope === 'all' ? n + (n === 1 ? ' fala' : ' falas') + (lesson.recommendation ? ' no clipe.' : ' no vídeo.') :
      n ? n + (n === 1 ? ' trecho selecionado.' : ' trechos selecionados.') : 'Marque pelo menos uma fala para começar.';
    for (const button of document.querySelectorAll('.stepper [data-step]')) {
      if (button.dataset.step === phase) button.setAttribute('aria-current','step'); else button.removeAttribute('aria-current');
      button.disabled = button.dataset.step !== 'select' && !$('source').hidden ? true :
        button.dataset.step === 'study' ? $('startStudy').disabled :
        button.dataset.step === 'results' ? !session : false;
    }
  }
  function setPhase(next, focus = true) {
    if (phase === 'study' && next !== 'study') DuoPractice.close();
    stopSequence(); stopPlayer(); watching = false;
    phase = next; render();
    if (focus) {
      document.getElementById(({select:'selectTitle',study:'studyTitle',results:'resultTitle'})[phase]).focus();
      document.querySelector('.stepper').scrollIntoView({block:'start'});
    }
  }
  function reset() {
    units = []; session = null; picks = new Map(); byInterval = new Map(); scope = 'clips';
    setPhase('select',false);
  }
  function mediaReady() {
    byInterval = new Map(phrases.map((p,i) => {
      const unit = {a:p.start,b:p.end,name:'Fala ' + (i+1),text:p.text};
      return [interval(unit), unit];
    }));
    let list = received?.clips;
    if (!received) {
      try {
        const stored = JSON.parse(localStorage.getItem(choiceKey()));
        if (stored?.scope === 'all') scope = 'all';
        if (Array.isArray(stored?.clips)) list = stored.clips;
      } catch {}
    }
    if (!list && lesson.recommendation) list = [...byInterval.values()];
    for (const raw of list || []) {
      const unit = asUnit(raw);
      if (unit) picks.set(interval(unit),unit);
    }
    render();
  }
  function invalidate() {
    units = []; session = null;
    persistSelection(); render();
  }
  function chooseScope(next) {
    if (scope === next) return;
    stopSequence(); stopPlayer(); scope = next;
    if (scope === 'all') setMode('whole');
    invalidate();
  }
  function pick(clip, include) {
    const key = interval(clip);
    if (include) {
      const unit = asUnit(clip);
      if (!unit) { say('Escolha um intervalo que contenha uma fala em inglês.'); return; }
      scope = 'clips'; picks.set(key,unit);
    } else picks.delete(key);
    for (const box of document.querySelectorAll('input[data-interval="' + key + '"]')) box.checked = include;
    invalidate();
  }
  function checkbox(clip, title) {
    const box = document.createElement('input');
    box.type = 'checkbox'; box.className = 'clip-choice'; box.dataset.interval = interval(clip);
    box.checked = picks.has(box.dataset.interval); box.disabled = failed || !duration || !asUnit(clip);
    box.setAttribute('aria-label', 'Incluir ' + title + ' no estudo');
    box.onchange = () => pick(clip,box.checked);
    return box;
  }
  function rename(clip) {
    const item = picks.get(interval(clip));
    if (item) { item.name = clip.name; invalidate(); }
  }
  function seekToUnit(unit) {
    applyClip(unit); setMode('selected');
    if (video) video.currentTime = start; else yt?.seekTo?.(start, true);
  }
  function openUnit(index) {
    if (!session || !units[index]) return;
    stopSequence(); stopPlayer();
    watching = false; render();
    session.go(index); seekToUnit(units[index]);
    $('unitPosition').textContent = 'Trecho ' + (index + 1) + ' de ' + units.length;
    $('unitName').textContent = units[index].name + ' · ' + fmt(start) + ' – ' + fmt(finish);
    $('prevUnit').disabled = index === 0;
    $('nextUnit').disabled = index === units.length - 1;
    DuoPractice.open();
  }
  function startStudy(index) {
    if (!duration || failed || !count()) return;
    if (!session) {
      units = scope === 'all' ? phrases.map((p,i) => ({a:p.start,b:p.end,text:p.text,name:'Fala '+(i+1)})) : [...picks.values()];
      session = DuoSession.create(mediaKey, units);
    }
    setPhase('study'); openUnit(index ?? session.index);
  }
  function resultRow(result) {
    const unit = units[result.index], row = document.createElement('div'), copy = document.createElement('div');
    row.className = 'result-row';
    const title = document.createElement('strong'); title.textContent = unit.name;
    const detail = document.createElement('small');
    const tags = [];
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
    review.setAttribute('aria-label', review.textContent + ' ' + unit.name); review.onclick = () => startStudy(result.index);
    row.append(copy,score,review); return row;
  }
  function results() {
    if (!session) return;
    setPhase('results');
    const report = session.summary(), n = report.total;
    $('gradeValue').textContent = report.score === null ? '—' : grade(report.score) + ' / 10';
    $('gradeExplain').textContent = report.score === null ? 'Faça um ditado na etapa de estudo para receber sua nota.' :
      report.correct + ' de ' + report.expected + ' palavras corretas' + (report.extra ? ', com ' + report.extra + ' a mais' : '') +
      '. A nota usa a última resposta de cada ditado feito. Palavras extras reduzem a nota.';
    $('completedUnits').textContent = report.completed + ' de ' + n;
    $('answeredUnits').textContent = report.answered + ' de ' + n;
    $('voiceUnits').textContent = report.results.filter(r => r.voice > 0).length + ' de ' + n;
    const rows = document.createDocumentFragment();
    report.results.forEach(r => rows.append(resultRow(r)));
    $('resultRows').replaceChildren(rows);
  }
  function init() {
    $('watchAll').onclick = () => {
      if (!session || phase !== 'study' || scope !== 'all') return;
      if (watching) { openUnit(session.index); return; }
      DuoPractice.close(); watching = true; render(); setMode('whole');
      $('unitPosition').textContent = 'Vídeo inteiro';
      $('unitName').textContent = 'Reprodução contínua';
      if (video) video.currentTime = 0; else yt?.seekTo?.(0,true);
      play();
    };
    $('scopeAll').onclick = () => chooseScope('all'); $('scopeClips').onclick = () => chooseScope('clips');
    $('startStudy').onclick = $('continueStudy').onclick = () => startStudy();
    $('prevUnit').onclick = () => openUnit(session.index - 1); $('nextUnit').onclick = () => openUnit(session.index + 1);
    $('seeResult').onclick = results;
    $('editSelection').onclick = $('changeSelection').onclick = () => setPhase('select');
    document.querySelector('.stepper').addEventListener('click', event => {
      const button = event.target.closest('button[data-step]');
      if (!button || button.disabled || button.dataset.step === phase) return;
      if (button.dataset.step === 'study') startStudy();
      else if (button.dataset.step === 'results') results();
      else setPhase('select');
    });
    render();
  }
  return {init,reset,mediaReady,render,checkbox,pick,rename,get watching(){return watching;},
    finishWhole: () => { if (watching && session) openUnit(session.index); },get studying(){return phase === 'study';},
    get selection(){return units[session?.index] || null;},
    record: attempt => { if (phase === 'study') session?.record(attempt); },
    returnToSelection: () => setPhase('select',false)};
})();
