'use strict';

window.DuoRecommendations = (() => {
  const instances = new WeakMap();
  let sequence = 0;

  function element(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }

  function button(className, text) {
    const result = element('button', className, text);
    result.type = 'button';
    return result;
  }

  function fold(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
  }

  function durationLabel(seconds) {
    const rounded = Math.max(1, Math.round(seconds));
    const minutes = Math.floor(rounded / 60), rest = rounded % 60;
    return minutes ? minutes + ' min' + (rest ? ' ' + rest + ' s' : '') : rest + ' s';
  }

  function valid(item) {
    return item && /^[\w-]{11}$/.test(item.id) && typeof item.title === 'string' && item.title.trim() &&
      typeof item.topic === 'string' && item.topic.trim() && Number.isFinite(item.start) &&
      Number.isFinite(item.end) && item.start >= 0 && item.end > item.start;
  }

  function create(root, onChoose) {
    const featuredId = root.dataset.featuredVideo;
    const region = element('section', 'rec-section');
    const prefix = 'duo-recommendations-' + (++sequence);
    const header = element('h3', 'rec-heading');
    const toggle = button('rec-toggle');
    const headingText = element('span', 'rec-heading-text', 'Clipes para iniciantes');
    const count = element('span', 'rec-count');
    const chevron = element('span', 'rec-chevron');
    chevron.setAttribute('aria-hidden', 'true');
    toggle.id = prefix + '-heading';
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-controls', prefix + '-body');
    if (featuredId) {
      header.id = prefix + '-title';
      header.textContent = 'Comece com esta cena';
      region.setAttribute('aria-labelledby', header.id);
    } else {
      toggle.append(headingText, count, chevron); header.append(toggle);
      region.setAttribute('aria-labelledby', toggle.id);
    }

    const body = element('div', 'rec-body'); body.id = prefix + '-body';
    const filters = element('div', 'rec-filters'); filters.hidden = true;
    const searchLabel = element('label', 'rec-field', 'Buscar clipe');
    const search = element('input'); search.type = 'search'; search.placeholder = 'Título, tema ou canal'; search.autocomplete = 'off';
    searchLabel.append(search);
    const topicLabel = element('label', 'rec-field', 'Tema');
    const topic = element('select'); topicLabel.append(topic);
    filters.append(searchLabel, topicLabel);
    const list = element('ul', 'rec-list'); list.id = prefix + '-list';
    const status = element('p', 'rec-status'); status.setAttribute('role', 'status');
    const more = button('rec-more'); more.setAttribute('aria-controls', list.id + ' ' + prefix + '-filters');
    filters.id = prefix + '-filters';
    more.hidden = true; count.hidden = true;
    body.append(filters, list, status, more); region.append(header, body);
    root.replaceChildren(region);
    const small = window.matchMedia('(max-width: 600px)');
    let items = [], expanded = false, picking = false;

    function refresh() {
      const limit = small.matches ? 3 : 4;
      const terms = fold(search.value).split(/\s+/).filter(Boolean);
      const filtered = expanded ? items.filter(item =>
        (!topic.value || topic.value === item.topic) &&
        terms.every(term => fold([item.title,item.topic,item.publisher,item.level,item.why].filter(Boolean).join(' ')).includes(term))
      ) : items.slice(0, limit);
      const rows = document.createDocumentFragment();
      filtered.forEach(item => {
        const row = element('li');
        const select = button('rec-choice'); select.disabled = picking;
        const icon = element('span', 'rec-play'); icon.setAttribute('aria-hidden', 'true');
        const text = element('span', 'rec-copy');
        const title = element('strong', '', item.title);
        const duration = durationLabel(item.end - item.start);
        const details = featuredId ? [item.publisher, 'Cena de ' + duration,
          item.cues.length + (item.cues.length === 1 ? ' fala' : ' falas'), 'Inglês e português'] :
          [item.publisher, item.topic, item.level, duration, item.captionCoverage === 'full' ? 'Legenda do vídeo' : 'Legenda do trecho'];
        const meta = element('small', '', details.filter(Boolean).join(' · '));
        text.append(title, meta);
        if (featuredId && root.dataset.featuredPoster) {
          const art = element('span','rec-art');
          const cover = element('img'); cover.alt = ''; cover.width = 320; cover.height = 180;
          cover.addEventListener('error', () => { cover.hidden = true; }, {once:true});
          cover.src = root.dataset.featuredPoster;
          art.append(cover,icon);
          text.append(element('span','rec-action','Selecionar esta cena'));
          select.append(art,text);
        } else select.append(icon,text);
        row.append(select); rows.append(row);
        select.addEventListener('click', async () => {
          if (picking) return;
          picking = true;
          list.querySelectorAll('button').forEach(control => { control.disabled = true; });
          try {
            await onChoose(item);
          } catch (error) {
            status.textContent = error?.message || 'Não foi possível abrir este clipe. Tente novamente.';
          } finally {
            picking = false;
            list.querySelectorAll('button').forEach(control => { control.disabled = false; });
          }
        });
      });
      list.replaceChildren(rows);
      filters.hidden = !expanded;
      more.hidden = !expanded && items.length <= limit;
      more.setAttribute('aria-expanded', String(expanded));
      more.textContent = expanded ? 'Ver menos clipes' : 'Ver todos os ' + items.length + ' clipes';
      status.textContent = !filtered.length ? 'Nenhum clipe corresponde à busca.' :
        expanded && (terms.length || topic.value) ? filtered.length + (filtered.length === 1 ? ' clipe encontrado.' : ' clipes encontrados.') : '';
    }

    toggle.addEventListener('click', () => {
      body.hidden = !body.hidden;
      toggle.setAttribute('aria-expanded', String(!body.hidden));
    });
    more.addEventListener('click', () => {
      expanded = !expanded;
      if (!expanded) { search.value = ''; topic.value = ''; }
      refresh();
      if (expanded) search.focus();
      else toggle.focus();
    });
    search.addEventListener('input', refresh);
    search.addEventListener('keydown', event => { if (event.key === 'Enter') event.preventDefault(); });
    topic.addEventListener('change', refresh);
    small.addEventListener('change', () => { if (!expanded && items.length) refresh(); });

    return {
      async load() {
        try {
          const data = await window.DuoClipCatalog.list();
          if (!Array.isArray(data)) throw new Error('manifest');
          items = data.filter(item => valid(item) && (!featuredId || item.id === featuredId));
          if (!items.length) throw new Error('empty');
          const all = element('option', '', 'Todos os temas'); all.value = ''; topic.append(all);
          [...new Set(items.map(item => item.topic))].sort((a,b) => a.localeCompare(b, 'pt-BR')).forEach(value => {
            const option = element('option', '', value); option.value = value; topic.append(option);
          });
          count.hidden = false; count.textContent = String(items.length);
          refresh();
        } catch {
          count.hidden = true; filters.hidden = true; list.hidden = true; more.hidden = true;
          status.textContent = 'Não foi possível carregar a recomendação. Você pode colar o link do vídeo acima.';
        }
      }
    };
  }

  function init({root, onChoose}) {
    if (!root || typeof onChoose !== 'function') throw new TypeError('Informe o contêiner e a ação de escolha.');
    if (!instances.has(root)) {
      const pending = create(root, onChoose).load();
      instances.set(root, pending);
    }
    return instances.get(root);
  }

  return {init};
})();
