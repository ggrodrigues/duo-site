'use strict';
const $ = id => document.getElementById(id);
let yt, video, localUrl, mediaKey, ready, duration, start, finish, active;
let playback = 'whole', phrases = [], selectedPhrase = -1, livePhrase = -1;
let pendingSeek = null, scrollHoldUntil = 0;
let run = null, sequence = null, received = null, invitation = null;
let saved = [], lastSeek = 0, generation = 0, failed = false, storageAvailable = true;
let slowTimer;
let lesson = null, importAttempt = 0, captionRevision = 0, translationTimer;
let permittedPassage = '', showEnglish = true, showPortuguese = true;
const translations = new Map();

function visibility() {
  $('cueList').classList.toggle('hide-cue-text', !showEnglish);
  $('captionEn').hidden = !showEnglish;
  $('captionPt').hidden = !showPortuguese;
  $('toggleEn').setAttribute('aria-pressed', String(showEnglish));
  $('togglePt').setAttribute('aria-pressed', String(showPortuguese));
  $('toggleEn').textContent = showEnglish ? 'Ocultar inglês' : 'Mostrar inglês';
  $('togglePt').textContent = showPortuguese ? 'Ocultar tradução' : 'Mostrar tradução';
  if (!showPortuguese) $('allowTranslation').hidden = true;
}

function refreshCaptions() {
  const revision = ++captionRevision;
  clearTimeout(translationTimer);
  const available = lesson && duration > 0;
  const english = available ? (phrases[selectedPhrase]?.text || DuoImport.textFor(lesson.cues, start, finish)) : '';
  const portuguese = available ? DuoImport.textFor(lesson.ptCues || [], start, finish) : '';
  $('captionRange').textContent = available ? fmt(start) + ' – ' + fmt(finish) : '';
  $('captionEn').textContent = english || (available ? 'Sem fala legendada neste intervalo.' : 'Selecione um trecho do vídeo.');
  $('captionPt').textContent = portuguese || '—';
  $('allowTranslation').hidden = true;
  visibility();
  if (!english || portuguese || !showPortuguese) return;
  if (translations.has(english)) {
    $('captionPt').textContent = translations.get(english);
    return;
  }
  $('captionPt').textContent = 'Preparando tradução…';
  translationTimer = setTimeout(async () => {
    try {
      const result = await DuoImport.translate(english, {allowNetwork:permittedPassage === english});
      if (revision !== captionRevision) return;
      if (!result || typeof result !== 'string') throw new Error('Tradução indisponível para este trecho.');
      translations.set(english, result);
      $('captionPt').textContent = result;
    } catch (e) {
      if (revision !== captionRevision) return;
      $('captionPt').textContent = e.message || 'Tradução indisponível neste navegador.';
      $('allowTranslation').hidden = !showPortuguese;
    }
  }, 380);
}

const fmt = value => {
  const tenths = Math.max(0, Math.round((Number(value) || 0) * 10));
  const sec = Math.floor(tenths / 10), h = Math.floor(sec / 3600);
  return (h ? h + ':' : '') + String(Math.floor(sec / 60) % 60).padStart(2,'0') + ':' +
    String(sec % 60).padStart(2,'0') + (tenths % 10 ? '.' + tenths % 10 : '');
};
function parseTime(raw) {
  const s = raw.trim().replace(',', '.');
  if (!/^(?:\d+:){0,2}\d+(?:\.\d)?$/.test(s)) return NaN;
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
const gap = () => Math.min(0.1, duration);
function drawBounds(force = false) {
  for (const [id, val] of [['from',start],['to',finish]]) {
    if (force || document.activeElement !== $(id)) $(id).value = fmt(val);
  }
  $('a').value = start; $('b').value = finish;
  $('a').setAttribute('aria-valuetext', fmt(start)); $('b').setAttribute('aria-valuetext', fmt(finish));
  const box = $('a').parentElement;
  box.style.setProperty('--left', (duration ? 100 * start / duration : 0) + '%');
  box.style.setProperty('--right', (duration ? 100 * finish / duration : 100) + '%');
  $('end').textContent = duration ? fmt(duration) : '—';
  refreshCaptions();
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
  playback = next; active = clipId; pendingSeek = null; mode();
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
  if (playing && playback === 'whole' && performance.now() > scrollHoldUntil && !list.contains(document.activeElement)) {
    const bounds = list.getBoundingClientRect(), pos = row.getBoundingClientRect();
    if (pos.top < bounds.top || pos.bottom > bounds.bottom) list.scrollTop += pos.top - bounds.top - (bounds.height - pos.height) / 2;
  }
}
function renderPhrases() {
  const list = $('cueList'), fragment = document.createDocumentFragment();
  phrases.forEach((phrase, index) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'cue-row';
    button.dataset.index = index; button.setAttribute('aria-pressed', String(index === selectedPhrase));
    const time = document.createElement('span'); time.className = 'cue-time'; time.textContent = fmt(phrase.start);
    const text = document.createElement('span'); text.className = 'cue-text'; text.lang = 'en'; text.textContent = phrase.text;
    const fallback = document.createElement('span'); fallback.className = 'cue-fallback'; fallback.textContent = 'Fala ' + (index + 1);
    button.append(time,text,fallback);
    const row = document.createElement('div'); row.className = 'cue-pick-row';
    const name = 'Fala ' + (index + 1);
    row.append(studyFlow.checkbox({a:phrase.start,b:phrase.end,text:phrase.text,name},name),button);
    fragment.append(row);
  });
  list.replaceChildren(fragment); livePhrase = -1;
  $('cueCount').textContent = phrases.length;
  $('cueSection').hidden = !phrases.length || failed;
}
function selectPhrase(index) {
  const phrase = phrases[index];
  if (!phrase) return;
  setSelected(index); start = phrase.start; finish = phrase.end; drawBounds(true);
}
$('cueList').addEventListener('click', e => {
  const button = e.target.closest('button[data-index]');
  if (!button || failed || !duration) return;
  setMode('once'); selectPhrase(Number(button.dataset.index)); say(''); restart();
});
for (const event of ['wheel','touchstart']) {
  $('cueList').addEventListener(event, () => { scrollHoldUntil = performance.now() + 4000; }, {passive:true});
}
function updateBound(side, value) {
  if (!duration) return;
  setMode('selected'); setSelected(-1);
  if (side === 'a') start = Math.max(0, Math.min(value, finish - gap()));
  else finish = Math.min(duration, Math.max(value, start + gap()));
  drawBounds(true); say('');
}
function persist() {
  try { localStorage.setItem(mediaKey, JSON.stringify(saved)); storageAvailable = true; }
  catch { storageAvailable = false; }
}
function clipName(clip) { return clip.name || 'Trecho ' + clip.number; }
function clipButton(clip, shared) {
  const id = shared ? 'shared.' + clip.id : clip.id;
  const btn = document.createElement('button'); btn.className = 'clip'; btn.dataset.clip = id;
  btn.disabled = !duration || failed || clip.a >= duration;
  btn.setAttribute('aria-pressed', String(playback === 'loop' && active === id));
  const icon = document.createElement('span'); icon.className = 'play-icon'; icon.textContent = '▶'; icon.setAttribute('aria-hidden','true');
  const label = document.createElement('span'); label.textContent = clipName(clip);
  const times = document.createElement('small'); times.textContent = fmt(clip.a) + ' – ' + fmt(clip.b);
  btn.append(icon,label,times);
  btn.onclick = () => { stopSequence(); applyClip(clip); repeat(id); };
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
  const canShare = clips.length > 0 && DuoShare.eligible(lesson);
  $('sharePractice').hidden = !canShare;
  $('shareNote').hidden = canShare || !clips.length;
  $('shareNote').textContent = 'Para compartilhar estes trechos por link, o vídeo precisa ter uma legenda pública que o Duo Replay consiga abrir.';
}
function renderList() {
  const list = $('list'); list.replaceChildren(); $('count').textContent = saved.length;
  refreshShare();
  $('received').hidden = !received;
  const receivedList = $('receivedList'); receivedList.replaceChildren();
  if (received) {
    $('playSequence').disabled = failed || !received.clips.some(clip => clip.a < duration);
    received.clips.forEach(clip => {
      const row = document.createElement('div'); row.className = 'row'; row.append(studyFlow.checkbox(clip,clipName(clip)),clipButton(clip, true)); receivedList.append(row);
    });
  }
  if (!saved.length) {
    const p = document.createElement('p'); p.className = 'empty';
    p.textContent = 'Os trechos que você adicionar a este vídeo aparecerão aqui.'; list.append(p);
  }
  saved.forEach(clip => {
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
    row.append(studyFlow.checkbox(clip,clipName(clip)),clipButton(clip, false),rename,del); list.append(row);
  });
}
function reset(key) {
  DuoPractice.close(); stopSequence(); stopPlayer();
  mediaKey = 'duo-replay.v1.' + key;
  ++generation; clearTimeout(slowTimer);
  ready = false; duration = start = finish = 0; failed = false; phrases = []; selectedPhrase = -1; studyFlow.reset(); renderPhrases(); setMode('whole');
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
function play() {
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
function restart() {
  lastSeek = performance.now();
  pendingSeek = {previous:now()};
  if (video) video.currentTime = start;
  else yt?.seekTo?.(start, true);
  play();
}
function repeat(id) {
  if (!duration || failed) return;
  setMode('loop', id); say(''); restart();
}
function prepareTimeline(d) {
  duration = d;
  DuoImport.fitDuration(lesson,d);
  phrases = DuoPhrases.build(lesson.cues,d);
  if (!phrases.length) {
    fail('Nenhuma fala da legenda está dentro da duração deste vídeo. Confira se a legenda corresponde ao vídeo.');
    return;
  }
  studyFlow.mediaReady(); renderPhrases();
  $('a').max = $('b').max = d; $('editing').disabled = false;
  const initialClip = received?.clips.find(clip => clip.a < d) || lesson.recommendation;
  if (initialClip && initialClip.a < d) {
    applyClip(initialClip); setMode('selected');
    if (video) video.currentTime = start;
    else if (ready) yt?.seekTo?.(start,true);
  } else selectPhrase(0);
  renderList();
  say(received?.clips.some(clip => clip.a >= d) ? 'Alguns trechos estão fora da duração atual do vídeo.' : '');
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
    phrases = DuoPhrases.build(lesson.cues,d);
    studyFlow.mediaReady(); renderPhrases();
    finish = Math.min(finish,d); start = Math.max(0,Math.min(start,finish-gap()));
    setSelected(phrases.findIndex(p => p.start === start && p.end === finish));
    $('a').max = $('b').max = d; drawBounds(); renderList();
  }
  const t = now();
  $('clock').textContent = fmt(Math.floor(t)) + ' / ' + fmt(Math.floor(d));
  const playing = video ? !video.paused && !video.seeking : yt?.getPlayerState?.() === 1;
  if (playing && (studyFlow.phase === 'video' || $('studio').hidden)) { stopPlayer(); return; }
  if (studyFlow.studying && !playing && !pendingSeek && !video && studyFlow.selection &&
      yt?.getPlayerState?.() === 2 && (t < start-.5 || t > finish+.5) && performance.now()-lastSeek > 1500) {
    lastSeek = performance.now();
    yt.seekTo(start,true);
  }
  if (pendingSeek) {
    // The iframe can briefly report the old clock after a backward seek.
    const age = performance.now() - lastSeek;
    if (video?.seeking || (!video && t >= finish && pendingSeek.previous >= finish &&
        Math.abs(t-pendingSeek.previous) < age/1000 + 0.45 && age < 1500)) return;
    if (playing) pendingSeek = null;
  }
  if (studyFlow.studying && playing && playback === 'selected') {
    setMode('once');
    if (t < start || t >= finish) { restart(); return; }
  }
  if (studyFlow.studying && playing && playback === 'once' && t < start-.35 && performance.now()-lastSeek > 1500) {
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
  if (playback === 'whole' && playing && index >= 0 && index !== selectedPhrase) selectPhrase(index);
}
function finishOnce() {
  run?.finish();
  if (video) video.pause(); else yt?.pauseVideo?.();
  setMode('selected'); showCurrent(-1, false);
}
function onEnded() {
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
        if (studyFlow.studying && studyFlow.selection) yt.seekTo(studyFlow.selection.a,true);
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
  if (from.value === fmt(start) && to.value === fmt(finish)) return true;
  const a = from.value === fmt(start) ? start : parseTime(from.value);
  const b = to.value === fmt(finish) ? finish : parseTime(to.value);
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    say('Use minutos e segundos, por exemplo 01:12.5.'); return false;
  }
  if (a < 0 || b > duration || b <= a) {
    say('O início precisa vir antes do fim, dentro da duração do vídeo.'); return false;
  }
  setMode('selected'); setSelected(-1);
  start = a; finish = b; drawBounds(true); say('');
  return true;
}
for (const [range, field] of [['a','from'],['b','to']]) {
  $(range).oninput = () => updateBound(range, Number($(range).value));
  $(field).onfocus = () => { if (duration && playback === 'whole') setMode('selected'); };
  $(field).onchange = $(field).onblur = commitTypedBounds;
  $(field).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $(field).blur(); } };
}
$('markA').onclick = () => {
  const t = Math.max(0, Math.min(Math.round(now()*10)/10, duration-gap()));
  if (t >= finish) finish = Math.min(duration,t+5);
  updateBound('a',t);
};
$('markB').onclick = () => {
  const t = Math.min(duration, Math.max(gap(),Math.round(now()*10)/10));
  if (t <= start) start = Math.max(0,t-5);
  updateBound('b',t);
};
$('preview').onclick = () => { if (commitTypedBounds()) repeat(null); };
$('whole').onclick = () => { setMode('whole'); say(''); play(); };
$('save').onclick = () => {
  if (!commitTypedBounds()) return;
  if (!DuoImport.textFor(lesson.cues,start,finish).trim()) {
    say('Inclua pelo menos uma fala em inglês no trecho.'); return;
  }
  const previous = saved.find(c => Math.abs(c.a-start)<.001 && Math.abs(c.b-finish)<.001);
  if (previous) {
    studyFlow.pick(previous,true); say(clipName(previous) + ' já está na sua seleção.'); return;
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
  if (lesson) $('url').value = '';
  for (const field of ['file','englishFile','portugueseFile']) $(field).value = '';
  $('englishTranscript').value = '';
  $('originalEnglish').checked = false;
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
async function importLesson(getLesson, file = null, fromShare = null) {
  const attempt = ++importAttempt;
  $('invalid').textContent = 'Verificando o idioma e as legendas…';
  setImportBusy(true);
  try {
    const next = await getLesson();
    if (attempt !== importAttempt) return;
    if (!next?.cues?.length) throw new Error('Não foi possível importar uma legenda em inglês com os tempos das falas.');
    lesson = next; received = fromShare;
    $('sharedInvite').hidden = true;
    if (!fromShare && invitation) {
      invitation = null;
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
    }
    showStep('studio');
    translations.clear(); permittedPassage = '';
    showImporter(false);
    $('videoTitle').textContent = next.title;
    document.querySelectorAll('[data-current-video]').forEach(el => { el.textContent = next.title; });
    const poster = $('chosenPoster');
    const image = next.kind === 'youtube' ? 'https://i.ytimg.com/vi/' + next.id + '/mqdefault.jpg' : next.posterUrl;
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
      if (!fromShare && e.code === 'unverified-youtube') {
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
  cancelImport(); updateVideoLink(); $('originalEnglish').checked = false;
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
  importLesson(() => DuoImport.fromFiles(options), file);
};
DuoRecommendations.init({
  root:$('youtubeClips'),
  onChoose: item => {
    $('url').value = 'https://youtu.be/' + item.id; updateVideoLink();
    return importLesson(() => DuoClipCatalog.lessonFor(item.id));
  }
});

$('toggleEn').onclick = () => { showEnglish = !showEnglish; visibility(); };
$('togglePt').onclick = () => { showPortuguese = !showPortuguese; refreshCaptions(); };
$('allowTranslation').onclick = () => {
  permittedPassage = phrases[selectedPhrase]?.text || DuoImport.textFor(lesson.cues, start, finish); refreshCaptions();
};
// Resolve only when the player actually reaches the end; downloads and buffering
// can delay playback on slower connections.
function stopPlayer(reason) {
  if (run) run.finish(reason || new DOMException('Reprodução interrompida.', 'AbortError'));
  if (video) video.pause(); else yt?.pauseVideo?.();
  if (duration && !failed) setMode('selected');
  showCurrent(-1, false);
}
function playOnce({signal} = {}) {
  if (!ready || !duration || failed || signal?.aborted) return Promise.reject(new Error('Reprodução indisponível.'));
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
    for (const clip of received.clips.filter(item => item.a < duration)) {
      if (current.signal.aborted) break;
      applyClip(clip); say(clipName(clip)); await playOnce({signal:current.signal});
    }
  } catch (e) { if (e.name !== 'AbortError') say(e.message); }
  finally { if (sequence === current) stopSequence(); }
};
$('sharePractice').onclick = () => DuoShare.present(lesson,studyFlow.selectedClips);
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
