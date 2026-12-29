// Oficina de 08/01/2027. A Hotmart controla a disponibilidade efetiva da oferta.
(() => {
  'use strict';
  const deadline = Date.parse('2027-01-07T12:00:00-04:00');
  const campaign = 'oficina-ia-2027-01-08';
  const channels = ['linkedin', 'whatsapp', 'instagram', 'facebook', 'email', 'site', 'teste', 'aula_ia_2026_12_22'];
  const media = ['organic-social', 'paid-social', 'direct-message', 'email', 'referral', 'test'];
  const params = new URLSearchParams(location.search);
  const read = name => (params.get(name) || '').trim().toLowerCase();

  // Somente a visita atual conta. Nunca copie um identificador arbitrário ao pagamento.
  function fromReferrer() {
    if (!document.referrer) return '';
    try {
      const host = new URL(document.referrer).hostname;
      const matches = domain => host === domain || host.endsWith('.' + domain);
      if (matches('linkedin.com') || matches('lnkd.in')) return 'linkedin';
      if (matches('whatsapp.com') || matches('wa.me')) return 'whatsapp';
      if (matches('instagram.com')) return 'instagram';
      if (matches('facebook.com') || matches('fb.com')) return 'facebook';
      if (matches('duosolucoesam.com.br')) return 'site';
    } catch {}
    return '';
  }

  const source = [read('utm_source'), read('origem')].find(s => channels.includes(s)) || fromReferrer();
  const medium = source && media.includes(read('utm_medium')) ? read('utm_medium') : '';
  const content = read('utm_content');
  const prefix = source === 'linkedin' && (!medium || medium === 'organic-social') ? 'li-'
    : source === 'whatsapp' && (!medium || medium === 'direct-message') ? 'wa-' : '';
  function pieceCode() {
    if (!prefix || (read('utm_campaign') && read('utm_campaign') !== campaign)) return '';
    if (['charge-estoque-2912', 'video-crono-3012'].includes(content)) return prefix + content;
    if (prefix === 'li-' && content === 'li-estoque-img-2912') return content;
    return '';
  }
  const code = pieceCode();
  const suffix = medium === 'paid-social' ? '-pago' : medium === 'direct-message' ? '-mensagem' : '';
  const sck = code || (source ? source + suffix : 'sem-origem');

  function tag(url) {
    if (!source) return;
    url.searchParams.set('utm_source', source);
    url.searchParams.set('utm_campaign', campaign);
    if (medium) url.searchParams.set('utm_medium', medium);
    if (code) url.searchParams.set('utm_content', content);
  }

  // Treinamento apresenta primeiro a oficina. O formulário corporativo permanece separado.
  for (const link of document.querySelectorAll('[data-oficina-link]')) {
    const url = new URL('/oficina-ia/', location.origin);
    if (!source || source === 'site' || source === 'aula_ia_2026_12_22') {
      url.searchParams.set('origem', source || 'site');
    } else {
      tag(url);
    }
    link.href = url.href;
  }

  const buttons = document.querySelectorAll('[data-oficina-checkout]');
  for (const link of buttons) {
    const url = new URL(link.href);
    if (url.origin !== 'https://pay.hotmart.com' || url.pathname !== '/P109205339A'
      || url.searchParams.get('off') !== 'yp66po87' || url.searchParams.get('checkoutMode') !== '10') continue;
    url.searchParams.set('sck', sck);
    tag(url);
    link.href = url.href;
    // Revalida no clique se o navegador suspendeu o temporizador em segundo plano.
    link.addEventListener('click', event => {
      if (Date.now() >= deadline) {
        event.preventDefault();
        update();
      }
    });
  }

  let timer;
  function update() {
    clearTimeout(timer);
    const left = deadline - Date.now();
    if (left > 0) {
      timer = setTimeout(update, Math.min(left, 86400000));
      return;
    }
    document.querySelectorAll('[data-oficina-aberta]').forEach(el => el.remove());
    document.querySelectorAll('[data-oficina-encerrada]').forEach(el => { el.hidden = false; });
  }
  update();
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
})();
