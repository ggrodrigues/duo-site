'use strict';
window.DuoLibrary = (() => {
  const folder = 'assets/sample/';
  const lessons = new Map([
    ['morning-meeting', { title: 'A reunião da manhã', context: 'Combine o horário e o local da reunião.' }],
    ['interview', { title: 'Entrevista de emprego', context: 'Conte uma experiência de trabalho.' }],
    ['everyday', { title: 'Um pedido na cafeteria', context: 'Escolha o café, o tamanho e o leite.' }]
  ]);

  function assets(key) {
    const path = folder + key;
    return { manifest: path + '.json', videoUrl: path + '.mp4', posterUrl: path + '.webp' };
  }

  function validTrack(cues) {
    return Array.isArray(cues) && cues.length > 0 && cues.every((cue, index) =>
      cue && Number.isFinite(cue.start) && Number.isFinite(cue.end) &&
      cue.start >= 0 && cue.end > cue.start && (!index || cue.start >= cues[index - 1].start) &&
      typeof cue.text === 'string' && cue.text.trim().length > 0
    );
  }

  async function load(key) {
    const item = lessons.get(key);
    if (!item) throw new Error('Esta aula não faz parte da biblioteca do Duo Replay.');
    const {manifest, videoUrl, posterUrl} = assets(key);
    let data;
    try {
      const response = await fetch(manifest);
      if (!response.ok) throw new Error();
      data = await response.json();
    } catch {
      throw new Error('Não foi possível carregar esta aula. Confira a conexão e tente novamente.');
    }
    if (data?.id !== 'duo-' + key || data.originalLanguage !== 'en' ||
        !validTrack(data.cues) || !validTrack(data.ptCues)) {
      throw new Error('Esta aula está sem legendas válidas. Escolha outra aula.');
    }
    return {
      id: 'duo-' + key, title: item.title, kind: 'media', originalLanguage: 'en',
      libraryKey: key, studySource: {type: 'library', key}, videoUrl, posterUrl,
      cues: data.cues, ptCues: data.ptCues, credit: 'Aula do Duo Replay'
    };
  }

  function init({onChoose}) {
    const host = document.getElementById('lessonLibrary');
    if (!host || typeof onChoose !== 'function') return;
    const heading = document.createElement('h3');
    heading.id = 'lessonLibraryTitle';
    heading.textContent = 'Aulas para praticar';
    const list = document.createElement('ul');
    list.className = 'lesson-options';
    list.setAttribute('aria-labelledby', heading.id);
    for (const [key, item] of lessons) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.lessonKey = key;
      button.className = 'lesson-choice';
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = 88;
      image.height = 50;
      image.src = assets(key).posterUrl;
      const copy = document.createElement('span');
      copy.className = 'lesson-copy';
      const title = document.createElement('strong');
      title.textContent = item.title;
      const description = document.createElement('small');
      description.textContent = item.context;
      copy.append(title, description);
      button.append(image, copy);
      button.addEventListener('click', () => onChoose(key));
      li.append(button);
      list.append(li);
    }
    host.replaceChildren(heading, list);
  }

  return Object.freeze({init, load});
})();
