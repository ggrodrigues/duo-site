'use strict';
const $ = id => document.getElementById(id);
const DEFAULT_VIDEO = '_y9JuojAIg0';
let yt, video, localUrl, mediaKey, ready, duration, start, finish, looping, active;
let saved = [], lastSeek = 0, generation = 0, failed = false, storageAvailable = true;
let slowTimer;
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
function youtubeId(raw) {
  try {
    const link = new URL(raw.includes('://') ? raw : 'https://' + raw);
    if (!['https:', 'http:'].includes(link.protocol)) return null;
    const host = link.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
    const path = link.pathname.split('/').filter(Boolean);
    let id;
    if (host === 'youtu.be') id = path[0];
    else if (['youtube.com','youtube-nocookie.com'].includes(host)) {
      if (path[0] === 'watch') id = link.searchParams.get('v');
      else if (['shorts','embed','live'].includes(path[0])) id = path[1];
    }
    return /^[\w-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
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
}
function mode() {
  $('mode').textContent = looping ? 'Repetindo trecho' : 'Vídeo inteiro';
  $('preview').setAttribute('aria-pressed', String(looping));
  $('whole').disabled = !looping;
  $('list').querySelectorAll('[data-clip]').forEach(button => button.setAttribute('aria-pressed', String(looping && active === button.dataset.clip)));
}
function clearLoop() { looping = false; active = null; mode(); }
function updateBound(side, value) {
  if (!duration) return;
  clearLoop();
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
    btn.disabled = !duration || failed; btn.setAttribute('aria-pressed', String(looping && active === clip.id));
    const icon = document.createElement('span'); icon.className = 'play-icon'; icon.textContent = '▶'; icon.setAttribute('aria-hidden','true');
    const label = document.createElement('span'); label.textContent = 'Trecho ' + clip.number;
    const times = document.createElement('small'); times.textContent = fmt(clip.a) + ' – ' + fmt(clip.b);
    btn.append(icon,label,times);
    btn.onclick = () => {
      if (!duration || clip.a >= duration) { say('Este trecho está fora da duração do vídeo.'); return; }
      start = clip.a; finish = Math.min(clip.b, duration); drawBounds(true); repeat(clip.id);
    };
    const del = document.createElement('button'); del.className = 'remove'; del.textContent = '×';
    del.setAttribute('aria-label', 'Excluir trecho ' + clip.number);
    del.onclick = () => {
      if (active === clip.id) clearLoop();
      saved = saved.filter(c => c.id !== clip.id); persist(); renderList();
      say(storageAvailable ? 'Trecho excluído.' : 'Trecho excluído apenas desta sessão.');
    };
    row.append(btn,del); list.append(row);
  });
}
function reset(key) {
  ++generation; clearTimeout(slowTimer);
  ready = false; duration = start = finish = 0; failed = false; clearLoop();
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
  failed = true; clearLoop(); $('editing').disabled = true; renderList(); say(message);
}
function play() {
  if (video) {
    const token = generation;
    video.play().catch(() => { if (generation === token) say('Toque em reproduzir no player para continuar.'); });
  } else yt?.playVideo?.();
}
function restart() {
  lastSeek = performance.now();
  if (video) video.currentTime = start;
  else yt?.seekTo?.(start, true);
  play();
}
function repeat(id) {
  if (!duration || failed) return;
  looping = true; active = id; mode(); say(''); restart();
}
function tick() {
  if (!ready || failed) return;
  const d = length();
  if (!Number.isFinite(d) || d <= 0) return;
  if (!duration) {
    duration = d; start = 0; finish = Math.min(d, 5);
    $('a').max = $('b').max = d; $('editing').disabled = false;
    drawBounds(true); renderList(); say('');
  } else if (Math.abs(d-duration) > 0.5) {
    duration = d; finish = Math.min(finish,d); start = Math.min(start, finish-gap());
    $('a').max = $('b').max = d; drawBounds();
  }
  const t = now();
  $('clock').textContent = fmt(Math.floor(t)) + ' / ' + fmt(Math.floor(d));
  const playing = video ? !video.paused && !video.seeking : yt?.getPlayerState?.() === 1;
  if (looping && playing && t >= finish && performance.now() - lastSeek > (video ? 70 : 320)) restart();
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
      onStateChange: e => { if (generation !== token) return; tick(); if (e.data === 0 && looping) restart(); },
      onAutoplayBlocked: () => { if (generation === token) say('Toque em reproduzir no player.'); },
      onError: e => { if (generation !== token) return; fail([101,150].includes(e.data) ?
        'O canal bloqueou a reprodução deste vídeo em outros sites. Escolha outro vídeo.' :
        'O YouTube não conseguiu reproduzir este vídeo. Tente outro link ou abra um arquivo do aparelho.'); }
    }});
  } catch { if (generation === token) fail('O navegador não conseguiu conectar os controles ao YouTube. Tente carregar o link novamente ou abra um arquivo.'); }
}
function openFile(file) {
  reset('file.' + JSON.stringify([file.name,file.size,file.lastModified]));
  const el = document.createElement('video');
  el.controls = true; el.playsInline = true; el.preload = 'metadata'; video = el;
  el.onloadedmetadata = () => { if (video === el) { ready = true; tick(); } };
  el.onended = () => { if (video === el && looping) restart(); };
  el.onerror = () => { if (video === el) fail('Este navegador não conseguiu abrir o arquivo. Tente um vídeo MP4 compatível.'); };
  localUrl = URL.createObjectURL(file); el.src = localUrl; $('media').append(el);
}
for (const [range, field] of [['a','from'],['b','to']]) {
  $(range).oninput = () => updateBound(range, Number($(range).value));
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
$('whole').onclick = () => { clearLoop(); say(''); play(); };
$('save').onclick = () => {
  const n = saved.reduce((m,c) => Math.max(m,c.number),0)+1;
  saved.push({id:crypto.randomUUID(),number:n,a:start,b:finish}); persist(); renderList();
  say(storageAvailable ? 'Trecho ' + n + ' salvo neste navegador.' : 'Trecho adicionado apenas nesta sessão. O navegador bloqueou o armazenamento.');
};
$('change').onclick = () => { $('invalid').textContent = ''; $('source').showModal(); $('url').focus(); };
$('close').onclick = () => $('source').close();
$('loadForm').onsubmit = e => {
  e.preventDefault(); const id = youtubeId($('url').value.trim());
  if (!id) { $('invalid').textContent = 'Cole um link de vídeo válido do YouTube.'; return; }
  $('source').close(); openYoutube(id);
};
$('file').onchange = () => {
  const f = $('file').files[0]; if (!f) return;
  $('source').close(); $('file').value = ''; openFile(f);
};
setInterval(tick, 80);
openYoutube(DEFAULT_VIDEO);
