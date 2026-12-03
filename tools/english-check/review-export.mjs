// Both the learner's copy and the teacher's returned copy work offline.
export function saveReviewFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function buildReviewFile({ items, objectiveScore, objectiveMax, student = {}, consultant = {} }) {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const clean = value => typeof value === 'string' ? value.trim().replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,200) : '';
  const phone = value => {
    const input = clean(value);
    if (!/^\+?[\d ().-]+$/.test(input)) return '';
    const digits = input.replace(/\D/g,'');
    return /^[1-9]\d{9,14}$/.test(digits) && (!digits.startsWith('55') || /^55[1-9]\d{9,10}$/.test(digits)) ? digits : '';
  };
  const studentName = clean(student?.name || student?.fullName);
  const consultantName = clean(consultant?.name);
  const learnerNumber = phone(student?.phone || student?.whatsapp);
  const advisorNumber = phone(consultant?.phone || consultant?.whatsapp);
  function audioData(blob) {
    // MIME data may come from an imported recording. Allow audio only.
    const mime = blob.type.split(';')[0].trim().toLowerCase();
    const allowed = ['audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/wav','audio/x-wav','audio/aac','audio/flac','audio/x-m4a','audio/3gpp'];
    if (!allowed.includes(mime)) throw new Error('Não foi possível incluir esta gravação. Use uma gravação de áudio compatível.');
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Não foi possível ler a gravação para a ficha.'));
      reader.onabort = () => reject(new Error('Leitura da gravação interrompida.'));
      reader.readAsDataURL(blob.slice(0, blob.size, mime));
    });
  }
  // This function is embedded in the standalone file. Keep it self-contained.
  function reviewer(save) {
    const $ = id => document.getElementById(id);
    const selects = [...document.querySelectorAll('.criterion select')];
    const phone = $('learner').dataset.phone || '';
    const labels = {met:'Atendido', practice:'Precisa praticar'};
    const destination = $('return-to-student');
    function complete() {
      return selects.every(select => Object.hasOwn(labels, select.value));
    }
    function compose() {
      const name = $('learner-name').textContent;
      const coach = $('consultant-name').textContent;
      const lines = ['English Check · Parecer', 'Aluno: ' + name, 'Consultor: ' + coach, $('objective-result').textContent, $('rubric-result').textContent];
      for (const item of document.querySelectorAll('article')) {
        lines.push('', item.querySelector('h2').textContent + ' — ' + item.querySelector('.type').textContent);
        const objective = item.querySelector('.objective-points');
        if (objective) lines.push(objective.textContent);
        for (const label of item.querySelectorAll('.criterion')) {
          lines.push('• ' + label.querySelector('span').textContent + ': ' + (labels[label.querySelector('select').value] || 'A avaliar'));
        }
        const comment = item.querySelector('textarea')?.value.trim();
        if (comment) lines.push('Comentário: ' + comment);
      }
      if ($('general-note').value.trim()) lines.push('', 'Comentário geral: ' + $('general-note').value.trim());
      return lines.join('\n');
    }
    function update() {
      const judged = selects.filter(select => Object.hasOwn(labels,select.value));
      $('rubric-result').textContent = selects.length
        ? judged.length + ' de ' + selects.length + ' critérios avaliados. ' + judged.filter(x=>x.value==='met').length + ' atendidos.'
        : 'Nenhuma resposta aberta entregue para revisão.';
      destination.hidden = true;
      destination.removeAttribute('href');
      if (!phone) { $('send-instructions').textContent='Baixe o parecer para devolver ao aluno pelo canal de sua escolha.'; return; }
      if (!complete()) { $('send-instructions').textContent='Avalie cada critério das respostas entregues para liberar o envio ao aluno.'; return; }
      const base = 'https://wa.me/' + phone + '?text=';
      const message = compose();
      const full = base + encodeURIComponent(message);
      const long = full.length > 4000;
      destination.href = long ? base + encodeURIComponent('Segue em anexo o seu parecer completo do Duo English Check.') : full;
      destination.textContent = long ? 'Abrir conversa para anexar o parecer' : 'Enviar parecer pelo WhatsApp';
      destination.hidden = false;
      $('send-instructions').textContent = long
        ? 'O parecer é longo. Baixe a cópia com parecer e anexe o arquivo à conversa no WhatsApp.'
        : 'O WhatsApp abre com seus critérios e comentários. Confira a mensagem e escolha enviar.';
    }
    document.addEventListener('change',update);
    document.addEventListener('input',update);
    update();
    $('save-review').addEventListener('click', () => {
      const copy = document.documentElement.cloneNode(true);
      const cloned = [...copy.querySelectorAll('.criterion select')];
      selects.forEach((select, i) => {
        for (const opt of cloned[i].options) opt.toggleAttribute('selected', opt.value === select.value);
      });
      const notes = [...document.querySelectorAll('textarea')];
      copy.querySelectorAll('textarea').forEach((note, i) => { note.textContent = notes[i].value; });
      copy.querySelector('#return-to-student').removeAttribute('href');
      copy.querySelector('#status').textContent = '';
      copy.querySelector('#review-title').textContent = complete() ? 'Parecer do professor' : 'Parecer em andamento';
      copy.querySelector('title').textContent = 'English Check · Parecer';
      const file = new File(['<!doctype html>\n',copy.outerHTML], 'English-Check-Parecer.html', {type:'text/html;charset=utf-8'});
      save(file);
      $('status').textContent='Cópia preparada com as marcações, os comentários e as respostas.';
    });
  }
  const safeScore = value => Number.isFinite(value) ? Math.max(0, value) : 0;
  const max = safeScore(objectiveMax);
  const score = Math.min(max, safeScore(objectiveScore));
  const labels = { objective: 'Questão objetiva', writing: 'Escrita', speaking: 'Fala' };
  const blocks = [];
  for (const [i, item] of items.entries()) {
    if (!Object.hasOwn(labels, item.type)) continue;
    const label = labels[item.type];
    const answer = typeof item.responseText === 'string' ? item.responseText.trim() : '';
    const hasAudio = item.type === 'speaking' && item.audio instanceof Blob && item.audio.size > 0;
    const delivered = item.type === 'speaking' ? hasAudio : Boolean(answer);
    const contents = [];
    if (hasAudio) {
      const src = await audioData(item.audio);
      contents.push('<audio controls preload="metadata" aria-label="Ouvir resposta oral" src="' + escape(src) + '"></audio>');
    }
    if (answer) contents.push('<p class="answer">' + escape(answer) + '</p>');
    if (!delivered) contents.push('<p class="muted">' + (item.type === 'speaking' ? 'Sem gravação entregue.' : 'Sem resposta entregue.') + '</p>');
    if (item.type === 'objective' && delivered && Number.isFinite(item.points)) {
      contents.push('<p class="objective-points">Pontos obtidos: <strong>' + safeScore(item.points) + '</strong></p>');
    }
    if (item.type !== 'objective' && delivered) {
      const defaults = ['A resposta atende ao que foi pedido.', item.type === 'speaking' ? 'A fala comunica a mensagem de forma compreensível.' : 'O texto comunica a mensagem de forma compreensível.'];
      contents.push('<fieldset><legend>Critérios do professor</legend>');
      for (let k = 0; k < 2; k++) {
        const criterion = String(item.criteria?.[k] ?? '').trim() || defaults[k];
        contents.push('<label class="criterion"><span>' + escape(criterion) + '</span><select><option value="">A avaliar</option><option value="met">Atendido</option><option value="practice">Precisa praticar</option></select></label>');
      }
      contents.push('</fieldset><label class="note">Comentário sobre esta resposta <span>(opcional)</span><textarea rows="2"></textarea></label>');
    }
    blocks.push('<article><p class="type">' + label + ' · ' + (delivered ? 'Entregue' : 'Pulada') + '</p><h2>' + escape(item.title || 'Questão ' + (i + 1)) + '</h2><p class="prompt">' + escape(item.prompt) + '</p>' + contents.join('') + '</article>');
  }
  const css = `
    *{box-sizing:border-box}body{margin:0;background:#f6f5f2;color:#17232c;font:1rem/1.55 system-ui,sans-serif}
    main{max-width:780px;margin:auto;padding:36px 20px 60px}header{border-top:5px solid #bc502c;padding-top:15px}
    h1,h2,h3,p{margin:0 0 .65em}h1{font-size:clamp(1.7rem,6vw,2.65rem);line-height:1.15}h2{font-size:1.2rem;line-height:1.35}
    .brand,.type{font-size:.84rem;font-weight:700;color:#814026;letter-spacing:.035em}
    .summary,article,.finish{margin:18px 0;padding:20px;background:#fff;border:1px solid #d9dfe0;border-radius:10px}
    .summary p:last-child,.finish p:last-child,article p:last-child{margin-bottom:0}
    .prompt,.answer{white-space:pre-wrap;overflow-wrap:anywhere}.answer{border-left:3px solid #b35432;padding:10px 14px;background:#f8f7f3}
    .muted,.note span{color:#52606a}audio{display:block;width:min(100%,440px);margin:12px 0}
    fieldset{margin:18px 0 12px;padding:12px 0 0;border:0;border-top:1px solid #d9dfe0}legend,.note{font-weight:650}
    .criterion{display:grid;grid-template-columns:1fr minmax(140px,175px);align-items:center;gap:10px;margin:8px 0}
    select,textarea,button{font:inherit;border-radius:6px}select,textarea{border:1px solid #a2acaf;padding:8px;color:inherit;background:white}
    textarea{display:block;width:100%;margin-top:6px;resize:vertical}.note{display:block}.note span{font-weight:400}
    button{margin:16px 0 8px;border:0;background:#9d4025;color:white;font-weight:700;padding:12px 19px;cursor:pointer}
    :focus-visible{outline:3px solid #c85c37;outline-offset:3px}[role=status]{color:#435540}
    [hidden]{display:none!important}header dl{margin:12px 0}header dt{font-size:.85rem;color:#53616b}header dd{margin:0 0 8px;overflow-wrap:anywhere}#return-to-student{display:inline-block;color:#81341e;font-weight:700;padding:9px 0}
    @media(max-width:520px){main{padding:22px 12px}.criterion{grid-template-columns:1fr}.summary,article,.finish{padding:15px}}
    @media print{body{background:white}main{padding:0}article{break-inside:avoid}button,#status{display:none}}
  `;
  const client = '(' + reviewer.toString() + ')(' + saveReviewFile.toString() + ');';
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>English Check · Ficha de revisão</title><style>${css}</style></head><body><main>
    <header><p class="brand">DUO TOOLS / ENGLISH CHECK</p><h1 id="review-title">Ficha de revisão</h1><p>Professor, ouça as gravações, leia as respostas e registre seu parecer. A revisão fica neste arquivo.</p>
    <dl><dt>Aluno</dt><dd id="learner" data-phone="${escape(learnerNumber)}"><strong id="learner-name">${escape(studentName || 'Nome não informado')}</strong> · WhatsApp: ${learnerNumber ? '+'+learnerNumber : 'não informado'}</dd>
    ${student?.goal ? '<dt>Objetivo</dt><dd>'+escape(clean(student.goal))+'</dd>' : ''}
    ${student?.timing ? '<dt>Quando quer começar</dt><dd>'+escape(clean(student.timing))+'</dd>' : ''}
    <dt>Consultor</dt><dd><strong id="consultant-name">${escape(consultantName || 'Não informado')}</strong>${consultant?.brand ? ' · '+escape(clean(consultant.brand)) : ''}${advisorNumber ? ' · WhatsApp: +'+advisorNumber : ''}</dd></dl></header>
    <section class="summary" aria-label="Resultados"><p id="objective-result"><strong>Questões objetivas</strong> · ${score} de ${max} pontos</p><p><strong>Fala e escrita</strong> · <span id="rubric-result" aria-live="polite"></span></p></section>
    ${blocks.join('\n')}<section class="finish"><h2>Devolutiva ao aluno</h2><label class="note">Comentário geral <span>(opcional)</span><textarea rows="4" id="general-note"></textarea></label><button type="button" id="save-review">Baixar cópia com parecer</button><p>O download inclui as respostas, os áudios e suas observações. Escolha como devolver a cópia ao aluno.</p><p id="send-instructions"></p><a id="return-to-student" hidden target="_blank" rel="noopener noreferrer">Enviar parecer pelo WhatsApp</a><p role="status" id="status"></p></section>
    </main><script>${client}</${'script'}></body></html>`;
  const baseName = studentName.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,54);
  const filename = baseName ? 'English-Check-Revisao-'+baseName+'.html' : 'English-Check-Revisao.html';
  return new File([html], filename, {type:'text/html;charset=utf-8'});
}

export async function downloadReview(input) {
  saveReviewFile(await buildReviewFile(input));
}
