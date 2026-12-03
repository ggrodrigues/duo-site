export const QUESTIONS = Object.freeze([
  {
    id: 'clarification', skill: 'Pedir repetição em uma reunião',
    prompt: 'Durante uma reunião, você não entendeu a última frase. Como pedir que a pessoa repita?',
    options: [
      { id: 'report', text: 'Could you send the report, please?' },
      { id: 'repeat', text: 'Could you repeat that, please?' },
      { id: 'finish', text: 'Could we finish the meeting now?' }
    ], correctOptionId: 'repeat',
    explanation: '“Could you repeat that, please?” significa “Você poderia repetir isso, por favor?”. As outras frases pedem o envio do relatório ou o encerramento da reunião.'
  },
  {
    id: 'introduction', skill: 'Apresentar nome e profissão',
    prompt: 'Seu nome é Alex e você é engenheiro. Qual frase apresenta corretamente essas duas informações?',
    options: [
      { id: 'introduce', text: "Hi, I'm Alex. I'm an engineer." },
      { id: 'ask', text: 'Hi, Alex. Are you an engineer?' },
      { id: 'seek', text: "Hi, I'm Alex. I'm looking for an engineer." }
    ], correctOptionId: 'introduce',
    explanation: '“I’m Alex” apresenta seu nome, e “I’m an engineer” informa sua profissão. A segunda opção faz uma pergunta a Alex. A terceira diz que Alex está procurando um engenheiro.'
  },
  {
    id: 'scheduling', skill: 'Propor dia e horário',
    prompt: 'Você quer propor uma reunião na terça-feira, às dez da manhã. Qual mensagem corresponde a esse horário?',
    options: [
      { id: 'thursday', text: 'Can we meet on Thursday at 10 a.m.?' },
      { id: 'afternoon', text: 'Can we meet on Tuesday at 2 p.m.?' },
      { id: 'tuesday', text: 'Can we meet on Tuesday at 10 a.m.?' }
    ], correctOptionId: 'tuesday',
    explanation: '“Tuesday” é terça-feira, e “10 a.m.” indica dez da manhã. “Thursday” é quinta-feira, enquanto “2 p.m.” indica duas da tarde.'
  }
]);

export const GOALS = Object.freeze(['Entrevistas de emprego', 'Reuniões e trabalho', 'Viagens', 'Estudos', 'Outro objetivo']);
export const TIMINGS = Object.freeze(['O quanto antes', 'Neste mês', 'Nos próximos meses', 'Ainda estou conhecendo as opções']);
export const RESULT_MESSAGES = Object.freeze([
  'Confira as explicações e experimente novamente. Você pode começar praticando as frases para pedir repetição, se apresentar e propor um horário.',
  'Você identificou a frase adequada em uma situação. Confira as duas respostas comentadas para ampliar seu repertório.',
  'Você identificou a frase adequada em duas situações. Confira a resposta comentada da outra questão e pratique a expressão.',
  'Você identificou as frases adequadas nas três situações. Para continuar praticando, tente usá-las em uma conversa e adapte a apresentação à sua profissão.'
]);
export const RESULT_NOTE = 'Este desafio verifica apenas o reconhecimento de frases nestas três situações. O resultado não determina seu nível de inglês nem avalia compreensão oral, pronúncia ou fluência.';
export const DUO_WHATSAPP = '5592981490442';

export function cleanText(value, max = 64) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, character => character.length === 2 ? character : '\uFFFD')
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...text].slice(0, max).join('');
}

export function normalizePhone(value) {
  if (typeof value !== 'string' || value.length > 32 || !/^\+?[\d\s().-]+$/.test(value.trim())) return '';
  const digits = value.replace(/\D/g, '');
  if (!/^[1-9]\d{9,14}$/.test(digits)) return '';
  // Brazilian numbers include 55, a two-digit area code and 8 or 9 subscriber digits.
  if (digits.startsWith('55') && !/^55[1-9]\d\d{8,9}$/.test(digits)) return '';
  return digits;
}

export function safePhotoUrl(value) {
  const input = cleanText(value, 1200);
  if (!input) return '';
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.username || url.password || !url.hostname) return '';
    return url.href;
  } catch { return ''; }
}

export function validateConfig(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { config: null, error: 'Preencha os dados do consultor.' };
  const name = cleanText(raw.name), brand = cleanText(raw.brand), phone = normalizePhone(raw.phone);
  const photoInput = cleanText(raw.photo, 1200), photo = safePhotoUrl(photoInput);
  if (!name) return { config: null, error: 'Informe o nome do consultor.' };
  if (!phone) return { config: null, error: 'Informe um WhatsApp válido com DDI. Exemplo: 55 + DDD + número.' };
  if (photoInput && !photo) return { config: null, error: 'A foto precisa de um link HTTPS válido, sem usuário ou senha no endereço.' };
  return { config: { name, brand, phone, photo }, error: '' };
}

export function encodeConfig(raw) {
  const { config, error } = validateConfig(raw);
  if (!config) throw new TypeError(error);
  const bytes = new TextEncoder().encode(JSON.stringify(config));
  let binary = '';
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return 'v1.' + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function decodeConfig(fragment) {
  if (typeof fragment !== 'string' || fragment.length > 4000) return null;
  try {
    const params = new URLSearchParams(fragment.replace(/^#/, ''));
    const token = params.get('config');
    if (!token || !/^v1\.[A-Za-z0-9_-]+$/.test(token)) return null;
    const base64 = token.slice(3).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    const raw = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    return validateConfig(raw).config;
  } catch { return null; }
}

export function buildShareUrl(baseUrl, raw) {
  const url = new URL(baseUrl);
  if (!['http:', 'https:'].includes(url.protocol)) throw new TypeError('Endereço de publicação inválido.');
  url.search = '';
  url.hash = new URLSearchParams({ config: encodeConfig(raw) }).toString();
  return url.href;
}

export function emptyAnswers() { return Object.create(null); }

export function recordAnswer(answers, questionId, optionId) {
  const q = QUESTIONS.find(item => item.id === questionId);
  if (!q || !q.options.some(option => option.id === optionId)) throw new TypeError('Resposta inválida.');
  if (Object.hasOwn(answers, questionId)) return answers;
  return { ...answers, [questionId]: optionId };
}

function ownAnswer(answers, questionId) {
  return answers && typeof answers === 'object' && Object.hasOwn(answers, questionId) ? answers[questionId] : undefined;
}

export function scoreAnswers(answers) {
  return QUESTIONS.reduce((score, q) => score + (ownAnswer(answers, q.id) === q.correctOptionId ? 1 : 0), 0);
}

export function isComplete(answers) {
  return QUESTIONS.every(q => q.options.some(option => option.id === ownAnswer(answers, q.id)));
}

export function buildSummary(answers, goal = '', timing = '', representativeName = '') {
  const validGoal = GOALS.includes(goal) ? goal : 'Não informado';
  const validTiming = TIMINGS.includes(timing) ? timing : 'Não informado';
  const name = cleanText(representativeName);
  const opening = name ? `Olá, ${name}. Fiz o desafio de inglês e gostaria de conhecer as opções de curso.` : 'Fiz o desafio de inglês profissional do Duo English Check.';
  const details = QUESTIONS.map(q => `${ownAnswer(answers, q.id) === q.correctOptionId ? 'Acertou' : 'Revisar'}: ${q.skill.toLowerCase()}`).join('\n');
  return `${opening}\n\nMeu objetivo: ${validGoal}\nQuando pretendo começar: ${validTiming}\nResultado do desafio: ${scoreAnswers(answers)} de ${QUESTIONS.length} situações.\n\n${details}\n\nO resultado se refere apenas a estas três situações e não determina meu nível de inglês.`;
}

export function buildWhatsAppUrl(phone, text) {
  const normalized = normalizePhone(phone);
  if (!normalized) throw new TypeError('WhatsApp inválido.');
  if (typeof text !== 'string' || text.length > 6000) throw new TypeError('Resumo inválido.');
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
