'use strict';

window.DuoPractice = (() => {
  let host, dialog, clip, section = 'voice', task, voiceUrl, recorder, stream;
  let micRequest = 0, clockTimer = 0, savedAnswer = '', disclosed = false;
  const $ = id => dialog.querySelector('#' + id);
  const cancelled = () => new DOMException('Exercício interrompido', 'AbortError');

  function init(adapter) {
    if (dialog) return;
    host = adapter;
    dialog = document.createElement('dialog');
    dialog.id = 'practiceDialog';
    dialog.setAttribute('aria-labelledby', 'practiceTitle');
    dialog.innerHTML = `
      <div class="dialog-head"><h2 id="practiceTitle">Praticar o trecho</h2><button id="practiceClose" class="dismiss" type="button" aria-label="Fechar prática">×</button></div>
      <p id="practiceTime" class="practice-meta"></p>
      <div class="practice-modes" role="group" aria-label="Escolha o exercício">
        <button type="button" data-exercise="voice" aria-pressed="true">Pronúncia</button>
        <button type="button" data-exercise="dictation" aria-pressed="false">Ditado</button>
        <button type="button" data-exercise="shadow" aria-pressed="false">Repetição 3×</button>
      </div>
      <section data-panel="voice" aria-label="Pronúncia">
        <p>Ouça o original, grave sua voz e compare as duas versões.</p>
        <div class="practice-bar"><button id="voiceOriginal" class="button secondary" type="button">Ouvir original</button><button id="voiceRecord" class="button primary" type="button">Gravar minha voz</button></div>
        <p class="practice-meta">A gravação fica no aparelho até você fechar a prática.</p>
        <div id="voiceResult" hidden>
          <label for="voiceAudio">Minha gravação</label><audio id="voiceAudio" controls preload="metadata"></audio>
          <button id="voiceCompare" class="button primary" type="button">Ouvir original e minha voz</button>
        </div>
      </section>
      <section data-panel="dictation" aria-label="Ditado" hidden>
        <p>Ouça o trecho e escreva o que entendeu em inglês.</p>
        <div class="practice-bar"><button id="dictListen" class="button secondary" type="button">Ouvir o trecho</button></div>
        <label for="dictInput">Sua resposta</label>
        <textarea id="dictInput" rows="3" lang="en" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
        <div class="practice-bar"><button id="dictCheck" class="button primary" type="button">Conferir palavras</button><button id="dictReveal" class="button secondary" type="button" aria-expanded="false" aria-controls="dictSolution">Revelar original</button></div>
        <p id="dictSolution" lang="en" hidden></p>
        <div id="dictFeedback" hidden><p id="dictScore"></p><ul id="dictWords" aria-label="Resultado por palavra"></ul></div>
      </section>
      <section data-panel="shadow" aria-label="Repetição guiada" hidden>
        <p>Ouça e repita em voz alta. A cada rodada, você tem um silêncio da mesma duração do trecho para falar.</p>
        <div class="practice-bar"><button id="shadowStart" class="button primary" type="button">Iniciar 3 rodadas</button></div>
        <ol id="shadowRounds" aria-label="Rodadas"><li>Rodada 1</li><li>Rodada 2</li><li>Rodada 3</li></ol>
      </section>
      <div class="practice-foot"><span id="practiceStatus" role="status"></span><span id="practiceClock" aria-hidden="true"></span>
      <button id="practiceStop" class="link-btn" type="button" hidden>Interromper</button></div>`;
    document.body.append(dialog);
    document.getElementById('practiceBtn').addEventListener('click', open);
    $('practiceClose').onclick = close;
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('close', cleanup);
    dialog.querySelectorAll('[data-exercise]').forEach(button => {
      button.onclick = () => choose(button.dataset.exercise);
    });
    $('practiceStop').onclick = () => cancelWork(true);
    $('voiceRecord').onclick = () => recorder?.state === 'recording' ? stopRecording() : record();
    $('voiceOriginal').onclick = $('dictListen').onclick = () =>
      run(async signal => { status('Reproduzindo o trecho original…'); await host.playOnce({signal}); }, 'Trecho concluído.');
    $('voiceCompare').onclick = compare;
    $('voiceAudio').onplay = () => { if (!task) host.stop(); };
    $('dictCheck').onclick = check;
    $('dictReveal').onclick = () => reveal(!disclosed);
    $('dictInput').oninput = () => { savedAnswer = $('dictInput').value; $('dictFeedback').hidden = true; };
    $('shadowStart').onclick = shadow;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && dialog.open) cancelWork(true);
    });
    window.addEventListener('pagehide', close);
  }
  function time(seconds) {
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' +
      String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function open() {
    if (!dialog || dialog.open) return;
    const selection = host.getSelection();
    if (!selection || !Number.isFinite(selection.start) || !Number.isFinite(selection.end) ||
        selection.end <= selection.start || !selection.text?.trim()) return;
    host.stop();
    clip = {...selection};
    $('practiceTime').textContent = host.formatTime(clip.start) + ' – ' + host.formatTime(clip.end);
    $('dictInput').value = savedAnswer = '';
    $('dictFeedback').hidden = true;
    reveal(false);
    dialog.showModal();
    choose('voice', true);
  }
  function close() {
    if (!dialog?.open) return;
    cleanup();
    dialog.close();
  }
  function cleanup() {
    if (!clip) return;
    cancelWork(false);
    releaseAudio();
    document.body.classList.remove('practice-dictating');
    $('dictSolution').textContent = '';
    $('dictInput').value = '';
    $('dictWords').replaceChildren();
    clip = null;
  }
  function choose(name, first = false) {
    if (!first && section === name) return;
    cancelWork(false);
    section = name;
    document.body.classList.toggle('practice-dictating', section === 'dictation');
    dialog.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== name; });
    dialog.querySelectorAll('[data-exercise]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.exercise === name)));
    status('');
  }
  function status(text) { $('practiceStatus').textContent = text; }
  function clearClock() { clearInterval(clockTimer); $('practiceClock').textContent = ''; }
  function cancelWork(announce) {
    const running = !!(task || recorder || stream || !$('voiceAudio').paused || micPending);
    if (task) task.abort();
    task = null;
    ++micRequest; micPending = false;
    if (recorder || stream) stopRecording();
    host.stop();
    $('voiceAudio').pause();
    clearClock();
    $('practiceStop').hidden = true;
    $('voiceRecord').disabled = false;
    $('voiceRecord').textContent = voiceUrl ? 'Gravar novamente' : 'Gravar minha voz';
    if (announce && running) status('Exercício interrompido.');
    highlight(-1);
  }
  async function run(action, completed) {
    cancelWork(false);
    const controller = new AbortController();
    task = controller;
    $('practiceStop').hidden = false;
    try {
      await action(controller.signal);
      if (task === controller) status(completed);
    } catch (error) {
      if (task === controller && error?.name !== 'AbortError')
        status(error?.message || 'A reprodução falhou. Tente ouvir o trecho novamente.');
    } finally {
      if (task === controller) {
        task = null;
        clearClock();
        highlight(-1);
        $('practiceStop').hidden = true;
      }
    }
  }
  function releaseAudio() {
    const audio = $('voiceAudio');
    audio.pause(); audio.removeAttribute('src'); audio.load();
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    voiceUrl = null;
    $('voiceResult').hidden = true;
  }
  function stopRecording() {
    if (recorder?.state === 'recording') recorder.stop();
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    clearClock();
    $('voiceRecord').disabled = true;
  }
  let micPending = false;
  async function record() {
    cancelWork(false);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder !== 'function') {
      status('Este navegador não oferece gravação de microfone. Você ainda pode usar o ditado e as três repetições.'); return;
    }
    status('Aguardando permissão do microfone…');
    $('voiceRecord').disabled = true;
    $('practiceStop').hidden = false;
    micPending = true;
    const request = ++micRequest;
    try {
      const granted = await navigator.mediaDevices.getUserMedia({audio:true, video:false});
      if (request !== micRequest || !dialog.open) { granted.getTracks().forEach(track => track.stop()); return; }
      stream = granted; micPending = false;
      const device = new MediaRecorder(stream);
      recorder = device;
      const chunks = [];
      device.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      device.onstop = () => {
        granted.getTracks().forEach(track => track.stop());
        if (recorder !== device) return;
        recorder = null;
        if (request !== micRequest || !clip) return;
        stream = null; clearClock(); $('practiceStop').hidden = true; $('voiceRecord').disabled = false;
        if (!chunks.length) { status('Nenhum áudio foi capturado. Tente gravar novamente.'); return; }
        releaseAudio();
        voiceUrl = URL.createObjectURL(new Blob(chunks, {type:device.mimeType || chunks[0].type}));
        $('voiceAudio').src = voiceUrl; $('voiceResult').hidden = false;
        $('voiceRecord').textContent = 'Gravar novamente';
        status('Gravação pronta para comparar.');
      };
      device.onerror = () => {
        if (request !== micRequest) return;
        cancelWork(false); status('O microfone parou de responder. Verifique o dispositivo e tente novamente.');
      };
      device.start();
      $('voiceRecord').disabled = false; $('voiceRecord').textContent = 'Concluir gravação';
      $('practiceStop').hidden = true; status('Gravando sua voz…');
      const since = performance.now();
      clockTimer = setInterval(() => { $('practiceClock').textContent = time((performance.now() - since) / 1000); }, 250);
    } catch (error) {
      if (request !== micRequest) return;
      cancelWork(false);
      const messages = {NotAllowedError:'O microfone está bloqueado. Permita o acesso neste site para gravar.',NotFoundError:'Nenhum microfone foi encontrado neste aparelho.',NotReadableError:'O microfone está ocupado ou indisponível.'};
      status(messages[error.name] || 'Não foi possível iniciar o microfone neste navegador.');
    }
  }
  function playRecording(signal) {
    return new Promise((resolve, reject) => {
      const audio = $('voiceAudio');
      const finish = error => {
        audio.removeEventListener('ended', onEnd); audio.removeEventListener('error', onError);
        audio.removeEventListener('pause', onPause); signal.removeEventListener('abort', abort);
        if (error) reject(error); else resolve();
      };
      const onEnd = () => finish(), onError = () => finish(new Error('Falha ao reproduzir sua gravação.'));
      const onPause = () => { if (!audio.ended) finish(new Error('Gravação pausada.')); };
      const abort = () => { finish(cancelled()); audio.pause(); };
      if (signal.aborted) { abort(); return; }
      audio.currentTime = 0; audio.addEventListener('ended', onEnd); audio.addEventListener('error', onError);
      audio.addEventListener('pause', onPause); signal.addEventListener('abort', abort, {once:true});
      audio.play().catch(() => finish(new Error('Toque em reproduzir em “Minha gravação” para ouvi-la.')));
    });
  }
  function compare() {
    if (!voiceUrl) return;
    run(async signal => {
      status('Comparando: primeiro, o trecho original.');
      await host.playOnce({signal});
      if (signal.aborted) throw cancelled();
      status('Comparando: agora, sua gravação.');
      await playRecording(signal);
    }, 'Comparação concluída.');
  }
  function tokens(str) {
    const words = str.match(/[\p{L}\p{N}]+(?:['’‘][\p{L}\p{N}]+)*/gu) || [];
    return words.map(raw => ({raw, key:raw.toLowerCase().replace(/[’‘]/g, "'")}));
  }
  // Use a longest-common-subsequence alignment so one omitted word does not shift every later result.
  function alignment(expected, actual) {
    const n = expected.length, m = actual.length, result = [];
    let i = 0, j = 0;
    if ((n + 1) * (m + 1) > 1500000) {
      // Large passages: align by nearby words with bounded memory.
      while (i < n && j < m) {
        if (expected[i].key === actual[j].key) { result.push(['ok', expected[i++].raw]); j++; continue; }
        const look = actual.slice(j + 1, j + 12).findIndex(w => w.key === expected[i].key);
        if (look >= 0) { result.push(['extra', actual[j++].raw]); continue; }
        result.push(['missing', expected[i++].raw]);
      }
    } else {
      const stride = m + 1, lengths = new Uint32Array((n + 1) * stride);
      for (let a = n - 1; a >= 0; a--)
        for (let b = m - 1; b >= 0; b--)
          lengths[a * stride + b] = expected[a].key === actual[b].key ? 1 + lengths[(a+1)*stride+b+1] :
            Math.max(lengths[(a+1)*stride+b], lengths[a*stride+b+1]);
      while (i < n && j < m) {
        if (expected[i].key === actual[j].key) { result.push(['ok', expected[i++].raw]); j++; }
        else if (lengths[(i+1)*stride+j] >= lengths[i*stride+j+1]) result.push(['missing',expected[i++].raw]);
        else result.push(['extra',actual[j++].raw]);
      }
    }
    while (i < n) result.push(['missing',expected[i++].raw]);
    while (j < m) result.push(['extra',actual[j++].raw]);
    return result;
  }
  function reveal(show) {
    disclosed = show;
    $('dictSolution').hidden = !show; $('dictSolution').textContent = show ? clip.text : '';
    $('dictReveal').textContent = show ? 'Ocultar original' : 'Revelar original';
    $('dictReveal').setAttribute('aria-expanded', String(show));
  }
  function check() {
    const actual = tokens(savedAnswer);
    if (!actual.length) { status('Escreva o que você ouviu antes de conferir.'); $('dictInput').focus(); return; }
    const expected = tokens(clip.text), diff = alignment(expected, actual);
    const icons = {ok:'✓', missing:'−', extra:'+'}, labels = {ok:'Correta', missing:'Faltou', extra:'A mais'};
    const list = document.createDocumentFragment();
    for (const [kind, word] of diff) {
      const li = document.createElement('li'); li.className = 'dict-' + kind;
      const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = labels[kind] + ': ';
      const icon = document.createElement('span'); icon.setAttribute('aria-hidden','true'); icon.textContent = icons[kind] + ' ';
      const text = document.createElement('span'); text.lang = 'en'; text.textContent = word;
      li.append(sr, icon, text); list.append(li);
    }
    const correct = diff.filter(([k]) => k === 'ok').length;
    $('dictWords').replaceChildren(list); $('dictFeedback').hidden = false;
    $('dictScore').textContent = '✓ Correta  ·  − Faltou  ·  + A mais';
    status(correct + ' de ' + expected.length + ' palavras do original na ordem correta.');
  }
  function highlight(i) {
    [...$('shadowRounds').children].forEach((li, index) => {
      if (index === i) li.setAttribute('aria-current','step'); else li.removeAttribute('aria-current');
    });
  }
  function quietGap(ms, signal) {
    return new Promise((resolve,reject) => {
      const end = performance.now() + ms;
      const finish = () => { signal.removeEventListener('abort',abort); clearClock(); resolve(); };
      const abort = () => { clearTimeout(timeout); clearClock(); reject(cancelled()); };
      const timeout = setTimeout(finish, ms);
      if (signal.aborted) { abort(); return; }
      const update = () => { $('practiceClock').textContent = Math.max(0,Math.ceil((end - performance.now())/1000)) + ' s'; };
      update(); clockTimer = setInterval(update, 200); signal.addEventListener('abort',abort,{once:true});
    });
  }
  function shadow() {
    const ms = (clip.end - clip.start) * 1000;
    run(async signal => {
      for (let i = 0; i < 3; i++) {
        if (signal.aborted) throw cancelled();
        highlight(i); status('Rodada ' + (i+1) + ' de 3. Ouça a fala.');
        await host.playOnce({signal});
        if (signal.aborted) throw cancelled();
        status('Rodada ' + (i+1) + ' de 3. Sua vez de falar.');
        await quietGap(ms, signal);
      }
    }, 'As três rodadas terminaram.');
  }
  return {init,close};
})();
