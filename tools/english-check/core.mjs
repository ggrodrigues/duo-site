export const GOALS = Object.freeze(['Entrevistas de emprego', 'Reuniões e trabalho', 'Viagens', 'Estudos', 'Outro objetivo']);
export const TIMINGS = Object.freeze(['O quanto antes', 'Neste mês', 'Nos próximos meses', 'Ainda estou conhecendo as opções']);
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

export function buildWhatsAppUrl(phone, text) {
  const normalized = normalizePhone(phone);
  if (!normalized) throw new TypeError('WhatsApp inválido.');
  if (typeof text !== 'string' || text.length > 6000) throw new TypeError('Resumo inválido.');
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
