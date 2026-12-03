import { GOALS, TIMINGS, DUO_WHATSAPP, decodeConfig, validateConfig, buildShareUrl, buildWhatsAppUrl } from './core.mjs';
import { QUESTIONS, scoreAssessment, buildSummary } from './assessment.mjs';
import { createQuestionMedia } from './media.mjs';
import { buildReviewFile, saveReviewFile, downloadReview } from './review-export.mjs';
import { buildHandoffDraft } from './handoff.mjs';

const $ = id => document.getElementById(id);
const media = createQuestionMedia();
const modes = ['Escuta', 'Leitura', 'Fala', 'Escrita', 'Escuta e fala'];
const state = { screen: 'intro', index: 0, answers: {}, drafts: {}, goal: '', timing: '', config: decodeConfig(location.hash) };
let dialogOpener = null;
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function focus(id) { requestAnimationFrame(() => $(id)?.focus({ preventScroll:true })); }
function showScreen(screen) {
  if (state.screen === 'result') clearPrepared();
  media.leave();
  state.screen = screen;
  for (const name of ['intro','question','result']) $(name + '-screen').hidden = name !== screen;
  if (screen === 'question') renderQuestion();
  if (screen === 'result') renderResult();
  focus({ intro:'intro-title',question:'question-title',result:'result-title' }[screen]);
  $('main').scrollIntoView({block:'start'});
}
function showBrand() {
  const config = state.config;
  $('representative').hidden = !config;
  $('rep-photo').hidden = true;
  $('rep-photo').removeAttribute('src');
  $('rep-initials').hidden = false;
  if (config) {
    $('rep-brand').textContent = config.brand || config.name;
    $('rep-name').textContent = config.brand ? `Com ${config.name}` : 'Seu contato para conversar sobre cursos de inglês';
    $('rep-initials').textContent = config.name.split(' ').filter(Boolean).slice(0, 2).map(part => [...part][0]).join('').toUpperCase();
    if (config.photo) {
      $('rep-photo').onload = () => { $('rep-photo').hidden = false; $('rep-initials').hidden = true; };
      $('rep-photo').onerror = () => { $('rep-photo').hidden = true; $('rep-initials').hidden = false; };
      $('rep-photo').src = config.photo;
    }
  }
  if (state.screen === 'result') { $('handoff-consent').checked=false; refreshRecipient(); }
}

function errorMessage(message) {
  const err = $('question-error');
  err.textContent = message;
  err.hidden = false;
  err.scrollIntoView({ block:'nearest' });
}
function availableToNavigate() {
  if (!media.isRecording()) return true;
  errorMessage('Pare a gravação antes de mudar de situação.');
  return false;
}
function objectiveFields(q, response, locked) {
  const wrapper = $('options');
  for (const part of q.parts) {
    const group = node('fieldset', 'part');
    group.append(node('legend', '', part.label));
    part.options.forEach((option, index) => {
      const label = node('label','option');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = part.id;
      radio.value = option.id;
      radio.checked = response[part.id] === option.id;
      radio.disabled = locked;
      radio.addEventListener('change', () => {
        state.drafts[q.id] = { ...state.drafts[q.id], [part.id]:option.id };
        $('question-error').hidden = true;
      });
      const letter = node('span','option-letter',String.fromCharCode(65+index));
      letter.setAttribute('aria-hidden','true');
      const copy = node('span','option-text',option.text);
      if (locked && (option.id === part.correct || radio.checked)) {
        const right = option.id === part.correct;
        label.classList.add(right ? 'correct' : 'incorrect');
        copy.append(node('span','option-state',right ? 'Correta' : 'Sua escolha'));
      }
      label.append(radio,letter,copy);
      group.append(label);
    });
    wrapper.append(group);
  }
}

function renderQuestion() {
  media.leave();
  const q = QUESTIONS[state.index];
  const saved = state.answers[q.id];
  const locked = Boolean(saved);
  const response = saved || state.drafts[q.id] || {};
  $('scene-kind').textContent = modes[state.index];
  $('skill-label').textContent = q.title;
  $('question-title').textContent = q.prompt;
  $('progress-label').textContent = 'Situação ' + (state.index + 1) + ' de ' + QUESTIONS.length;
  for (const scene of $('activity-scene').querySelectorAll('[data-scene]')) scene.hidden = scene.dataset.scene !== q.id;
  [...$('progress-bars').children].forEach((bar,i) => { bar.className=i===state.index?'current':state.answers[QUESTIONS[i].id]?'done':''; });
  $('reading-message').hidden = q.type !== 'reading';
  $('reading-message').textContent = q.type === 'reading' ? q.stimulus : '';
  $('question-media').replaceChildren();
  if (['listening','speaking','interaction'].includes(q.type)) {
    media.show($('question-media'),q.id,{stimulus:state.index+1,record:q.type!=='listening',readonly:locked,label:q.title,
      onChange:() => { $('question-error').hidden = true; }});
  }
  $('options').replaceChildren();
  objectiveFields(q,response,locked);
  $('writing-block').hidden = q.type !== 'writing';
  $('written').readOnly = locked;
  $('written').value = response.text || '';
  $('question-error').hidden = true;
  $('answer-feedback').hidden = !locked;
  $('previous').textContent = state.index === 0 ? 'Voltar ao início' : 'Voltar';
  $('confirm-answer').hidden = locked && Boolean(q.parts.length);
  $('confirm-answer').textContent = locked ? 'Alterar resposta' : q.parts.length ? 'Conferir resposta' : 'Confirmar resposta';
  $('skip-answer').hidden = locked || Boolean(q.parts.length);
  $('next').hidden = !locked;
  $('next').textContent = state.index === QUESTIONS.length-1 ? 'Ver meu resultado' : 'Próxima situação';
  if (!locked) return;
  const scored = scoreAssessment(state.answers).objectives.find(item=>item.id===q.id);
  $('feedback-title').textContent = scored ? scored.score+' de '+scored.max+' itens corretos' : saved.status==='skipped' ? 'Resposta pulada' : 'Resposta registrada';
  $('feedback-copy').textContent = scored ? scored.parts.map(part=>part.explanation).join(' ') :
    saved.status==='skipped' ? 'Esta produção fica sem avaliação. Você pode voltar e responder.' : 'Esta produção estará na sua ficha para revisão por um professor.';
  $('answer-feedback').classList.toggle('needs-review',Boolean(scored && scored.score<scored.max));
}
function checkAnswer() {
  if (!availableToNavigate()) return;
  const q = QUESTIONS[state.index];
  if (state.answers[q.id]) {
    if (!q.parts.length) {
      state.drafts[q.id] = { ...state.answers[q.id] };
      delete state.answers[q.id];
      renderQuestion();
    }
    return;
  }
  if (q.parts.length) {
    const selections = {};
    for (const part of q.parts) {
      const checked = $('options').querySelector('input[name="'+part.id+'"]:checked');
      if (!checked) {
        $('options').querySelector('input[name="'+part.id+'"]')?.focus();
        errorMessage('Falta escolher uma opção em “'+part.label+'”');
        return;
      }
      selections[part.id]=checked.value;
    }
    state.answers[q.id]=selections;
  } else if (q.type==='writing') {
    const text = $('written').value.trim();
    if (!text) { $('written').focus(); errorMessage('Escreva sua mensagem ou escolha pular esta resposta.'); return; }
    state.answers[q.id]={status:'submitted',text};
  } else {
    if (!media.getRecording(q.id)) { errorMessage('Grave ou anexe um áudio, ou escolha pular esta resposta.'); return; }
    state.answers[q.id]={status:'submitted'};
  }
  renderQuestion();
  $('feedback-title').focus({preventScroll:true});
  $('answer-feedback').scrollIntoView({block:'nearest'});
}
function nextQuestion() {
  if (!availableToNavigate()) return;
  if (state.index < QUESTIONS.length-1) state.index++;
  else {
    const missing=QUESTIONS.findIndex(q=>!state.answers[q.id]);
    if(missing<0){showScreen('result');return;}
    state.index=missing;
  }
  showScreen('question');
}
function renderResult() {
  const report = scoreAssessment(state.answers);
  $('result-title').replaceChildren(node('strong','score-numerator',report.score),node('span','score-denominator',' / '+report.max),node('span','score-caption','pontos em compreensão'));
  [...$('score-track').children].forEach((mark,i)=>mark.classList.toggle('hit',i<report.score));
  $('result-copy').textContent = 'Escuta: '+report.objectives[0].score+'/2. Leitura: '+report.objectives[1].score+'/2.';
  $('result-note').textContent = report.submitted+' de 3 produções registradas para revisão. Esta amostra descreve seu desempenho nas situações do desafio.';
  const review=$('result-review');review.replaceChildren();
  QUESTIONS.forEach((q,i)=>{
    const obj=report.objectives.find(r=>r.id===q.id);
    const submitted=state.answers[q.id]?.status==='submitted';
    const item=node('details','review-item');
    const summary=node('summary','');
    summary.append(node('span','review-label',q.title),node('span','review-state'+((obj?obj.score<obj.max:!submitted)?' revisit':''),obj?obj.score+'/2':submitted?'A revisar':'Pulada'));
    const body=node('div','review-body');
    if(obj) {
      for (const part of obj.parts) body.append(node('p','',part.label+' '+part.selectedText+'. '+part.explanation));
    } else {
      body.append(node('p','',submitted?'Critérios para o professor: '+q.rubric.join(' '):'Sem amostra para avaliar.'));
      if(submitted && q.type==='writing')body.append(node('p','',state.answers[q.id].text));
    }
    const revisit=node('button','text-button','Abrir situação');
    revisit.type='button';revisit.addEventListener('click',()=>{state.index=i;showScreen('question');});
    body.append(revisit);item.append(summary,body);review.append(item);
  });
  $('goal').value=state.goal; $('timing').value=state.timing;
  $('download-status').textContent='';
  refreshRecipient();
}
function reviewItems(report) {
  return QUESTIONS.map(q=>{
    const obj=report.objectives.find(r=>r.id===q.id);
    const answer=state.answers[q.id];
    return {title:q.title,prompt:q.prompt,criteria:obj?obj.parts.map(p=>p.label):q.rubric,
      type:obj?'objective':q.type==='writing'?'writing':'speaking',points:obj?.score,
      responseText:obj?obj.parts.map(p=>p.label+' '+p.selectedText+' ('+(p.isCorrect?'correta':'rever')+')').join('\n'):answer?.text||'',
      audio:answer?.status==='submitted'&&q.type!=='writing'?media.getRecording(q.id):undefined};
  });
}
$('download-review').addEventListener('click',async()=>{
  const button=$('download-review');button.disabled=true;
  try {
    const report=scoreAssessment(state.answers);
    await downloadReview({items:reviewItems(report),objectiveScore:report.score,objectiveMax:report.max});
    $('download-status').textContent='Ficha preparada. Você pode encaminhar o arquivo baixado ao professor.';
  } catch { $('download-status').textContent='Não foi possível baixar a ficha. Tente abrir o desafio diretamente no navegador e permita downloads.'; }
  finally {button.disabled=false;}
});
$('written').addEventListener('input',()=>{const q=QUESTIONS[state.index];state.drafts[q.id]={text:$('written').value};$('question-error').hidden=true;});
$('start').addEventListener('click',()=>{
  const first=QUESTIONS.findIndex(q=>!state.answers[q.id]);state.index=Math.max(0,first);showScreen('question');
});
$('confirm-answer').addEventListener('click',checkAnswer);
$('options').addEventListener('keydown',event=>{if(event.key==='Enter' && event.target.matches('input')){event.preventDefault();checkAnswer();}});
$('skip-answer').addEventListener('click',()=>{
  if(!availableToNavigate()) return;
  const q=QUESTIONS[state.index];
  if(q.parts.length || state.answers[q.id]) return;
  if (q.type !== 'writing') media.removeRecording(q.id);
  delete state.drafts[q.id];
  state.answers[q.id]={status:'skipped'};
  nextQuestion();
});
$('previous').addEventListener('click',()=>{
  if(!availableToNavigate())return;
  if(!state.index)showScreen('intro');else {state.index--;showScreen('question');}
});
$('next').addEventListener('click',nextQuestion);
let prepared = null;
let preparationVersion = 0;

function clearPrepared() {
  preparationVersion++;
  prepared = null;
  $('handoff-ready').hidden = true;
  $('open-handoff-whatsapp').removeAttribute('href');
  $('handoff-message').value = '';
  $('handoff-return').textContent = '';
  $('handoff-status').textContent = '';
  $('handoff-error').textContent = '';
  $('handoff-error').hidden = true;
  $('prepare-handoff').disabled = false;
  for (const field of $('handoff-form').querySelectorAll('[aria-invalid="true"]')) field.removeAttribute('aria-invalid');
}

function refreshRecipient() {
  clearPrepared();
  const profile = state.config;
  $('consultant-phone-field').hidden = Boolean(profile);
  $('handoff-recipient').textContent = profile
    ? 'Consultor: ' + profile.name + (profile.brand ? ' · ' + profile.brand : '') + ' · +' + profile.phone
    : 'Nesta demonstração, informe o WhatsApp do consultor ou escolha o contato ao compartilhar.';
}

const fieldIds = {name:'student-name',phone:'student-phone',consultantPhone:'consultant-phone',consent:'handoff-consent'};

function showRegistrationError(message, field) {
  const el = $('handoff-error');
  el.textContent = message;
  el.hidden = false;
  if (fieldIds[field]) {
    const input = $(fieldIds[field]);
    input.setAttribute('aria-invalid','true');
    input.focus();
  }
}

async function prepareHandoff() {
  clearPrepared();
  const version = preparationVersion;
  const draft = buildHandoffDraft({
    registration: { name:$('student-name').value, phone:$('student-phone').value, consultantPhone:$('consultant-phone').value, consent:$('handoff-consent').checked },
    config:state.config, answers:state.answers, goal:$('goal').value, timing:$('timing').value
  });
  if (draft.error) { showRegistrationError(draft.error,draft.field); return; }
  const button = $('prepare-handoff');
  button.disabled = true;
  try {
    const report = scoreAssessment(state.answers);
    const file = await buildReviewFile({items:reviewItems(report), objectiveScore:report.score, objectiveMax:report.max, student:{...draft.student, goal:state.goal, timing:state.timing}, consultant:draft.consultant});
    if (version !== preparationVersion || state.screen !== 'result') return;
    prepared = { file, draft, downloadStarted:false };
    $('handoff-message').value = draft.text;
    $('open-handoff-whatsapp').href = draft.url;
    $('handoff-return').textContent = 'Devolutiva para ' + draft.student.name + ' no WhatsApp +' + draft.student.phone + '.';
    let shareAvailable = false;
    try { shareAvailable = typeof navigator.share === 'function' && navigator.canShare?.({files:[file]}) === true; } catch { /* Use the download option on restricted browsers. */ }
    $('share-file').hidden = !shareAvailable;
    $('handoff-ready').hidden = false;
    $('handoff-ready-title').focus({preventScroll:true});
    $('handoff-ready').scrollIntoView({block:'start'});
  } catch {
    if (version === preparationVersion) showRegistrationError('Não foi possível preparar a ficha com as respostas. Tente novamente. Se anexou um áudio, confira se ele abre na atividade.');
  } finally {
    if (version === preparationVersion) button.disabled = false;
  }
}

$('go-handoff').addEventListener('click',()=>{
  $('handoff-form').scrollIntoView({block:'start'});
  $('student-name').focus({preventScroll:true});
});
$('prepare-handoff').addEventListener('click',prepareHandoff);
$('handoff-form').addEventListener('submit',event=>{event.preventDefault();prepareHandoff();});
$('handoff-form').addEventListener('keydown',event=>{
  if (event.key==='Enter' && ['text','tel'].includes(event.target.type)) {
    event.preventDefault();prepareHandoff();
  }
});
function registrationChanged() {
  state.goal=$('goal').value; state.timing=$('timing').value;
  clearPrepared();
}
$('handoff-form').addEventListener('input',registrationChanged);
$('handoff-form').addEventListener('change',registrationChanged);
$('share-file').addEventListener('click',async()=>{
  if(!prepared) return;
  const current=prepared;
  try {
    await navigator.share({files:[current.file], title:'Duo English Check · ficha para avaliação'});
    if (current===prepared) $('handoff-status').textContent='Compartilhamento encerrado. Confira a conversa com o consultor para verificar a entrega.';
  } catch (error) {
    if(current===prepared) $('handoff-status').textContent=error?.name==='AbortError' ? 'Compartilhamento cancelado. Sua ficha continua disponível.' : 'Este aplicativo não aceitou a ficha. Use a opção de baixar e anexe o arquivo como documento.';
  }
});
function downloadPrepared() {
  if (!prepared) return false;
  try {
    saveReviewFile(prepared.file);
    prepared.downloadStarted=true;
    $('handoff-status').textContent='Download solicitado. Anexe a ficha HTML como documento na conversa com o consultor.';
    return true;
  } catch {
    $('handoff-status').textContent='O navegador bloqueou o download. Abra o desafio diretamente no navegador ou copie a mensagem.';
    return false;
  }
}
$('download-handoff').addEventListener('click',downloadPrepared);
$('open-handoff-whatsapp').addEventListener('click',event=>{
  if(!prepared) {event.preventDefault();return;}
  if(!prepared.downloadStarted) downloadPrepared();
});
$('copy-handoff').addEventListener('click',()=>copyField($('handoff-message'),$('handoff-status'),'Mensagem copiada. Anexe a ficha para incluir as gravações.'));
$('copy-preliminary').addEventListener('click',async()=>{
  const field=document.createElement('textarea');
  field.setAttribute('aria-label','Resultado preliminar');
  field.readOnly=true;field.value=buildSummary(state.answers,state.goal,state.timing,state.config?.name||'');
  $('download-status').before(field);
  const copied=await copyField(field,$('download-status'),'Resultado preliminar copiado.');
  if(copied)field.remove();
  else field.addEventListener('blur',()=>field.remove(),{once:true});
});

async function copyField(field, status, success) {
  let copied = false;
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(field.value); copied = true; }
  } catch { /* The selected field below remains a manual copy path. */ }
  if (!copied) {
    const disclosure = field.closest('details');
    if (disclosure) disclosure.open = true;
    field.focus(); field.select();
    try { copied = document.execCommand('copy'); } catch { /* Manual selection is kept. */ }
  }
  status.textContent = copied ? success : 'Selecione o texto e use a opção Copiar do seu navegador.';
  return copied;
}

function publicBase() {
  if (location.protocol === 'http:' || location.protocol === 'https:' || location.protocol === 'file:') return location.href;
  return document.querySelector('link[rel=canonical]').href;
}
function replaceFragment(hash) {
  try {
    const current=new URL(location.href); current.hash=hash;
    history.replaceState(null,'',current.href);
  } catch { /* The active local profile remains usable in an isolated preview. */ }
}
function openConfig(opener) {
  dialogOpener = opener;
  const config = state.config;
  $('config-name').value = config?.name || '';
  $('config-brand').value = config?.brand || '';
  $('config-phone').value = config?.phone || '';
  $('config-photo').value = config?.photo || '';
  $('config-error').hidden = true;
  $('share-status').textContent = '';
  $('share-output').hidden = !config;
  if (config) $('share-url').value = buildShareUrl(publicBase(), config);
  $('config-dialog').showModal();
  $('config-name').focus();
}

$('review-answers').addEventListener('click', () => { state.index = 0; showScreen('question'); });
$('restart').addEventListener('click', () => $('restart-dialog').showModal());
$('cancel-restart').addEventListener('click', () => $('restart-dialog').close());
$('confirm-restart').addEventListener('click', () => {
  $('restart-dialog').close();
  media.reset(); state.answers = {}; state.drafts = {}; state.index = 0; state.goal = ''; state.timing = '';
  $('handoff-form').reset(); clearPrepared(); showScreen('intro');
});
$('restart-dialog').addEventListener('close', () => { if (state.screen === 'result') $('restart').focus(); });
$('open-config').addEventListener('click', () => openConfig($('open-config')));
$('close-config').addEventListener('click', () => $('config-dialog').close());
$('config-dialog').addEventListener('close', () => { if (dialogOpener && !dialogOpener.hidden) dialogOpener.focus(); });
$('config-form').addEventListener('keydown', event => {
  if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
    event.preventDefault(); $('generate-link').click();
  }
});
$('generate-link').addEventListener('click', () => {
  const raw = { name: $('config-name').value, brand: $('config-brand').value, phone: $('config-phone').value, photo: $('config-photo').value };
  const { config, error } = validateConfig(raw);
  $('config-error').hidden = !error;
  $('config-error').textContent = error;
  if (!config) return;
  const link = buildShareUrl(publicBase(), config);
  state.config = config;
  replaceFragment(new URL(link).hash);
  $('config-warning').hidden = true;
  showBrand();
  $('share-url').value = link;
  if (location.protocol === 'file:') $('share-output').querySelector('.field-help').textContent = 'Este link abre o arquivo neste computador. Para enviar a outra pessoa, gere o link na versão publicada do Duo Tools.';
  $('share-output').hidden = false;
  $('share-status').textContent = 'Link pronto. Sua identificação já aparece nesta página.';
  $('copy-link').focus();
});
$('copy-link').addEventListener('click', () => copyField($('share-url'), $('share-status'), 'Link copiado. Ele não contém respostas de alunos.'));
$('reset-brand').addEventListener('click', () => {
  state.config = null;
  replaceFragment('');
  $('config-warning').hidden = true;
  showBrand();
  $('config-dialog').close();
});
window.addEventListener('hashchange', () => {
  state.config = decodeConfig(location.hash);
  $('config-warning').hidden = !location.hash.includes('config=') || Boolean(state.config);
  showBrand();
});

for (const [id, values] of [['goal', GOALS], ['timing', TIMINGS]]) {
  for (const value of values) { const option = node('option', '', value); option.value = value; $(id).append(option); }
}
$('config-warning').hidden = !location.hash.includes('config=') || Boolean(state.config);
$('duo-enquiry').href = buildWhatsAppUrl(DUO_WHATSAPP, 'Olá! Quero conhecer uma versão do Duo English Check com minha marca para apoiar minha captação de alunos.');
showBrand();
