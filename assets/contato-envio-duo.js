(() => {
  "use strict";
  const productionEndpoint = "https://api.duosolucoesam.com.br/api/leads";
  const sitekey = "0x4AAAAAAFVwOYTkfoq-IlZO"; // Public key from the DUOSTAT trial; lead widget is independent.
  const verificationScript = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  let verificationLoader;

  function loadVerification() {
    if (typeof window.turnstile?.render === "function") return Promise.resolve(window.turnstile);
    if (verificationLoader) return verificationLoader;
    verificationLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = verificationScript;
      script.async = true;
      const cleanup = () => {
        window.clearTimeout(timeout);
        script.onload = null;
        script.onerror = null;
      };
      const fail = () => {
        cleanup();
        script.remove();
        reject(new Error("verification_unavailable"));
      };
      const timeout = window.setTimeout(fail, 12000);
      script.onerror = fail;
      script.onload = () => {
        if (typeof window.turnstile?.render !== "function") { fail(); return; }
        cleanup();
        resolve(window.turnstile);
      };
      document.head.append(script);
    }).catch(error => {
      verificationLoader = null;
      throw error;
    });
    return verificationLoader;
  }

  async function getVerification(host, signal) {
    const widget = await loadVerification();
    if (signal.aborted) throw new Error("verification_closed");
    return new Promise((resolve, reject) => {
      let key;
      let settled = false;
      const cleanup = () => {
        window.clearTimeout(timeout);
        signal.removeEventListener("abort", cancel);
        if (key != null) {
          try { widget.remove(key); } catch { /* Use a fresh widget on next attempt. */ }
        }
        host.replaceChildren();
      };
      const finish = (succeeded, value) => {
        if (settled) return;
        settled = true;
        cleanup();
        (succeeded ? resolve : reject)(value);
      };
      const fail = (reason = "verification_failed") => finish(false, new Error(reason));
      const cancel = () => fail("verification_closed");
      const timeout = window.setTimeout(() => fail("verification_timeout"), 45000);
      signal.addEventListener("abort", cancel, { once: true });
      try {
        key = widget.render(host, {
          sitekey,
          action: "aula_lead",
          appearance: "interaction-only",
          execution: "execute",
          size: "flexible",
          language: "pt-br",
          retry: "never",
          "refresh-expired": "never",
          "refresh-timeout": "never",
          "response-field": false,
          callback: token => token ? finish(true, token) : fail(),
          "error-callback": () => { fail(); return true; },
          "expired-callback": () => fail("verification_timeout"),
          "timeout-callback": () => fail("verification_timeout")
        });
        if (!key) fail();
        else if (settled) {
          try { widget.remove(key); } catch { /* Callback already settled. */ }
        } else widget.execute(key);
      } catch { fail(); }
    });
  }

  const form = document.querySelector('#form-pedido[data-fluxo="contact"]');
  if (!form) return;
  const status = form.querySelector('[role="status"]');
  const btn = form.querySelector('button[type="submit"]');
  const host = form.querySelector('.contact-verification');
  const official = location.protocol === 'https:' && location.hostname === 'duosolucoesam.com.br';
  const origins = new Set(['site','aula_ia_2026_12_22']);
  const source = new URLSearchParams(location.search).get('origem');
  let pending = false, attempt = null;
  btn.disabled = false;
  function feedback(text) { status.textContent = text; status.focus(); }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    if (!official) { feedback('Simulação da cópia privada. Nenhum dado foi enviado.'); return; }
    const f=form.elements;
    if (f._honey.value) { feedback('Não foi possível confirmar o envio.'); return; }
    const company=f.empresa.value.trim();
    const details={nome:f.nome.value.trim(),email:f.email.value.trim(),empresa:company,representante:company?'pj':'pf',produto:'duo',oferta:'contato-geral',origem:origins.has(source)?source:'site',mensagem:f.mensagem.value.trim(),indicacao:f.indicacao.value.trim(),aceite:f.aceite_privacidade.checked};
    if (!details.nome || !details.email || !details.mensagem || !details.aceite) { feedback('Confira os campos obrigatórios e o aceite.'); return; }
    const key=JSON.stringify(details);
    if (!attempt || attempt.key!==key) attempt={key,id:crypto.randomUUID(),accepted:false};
    if (attempt.accepted) { feedback('A DUO já recebeu esta mensagem.'); return; }
    pending=true;btn.disabled=true;btn.textContent='Verificando…';status.textContent='Aguarde a verificação de segurança.';
    const verification=new AbortController();let timer;
    try {
      const token=await getVerification(host,verification.signal);
      btn.textContent='Enviando…';status.textContent='Enviando sua mensagem à DUO…';
      const request=new AbortController();timer=setTimeout(()=>request.abort(),12000);
      const response=await fetch(productionEndpoint,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({...details,turnstile:token,request_id:attempt.id}),signal:request.signal});
      const data=await response.json().catch(()=>null);
      if (response.ok && data?.estado==='recebido') { attempt.accepted=true;feedback('A DUO recebeu sua mensagem. O retorno será pelo e-mail informado.'); }
      else feedback('Não foi possível confirmar o envio. Seus dados continuam aqui. Use o WhatsApp ou tente novamente.');
    } catch { feedback('Não foi possível confirmar o envio. Seus dados continuam aqui. Use o WhatsApp ou tente novamente.'); }
    finally { clearTimeout(timer);pending=false;btn.disabled=false;btn.textContent='Enviar mensagem'; }
  });
})();
