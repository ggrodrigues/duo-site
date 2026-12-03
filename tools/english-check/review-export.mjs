// Both the learner's copy and the teacher's returned copy work offline.
export async function downloadReview({ items, objectiveScore, objectiveMax }) {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const saveFile = (html, name) => {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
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
  function reviewer(saveFile) {
    const selects = [...document.querySelectorAll('.criterion select')];
    const result = document.getElementById('rubric-result');
    function update() {
      const judged = selects.filter(select => select.value);
      const met = judged.filter(select => select.value === 'met').length;
      result.textContent = selects.length
        ? judged.length + ' de ' + selects.length + ' critérios avaliados. ' + met + ' atendidos.'
        : 'Nenhuma resposta aberta entregue para revisão.';
    }
    selects.forEach(select => select.addEventListener('change', update));
    update();
    document.getElementById('save-review').addEventListener('click', () => {
      const copy = document.documentElement.cloneNode(true);
      const clonedSelects = [...copy.querySelectorAll('.criterion select')];
      selects.forEach((select, i) => {
        for (const option of clonedSelects[i].options) {
          option.toggleAttribute('selected', option.value === select.value);
        }
      });
      const notes = [...document.querySelectorAll('textarea')];
      copy.querySelectorAll('textarea').forEach((note, i) => {
        // Persist the live value as text when producing the teacher's copy.
        note.textContent = notes[i].value;
      });
      copy.querySelector('#status').textContent = '';
      copy.querySelector('#review-title').textContent = 'Parecer do professor';
      copy.querySelector('title').textContent = 'English Check · Parecer do professor';
      saveFile('<!doctype html>\n' + copy.outerHTML, 'English-Check-Parecer.html');
      document.getElementById('status').textContent = 'Cópia preparada. Entregue o arquivo ao aluno pelo canal que você escolher.';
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
      contents.push('<p>Pontos obtidos: <strong>' + safeScore(item.points) + '</strong></p>');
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
    @media(max-width:520px){main{padding:22px 12px}.criterion{grid-template-columns:1fr}.summary,article,.finish{padding:15px}}
    @media print{body{background:white}main{padding:0}article{break-inside:avoid}button,#status{display:none}}
  `;
  const client = '(' + reviewer.toString() + ')(' + saveFile.toString() + ');';
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>English Check · Ficha de revisão</title><style>${css}</style></head><body><main>
    <header><p class="brand">DUO TOOLS / ENGLISH CHECK</p><h1 id="review-title">Ficha de revisão</h1><p>Professor, ouça as gravações, leia as respostas e registre seu parecer. A revisão fica neste arquivo.</p></header>
    <section class="summary" aria-label="Resultados"><p><strong>Questões objetivas</strong> · ${score} de ${max} pontos</p><p><strong>Fala e escrita</strong> · <span id="rubric-result" aria-live="polite"></span></p></section>
    ${blocks.join('\n')}<section class="finish"><h2>Devolutiva ao aluno</h2><label class="note">Comentário geral <span>(opcional)</span><textarea rows="4"></textarea></label><button type="button" id="save-review">Baixar cópia com parecer</button><p>O download inclui as respostas, os áudios e suas observações. Escolha como devolver a cópia ao aluno.</p><p role="status" id="status"></p></section>
    </main><script>${client}</${'script'}></body></html>`;
  saveFile(html, 'English-Check-Revisao.html');
}
