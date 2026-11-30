'use strict';

window.DuoPractice = (() => {
  let host, panelRoot, clip, section = 'listen', task, voiceUrl, recorder, stream;
  let micRequest = 0, clockTimer = 0, savedAnswer = '', disclosed = false;
  const $ = id => panelRoot.querySelector('#' + id);
  const cancelled = () => new DOMException('Exercício interrompido', 'AbortError');

  function init(adapter) {
    if (panelRoot) return;
    panelRoot = document.getElementById('studyPractice');
    if (!panelRoot) throw new Error('A seção de prática não está disponível.');
    host = adapter;
    panelRoot.hidden = true;
    panelRoot.setAttribute('aria-labelledby', 'practiceTitle');
    panelRoot.innerHTML = `
      <div class="practice-heading"><h2 id="practiceTitle">Prática da fala</h2><p id="practiceTime" class="practice-meta"></p></div>
      <div class="practice-modes" role="tablist" aria-label="Atividades de estudo">
        <button type="button" id="listenTab" role="tab" data-exercise="listen" aria-controls="listenPanel" aria-selected="true">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 14v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="11" width="4" height="8" rx="2"/><rect x="17" y="11" width="4" height="8" rx="2"/></svg>Escuta
        </button>
        <button type="button" id="voiceTab" role="tab" data-exercise="voice" aria-controls="voicePanel" aria-selected="false" tabindex="-1">
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-3 0h6"/></svg>Pronúncia
        </button>
        <button type="button" id="dictationTab" role="tab" data-exercise="dictation" aria-controls="dictationPanel" aria-selected="false" tabindex="-1">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 16 12-12a2 2 0 0 1 3 3L7 19l-4 1zM14 6l4 4M11 20h10"/></svg>Ditado
        </button>
      </div>
      <section id="listenPanel" data-panel="listen" role="tabpanel" aria-labelledby="listenTab">
        <h3>Ouça no seu ritmo</h3>
        <p>Ouça a fala uma vez ou faça três rodadas. Depois de cada reprodução, uma pausa do tamanho da fala dá tempo para repetir em voz alta.</p>
        <div class="practice-bar"><button id="listenOnce" class="button primary" type="button">Ouvir uma vez</button><button id="shadowStart" class="button secondary" type="button">Repetir 3× com pausas</button></div>
        <ol id="shadowRounds" hidden aria-label="Andamento das três rodadas"><li>Rodada 1</li><li>Rodada 2</li><li>Rodada 3</li></ol>
      </section>
      <section id="voicePanel" data-panel="voice" role="tabpanel" aria-labelledby="voiceTab" hidden>
        <h3>Compare sua pronúncia</h3>
        <p>Ouça o original, grave sua voz e compare as duas versões.</p>
        <div class="practice-bar"><button id="voiceOriginal" class="button secondary" type="button">Ouvir original</button><button id="voiceRecord" class="button primary" type="button">Gravar minha voz</button></div>
        <p class="practice-meta">A gravação fica neste aparelho e é descartada ao sair desta fala.</p>
        <div id="voiceResult" hidden>
          <label for="voiceAudio">Minha gravação</label><audio id="voiceAudio" controls preload="metadata"></audio>
          <button id="voiceCompare" class="button primary" type="button">Ouvir original e minha voz</button>
        </div>
      </section>
      <section id="dictationPanel" data-panel="dictation" role="tabpanel" aria-labelledby="dictationTab" hidden>
        <h3>O que você ouviu?</h3>
        <p>Ouça o trecho e escreva o que entendeu em inglês.</p>
        <p id="dictPlayerHint" class="practice-meta" hidden>Se aparecer legenda dentro do vídeo do YouTube, desligue CC no player para praticar de ouvido.</p>
        <div class="practice-bar"><button id="dictListen" class="button secondary" type="button">Ouvir o trecho</button></div>
        <label for="dictInput">Sua resposta</label>
        <textarea id="dictInput" rows="3" lang="en" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
        <div class="practice-bar"><button id="dictCheck" class="button primary" type="button">Conferir palavras</button><button id="dictReveal" class="button secondary" type="button" aria-expanded="false" aria-controls="dictSolution">Revelar original</button></div>
        <p id="dictSolution" lang="en" hidden></p>
        <div id="dictFeedback" hidden><p id="dictScore"></p><p class="practice-meta">✓ Correta · − Faltou · + A mais</p><ul id="dictWords" aria-label="Resultado por palavra"></ul></div>
      </section>
      <div class="practice-foot"><span id="practiceStatus" role="status"></span><span id="practiceClock" aria-hidden="true"></span>
      <button id="practiceStop" class="link-btn" type="button" hidden>Interromper</button></div>`;
    const tabs = Array.from(panelRoot.querySelectorAll('[data-exercise]'));
    tabs.forEach((button, index) => {
      button.onclick = () => choose(button.dataset.exercise);
      button.onkeydown = event => {
        const keys = {ArrowRight:(index+1) % tabs.length, ArrowLeft:(index+tabs.length-1) % tabs.length,
          Home:0, End:tabs.length-1};
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        const next = tabs[keys[event.key]];
        choose(next.dataset.exercise);
        next.focus();
      };
    });
    $('listenOnce').onclick = () => run(signal => {
      status('Ouça a fala.');
      return host.playOnce({signal});
    }, 'Escuta concluída.', 'listen');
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
      if (document.hidden && clip) cancelWork(true);
    });
    window.addEventListener('pagehide', close);
  }
  function time(seconds) {
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' +
      String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function open() {
    if (!panelRoot) return;
    const selection = host.getSelection();
    const nextSection = clip ? section : 'listen';
    close();
    if (!selection || !Number.isFinite(selection.start) || !Number.isFinite(selection.end) ||
        selection.end <= selection.start || !selection.text?.trim()) return;
    host.stop();
    clip = {...selection};
    $('practiceTime').textContent = host.formatTime(clip.start) + ' – ' + host.formatTime(clip.end);
    $('dictInput').value = savedAnswer = '';
    $('dictFeedback').hidden = true;
    $('dictPlayerHint').hidden = !document.querySelector('#media iframe');
    $('dictPlayerHint').textContent = selection.burnedIn
      ? 'Este vídeo traz as legendas na imagem. Para praticar de ouvido, olhe para o campo de resposta ao escutar.'
      : 'Se aparecer legenda dentro do vídeo do YouTube, desligue CC no player para praticar de ouvido.';
    reveal(false);
    panelRoot.hidden = false;
    choose(nextSection, true);
  }
  function close() {
    if (!panelRoot || !clip) return;
    panelRoot.hidden = true;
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
    if (!first) cancelWork(false);
    section = name;
    document.body.classList.toggle('practice-dictating', section === 'dictation');
    panelRoot.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== name; });
    panelRoot.querySelectorAll('[data-exercise]').forEach(button => {
      const current = button.dataset.exercise === name;
      button.setAttribute('aria-selected', String(current));
      button.tabIndex = current ? 0 : -1;
    });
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
  async function run(action, completed, resultType) {
    cancelWork(false);
    const controller = new AbortController();
    task = controller;
    $('practiceStop').hidden = false;
    try {
      await action(controller.signal);
      if (task === controller) {
        status(completed);
        if (resultType) host.onResult?.({type:resultType});
      }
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
      if (request !== micRequest || !clip) { granted.getTracks().forEach(track => track.stop()); return; }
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
    }, 'Comparação concluída.', 'voice');
  }
  function tokens(str) {
    const words = str.match(/[\p{L}\p{N}]+(?:['’‘][\p{L}\p{N}]+)*/gu) || [];
    return words.map(raw => ({raw, key:raw.toLowerCase().replace(/[’‘]/g, "'")}));
  }
  // Hirschberg's algorithm recovers the exact word alignment with linear working memory.
  function alignment(expected, actual) {
    const result = [];
    function row(a, b, c, d, backwards) {
      const width = d - c, scores = new Uint32Array(width + 1);
      for (let k = 0; k < b - a; k++) {
        const word = expected[backwards ? b - k - 1 : a + k].key;
        let diagonal = 0;
        for (let j = 1; j <= width; j++) {
          const previous = scores[j];
          scores[j] = word === actual[backwards ? d - j : c + j - 1].key
            ? diagonal + 1 : Math.max(previous, scores[j - 1]);
          diagonal = previous;
        }
      }
      return scores;
    }
    function split(a, mid, b, c, d) {
      const left = row(a, mid, c, d, false), right = row(mid, b, c, d, true);
      let best = -1, index = c;
      for (let j = c; j <= d; j++) {
        const score = left[j - c] + right[d - j];
        if (score > best) { best = score; index = j; }
      }
      return index;
    }
    function align(a, b, c, d) {
      while (a < b && c < d && expected[a].key === actual[c].key) {
        result.push(['ok', expected[a++].raw]); c++;
      }
      const endB = b;
      while (a < b && c < d && expected[b-1].key === actual[d-1].key) { b--; d--; }
      if (a === b) {
        for (let i = c; i < d; i++) result.push(['extra', actual[i].raw]);
      } else if (c === d) {
        for (let i = a; i < b; i++) result.push(['missing', expected[i].raw]);
      } else if (b - a === 1) {
        let matched = false;
        for (let i = c; i < d; i++) {
          if (!matched && expected[a].key === actual[i].key) {
            result.push(['ok', expected[a].raw]); matched = true;
          } else result.push(['extra', actual[i].raw]);
        }
        if (!matched) result.push(['missing', expected[a].raw]);
      } else {
        const mid = Math.floor((a + b) / 2), cut = split(a, mid, b, c, d);
        align(a, mid, c, cut);
        align(mid, b, cut, d);
      }
      for (let i = b; i < endB; i++) result.push(['ok', expected[i].raw]);
    }
    align(0, expected.length, 0, actual.length);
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
    const total = expected.length, extra = actual.length - correct;
    const percent = Math.round(100 * correct / (total + extra));
    $('dictScore').textContent = correct + ' acerto(s) ÷ (' + total + ' do original + ' +
      extra + ' a mais) = ' + percent + '%.';
    status('Ditado concluído com ' + percent + '% de acerto.');
    host.onResult?.({type:'dictation', correct, total, extra});
  }
  function highlight(i) {
    $('shadowRounds').hidden = i < 0;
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
    }, 'As três rodadas terminaram.', 'shadow');
  }
  return {init,open,close};
})();
