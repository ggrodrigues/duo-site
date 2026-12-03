import { cleanText, normalizePhone, GOALS, TIMINGS } from './core.mjs';
import { scoreAssessment } from './assessment.mjs';

function handoffPhone(input) {
  if (typeof input !== 'string') return '';
  const formatted = input.trim();
  if (formatted.startsWith('+')) return normalizePhone(formatted);
  if (!/^[\d\s().-]+$/.test(formatted) || formatted.length > 32) return '';
  const digits = formatted.replace(/\D/g, '');
  if (/^[1-9]\d{9,10}$/.test(digits)) return normalizePhone('55' + digits);
  return digits.startsWith('55') ? normalizePhone(digits) : '';
}

export function validateHandoff(registration, config = null) {
  const raw = registration || {};
  const invalid = (field, error) => ({ student: null, consultant: null, error, field });
  const name = cleanText(raw.name, 80);
  if (!name) return invalid('name', 'Informe seu nome para receber a devolutiva.');
  const phone = handoffPhone(raw.phone);
  if (!phone) return invalid('phone', 'Informe seu WhatsApp com DDD. Para números de outro país, comece com + e o código do país.');
  const recipientInput = config ? config.phone : raw.consultantPhone;
  const recipientPhone = config ? normalizePhone(recipientInput) : handoffPhone(recipientInput);
  const recipientProvided = typeof recipientInput === 'string' ? Boolean(recipientInput.trim()) : recipientInput != null;
  if ((config || recipientProvided) && !recipientPhone) {
    return invalid('consultantPhone', 'Confira o WhatsApp do consultor. No Brasil, inclua o DDD. Para outro país, comece com + e o código do país.');
  }
  if (raw.consent !== true) {
    return invalid('consent', 'Autorize o compartilhamento dos seus dados e respostas para preparar a mensagem.');
  }
  return {
    student: { name, phone },
    consultant: { name: cleanText(config?.name), phone: recipientPhone, brand: cleanText(config?.brand) },
    error: '', field: ''
  };
}

export function buildHandoffDraft({ registration, config = null, answers = {}, goal = '', timing = '' } = {}) {
  const validated = validateHandoff(registration, config);
  if (validated.error) return { ...validated, text: '', url: '' };
  const { student, consultant } = validated;
  const report = scoreAssessment(answers);
  const greeting = consultant.name ? 'Olá, ' + consultant.name + '!' : 'Olá!';
  const lines = [
    greeting + ' Sou ' + student.name + '. Fiz o Duo English Check e gostaria de receber sua avaliação e sugestões para praticar.',
    'Meu WhatsApp: +' + student.phone,
    'Meu objetivo: ' + (GOALS.includes(goal) ? goal : 'Não informado'),
    'Quando pretendo começar: ' + (TIMINGS.includes(timing) ? timing : 'Não informado'),
    '', 'Meu resultado'
  ];
  const labels = { quote: 'Compreensão oral', meeting: 'Leitura', introduction: 'Fala', scheduling: 'Escrita', delay: 'Interação oral' };
  for (const section of report.objectives) {
    const answered = section.parts.filter(part => part.answered).length;
    lines.push('• ' + labels[section.id] + ': ' + section.score + '/' + section.max + ' acertos (' + answered + '/' + section.max + ' itens respondidos).');
  }
  let hasAudio = false;
  for (const item of report.productions) {
    let status = item.status === 'skipped' ? 'questão pulada.' : 'sem resposta.';
    if (item.status === 'submitted') {
      if (item.type === 'writing') {
        status = 'texto entregue para avaliação.';
      } else {
        status = 'gravação disponível na ficha para avaliação.';
        hasAudio = true;
      }
    }
    lines.push('• ' + labels[item.id] + ': ' + status);
  }
  if (answers?.scheduling?.status === 'submitted') {
    const full = typeof answers.scheduling.text === 'string' ? answers.scheduling.text.trim() : '';
    if (full) {
      const safe = full.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
      // Preserve the learner's line breaks and punctuation. Bound the query after
      // URL encoding, so normal business emails can be passed through intact.
      let excerpt = '';
      let encodedLength = 0;
      let truncated = false;
      for (const character of safe) {
        const value = /^[\uD800-\uDFFF]$/.test(character) ? '\uFFFD' : character;
        const size = encodeURIComponent(value).length;
        if (encodedLength + size > 3600) { truncated = true; break; }
        encodedLength += size;
        excerpt += value;
      }
      lines.push('', 'Minha resposta escrita:', excerpt);
      if (truncated) lines.push('(Trecho do texto. A resposta completa está na ficha.)');
    }
  }
  if (hasAudio) {
    lines.push('', 'Os áudios estão na ficha de respostas. Para compartilhá-los, vou baixar a ficha e anexar o arquivo manualmente nesta conversa.');
  }
  const text = lines.join('\n');
  const base = consultant.phone ? 'https://wa.me/' + consultant.phone : 'https://wa.me/';
  return { ...validated, text, url: base + '?text=' + encodeURIComponent(text) };
}
