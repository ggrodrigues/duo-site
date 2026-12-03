import {
  QUESTIONS, GOALS, TIMINGS, DUO_WHATSAPP,
  cleanText, decodeConfig, validateConfig, buildShareUrl, emptyAnswers,
  recordAnswer, scoreAnswers, isComplete, buildSummary, buildWhatsAppUrl
} from './core.mjs';

const $ = id => document.getElementById(id);
const state = { screen: 'intro', index: 0, answers: emptyAnswers(), goal: '', timing: '', config: decodeConfig(location.hash) };
let dialogOpener = null;

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function focus(id) {
  requestAnimationFrame(() => $(id)?.focus({ preventScroll: true }));
}

function showScreen(screen) {
  state.screen = screen;
  for (const name of ['intro', 'question', 'result']) $(`${name}-screen`).hidden = name !== screen;
  if (screen === 'question') renderQuestion();
  if (screen === 'result') renderResult();
  const target = { intro: 'intro-title', question: 'question-title', result: 'result-title' }[screen];
  focus(target);
  $('main').scrollIntoView({ block: 'start', behavior: 'auto' });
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
  if (state.screen === 'result') updateSummary();
}

function renderQuestion() {
  const q = QUESTIONS[state.index];
  const confirmed = Object.hasOwn(state.answers, q.id);
  const savedAnswer = confirmed ? state.answers[q.id] : '';
  $('progress-label').textContent = `Situação ${state.index + 1} de ${QUESTIONS.length}`;
  const scenes = {
    clarification: ['Reunião', 'A chamada'],
    introduction: ['Apresentação', 'Primeiro dia'],
    scheduling: ['Agenda', 'O convite']
  };
  const [kind, title] = scenes[q.id];
  $('scene-kind').textContent = kind;
  $('skill-label').textContent = title;
  for (const scene of $('activity-scene').querySelectorAll('[data-scene]')) {
    scene.hidden = scene.dataset.scene !== q.id;
  }
  $('question-title').textContent = q.prompt;
  [...$('progress-bars').children].forEach((bar, index) => {
    bar.className = index === state.index ? 'current' : Object.hasOwn(state.answers, QUESTIONS[index].id) ? 'done' : '';
  });
  const options = $('options');
  options.replaceChildren();
  q.options.forEach((option, index) => {
    const label = node('label', 'option');
    const input = document.createElement('input');
    input.type = 'radio'; input.name = 'answer'; input.value = option.id;
    input.checked = savedAnswer === option.id;
    input.disabled = confirmed;
    input.addEventListener('change', () => {
      $('question-error').hidden = true;
    });
    const copy = node('span', 'option-text', option.text);
    copy.lang = 'en';
    if (confirmed && option.id === q.correctOptionId) {
      label.classList.add('correct');
      const badge = node('span', 'option-state', 'Frase adequada à situação'); badge.lang = 'pt-BR'; copy.append(badge);
    }
    if (confirmed && savedAnswer === option.id && option.id !== q.correctOptionId) {
      label.classList.add('incorrect');
      const badge = node('span', 'option-state', 'Sua escolha · outra intenção'); badge.lang = 'pt-BR'; copy.append(badge);
    }
    const letter = node('span', 'option-letter', String.fromCharCode(65 + index));
    letter.setAttribute('aria-hidden', 'true');
    label.append(input, letter, copy);
    options.append(label);
  });
  $('question-error').hidden = true;
  $('confirm-answer').hidden = confirmed;
  $('next').hidden = !confirmed;
  $('next').textContent = state.index === QUESTIONS.length - 1 ? 'Ver meu resultado' : 'Próxima situação';
  $('previous').textContent = state.index === 0 ? 'Voltar ao início' : 'Situação anterior';
  $('answer-feedback').hidden = !confirmed;
  if (confirmed) {
    const correct = state.answers[q.id] === q.correctOptionId;
    $('answer-feedback').classList.toggle('needs-review', !correct);
    $('feedback-title').textContent = correct ? 'Isso mesmo!' : 'Vamos conferir o sentido da frase';
    $('feedback-copy').textContent = q.explanation;
  }
}

function renderResult() {
  if (!isComplete(state.answers)) {
    state.index = QUESTIONS.findIndex(q => !Object.hasOwn(state.answers, q.id));
    showScreen('question');
    return;
  }
  const score = scoreAnswers(state.answers);
  $('result-title').replaceChildren(
    node('strong', 'score-numerator', String(score)),
    node('span', 'score-denominator', ' de ' + QUESTIONS.length),
    node('span', 'score-caption', 'situações corretas')
  );
  [...$('score-track').children].forEach((mark, index) => mark.classList.toggle('hit', index < score));
  $('result-copy').textContent = [
    'Abra cada situação para descobrir a expressão e praticar de novo.',
    'Você reconheceu uma expressão. Revise as outras duas para ampliar seu repertório.',
    'Você reconheceu duas expressões. Abra a situação que faltou para praticá-la.',
    'Você reconheceu as três expressões. Experimente usá-las na próxima conversa.'
  ][score];
  $('result-note').textContent = 'A pontuação vale para as três situações deste desafio.';
  const review = $('result-review'); review.replaceChildren();
  QUESTIONS.forEach(q => {
    const item = node('details', 'review-item');
    const summary = node('summary', '');
    const title = node('span', 'review-label', q.skill);
    const correct = state.answers[q.id] === q.correctOptionId;
    const status = node('span', `review-state${correct ? '' : ' revisit'}`, correct ? 'Acertou' : 'Revisar');
    summary.append(title, status);
    const body = node('div', 'review-body');
    const selected = q.options.find(option => option.id === state.answers[q.id]);
    const appropriate = q.options.find(option => option.id === q.correctOptionId);
    const choice = node('p', '', `Sua escolha: ${selected.text}`);
    const answer = node('p', 'correct-phrase', `Frase adequada: ${appropriate.text}`);
    body.append(choice, answer, node('p', '', q.explanation)); item.append(summary, body); review.append(item);
  });
  $('goal').value = state.goal; $('timing').value = state.timing;
  $('copy-status').textContent = '';
  updateSummary();
}

function updateSummary() {
  const text = buildSummary(state.answers, state.goal, state.timing, state.config?.name || '');
  $('summary').value = text;
  const contact = $('send-whatsapp');
  contact.hidden = !state.config;
  if (state.config) {
    contact.href = buildWhatsAppUrl(state.config.phone, text);
    contact.textContent = `Conversar com ${state.config.name.split(' ')[0]}`;
    $('contact-helper').textContent = 'Abriremos o WhatsApp com este resumo. Você pode revisar, editar e enviar, se quiser.';
  } else {
    contact.removeAttribute('href');
    $('contact-helper').textContent = 'Esta é uma demonstração. Copie o resumo e compartilhe com seu professor ou consultor, se quiser.';
  }
}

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
  if (config) $('share-url').value = buildShareUrl(location.href, config);
  $('config-dialog').showModal();
  $('config-name').focus();
}

$('start').addEventListener('click', () => {
  const unanswered = QUESTIONS.findIndex(q => !Object.hasOwn(state.answers, q.id));
  state.index = unanswered < 0 ? 0 : unanswered;
  showScreen('question');
});
function checkAnswer() {
  const q = QUESTIONS[state.index];
  if (Object.hasOwn(state.answers, q.id)) return;
  const choice = $('options').querySelector('input[name="answer"]:checked');
  if (!choice) {
    $('question-error').hidden = false;
    $('options').querySelector('input')?.focus();
    $('question-error').scrollIntoView({ block: 'nearest' });
    return;
  }
  state.answers = recordAnswer(state.answers, q.id, choice.value);
  renderQuestion();
  $('feedback-title').focus({ preventScroll: true });
  $('answer-feedback').scrollIntoView({ block: 'nearest' });
}

$('confirm-answer').addEventListener('click', checkAnswer);
$('options').addEventListener('keydown', event => {
  if (event.key === 'Enter' && event.target.matches('input[type="radio"]')) {
    event.preventDefault();
    checkAnswer();
  }
});
$('previous').addEventListener('click', () => {
  if (state.index === 0) showScreen('intro');
  else { state.index -= 1; renderQuestion(); focus('question-title'); }
});
$('next').addEventListener('click', () => {
  if (!Object.hasOwn(state.answers, QUESTIONS[state.index].id)) return;
  if (state.index === QUESTIONS.length - 1) { if (isComplete(state.answers)) showScreen('result'); }
  else { state.index += 1; renderQuestion(); focus('question-title'); }
});
$('review-answers').addEventListener('click', () => { state.index = 0; showScreen('question'); });
$('goal').addEventListener('change', event => { state.goal = event.target.value; $('copy-status').textContent = ''; updateSummary(); });
$('timing').addEventListener('change', event => { state.timing = event.target.value; $('copy-status').textContent = ''; updateSummary(); });
$('copy-summary').addEventListener('click', () => copyField($('summary'), $('copy-status'), 'Resumo copiado. Você escolhe com quem compartilhar.'));
$('send-whatsapp').addEventListener('click', event => {
  if (!state.config) { event.preventDefault(); return; }
  if (!state.goal || !state.timing) {
    event.preventDefault();
    $('copy-status').textContent = 'Escolha seu objetivo e um prazo antes de abrir a conversa.';
    (!state.goal ? $('goal') : $('timing')).focus();
  }
});
$('restart').addEventListener('click', () => $('restart-dialog').showModal());
$('cancel-restart').addEventListener('click', () => $('restart-dialog').close());
$('confirm-restart').addEventListener('click', () => {
  $('restart-dialog').close();
  state.answers = emptyAnswers(); state.index = 0; state.goal = ''; state.timing = '';
  $('goal').value = ''; $('timing').value = ''; showScreen('intro');
});
$('restart-dialog').addEventListener('close', () => { if (state.screen === 'result') $('restart').focus(); });
$('open-config').addEventListener('click', () => openConfig($('open-config')));
$('close-config').addEventListener('click', () => $('config-dialog').close());
$('config-dialog').addEventListener('close', () => { if (dialogOpener && !dialogOpener.hidden) dialogOpener.focus(); });
$('config-form').addEventListener('submit', event => {
  event.preventDefault();
  const raw = { name: $('config-name').value, brand: $('config-brand').value, phone: $('config-phone').value, photo: $('config-photo').value };
  const { config, error } = validateConfig(raw);
  $('config-error').hidden = !error;
  $('config-error').textContent = error;
  if (!config) return;
  const link = buildShareUrl(location.href, config);
  state.config = config;
  history.replaceState(null, '', link);
  $('config-warning').hidden = true;
  showBrand();
  $('share-url').value = link;
  $('share-output').hidden = false;
  $('share-status').textContent = 'Link pronto. Sua identificação já aparece nesta página.';
  $('copy-link').focus();
});
$('copy-link').addEventListener('click', () => copyField($('share-url'), $('share-status'), 'Link copiado. Ele não contém respostas de alunos.'));
$('reset-brand').addEventListener('click', () => {
  state.config = null;
  const url = new URL(location.href); url.hash = ''; history.replaceState(null, '', url.href);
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
