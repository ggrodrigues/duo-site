/* Um destaque por vez para a página inicial e o News Blog.
   Para retirar a chamada, mude ativo para false. Não há abertura de vendas aqui.
   Para produtos sem data, use data: "" e informe a imagem e a categoria. */
(() => {
  'use strict';
  const destaque = {
    ativo: true,
    retirarEm: '2027-01-07T12:00:00-04:00',
    data: '2027-01-08',
    categoria: 'DUO Academy · Oficina ao vivo',
    titulo: 'Crie ferramentas de engenharia com IA',
    chamada: 'Em 3 horas, você vai montar e testar seu próprio programa de cronoanálise.',
    descricao: 'Enquanto a máquina trabalha, o operador já prepara a próxima peça. Como medir o tempo de ciclo sem contar o mesmo segundo duas vezes?',
    resumo: 'Com Gabriel Rodrigues, você vai usar o ChatGPT e o Claude para criar e testar uma ferramenta de cronoanálise no seu computador.',
    horario: '18h às 21h em Manaus · 19h às 22h em Brasília',
    detalhes: 'R$ 87 à vista por pessoa · Certificado de conclusão de 3 horas',
    detalheInicio: 'Cronoanálise em 3 horas · R$ 87',
    situacao: 'Inscrições abertas',
    botao: 'Conhecer a oficina',
    destino: '/oficina-ia/',
    imagem: '/oficina-ia/assets/oficina.webp'
  };

  const area = document.querySelector('[data-duo-destaque]');
  if (!area || !destaque.ativo) return;
  const fim = Date.parse(destaque.retirarEm);
  if (!Number.isFinite(fim) || Date.now() >= fim) return;
  const inicio = area.dataset.duoDestaque === 'inicio';
  const vazio = document.querySelector('[data-duo-sem-publicacoes]');
  const data = destaque.data ? new Date(destaque.data + 'T12:00:00Z') : null;
  const formatar = opts => data.toLocaleDateString('pt-BR', {timeZone:'UTC', ...opts});
  const diaCompleto = data && formatar({day:'numeric',month:'long',year:'numeric'});
  const el = (tag, classe, texto) => {
    const no = document.createElement(tag);
    if (classe) no.className = classe;
    if (texto) no.textContent = texto;
    return no;
  };
  const link = el('a', 'duo-chamada-link');
  link.href = destaque.destino;
  const titulo = el(inicio ? 'strong' : 'h2','duo-chamada-titulo',destaque.titulo);
  const acao = el('span','duo-chamada-botao',destaque.botao);
  const tipo = el('span','duo-chamada-tipo',destaque.categoria);
  const texto = el('div','duo-chamada-texto');
  const estado = el('span','duo-chamada-estado',destaque.situacao);
  if (inicio && area.classList.contains('campaign')) {
    // Home revisada: a mesma configuração alimenta o destaque do blog.
    const campanha = el('a','container campaign-inner');
    campanha.href = destaque.destino;
    if (data) {
      const calendario = el('time','campaign-date');
      calendario.dateTime = destaque.data;
      calendario.setAttribute('aria-label',diaCompleto);
      calendario.append(el('b','',formatar({day:'2-digit'})),el('span','',formatar({month:'short'}).replace('.','').toUpperCase()+' '+formatar({year:'numeric'})));
      campanha.append(calendario);
    } else if (destaque.imagem) {
      const mini = el('img','campaign-date');
      mini.src = destaque.imagem; mini.alt = '';
      campanha.append(mini);
    } else {
      campanha.classList.add('campaign-no-date');
    }
    const copia = el('div','campaign-copy');
    copia.append(el('span','campaign-type',destaque.categoria),el('strong','',destaque.titulo),el('span','campaign-detail',destaque.detalheInicio || destaque.chamada));
    campanha.append(copia,el('span','button campaign-button',destaque.botao));
    area.append(campanha);
  } else if (inicio) {
    if (data) {
      const calendario = el('time','duo-chamada-data');
      calendario.dateTime = destaque.data;
      calendario.setAttribute('aria-label',diaCompleto);
      const mes = formatar({month:'short'}).replace('.', '');
      calendario.append(el('span','',mes+' '+formatar({year:'numeric'})),el('b','',formatar({day:'2-digit'})));
      link.append(calendario);
    } else if (destaque.imagem) {
      const mini = el('img','duo-chamada-mini');
      mini.src = destaque.imagem;
      mini.alt = '';
      link.append(mini);
    }
    texto.append(tipo,titulo,el('span','duo-chamada-frase',destaque.chamada));
    const grupo = el('div','duo-chamada-acao');
    grupo.append(acao,estado);
    link.append(texto,grupo);
    area.append(link);
  } else {
    const noticia = el('article','duo-noticia');
    if (destaque.imagem) {
      const foto = el('img','duo-noticia-foto');
      foto.src = destaque.imagem;
      foto.alt = '';
      noticia.append(foto);
    } else {
      noticia.classList.add('duo-noticia-sem-foto');
    }
    texto.append(tipo,titulo);
    for (const paragrafo of [destaque.descricao,destaque.resumo]) {
      if (paragrafo) texto.append(el('p','',paragrafo));
    }
    const agenda = el('div','duo-noticia-agenda');
    if (data) {
      const dia = el('time','',diaCompleto);
      dia.dateTime = destaque.data;
      agenda.append(dia);
    }
    if (destaque.horario) agenda.append(el('span','',destaque.horario));
    if (destaque.detalhes) agenda.append(el('span','',destaque.detalhes));
    const grupo = el('div','duo-chamada-acao');
    link.append(acao);
    grupo.append(link,estado);
    texto.append(agenda,grupo);
    noticia.append(texto);
    area.append(noticia);
  }

  // A expiração só afeta os avisos, inclusive em uma aba que permaneça aberta.
  let timer;
  function atualizar() {
    clearTimeout(timer);
    const restante = fim - Date.now();
    area.hidden = restante <= 0;
    if (vazio) vazio.hidden = !area.hidden;
    if (!area.hidden) timer = setTimeout(atualizar, Math.min(restante, 24*60*60*1000));
  }
  atualizar();
  window.addEventListener('pageshow', atualizar);
  document.addEventListener('visibilitychange', atualizar);
})();

