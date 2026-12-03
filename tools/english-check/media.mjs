// The browser owns all recordings. Media is retained in memory until reset or page close.
const MEDIA_TYPES = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/aac': 'aac', 'audio/flac': 'flac', 'audio/3gpp':'3gp' };
const MEDIA_DURATION = 30;
const MEDIA_MAX_BYTES = 12 * 1024 * 1024;

function mediaElement(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}
function mediaButton(label, callback) {
  const button = mediaElement('button', 'media-button', label);
  button.type = 'button';
  button.addEventListener('click', callback);
  return button;
}
function mediaExtension(blob) {
  const mime = blob.type.split(';')[0].toLowerCase();
  if (Object.hasOwn(MEDIA_TYPES, mime)) return MEDIA_TYPES[mime];
  return null;
}

// An empty MIME is common with m4a and ogg attachments on mobile browsers.
// Use the file header and reject video containers before assigning an audio type.
async function mediaAttachment(file) {
  if (!file.size || file.size > MEDIA_MAX_BYTES) return null;
  const declared = file.type.split(';')[0].trim().toLowerCase();
  const aliases = {'audio/x-m4a':'audio/mp4','audio/x-wav':'audio/wav','application/ogg':'audio/ogg'};
  const canonical = aliases[declared] || declared;
  if (canonical && canonical !== 'application/octet-stream' && !Object.hasOwn(MEDIA_TYPES, canonical)) return null;
  const data = new Uint8Array(await file.arrayBuffer());
  const bytes = new TextDecoder('latin1').decode(data);
  let mime = '';
  if (bytes.startsWith('RIFF') && bytes.slice(8,12) === 'WAVE') mime = 'audio/wav';
  else if (bytes.startsWith('fLaC')) mime = 'audio/flac';
  else if (bytes.startsWith('OggS') && /OpusHead|vorbis|Speex|FLAC/.test(bytes) && !/theora/.test(bytes)) mime = 'audio/ogg';
  else if (bytes.startsWith('ID3') || (data[0] === 255 && (data[1] & 0xe0) === 0xe0 && (data[1] & 6) !== 0)) mime = 'audio/mpeg';
  else if (data[0] === 255 && (data[1] & 0xf6) === 0xf0) mime = 'audio/aac';
  else if (bytes.slice(4,8) === 'ftyp' && bytes.includes('soun') && !bytes.includes('vide')) {
    mime = bytes.slice(8,12).startsWith('3g') ? 'audio/3gpp' : 'audio/mp4';
  } else if (data[0] === 0x1a && data[1] === 0x45 && data[2] === 0xdf && data[3] === 0xa3 &&
      /A_(OPUS|VORBIS)/.test(bytes) && !/V_[A-Z0-9]/.test(bytes)) mime = 'audio/webm';
  if (!mime) return null;
  if (canonical && canonical !== 'application/octet-stream' && canonical !== mime) return null;
  return declared === mime ? file : new File([file], file.name, {type: mime, lastModified: file.lastModified});
}

export function createQuestionMedia() {
  const recordings = new Map();
  let view = null;
  let session = null;

  function message(text) {
    if (view?.status) view.status.textContent = text;
  }
  function release(current) {
    clearInterval(current.timer);
    current.stream?.getTracks().forEach(track => track.stop());
  }
  function stopCapture() {
    if (!session) return;
    const current = session;
    if (current.recorder?.state === 'recording') {
      current.recorder.stop();
      // Some mobile browsers delay the stop event in a background tab.
      release(current);
    } else if (!current.recorder) {
      session = null;
      release(current);
    }
  }
  function leave() {
    const container = view?.container;
    view = null;
    stopCapture();
    container?.querySelectorAll('audio').forEach(player => player.pause());
  }
  function pausePlayers() {
    view?.container.querySelectorAll('audio').forEach(player => player.pause());
  }
  function storeRecording(scope, blob) {
    const previous = recordings.get(scope.id);
    if (previous) URL.revokeObjectURL(previous.url);
    if (blob) {
      recordings.set(scope.id, { blob, label: scope.options.label || 'Resposta oral', url: URL.createObjectURL(blob) });
    } else {
      recordings.delete(scope.id);
    }
    if (view === scope) drawResponse(scope);
    scope.options.onChange?.(scope.id, blob);
  }
  function addPlayback(container, id, entry) {
    const audio = mediaElement('audio', 'media-player');
    audio.controls = true;
    audio.preload = 'metadata';
    audio.src = entry.url;
    audio.setAttribute('aria-label', 'Ouvir sua resposta');
    const link = mediaElement('a', 'media-download', 'Baixar áudio');
    link.href = entry.url;
    link.download = 'English-Check-' + String(id).replace(/[^a-z0-9-]/gi, '_') + '.' + (mediaExtension(entry.blob) || 'webm');
    container.append(audio, link);
  }
  async function startCapture(scope) {
    if (session || scope !== view) return;
    pausePlayers();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      message('O microfone está indisponível. Anexe um áudio ou continue sem gravar.');
      return;
    }
    const current = {scope, recorder: null, stream: null, timer: 0, discard: false};
    session = current;
    drawResponse(scope);
    message('Permita o uso do microfone no navegador.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      current.stream = stream;
      if (session !== current || view !== scope) { release(current); return; }
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(mime => MediaRecorder.isTypeSupported?.(mime));
      const recorder = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
      current.recorder = recorder;
      const chunks = [];
      recorder.addEventListener('dataavailable', event => { if (event.data.size) chunks.push(event.data); });
      recorder.addEventListener('error', () => {
        current.discard = true;
        if (session === current) {
          stopCapture();
          if (view === scope) message('A gravação foi interrompida. Tente novamente ou anexe um áudio.');
        }
      });
      recorder.addEventListener('stop', () => {
        release(current);
        if (session === current) session = null;
        if (!current.discard && chunks.length) {
          const blob = new Blob(chunks, { type: recorder.mimeType || chunks[0].type || 'audio/webm' });
          storeRecording(scope, blob);
          if (view === scope) message('Resposta gravada. Ouça ou baixe seu áudio.');
        } else if (view === scope) {
          drawResponse(scope);
          message('O áudio ficou vazio. Grave novamente ou anexe um arquivo.');
        }
        if (view && view !== scope && view.options?.record) drawResponse(view);
      }, { once: true });
      recorder.start();
      drawResponse(scope);
      const start = Date.now();
      message('Gravando · 0 de 30 s');
      current.timer = setInterval(() => {
        const seconds = Math.min(MEDIA_DURATION, Math.floor((Date.now() - start) / 1000));
        if (view === scope) message('Gravando · ' + seconds + ' de 30 s');
        if (seconds >= MEDIA_DURATION) stopCapture();
      }, 250);
    } catch {
      release(current);
      if (session === current) session = null;
      if (view === scope) {
        drawResponse(scope);
        message('O navegador não liberou o microfone. Anexe um áudio ou continue sem gravar.');
      }
    }
  }
  function attach(scope) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.webm,.m4a,.mp3,.wav,.ogg,.oga,.aac,.flac,.3gp';
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file || scope !== view) return;
      let audio;
      try { audio = await mediaAttachment(file); } catch { audio = null; }
      if (scope !== view || session) return;
      if (!audio) {
        message('Escolha um arquivo de áudio compatível de até 12 MB.');
        return;
      }
      pausePlayers();
      storeRecording(scope, audio);
      message('Áudio anexado. Ouça ou baixe sua resposta.');
    }, { once: true });
    input.click();
  }
  function drawResponse(scope) {
    const el = scope.answer;
    el.replaceChildren();
    const entry = recordings.get(scope.id);
    if (entry) addPlayback(el, scope.id, entry);
    if (scope.options.readonly) {
      if (!entry) el.append(mediaElement('p','media-status','Sem resposta de voz.'));
      return;
    }
    const row = mediaElement('div', 'media-row');
    if (session && session.scope !== scope) {
      row.append(mediaElement('span', 'media-status', 'Finalizando a gravação anterior…'));
    } else if (session) {
      const active = session.recorder?.state === 'recording';
      row.append(mediaButton(active ? 'Parar gravação' : 'Cancelar', () => {
        stopCapture();
        if (!session && view === scope) { drawResponse(scope); message('Gravação cancelada.'); }
      }));
      if (active) row.classList.add('media-recording');
    } else {
      const record = mediaButton(entry ? 'Gravar novamente' : 'Gravar resposta', () => startCapture(scope));
      row.append(record, mediaButton('Anexar áudio', () => attach(scope)));
      if (entry) row.append(mediaButton('Remover', () => { pausePlayers(); storeRecording(scope, null); message('Áudio removido.'); }));
    }
    scope.status = mediaElement('p', 'media-status', 'Até 30 segundos de gravação.');
    scope.status.setAttribute('role', 'status');
    el.append(row, scope.status);
  }
  function show(container, id, options = {}) {
    leave();
    container.replaceChildren();
    const scope = { container, id, options, answer: null, status: null };
    view = scope;
    if (options.stimulus) {
      const player = document.getElementById('stimuli')?.content.querySelector('#stimulus-' + Number(options.stimulus))?.cloneNode(true);
      if (player) {
        player.removeAttribute('id');
        player.classList.add('media-player');
        player.controls = true;
        player.preload = 'metadata';
        player.setAttribute('aria-label', 'Ouvir fala em inglês');
        container.append(player);
      }
    }
    if (options.record) {
      scope.answer = mediaElement('div', 'media-block');
      container.append(scope.answer);
      drawResponse(scope);
    }
  }
  function review(container) {
    leave();
    container.replaceChildren();
    view = { container };
    for (const [id, entry] of recordings) {
      const panel = mediaElement('section','media-review-item');
      panel.append(mediaElement('h3','media-review-label',entry.label));
      addPlayback(panel, id, entry);
      container.append(panel);
    }
  }
  function removeRecording(id) {
    if (session?.scope.id === id) {
      session.discard = true;
      stopCapture();
    }
    const entry = recordings.get(id);
    if (!entry) return;
    URL.revokeObjectURL(entry.url);
    recordings.delete(id);
    if (view?.id === id && view.answer) drawResponse(view);
  }
  function reset() {
    if (session) session.discard = true;
    leave();
    for (const entry of recordings.values()) URL.revokeObjectURL(entry.url);
    recordings.clear();
  }
  return {show, leave, review, reset, removeRecording, getRecording: id => recordings.get(id)?.blob || null, hasRecording: id => recordings.has(id), isRecording: () => session !== null};
}
