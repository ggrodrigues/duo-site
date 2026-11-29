'use strict';
const $ = id => document.getElementById(id);
const DEFAULT_VIDEO = '_y9JuojAIg0';
let yt, video, localUrl, mediaKey, ready, duration, start, finish, active;
let playback = 'whole', phrases = [], selectedPhrase = -1, livePhrase = -1;
let pendingSeek = null, scrollHoldUntil = 0;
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
const say = message => { $('message').textContent = message; };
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
  $('list').querySelectorAll('[data-clip]').forEach(button => button.setAttribute('aria-pressed', String(playback === 'loop' && active === button.dataset.clip)));
}
function setMode(next, clipId = null) {
  playback = next; active = clipId; pendingSeek = null; mode();
}
function setSelected(index) {
  const rows = $('cueList').children;
  rows[selectedPhrase]?.setAttribute('aria-pressed', 'false');
  selectedPhrase = index;
  rows[index]?.setAttribute('aria-pressed', 'true');
}
function showCurrent(index, playing) {
  if (index === livePhrase) return;
  const list = $('cueList'), rows = list.children;
  rows[livePhrase]?.removeAttribute('aria-current');
  livePhrase = index;
  const row = rows[index];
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
    button.append(time,text,fallback); fragment.append(button);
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
function renderList() {
  const list = $('list'); list.replaceChildren(); $('count').textContent = saved.length;
  if (!saved.length) {
    const p = document.createElement('p'); p.className = 'empty';
    p.textContent = 'Os trechos que você adicionar a este vídeo aparecerão aqui.'; list.append(p);
  }
  saved.forEach(clip => {
    const row = document.createElement('div'); row.className = 'row';
    const btn = document.createElement('button'); btn.className = 'clip'; btn.dataset.clip = clip.id;
    btn.disabled = !duration || failed; btn.setAttribute('aria-pressed', String(playback === 'loop' && active === clip.id));
    const icon = document.createElement('span'); icon.className = 'play-icon'; icon.textContent = '▶'; icon.setAttribute('aria-hidden','true');
    const label = document.createElement('span'); label.textContent = 'Trecho ' + clip.number;
    const times = document.createElement('small'); times.textContent = fmt(clip.a) + ' – ' + fmt(clip.b);
    btn.append(icon,label,times);
    btn.onclick = () => {
      if (!duration || clip.a >= duration) { say('Este trecho está fora da duração do vídeo.'); return; }
      start = clip.a; finish = Math.min(clip.b, duration);
      setSelected(phrases.findIndex(p => p.start === start && p.end === finish));
      drawBounds(true); repeat(clip.id);
    };
    const del = document.createElement('button'); del.className = 'remove'; del.textContent = '×';
    del.setAttribute('aria-label', 'Excluir trecho ' + clip.number);
    del.onclick = () => {
      if (active === clip.id) setMode('selected');
      saved = saved.filter(c => c.id !== clip.id); persist(); renderList();
      say(storageAvailable ? 'Trecho excluído.' : 'Trecho excluído apenas desta sessão.');
    };
    row.append(btn,del); list.append(row);
  });
}
function reset(key) {
  ++generation; clearTimeout(slowTimer);
  ready = false; duration = start = finish = 0; failed = false; phrases = []; selectedPhrase = -1; renderPhrases(); setMode('whole');
  if (yt) { yt.destroy?.(); yt = null; }
  if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; }
  if (localUrl) { URL.revokeObjectURL(localUrl); localUrl = null; }
  $('media').replaceChildren(); $('editing').disabled = true; $('clock').textContent = '00:00 / —';
  mediaKey = 'duo-replay.v1.' + key;
  try {
    const data = JSON.parse(localStorage.getItem(mediaKey) || '[]');
    saved = Array.isArray(data) ? data.filter(c => c && typeof c.id === 'string' && Number.isInteger(c.number) &&
      Number.isFinite(c.a) && Number.isFinite(c.b) && c.a >= 0 && c.b > c.a) : [];
  } catch { saved = []; }
  renderList(); drawBounds(true); say('Carregando o vídeo…');
}
function fail(message) {
  failed = true; setMode('whole'); $('cueSection').hidden = true; $('editing').disabled = true; renderList(); say(message);
}
function play() {
  if (video) {
    const token = generation;
    video.play().catch(() => { if (generation === token) say('Toque em reproduzir no player para continuar.'); });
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
function tick() {
  if (!ready || failed) return;
  const d = length();
  if (!Number.isFinite(d) || d <= 0) return;
  if (!duration) {
    duration = d;
    DuoImport.fitDuration(lesson, d);
    phrases = DuoPhrases.build(lesson.cues, d);
    if (!phrases.length) { fail('Nenhuma fala da legenda está dentro da duração deste vídeo. Confira se a legenda corresponde ao vídeo.'); return; }
    renderPhrases();
    $('a').max = $('b').max = d; $('editing').disabled = false;
    selectPhrase(0); renderList(); say('');
  } else if (Math.abs(d-duration) > 0.5) {
    duration = d; DuoImport.fitDuration(lesson, d);
    phrases = DuoPhrases.build(lesson.cues, d); renderPhrases();
    finish = Math.min(finish,d); start = Math.min(start, finish-gap());
    setSelected(phrases.findIndex(p => p.start === start && p.end === finish));
    $('a').max = $('b').max = d; drawBounds();
  }
  const t = now();
  $('clock').textContent = fmt(Math.floor(t)) + ' / ' + fmt(Math.floor(d));
  const playing = video ? !video.paused && !video.seeking : yt?.getPlayerState?.() === 1;
  if (pendingSeek) {
    // The iframe can briefly report the old clock after a backward seek.
    const age = performance.now() - lastSeek;
    if (video?.seeking || (!video && t >= finish && pendingSeek.previous >= finish &&
        Math.abs(t-pendingSeek.previous) < age/1000 + 0.45 && age < 1500)) return;
    if (playing) pendingSeek = null;
  }
  if (playing && t >= finish && playback === 'once') { finishOnce(); return; }
  if (playing && t >= finish && playback === 'loop' && performance.now() - lastSeek > (video ? 60 : 120)) { restart(); return; }
  const index = DuoPhrases.at(phrases,t);
  showCurrent(playing ? index : -1, playing);
  if (playback === 'whole' && playing && index >= 0 && index !== selectedPhrase) selectPhrase(index);
}
function finishOnce() {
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
  const token = generation, frame = document.createElement('iframe');
  frame.title = 'Player do YouTube'; frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = 'https://www.youtube.com/embed/' + id + '?' + new URLSearchParams({
    enablejsapi:'1', playsinline:'1', origin:location.origin, rel:'0'
  });
  $('media').append(frame);
  slowTimer = setTimeout(() => {
    if (token === generation && !ready && !failed) say('A conexão com o YouTube está demorando. Você também pode trocar o vídeo.');
  }, 9000);
  try {
    await youtubeAPI(); if (generation !== token) return;
    yt = new YT.Player(frame, { events:{
      onReady: () => { if (generation !== token) return; ready = true; clearTimeout(slowTimer); say('Dê play para carregar a duração do vídeo.'); tick(); },
      onStateChange: e => { if (generation !== token) return; tick(); if (e.data === 0) onEnded(); },
      onAutoplayBlocked: () => { if (generation === token) say('Toque em reproduzir no player.'); },
      onError: e => { if (generation !== token) return; fail([101,150].includes(e.data) ?
        'O canal bloqueou a reprodução deste vídeo em outros sites. Escolha outro vídeo.' :
        'O YouTube não conseguiu reproduzir este vídeo. Tente outro link ou abra um arquivo do aparelho.'); }
    }});
  } catch { if (generation === token) fail('O navegador não conseguiu conectar os controles ao YouTube. Tente carregar o link novamente ou abra um arquivo.'); }
}
function openMedia(item, file) {
  reset(file ? 'file.' + JSON.stringify([file.name,file.size,file.lastModified]) : 'media.' + item.id);
  const el = document.createElement('video');
  if (item.id === 'duo-morning-meeting') el.poster = 'assets/sample/morning-meeting.webp';
  el.controls = true; el.playsInline = true; el.preload = 'metadata'; video = el;
  el.onloadedmetadata = () => { if (video === el) { ready = true; tick(); } };
  el.onended = () => { if (video === el) onEnded(); };
  el.onerror = () => { if (video === el) fail('Este navegador não conseguiu abrir o arquivo. Tente um vídeo MP4 compatível.'); };
  if (file) localUrl = URL.createObjectURL(file);
  el.src = file ? localUrl : item.videoUrl;
  $('media').append(el);
}
for (const [range, field] of [['a','from'],['b','to']]) {
  $(range).oninput = () => updateBound(range, Number($(range).value));
  $(field).onfocus = () => { if (duration && playback === 'whole') setMode('selected'); };
  $(field).onchange = () => {
    const value = parseTime($(field).value);
    if (!Number.isFinite(value)) { drawBounds(true); say('Use minutos:segundos, por exemplo 01:12.5.'); return; }
    updateBound(range, value);
  };
  $(field).onkeydown = e => { if (e.key === 'Enter') $(field).blur(); };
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
$('preview').onclick = () => repeat(null);
$('whole').onclick = () => { setMode('whole'); say(''); play(); };
$('save').onclick = () => {
  const n = saved.reduce((m,c) => Math.max(m,c.number),0)+1;
  saved.push({id:crypto.randomUUID(),number:n,a:start,b:finish}); persist(); renderList();
  say(storageAvailable ? 'Trecho ' + n + ' salvo neste navegador.' : 'Trecho adicionado apenas nesta sessão. O navegador bloqueou o armazenamento.');
};
function showStep(id) {
  for (const step of ['flow', 'promo', 'studio']) $(step).hidden = step !== id;
  window.scrollTo(0, 0);
}
function showSource() {
  if (video) video.pause(); else yt?.pauseVideo?.();
  $('invalid').textContent = '';
  for (const field of ['file','englishFile','portugueseFile']) $(field).value = '';
  $('englishTranscript').value = '';
  $('originalEnglish').checked = false;
  $('source').showModal();
}
function setImportBusy(busy) {
  $('loadForm').setAttribute('aria-busy', String(busy));
  for (const button of $('loadForm').querySelectorAll('button[type=submit], #importFiles, #sample, #onlineExample')) {
    button.disabled = busy;
  }
}
async function importLesson(getLesson, file = null) {
  const attempt = ++importAttempt;
  $('invalid').textContent = 'Verificando o idioma e as legendas…';
  setImportBusy(true);
  try {
    const next = await getLesson();
    if (attempt !== importAttempt) return;
    if (!next?.cues?.length) throw new Error('Não foi possível importar uma legenda em inglês com os tempos das falas.');
    lesson = next;
    translations.clear(); permittedPassage = '';
    $('source').close();
    $('videoTitle').textContent = next.title;
    const credit = $('sourceCredit');
    credit.hidden = !next.credit;
    credit.textContent = next.credit || '';
    if (next.sourceUrl) credit.href = next.sourceUrl;
    else credit.removeAttribute('href');
    if (next.kind === 'youtube') openYoutube(next.id);
    else openMedia(next, file);
  } catch (e) {
    if (attempt === importAttempt) $('invalid').textContent = e.message || 'Não foi possível verificar este vídeo.';
  } finally {
    if (attempt === importAttempt) setImportBusy(false);
  }
}
$('source').addEventListener('close', () => { ++importAttempt; setImportBusy(false); });
$('toPromo').onclick = () => { showStep('promo'); $('enterStudio').focus({preventScroll:true}); };
$('backFlow').onclick = () => { showStep('flow'); $('toPromo').focus({preventScroll:true}); };
$('enterStudio').onclick = () => {
  showStep('studio');
  if (!lesson) showSource();
  else $('change').focus({preventScroll:true});
};
$('showGuide').onclick = () => {
  if (video) video.pause(); else yt?.pauseVideo?.();
  showStep('flow'); $('toPromo').focus({preventScroll:true});
};
$('change').onclick = showSource;
$('close').onclick = () => $('source').close();
$('loadForm').onsubmit = event => {
  event.preventDefault();
  const url = $('url').value.trim();
  if (!url) { $('invalid').textContent = 'Cole o link do vídeo para importar.'; return; }
  importLesson(() => DuoImport.fromUrl(url));
};
$('importFiles').onclick = () => {
  const file = $('file').files[0] || null;
  const options = {
    videoFile:file, youtubeUrl:$('url').value.trim(), englishFile:$('englishFile').files[0], englishTranscript:$('englishTranscript').value,
    portugueseFile:$('portugueseFile').files[0], originalEnglish:$('originalEnglish').checked
  };
  importLesson(() => DuoImport.fromFiles(options), file);
};
$('onlineExample').onclick = () => {
  const url = DuoImport.exampleUrl;
  $('url').value = url;
  importLesson(() => DuoImport.fromUrl(url));
};
$('sample').onclick = () => importLesson(() => DuoImport.sample());
$('toggleEn').onclick = () => { showEnglish = !showEnglish; visibility(); };
$('togglePt').onclick = () => { showPortuguese = !showPortuguese; refreshCaptions(); };
$('allowTranslation').onclick = () => {
  permittedPassage = phrases[selectedPhrase]?.text || DuoImport.textFor(lesson.cues, start, finish); refreshCaptions();
};
$('url').value = 'https://youtu.be/' + DEFAULT_VIDEO;
setInterval(tick, 80);
showStep('flow'); visibility();
