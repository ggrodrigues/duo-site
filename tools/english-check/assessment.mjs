// Each objective decision carries one point. Open responses are evidence for a teacher.
export const QUESTIONS = Object.freeze([
  {
    id: 'quote',
    type: 'listening',
    title: 'Um pedido do cliente',
    prompt: 'Ouça o pedido em inglês e identifique duas informações.',
    stimulus: 'Could you send me the updated quote by Thursday?',
    stimulusAudio: './audio/quote.mp3',
    parts: [
      {
        id: 'document', label: 'O que o cliente pediu?',
        options: [
          { id: 'invoice', text: 'Uma fatura revisada' },
          { id: 'quote', text: 'Um orçamento atualizado' },
          { id: 'report', text: 'Um relatório de resultados' }
        ],
        correct: 'quote',
        explanation: 'Nesse pedido comercial, “updated quote” significa “orçamento atualizado”.'
      },
      {
        id: 'deadline', label: 'Qual é o prazo?',
        options: [
          { id: 'thursday', text: 'Até quinta-feira' },
          { id: 'tuesday', text: 'Até terça-feira' },
          { id: 'friday', text: 'Até sexta-feira' }
        ],
        correct: 'thursday',
        explanation: '“By Thursday” indica um prazo até quinta-feira.'
      }
    ],
    rubric: [], example: ''
  },
  {
    id: 'meeting',
    type: 'reading',
    title: 'Um horário para a reunião',
    prompt: 'Leia a mensagem do colega. O que já está combinado e o que ainda está em aberto?',
    stimulus: 'Thursday works for me, but 10 a.m. is too early. Could we meet after lunch?',
    stimulusAudio: '',
    parts: [
      {
        id: 'day', label: 'Qual dia funciona para o colega?',
        options: [
          { id: 'tuesday', text: 'Terça-feira' },
          { id: 'undecided', text: 'O dia também precisa mudar' },
          { id: 'thursday', text: 'Quinta-feira' }
        ],
        correct: 'thursday',
        explanation: '“Thursday works for me” indica que quinta-feira funciona para ele.'
      },
      {
        id: 'time', label: 'O que falta combinar?',
        options: [
          { id: 'confirmed', text: 'Nada. A reunião já está marcada para as 10h.' },
          { id: 'renegotiate', text: 'Um horário depois do almoço. O colega ainda aguarda confirmação.' },
          { id: 'noon', text: 'Apenas o local. O meio-dia já foi confirmado.' }
        ],
        correct: 'renegotiate',
        explanation: 'O colega considera 10h cedo demais. “Could we meet after lunch?” propõe outro período sem fixar uma hora.'
      }
    ],
    rubric: [], example: ''
  },
  {
    id: 'introduction',
    type: 'speaking',
    title: 'Apresente sua função',
    prompt: 'Um novo colega quer conhecer seu trabalho. Grave uma resposta em inglês dizendo sua função e uma atividade que você realiza. Pode usar um cargo fictício.',
    stimulus: 'What do you do here?',
    stimulusAudio: '', parts: [],
    rubric: [
      'Comunica sua função ou área de atuação.',
      'Descreve ao menos uma atividade de forma compreensível.'
    ],
    example: 'I work in maintenance. I check the machines before our shift starts.'
  },
  {
    id: 'scheduling',
    type: 'writing',
    title: 'Renegocie a entrega do relatório',
    prompt: 'Você prometeu enviar um relatório hoje, mas os dados que faltam só chegam amanhã cedo. Escreva ao cliente em inglês. Explique o atraso e proponha um novo prazo.',
    stimulus: '', stimulusAudio: '', parts: [],
    rubric: [
      'Explica ao cliente que ainda faltam dados para concluir o relatório.',
      'Propõe um novo prazo claro, compatível com a chegada dos dados.'
    ],
    example: 'I’m waiting for the final figures, which are due tomorrow morning. Could I send you the report by noon tomorrow?'
  },
  {
    id: 'delay',
    type: 'interaction',
    title: 'Responda ao cliente',
    prompt: 'O cliente respondeu sobre o relatório. Ouça a mensagem. Os resultados preliminares já estão prontos. Grave uma resposta em inglês oferecendo o que pode enviar antes da reunião.',
    stimulus: 'I have a meeting this afternoon. Is there anything you can send me before then?',
    stimulusAudio: './audio/delay.mp3', parts: [],
    rubric: [
      'Oferece os resultados preliminares disponíveis.',
      'Deixa claro que pode enviá-los antes da reunião desta tarde.'
    ],
    example: 'Yes. I can send you the preliminary results before your meeting this afternoon.'
  }
]);

export { GOALS, TIMINGS } from './core.mjs';
import { GOALS, TIMINGS, cleanText } from './core.mjs';

function scorePart(part, response) {
  const selected = part.options.find(option => option.id === response?.[part.id]);
  return {
    id: part.id,
    label: part.label,
    selected: selected?.id ?? null,
    selectedText: selected?.text ?? '',
    correct: part.correct,
    correctText: part.options.find(option => option.id === part.correct).text,
    answered: Boolean(selected),
    isCorrect: selected?.id === part.correct,
    explanation: part.explanation
  };
}

export function scoreAssessment(answers = {}) {
  const objectives = [];
  const productions = [];
  for (const question of QUESTIONS) {
    const response = answers?.[question.id];
    if (question.parts.length) {
      const parts = question.parts.map(part => scorePart(part, response));
      objectives.push({
        id: question.id, title: question.title,
        score: parts.filter(part => part.isCorrect).length, max: parts.length, parts
      });
    } else {
      const status = ['submitted', 'skipped'].includes(response?.status) ? response.status : 'pending';
      productions.push({ id: question.id, type: question.type, title: question.title, status, rubric: question.rubric });
    }
  }
  const parts = objectives.flatMap(objective => objective.parts);
  const score = parts.filter(part => part.isCorrect).length;
  return {
    score, correct: score, max: parts.length, answered: parts.filter(part => part.answered).length,
    objectives, productions,
    submitted: productions.filter(production => production.status === 'submitted').length,
    skipped: productions.filter(production => production.status === 'skipped').length
  };
}

export function buildSummary(answers, goal = '', timing = '', representativeName = '') {
  const report = scoreAssessment(answers);
  const name = cleanText(representativeName);
  const lines = [
    name ? `Olá, ${name}! Fiz o Duo English Check e quero conversar sobre o meu inglês.` : 'Meu resultado no Duo English Check',
    '',
    'Objetivo: ' + (GOALS.includes(goal) ? goal : 'Não informado'),
    'Quando pretendo começar: ' + (TIMINGS.includes(timing) ? timing : 'Não informado'),
    '',
    `Compreensão: ${report.score} de ${report.max} pontos (${report.answered} de ${report.max} itens respondidos).`,
    ...report.objectives.map(section => `• ${section.title}: ${section.score}/${section.max}`),
    '',
    'Produção em inglês:'
  ];
  const states = { submitted: 'feita, aguarda avaliação', skipped: 'pulada', pending: 'pendente' };
  for (const production of report.productions) lines.push(`• ${production.title}: ${states[production.status]}`);
  lines.push('', 'Este resumo inclui os resultados do exercício. As gravações e a mensagem escrita ficam fora do resumo.');
  return lines.join('\n');
}
