'use strict';
const $ = id => document.getElementById(id);
let yt, video, localUrl, mediaKey, ready, duration, start, finish, active;
let playback = 'whole', phrases = [], selectedPhrase = -1, livePhrase = -1;
let showAllPhrases = false;
let pendingSeek = null, awaitingPreview = false, waitingForPause = false, scrollHoldUntil = 0;
let run = null, sequence = null, received = null, invitation = null;
let saved = [], lastSeek = 0, generation = 0, failed = false, storageAvailable = true;
let slowTimer;
let lesson = null, importAttempt = 0;
let showEnglish = true, showPortuguese = true;
let captionClock = null, captionKey = '';

function visibility() {
  $('captionEn').hidden = !showEnglish;
  $('captionPt').hidden = !showPortuguese;
  $('toggleEn').setAttribute('aria-pressed', String(showEnglish));
  $('togglePt').setAttribute('aria-pressed', String(showPortuguese));
  $('toggleEn').textContent = showEnglish ? 'Ocultar inglês' : 'Mostrar inglês';
  $('togglePt').textContent = showPortuguese ? 'Ocultar tradução' : 'Mostrar tradução';
}

// During playback use the exact subtitle cue, even when several cues make up
// one saved exercise. Pausing a bounded exercise restores its full reference.
function refreshCaptions(force = false) {
  if (studyFlow.phase !== 'study') {
    captionKey = '';
    return;
  }
  const timed = Number.isFinite(captionClock) && lesson && duration > 0;
  const enIndex = timed ? DuoPhrases.at(lesson.cues,captionClock) : -1;
  const ptIndex = timed ? DuoPhrases.at(lesson.ptCues,captionClock) : -1;
  const rec = limitedCoverage();
  const outside = timed && rec &&
    (captionClock < rec.a || captionClock >= rec.b);
  const key = timed ? [generation,'live',enIndex,ptIndex,!!outside].join('/') :
    [generation,'reference',start,finish,selectedPhrase].join('/');
  if (!force && key === captionKey) return;
  captionKey = key;
  const available = lesson && duration > 0;
  const enCue = timed && lesson.cues[enIndex];
  const english = timed ? enCue?.text || '' :
    available ? (phrases[selectedPhrase]?.text || DuoImport.textFor(lesson.cues,start,finish)) : '';
  const portuguese = timed ? (enCue ? DuoBilingual.textForCue(lesson,enCue,lesson.ptCues?.[ptIndex]) : '') :
    available ? DuoBilingual.textFor(lesson,start,finish) : '';
  const cue = enCue;
  const range = timed ? (cue && [cue.start,Math.min(cue.end,duration)]) : available && [start,finish];
  $('captionRange').textContent = range ? fmt(range[0]) + ' – ' + fmt(range[1]) : '';
  const empty = !available ? 'Selecione um trecho do vídeo.' :
    outside ? 'As legendas deste clipe cobrem de ' + fmt(rec.a) + ' a ' + fmt(rec.b) + '.' :
    timed ? 'Intervalo sem legenda.' : 'Sem fala legendada neste intervalo.';
  $('backToCaptions').hidden = !outside || studyFlow.phase !== 'segment';
  $('captionEn').textContent = english || empty;
  $('captionPt').textContent = portuguese || '—';
  visibility();
}

const fmt = value => {
  const tenths = Math.max(0, Math.round((Number(value) || 0) * 10));
  const sec = Math.floor(tenths / 10), h = Math.floor(sec / 3600);
  return (h ? h + ':' : '') + String(Math.floor(sec / 60) % 60).padStart(2,'0') + ':' +
    String(sec % 60).padStart(2,'0') + (tenths % 10 ? '.' + tenths % 10 : '');
};
function parseTime(raw) {
  const s = raw.trim().replace(',', '.');
  if (!/^(?:\d+:){0,2}\d+(?:\.\d{1,3})?$/.test(s)) return NaN;
  const parts = s.split(':').map(Number);
  if (parts.slice(1).some(n => n >= 60)) return NaN;
  return parts.reduce((sum, n) => sum * 60 + n, 0);
}
function say(message) {
  $('message').textContent = message;
  $('videoStatus').textContent = message;
  $('videoStatus').hidden = !message;
}
const now = () => video ? video.currentTime : yt?.getCurrentTime?.() || 0;
const length = () => video ? video.duration : yt?.getDuration?.();
function limitedCoverage() {
  return lesson?.recommendation && lesson.captionCoverage !== 'full' ? lesson.recommendation : null;
}
function editorBounds() {
  const clip = limitedCoverage();
  return clip && duration ? {a:Math.min(clip.a,duration), b:Math.min(clip.b,duration)} : {a:0,b:duration || 0};
}
const gap = () => { const {a,b} = editorBounds(); return Math.min(.1,b-a); };
function drawBounds(force = false, clock = null) {
  for (const [id, val] of [['from',start],['to',finish]]) {
    if (force || document.activeElement !== $(id)) $(id).value = fmt(val);
  }
  const bounds = editorBounds(), span = bounds.b-bounds.a;
  $('a').min = $('b').min = bounds.a;
  $('a').max = $('b').max = bounds.b;
  $('a').value = start; $('b').value = finish;
  $('a').setAttribute('aria-valuetext', fmt(start)); $('b').setAttribute('aria-valuetext', fmt(finish));
  const box = $('a').parentElement;
  box.style.setProperty('--left', (span ? 100 * (start-bounds.a) / span : 0) + '%');
  box.style.setProperty('--right', (span ? 100 * (finish-bounds.a) / span : 100) + '%');
  $('end').textContent = duration ? fmt(bounds.b) : '—';
  captionClock = clock; refreshCaptions();
}
function mode() {
  const labels = {whole:'Vídeo inteiro', selected:'Trecho selecionado', once:'Ouvindo uma fala', loop:'Repetindo trecho'};
  $('mode').textContent = labels[playback];
  $('preview').setAttribute('aria-pressed', String(playback === 'loop'));
  $('whole').disabled = !duration || playback === 'whole';
  $('studio').querySelectorAll('[data-clip]').forEach(button => button.setAttribute('aria-pressed', String(playback === 'loop' && active === button.dataset.clip)));
}
function setMode(next, clipId = null) {
  if (run) run.finish(new DOMException('Reprodução interrompida.', 'AbortError'));
  clearPendingSeek();
  playback = next; active = clipId; mode();
}
function setSelected(index) {
  const rows = $('cueList').children;
  rows[selectedPhrase]?.lastElementChild.setAttribute('aria-pressed', 'false');
  selectedPhrase = index;
  rows[index]?.lastElementChild.setAttribute('aria-pressed', 'true');
}
function showCurrent(index, playing) {
  if (index === livePhrase) return;
  const list = $('cueList'), rows = list.children;
  rows[livePhrase]?.lastElementChild.removeAttribute('aria-current');
  livePhrase = index;
  const row = rows[index]?.lastElementChild;
  if (!row) return;
  row.setAttribute('aria-current', 'true');
  if (!rows[index].hidden && playing && playback === 'whole' && performance.now() > scrollHoldUntil && !list.contains(document.activeElement)) {
    const bounds = list.getBoundingClientRect(), pos = row.getBoundingClientRect();
    if (pos.top < bounds.top || pos.bottom > bounds.bottom) list.scrollTop += pos.top - bounds.top - (bounds.height - pos.height) / 2;
  }
}
function showPhraseScope() {
  const rows = $('cueList').children;
  const scene = lesson?.recommendation;
  const scopeKey = scene ? 'inScene' : 'suggested';
  const count = Array.from(rows).filter(row => row.dataset[scopeKey] === 'true').length;
  const expandable = count > 0 && count < rows.length && (!scene || lesson.captionCoverage === 'full');
  const inScope = !showAllPhrases && (expandable || (!scene && count > 0));
  $('cueList').classList.toggle('short-scene', (inScope ? count : rows.length) <= 5);
  for (const row of rows) row.hidden = inScope && row.dataset[scopeKey] !== 'true';
  $('cueTitle').textContent = inScope ? (scene ? 'Falas da cena' : 'Falas sugeridas') : 'Falas do vídeo';
  $('cueCount').textContent = inScope ? count : rows.length;
  $('cueHelp').textContent = scene && expandable && showAllPhrases ?
    'Marque uma fala fora da cena para incluí-la no estudo.' :
    'Marque as falas para estudar. Toque em uma para ouvir.';
  const toggle = $('toggleAllPhrases');
  toggle.hidden = !expandable;
  toggle.setAttribute('aria-expanded',String(expandable && showAllPhrases));
  toggle.textContent = showAllPhrases ? (scene ? 'Voltar às falas da cena' : 'Voltar às falas sugeridas') :
    'Ver todas as ' + rows.length + ' falas';
}
function bilingualLines(a, b, english, id) {
  const lines = document.createElement('span'); lines.className = 'bilingual-lines'; lines.id = id;
  const en = document.createElement('span'); en.className = 'bilingual-en'; en.lang = english ? 'en' : 'pt-BR';
  en.textContent = english || 'Sem fala legendada neste intervalo.';
  const pt = document.createElement('span'); pt.className = 'bilingual-pt'; pt.lang = 'pt-BR';
  pt.dataset.captionStart = a; pt.dataset.captionEnd = b;
  lines.append(en,pt);
  updateSegmentTranslation(pt);
  return lines;
}
function updateSegmentTranslation(node) {
  const text = lesson ? DuoBilingual.textFor(lesson,Number(node.dataset.captionStart),Number(node.dataset.captionEnd)) : '';
  if (node.textContent !== text) node.textContent = text;
  node.hidden = !text;
}
// Successful asynchronous translation updates the existing rows in place so
// the active control, transcript scroll position and clip playback are kept.
function refreshSegmentTranslations(a, b) {
  const bounded = Number.isFinite(a) && Number.isFinite(b);
  for (const node of document.querySelectorAll('.bilingual-pt[data-caption-start]')) {
    if (!bounded || (Number(node.dataset.captionStart) < b && Number(node.dataset.captionEnd) > a)) {
      updateSegmentTranslation(node);
    }
  }
}
function describeSegmentControl(control, id) {
  const previous = control.getAttribute('aria-describedby');
  control.setAttribute('aria-describedby', previous ? previous + ' ' + id : id);
  return control;
}
function segmentCopy(name, a, b, english, id) {
  const copy = document.createElement('span'); copy.className = 'segment-row-copy';
  const meta = document.createElement('span'); meta.className = 'segment-row-meta';
  const label = document.createElement('span'); label.textContent = name;
  const time = document.createElement('span'); time.className = 'cue-time';
  time.textContent = fmt(a) + ' – ' + fmt(b);
  meta.append(label,time);
  copy.append(meta,bilingualLines(a,b,english,id));
  return copy;
}
function renderPhrases() {
  const list = $('cueList'), fragment = document.createDocumentFragment();
  phrases.forEach((phrase, index) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'cue-row';
    button.dataset.index = index; button.setAttribute('aria-pressed', String(index === selectedPhrase));
    const name = 'Fala ' + (index + 1);
    const description = 'phrase-lines-' + index;
    const icon = document.createElement('span'); icon.className = 'segment-play-icon'; icon.setAttribute('aria-hidden','true');
    button.append(icon,segmentCopy(name,phrase.start,phrase.end,phrase.text,description));
    button.setAttribute('aria-label','Ouvir ' + name + ', de ' + fmt(phrase.start) + ' a ' + fmt(phrase.end));
    describeSegmentControl(button,description);
    const row = document.createElement('div'); row.className = 'cue-pick-row';
    const check = document.createElement('label'); check.className = 'clip-choice';
    const scene = lesson?.recommendation;
    const inScene = !!scene && phrase.start < scene.b && phrase.end > scene.a;
    if (scene) row.dataset.inScene = String(inScene);
    else row.dataset.suggested = String(studyFlow.isSuggested(phrase.start,phrase.end));
    const checkName = scene && !inScene ? name + ' (fora da cena)' : name;
    const checkbox = studyFlow.checkbox({a:phrase.start,b:phrase.end,text:phrase.text,name},checkName);
    check.append(describeSegmentControl(checkbox,description));
    row.append(check,button);
    fragment.append(row);
  });
  list.replaceChildren(fragment); livePhrase = -1;
  showPhraseScope();
  $('cueSection').hidden = !phrases.length || failed;
}
$('toggleAllPhrases').onclick = () => {
  showAllPhrases = !showAllPhrases;
  showPhraseScope();
  $('cueList').scrollTop = 0;
};
function selectPhrase(index, clock = null) {
  const phrase = phrases[index];
  if (!phrase) return;
  setSelected(index); start = phrase.start; finish = phrase.end; drawBounds(true,clock);
}
$('cueList').addEventListener('click', e => {
  const button = e.target.closest('button[data-index]');
  if (!button || failed || !duration) return;
  stopSequence(); setMode('once'); selectPhrase(Number(button.dataset.index)); say(''); restart();
});
for (const event of ['wheel','touchstart']) {
  $('cueList').addEventListener(event, () => { scrollHoldUntil = performance.now() + 4000; }, {passive:true});
}
function updateBound(side, value) {
  if (!duration) return;
  setMode('selected'); setSelected(-1);
  const bounds = editorBounds();
  if (side === 'a') start = Math.max(bounds.a,Math.min(value,finish-gap()));
  else finish = Math.min(bounds.b,Math.max(value,start+gap()));
  drawBounds(true); say('');
}
function persist() {
  try { localStorage.setItem(mediaKey, JSON.stringify(saved)); storageAvailable = true; }
  catch { storageAvailable = false; }
}
function clipName(clip) { return clip.name || 'Trecho ' + clip.number; }
function canPreview(clip) {
  const bounds = editorBounds();
  return !failed && duration > 0 && clip.a >= bounds.a && clip.a < bounds.b &&
    (!limitedCoverage() || clip.b <= bounds.b);
}
function clipButton(clip, shared, description) {
  const id = shared ? 'shared.' + clip.id : clip.id;
  const btn = document.createElement('button'); btn.className = 'clip'; btn.dataset.clip = id;
  btn.disabled = !canPreview(clip);
  btn.setAttribute('aria-pressed', String(playback === 'loop' && active === id));
  const icon = document.createElement('span'); icon.className = 'play-icon'; icon.textContent = '▶'; icon.setAttribute('aria-hidden','true');
  const english = lesson ? DuoImport.textFor(lesson.cues,clip.a,clip.b) : '';
  btn.append(icon,segmentCopy(clipName(clip),clip.a,clip.b,english,description));
  btn.setAttribute('aria-label','Repetir ' + clipName(clip) + ', de ' + fmt(clip.a) + ' a ' + fmt(clip.b));
  describeSegmentControl(btn,description);
  btn.onclick = () => {
    stopSequence();
    if (playback === 'loop' && active === id) { stopPlayer(); return; }
    applyClip(clip); repeat(id);
  };
  return btn;
}
function applyClip(clip) {
  if (!duration || failed || clip.a >= duration) throw new Error('O trecho está fora da duração deste vídeo.');
  start = clip.a; finish = Math.min(clip.b, duration);
  setSelected(phrases.findIndex(p => Math.abs(p.start - start) < .001 && Math.abs(p.end - finish) < .001));
  drawBounds(true);
}
function refreshShare() {
  const clips = studyFlow.selectedClips;
  const pending = studyFlow.preparingSelection;
  const canShare = !pending && clips.length > 0 && DuoShare.eligible(lesson);
  $('sharePractice').hidden = !canShare;
  $('shareNote').hidden = canShare || !clips.length || pending;
  $('shareNote').textContent = 'Para compartilhar estes trechos por link, o vídeo precisa ter uma legenda pública que o Duo Replay consiga abrir.';
}
function renderList() {
  const list = $('list'); list.replaceChildren(); $('count').textContent = saved.length;
  refreshShare();
  $('received').hidden = !received;
  const receivedList = $('receivedList'); receivedList.replaceChildren();
  if (received) {
    $('playSequence').disabled = !received.clips.some(canPreview);
    received.clips.forEach((clip,index) => {
      const row = document.createElement('div'); row.className = 'row';
      const description = 'received-lines-' + index;
      row.append(describeSegmentControl(studyFlow.checkbox(clip,clipName(clip)),description),clipButton(clip,true,description));
      receivedList.append(row);
    });
  }
  if (!saved.length) {
    const p = document.createElement('p'); p.className = 'empty';
    p.textContent = 'Nenhum trecho salvo.'; list.append(p);
  }
  saved.forEach((clip,index) => {
    const row = document.createElement('div'); row.className = 'row';
    const rename = document.createElement('button'); rename.type = 'button'; rename.className = 'rename-clip';
    rename.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15z"/></svg>';
    rename.setAttribute('aria-label', 'Renomear ' + clipName(clip)); rename.title = 'Renomear';
    rename.onclick = () => DuoShare.rename(clipName(clip), name => {
      clip.name = name; studyFlow.rename(clip); persist(); renderList();
      say(storageAvailable ? 'Nome do trecho salvo.' : 'Nome atualizado nesta sessão.');
      list.querySelectorAll('.rename-clip')[saved.indexOf(clip)]?.focus();
    }, rename);
    const del = document.createElement('button'); del.className = 'remove'; del.textContent = '×';
    del.setAttribute('aria-label', 'Excluir ' + clipName(clip));
    del.onclick = () => {
      if (active === clip.id) setMode('selected');
      saved = saved.filter(c => c.id !== clip.id);
      if (!saved.some(c => c.a === clip.a && c.b === clip.b)) studyFlow.pick(clip,false);
      persist(); renderList();
      say(storageAvailable ? 'Trecho excluído.' : 'Trecho excluído apenas desta sessão.');
    };
    const description = 'saved-lines-' + index;
    row.append(describeSegmentControl(studyFlow.checkbox(clip,clipName(clip)),description),clipButton(clip,false,description),rename,del);
    list.append(row);
  });
}
function reset(key) {
  DuoPractice.close(); stopSequence(); stopPlayer();
  mediaKey = 'duo-replay.v1.' + key;
  ++generation; clearTimeout(slowTimer);
  showAllPhrases = false;
  awaitingPreview = waitingForPause = false; ready = false; duration = start = finish = 0; failed = false; phrases = []; selectedPhrase = -1; studyFlow.reset(); renderPhrases(); setMode('whole');
  if (yt) { yt.destroy?.(); yt = null; }
  if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; }
  if (localUrl) { URL.revokeObjectURL(localUrl); localUrl = null; }
  $('media').replaceChildren(); $('editing').disabled = true; $('clock').textContent = '00:00 / —';
  try {
    const data = JSON.parse(localStorage.getItem(mediaKey) || '[]');
    saved = Array.isArray(data) ? data.filter(c => c && typeof c.id === 'string' && Number.isInteger(c.number) &&
      Number.isFinite(c.a) && Number.isFinite(c.b) && c.a >= 0 && c.b > c.a) : [];
  } catch { saved = []; }
  renderList(); drawBounds(true); say('Carregando o vídeo…');
}
function fail(message) {
  run?.finish(new Error(message)); stopSequence();
  failed = true; studyFlow.showVideo(false); setMode('whole'); $('cueSection').hidden = true; $('editing').disabled = true; renderList(); say(message);
}
function pauseMedia() {
  if (video) { video.pause(); return; }
  if (!yt?.pauseVideo) return;
  const state = yt.getPlayerState?.();
  waitingForPause = state === 1 || state === 3;
  yt.pauseVideo();
}
function play() {
  waitingForPause = false;
  if (video) {
    const token = generation;
    const attempt = run;
    video.play().catch(() => {
      if (generation !== token || attempt !== run) return;
      const message = 'O navegador pausou o vídeo. Tente reproduzir novamente.';
      if (attempt) stopPlayer(new Error(message)); else say(message);
    });
  } else yt?.playVideo?.();
}
// A cued YouTube player can start playing when seekTo() is called. Position
// its preview without starting playback while the learner edits the selection.
function positionSelection() {
  awaitingPreview = true;
  if (!ready || !duration) return;
  if (video) { video.currentTime = start; return; }
  const state = yt?.getPlayerState?.();
  if ([-1,0,5].includes(state) && yt.cueVideoById) {
    yt.cueVideoById({videoId:lesson.id,startSeconds:start});
  } else { yt?.seekTo?.(start,true); pauseMedia(); }
}
function clearPendingSeek() {
  if (pendingSeek?.restoreSound) yt?.unMute?.();
  pendingSeek = null;
}
function issueSeek() {
  const seek = pendingSeek;
  if (!seek || !ready) return;
  seek.issued = true;
  seek.previous = now();
  lastSeek = performance.now();
  if (video) video.currentTime = start;
  else yt.seekTo(start,true);
  play();
}
function restart() {
  clearPendingSeek();
  pendingSeek = {issued:false, retries:0, restoreSound:false};
  captionClock = null; refreshCaptions();
  issueSeek();
}
function reachedStart(t, playing) {
  const seek = pendingSeek;
  if (!seek) return true;
  if (!seek.issued || !playing) return false;
  const elapsed = performance.now()-lastSeek;
  const stale = !video && elapsed < 600 && seek.previous > start+.2 && Math.abs(t-seek.previous) < .075;
  if (!stale && t >= start-0.025 && t < finish) {
    awaitingPreview = false; clearPendingSeek();
    return true;
  }
  // The iframe can return the old clock or start at a preceding keyframe.
  // Let it advance silently to A. Re-seeking on each early frame can loop
  // forever before the actual sentence, especially on an unbuffered video.
  if (!video && !seek.restoreSound && yt?.isMuted?.() === false) {
    yt.mute(); seek.restoreSound = true;
  }
  if (elapsed > 12000) {
    if (seek.retries < 1) { seek.retries++; issueSeek(); }
    else {
      const error = new Error('O player não alcançou o início do trecho. Tente ouvir novamente.');
      stopPlayer(error); say(error.message);
    }
  }
  return false;
}
function repeat(id) {
  if (!duration || failed) return;
  setMode('loop', id); say(''); restart();
}
function prepareTimeline(d) {
  duration = d;
  DuoImport.fitDuration(lesson,d);
  phrases = DuoPhrases.forLesson(lesson,d);
  if (!phrases.length) {
    fail('Nenhuma fala da legenda está dentro da duração deste vídeo. Confira se a legenda corresponde ao vídeo.');
    return;
  }
  studyFlow.mediaReady(); renderPhrases();
  $('editing').disabled = false;
  const initialClip = received?.clips.find(canPreview) || lesson.recommendation;
  if (initialClip && initialClip.a < d) {
    applyClip(initialClip); setMode('selected');
    if (studyFlow.phase !== 'video') positionSelection();
  } else selectPhrase(0);
  renderList();
  say(received?.clips.some(clip => !canPreview(clip)) ? 'Alguns trechos recebidos estão fora do intervalo disponível.' : '');
}
function tick() {
  if (!ready || failed) return;
  const d = length();
  if (!Number.isFinite(d) || d <= 0) return;
  if (!duration) {
    prepareTimeline(d);
    if (failed) return;
  } else if (Math.abs(d-duration) > 0.5) {
    duration = d; DuoImport.fitDuration(lesson,d);
    phrases = DuoPhrases.forLesson(lesson,d);
    if (!phrases.length || (lesson.recommendation && lesson.recommendation.a >= d)) {
      fail('O trecho legendado fica fora da duração atual deste vídeo. Escolha outro vídeo.'); return;
    }
    studyFlow.mediaReady(); renderPhrases();
    finish = Math.min(finish,d); start = Math.max(0,Math.min(start,finish-gap()));
    setSelected(phrases.findIndex(p => p.start === start && p.end === finish));
    drawBounds(); renderList();
  }
  const t = now();
  $('clock').textContent = fmt(Math.floor(t)) + ' / ' + fmt(Math.floor(d));
  const playing = video ? !video.paused && !video.seeking : yt?.getPlayerState?.() === 1;
  // The iframe acknowledges pause asynchronously; its final PLAYING clock
  // must not be treated as a new press of the native play button at B.
  if (waitingForPause) {
    if (!video && [1,3].includes(yt?.getPlayerState?.())) return;
    waitingForPause = false;
  }
  if (playing && (studyFlow.phase === 'video' || $('studio').hidden)) { stopPlayer(); return; }
  if (!reachedStart(t,playing)) return;
  if (t >= start-.025 && t < finish) awaitingPreview = false;
  const coverage = limitedCoverage();
  if (studyFlow.phase === 'segment' && coverage && !awaitingPreview && !run &&
      playback !== 'loop' && playback !== 'whole' && (t < coverage.a-.15 || t > coverage.b+.35)) {
    setMode('whole');
  }
  if (playing && playback === 'selected') {
    setMode('once');
    if (t < start-.025 || t >= finish) { restart(); return; }
  }
  if (playing && (playback === 'once' || playback === 'loop') && t < start-.15) {
    restart(); return;
  }
  if (playing && t >= finish && playback === 'once') {
    if (studyFlow.studying && t > finish + .5) {
      stopPlayer();
      if (video) video.currentTime = start; else yt?.seekTo?.(start,true);
    } else finishOnce();
    return;
  }
  if (playing && t >= finish && playback === 'loop' && performance.now() - lastSeek > (video ? 60 : 120)) { restart(); return; }
  const index = DuoPhrases.at(phrases,t);
  showCurrent(playing ? index : -1, playing);
  captionClock = playing || playback === 'whole' ? t : null;
  if (playback === 'whole' && playing && index >= 0 && index !== selectedPhrase) selectPhrase(index,t);
  else refreshCaptions();
}
function finishOnce() {
  run?.finish();
  pauseMedia();
  setMode('selected'); showCurrent(-1, false);
  captionClock = null; refreshCaptions();
}
function onEnded() {
  if (pendingSeek) return;
  if (playback === 'loop') restart();
  else if (playback === 'once') finishOnce();
}
let apiPromise;
function youtubeAPI() {
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(() => { script.remove(); apiPromise = null; reject(); }, 18000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); script.remove(); apiPromise = null; reject(); };
    script.src = 'https://www.youtube.com/iframe_api'; document.head.append(script);
  });
  return apiPromise;
}
async function openYoutube(id) {
  reset('yt.' + id);
  if (Number.isFinite(lesson.knownDuration) && lesson.knownDuration > 0) prepareTimeline(lesson.knownDuration);
  const token = generation, frame = document.createElement('iframe');
  frame.title = 'Player do YouTube'; frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin';
  const params = new URLSearchParams({
    enablejsapi:'1', playsinline:'1', origin:location.origin, rel:'0'
  });
  const offset = received?.clips[0]?.a ?? lesson.recommendation?.a;
  if (offset >= 1) params.set('start', String(Math.floor(offset)));
  frame.src = 'https://www.youtube.com/embed/' + id + '?' + params;
  $('media').append(frame);
  slowTimer = setTimeout(() => {
    if (token === generation && !ready && !failed) say('A conexão com o YouTube está demorando. Você também pode trocar o vídeo.');
  }, 9000);
  try {
    await youtubeAPI(); if (generation !== token) return;
    yt = new YT.Player(frame, { events:{
      onReady: () => {
        if (generation !== token) return;
        ready = true; clearTimeout(slowTimer);
        say(duration ? '' : 'Se a duração demorar a aparecer, dê play no vídeo ao abrir os trechos.');
        if (pendingSeek) issueSeek();
        else if (duration && studyFlow.phase !== 'video' && playback === 'selected') positionSelection();
        tick();
      },
      onStateChange: e => { if (generation !== token) return; tick(); if (e.data === 0) onEnded(); },
      onAutoplayBlocked: () => {
        if (generation !== token) return;
        const message = 'O navegador bloqueou a reprodução automática. Toque no player e tente novamente.';
        if (run) stopPlayer(new Error(message)); say(message);
      },
      onError: e => { if (generation !== token) return; fail([101,150].includes(e.data) ?
        'O canal bloqueou a reprodução deste vídeo em outros sites. Escolha outro vídeo.' :
        'O YouTube não conseguiu reproduzir este vídeo. Tente outro link ou abra um arquivo do aparelho.'); }
    }});
  } catch { if (generation === token) fail('O navegador não conseguiu conectar os controles ao YouTube. Tente carregar o link novamente ou abra um arquivo.'); }
}
function openMedia(item, file) {
  reset(file ? 'file.' + JSON.stringify([file.name,file.size,file.lastModified]) : 'media.' + item.id);
  const el = document.createElement('video');
  if (item.posterUrl) el.poster = item.posterUrl;
  el.controls = true; el.playsInline = true; el.preload = 'metadata'; video = el;
  el.onloadedmetadata = () => { if (video === el) { ready = true; tick(); } };
  el.onseeking = () => {
    if (video !== el || !studyFlow.studying || !studyFlow.selection) return;
    if (el.currentTime < start-.05 || el.currentTime > finish+.08) el.currentTime = start;
  };
  el.onended = () => { if (video === el) onEnded(); };
  el.onerror = () => { if (video === el) fail('Este navegador não conseguiu abrir o arquivo. Tente um vídeo MP4 compatível.'); };
  if (file) localUrl = URL.createObjectURL(file);
  el.src = file ? localUrl : item.videoUrl;
  $('media').append(el);
}
function commitTypedBounds() {
  if (!duration || failed) return false;
  const from = $('from'), to = $('to');
  const bounds = editorBounds();
  const a = from.value === fmt(start) ? start : from.value === fmt(bounds.a) ? bounds.a : parseTime(from.value);
  const b = to.value === fmt(finish) ? finish : to.value === fmt(bounds.b) ? bounds.b : parseTime(to.value);
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    say('Use minutos e segundos, por exemplo 01:12.5.'); return false;
  }
  if (a < bounds.a || b > bounds.b || b <= a) {
    say(limitedCoverage() ? 'Escolha um trecho entre ' + fmt(bounds.a) + ' e ' + fmt(bounds.b) + ', onde há legendas.' :
      'O início precisa vir antes do fim, dentro da duração do vídeo.'); return false;
  }
  if (a === start && b === finish) return true;
  setMode('selected'); setSelected(-1);
  start = a; finish = b; drawBounds(true); say('');
  return true;
}
for (const [range, field] of [['a','from'],['b','to']]) {
  $(range).oninput = () => updateBound(range, Number($(range).value));
  $(range).onkeydown = event => {
    if (!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1;
    updateBound(range, (range === 'a' ? start : finish) + direction * (event.shiftKey ? 1 : .1));
  };
  $(field).onfocus = () => { if (duration && playback === 'whole') setMode('selected'); };
  $(field).onchange = $(field).onblur = commitTypedBounds;
  $(field).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $(field).blur(); } };
}
$('markA').onclick = () => {
  const {a,b} = editorBounds();
  const t = Math.max(a,Math.min(Math.round(now()*10)/10,b-gap()));
  if (t >= finish) finish = Math.min(b,t+5);
  updateBound('a',t);
};
$('markB').onclick = () => {
  const {a,b} = editorBounds();
  const t = Math.min(b,Math.max(a+gap(),Math.round(now()*10)/10));
  if (t <= start) start = Math.max(a,t-5);
  updateBound('b',t);
};
$('preview').onclick = () => {
  stopSequence();
  if (playback === 'loop') { stopPlayer(); return; }
  if (commitTypedBounds()) repeat(null);
};
$('whole').onclick = () => { setMode('whole'); say(''); play(); };
$('backToCaptions').onclick = () => {
  const clip = limitedCoverage();
  if (!clip || failed || !duration) return;
  stopSequence(); stopPlayer(); applyClip(clip); setMode('once'); say(''); restart();
};
$('save').onclick = () => {
  if (!commitTypedBounds()) return;
  if (!DuoPhrases.hasSpeech(DuoImport.textFor(lesson.cues,start,finish))) {
    say('Inclua pelo menos uma fala em inglês no trecho.'); return;
  }
  const previous = saved.find(c => Math.abs(c.a-start)<.001 && Math.abs(c.b-finish)<.001);
  if (previous) {
    const state = studyFlow.pick(previous,true);
    say(state === 'ready' ? clipName(previous) + ' já está na sua seleção.' : 'O trecho já foi salvo. A tradução precisa ficar pronta para o estudo.'); return;
  }
  const n = saved.reduce((m,c) => Math.max(m,c.number),0)+1;
  const clip = {id:crypto.randomUUID(),number:n,a:start,b:finish};
  saved.push(clip); studyFlow.pick(clip,true); persist(); renderList();
  say(storageAvailable ? 'Trecho ' + n + ' salvo neste navegador.' : 'Trecho adicionado apenas nesta sessão. O navegador bloqueou o armazenamento.');
};
function showStep(id) {
  for (const step of ['flow', 'promo', 'studio']) $(step).hidden = step !== id;
  window.scrollTo(0, 0);
}
function showImporter(open) {
  $('source').hidden = !open;
  $('videoReady').hidden = open || !lesson;
  $('change').hidden = open || !lesson;
  $('close').hidden = !lesson;
  studyFlow.render();
}
function updateVideoLink() {
  const link = $('openOnYoutube');
  link.hidden = true; link.removeAttribute('href');
  try {
    const source = DuoImport.parseLink($('url').value.trim());
    if (source.kind === 'youtube') {
      link.href = 'https://www.youtube.com/watch?v=' + source.id;
      link.hidden = false;
    }
  } catch { /* The user may still be typing. */ }
}
function showSource() {
  studyFlow.showVideo(false);
  $('invalid').textContent = '';
  if (lesson) $('url').value = $('url').defaultValue;
  for (const field of ['file','englishFile','portugueseFile']) $(field).value = '';
  $('englishTranscript').value = '';
  $('originalEnglish').checked = $('translateImported').checked = false;
  $('otherVideo').open = $('captionOptions').open = false;
  updateVideoLink(); showImporter(true); $('url').focus();
}
function setImportBusy(busy) {
  $('loadForm').setAttribute('aria-busy', String(busy));
  for (const button of [$('importLink'),$('importFiles')]) button.disabled = busy;
}
function cancelImport() {
  ++importAttempt;
  setImportBusy(false);
  $('invalid').textContent = '';
}
async function importLesson(getLesson, file = null, fromShare = null, allowImportedNetwork = false) {
  const attempt = ++importAttempt;
  $('invalid').textContent = 'Verificando o idioma e as legendas…';
  setImportBusy(true);
  try {
    const next = await getLesson();
    if (attempt !== importAttempt) return;
    if (!next?.cues?.length) throw new Error('Não foi possível importar uma legenda em inglês com os tempos das falas.');
    next.autoNetwork = next.personalCaptions ? allowImportedNetwork : next.kind === 'youtube';
    lesson = next; received = fromShare;
    $('sharedInvite').hidden = true;
    if (!fromShare && invitation) {
      invitation = null;
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
    }
    showStep('studio');
    $('recoveryPtError').textContent = '';
    showImporter(false);
    $('videoTitle').textContent = next.title;
    document.querySelectorAll('[data-current-video]').forEach(el => { el.textContent = next.originalTitle || next.title; });
    const poster = $('chosenPoster');
    const featured = $('youtubeClips').dataset;
    const youtubePoster = next.id === featured.featuredVideo && featured.featuredPoster ?
      featured.featuredPoster : 'https://i.ytimg.com/vi/' + next.id + '/mqdefault.jpg';
    const image = next.kind === 'youtube' ? youtubePoster : next.posterUrl;
    poster.onerror = () => { poster.hidden = true; };
    poster.hidden = !image;
    if (image) poster.src = image; else poster.removeAttribute('src');
    const credit = $('sourceCredit');
    credit.hidden = !next.credit;
    credit.textContent = next.credit || '';
    if (next.sourceUrl) credit.href = next.sourceUrl;
    else credit.removeAttribute('href');
    $('clipInfo').hidden = !next.recommendation;
    if (next.recommendation) {
      $('clipGoal').textContent = next.why;
      $('clipCoverage').textContent = next.captionCoverage === 'full' ?
        'A legenda em inglês acompanha o vídeo inteiro. Os trechos sugeridos já têm tradução.' :
        'Legenda e tradução disponíveis no recorte de ' + fmt(next.recommendation.a) + ' a ' + fmt(next.recommendation.b) + '.';
      $('clipOriginal').href = 'https://www.youtube.com/watch?v=' + next.id + '&t=' + Math.floor(next.recommendation.a) + 's';
      $('clipOriginal').title = next.originalTitle || next.title;
      $('clipCredits').textContent = next.creditDetail;
      $('clipInfo').querySelector('details').open = false;
      $('clipLicense').hidden = !next.licenseUrl;
      if (next.licenseUrl) $('clipLicense').href = next.licenseUrl;
      $('clipCaptionLicense').hidden = !next.captionLicenseUrl || next.captionLicenseUrl === next.licenseUrl;
      if (next.captionLicenseUrl) $('clipCaptionLicense').href = next.captionLicenseUrl;
      $('clipCaptionSource').href = next.captionUrl;
    }
    if (next.kind === 'youtube') openYoutube(next.id);
    else openMedia(next, file);
    $('videoStepTitle').focus({preventScroll:true});
  } catch (e) {
    if (attempt === importAttempt) {
      const target = fromShare ? $('inviteInfo') : $('invalid');
      if (!fromShare && ['unverified-youtube','no-english-captions','invalid-captions','unavailable'].includes(e.code)) {
        $('captionOptions').open = true;
        updateVideoLink();
      }
      target.textContent = e.message || 'Não foi possível verificar este vídeo.';
    }
  } finally {
    if (attempt === importAttempt) setImportBusy(false);
  }
}
$('url').addEventListener('input', () => {
  cancelImport(); updateVideoLink(); $('originalEnglish').checked = $('translateImported').checked = false;
});
$('toPromo').onclick = () => { showStep('promo'); $('enterStudio').focus({preventScroll:true}); };
$('backFlow').onclick = () => { showStep('flow'); $('toPromo').focus({preventScroll:true}); };
$('enterStudio').onclick = () => {
  showStep('studio');
  if (!lesson) showSource();
  else { showImporter(false); studyFlow.showVideo(); }
};
$('showGuide').onclick = () => {
  cancelImport(); studyFlow.showVideo(false);
  if (lesson) showImporter(false);
  showStep('flow'); $('toPromo').focus({preventScroll:true});
};
$('change').onclick = showSource;
$('close').onclick = () => { cancelImport(); showImporter(false); $('videoStepTitle').focus(); };
$('loadForm').onsubmit = event => {
  event.preventDefault();
  const url = $('url').value.trim();
  if (!url) { $('invalid').textContent = 'Cole o link do vídeo do YouTube para continuar.'; $('url').focus(); return; }
  importLesson(() => DuoImport.fromUrl(url));
};
$('importFiles').onclick = () => {
  const file = ($('otherVideo').open && $('file').files[0]) || null;
  const options = {
    videoFile:file, youtubeUrl:$('url').value.trim(), englishFile:$('englishFile').files[0], englishTranscript:$('englishTranscript').value,
    portugueseFile:$('portugueseFile').files[0], originalEnglish:$('originalEnglish').checked
  };
  importLesson(() => DuoImport.fromFiles(options), file, null, $('translateImported').checked);
};
DuoRecommendations.init({
  root:$('youtubeClips'),
  onChoose: item => {
    $('url').value = 'https://youtu.be/' + item.id; updateVideoLink();
    return importLesson(() => DuoClipCatalog.lessonFor(item.id));
  }
});

$('toggleEn').onclick = () => { showEnglish = !showEnglish; visibility(); };
$('togglePt').onclick = () => { showPortuguese = !showPortuguese; refreshCaptions(true); };
$('attachPortuguese').onclick = () => $('recoveryPtFile').click();
$('recoveryPtFile').onchange = async event => {
  const input = event.target, file = input.files[0], current = lesson;
  input.value = '';
  if (!file || !current) return;
  $('recoveryPtError').textContent = '';
  try {
    const cues = await DuoImport.subtitleFile(file,'pt');
    if (current !== lesson) return;
    current.ptCues = cues;
    studyFlow.retryBilingual();
    refreshCaptions(true);
  } catch (error) {
    if (current === lesson) $('recoveryPtError').textContent = error.message || 'Não foi possível abrir a legenda em português.';
  }
};
// Resolve only when the player actually reaches the end; downloads and buffering
// can delay playback on slower connections.
function stopPlayer(reason) {
  if (run) run.finish(reason || new DOMException('Reprodução interrompida.', 'AbortError'));
  pauseMedia();
  if (duration && !failed) setMode('selected');
  captionClock = null; refreshCaptions();
  showCurrent(-1, false);
}
function playOnce({signal} = {}) {
  if (!duration || failed || signal?.aborted) return Promise.reject(new Error('Reprodução indisponível.'));
  setMode('once');
  return new Promise((resolve, reject) => {
    const abort = () => stopPlayer();
    let lastPosition = now(), lastProgress = performance.now();
    const timer = setInterval(() => {
      const position = now();
      if (Math.abs(position-lastPosition) > .02) { lastPosition = position; lastProgress = performance.now(); }
      if (performance.now()-lastProgress > 20000) stopPlayer(new Error('O vídeo não respondeu. Confira a conexão e tente novamente.'));
    }, 1000);
    run = {finish(error) {
      run = null; clearInterval(timer); signal?.removeEventListener('abort',abort);
      if (error) reject(error); else resolve();
    }};
    signal?.addEventListener('abort',abort,{once:true});
    try { restart(); } catch (error) { stopPlayer(error); }
  });
}
function stopSequence() {
  sequence?.abort(); sequence = null;
  $('playSequence').textContent = 'Ouvir sequência';
}
$('playSequence').onclick = async () => {
  if (sequence) { stopSequence(); return; }
  if (!received || !duration) return;
  const current = new AbortController(); sequence = current;
  $('playSequence').textContent = 'Parar sequência';
  try {
    for (const clip of received.clips.filter(canPreview)) {
      if (current.signal.aborted) break;
      applyClip(clip); say(clipName(clip)); await playOnce({signal:current.signal});
    }
  } catch (e) { if (e.name !== 'AbortError') say(e.message); }
  finally { if (sequence === current) stopSequence(); }
};
$('sharePractice').onclick = () => {
  if (!studyFlow.preparingSelection) DuoShare.present(lesson,studyFlow.selectedClips);
};
DuoPractice.init({
  formatTime: fmt,
  getSelection: () => {
    const unit = studyFlow.selection;
    return studyFlow.studying && unit && !failed ? {start:unit.a,end:unit.b,text:unit.text,burnedIn:!!lesson?.burnedIn} : null;
  },
  onResult: studyFlow.record,
  playOnce, stop:() => { stopSequence(); stopPlayer(); }
});
studyFlow.init();
async function displayInvitation() {
  const address = location.href;
  if (location.hash.startsWith('#pratica=')) {
    await DuoClipCatalog.list().catch(() => {});
    if (location.href !== address) return;
  }
  try {
    invitation = DuoShare.read(address);
    $('sharedInvite').hidden = !invitation;
    if (!invitation) return;
    const count = invitation.clips.length;
    $('inviteInfo').textContent = invitation.title + ' · ' + count + (count === 1 ? ' trecho' : ' trechos');
    $('acceptPractice').hidden = false;
  } catch (e) {
    invitation = null; $('sharedInvite').hidden = false; $('acceptPractice').hidden = true;
    $('inviteInfo').textContent = e.message || 'Link de prática inválido.';
  }
}
$('acceptPractice').onclick = async () => {
  if (!invitation) return;
  const item = invitation;
  $('acceptPractice').disabled = true; $('inviteInfo').textContent = 'Abrindo a prática…';
  try {
    await importLesson(() => item.kind === 'library' ? DuoLibrary.load(item.source) : DuoImport.fromUrl(item.source), null, item);
  } finally { $('acceptPractice').disabled = false; }
};
window.addEventListener('hashchange',displayInvitation);
displayInvitation();
setInterval(tick, 80);
showStep('flow'); visibility();
