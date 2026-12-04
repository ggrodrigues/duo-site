(function () {
  "use strict";
  var form = document.getElementById("form-pedido");
  if (!form) return;
  var fluxo = form.getAttribute("data-fluxo");

  if (fluxo === "contact") {
    var topicos = {
      "flowstock": ["FlowStock", "Falar sobre o FlowStock"],
      "precise": ["PRECISE", "Falar sobre o PRECISE"],
      "k-takt": ["K-TAKT", "Falar sobre o K-TAKT"],
      "qore": ["QORE", "Falar sobre o QORE"],
      "sugestao": ["DUO Soluções", "Enviar uma sugestão à DUO"],
      "duo-tools": ["Duo Tools", "Enviar uma sugestão para o Duo Tools"]
    };
    var assunto = new URLSearchParams(location.search).get("assunto");
    if (Object.prototype.hasOwnProperty.call(topicos, assunto)) {
      var topico = topicos[assunto];
      document.getElementById("titulo").textContent = topico[1];
      document.title = topico[1] + " | DUO Soluções";
      form.elements.produto.value = topico[0];
      form.elements.pedido.value = topico[1];
      form.elements._subject.value = "Site DUO — " + topico[1];
      document.getElementById("introducao").textContent = assunto === "sugestao" || assunto === "duo-tools"
        ? "Conte que ferramenta ou melhoria faria diferença no seu trabalho."
        : "Conte sua dúvida ou como você gostaria de usar esta solução. O projeto ainda não foi lançado.";
    }
    return;
  }
  if (fluxo !== "trial") return;

  var meta = function (n) { return document.querySelector('meta[name="' + n + '"]').content; };
  var botao = document.getElementById("botao-pedido");
  var nota = document.getElementById("nota-pedido");
  var caixa = document.getElementById("trial-humano");
  var widget = null, enviando = false, verificado = false;
  var POLITICA = "2026-10-13";
  var API = meta("duostat-api"), SITEKEY = meta("duostat-turnstile");

  function avisar(texto, erro) {
    nota.textContent = texto;
    nota.style.color = erro ? "#A21A14" : "";
  }
  function atualizarBotao() { botao.disabled = enviando || !verificado; }
  function erroVerificacao() {
    verificado = false;
    atualizarBotao();
    avisar("Não foi possível concluir a verificação. Atualize a página ou fale com a DUO.", true);
  }
  function renderizar() {
    if (widget !== null || !window.turnstile) return;
    try {
      widget = window.turnstile.render(caixa, {
        sitekey: SITEKEY, language: "pt-br", size: caixa.clientWidth < 300 ? "compact" : "normal",
        callback: function () {
          verificado = true;
          atualizarBotao();
          if (!enviando && !nota.style.color) avisar("A licença chega depois que você confirmar o e-mail.");
        },
        "expired-callback": function () {
          verificado = false;
          atualizarBotao();
          avisar("A verificação expirou. Aguarde uma nova verificação.", true);
        },
        "error-callback": erroVerificacao
      });
    } catch (_) { erroVerificacao(); }
  }
  window.duoTurnstilePronto = renderizar;
  if (window.turnstile) renderizar();
  else {
    var script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=duoTurnstilePronto";
    script.async = true;
    script.onerror = erroVerificacao;
    document.head.appendChild(script);
  }
  function reiniciar() {
    enviando = false;
    verificado = false;
    atualizarBotao();
    if (widget !== null && window.turnstile) window.turnstile.reset(widget);
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (enviando) return;
    var token = widget !== null && window.turnstile ? window.turnstile.getResponse(widget) : "";
    if (!token) { avisar("Aguarde a verificação anti-robô antes de continuar.", true); return; }
    var rep = "";
    try { rep = (JSON.parse(localStorage.getItem("duo_rep") || "null") || {}).rep || ""; } catch (_) {}
    var v = function (n) { return form.elements[n].value; };
    var corpo = {
      nome: v("nome"), email: v("email"), empresa: v("empresa"), cargo: v("cargo"), rep: rep,
      origem: location.pathname + location.search, idioma: "pt-BR", politica_versao: POLITICA,
      aceite: form.elements.aceite_privacidade.checked, turnstile: token
    };
    enviando = true;
    atualizarBotao();
    avisar("Enviando…");
    fetch(API + "/api/trial", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok:r.ok, j:j }; }); })
      .then(function (r) {
        if (r.ok && r.j.estado === "confirme_email") {
          document.getElementById("trial-email").textContent = corpo.email;
          form.hidden = true;
          var sucesso = document.getElementById("trial-enviado");
          sucesso.hidden = false;
          sucesso.focus();
          return;
        }
        avisar(r.j.mensagem || "Não foi possível enviar agora. Tente novamente.", true);
        if (r.j.campo && form.elements[r.j.campo] && typeof form.elements[r.j.campo].focus === "function") form.elements[r.j.campo].focus();
        reiniciar();
      })
      .catch(function () {
        avisar("Não foi possível conectar ao serviço. Confira sua internet ou fale com a DUO.", true);
        reiniciar();
      });
  });
})();
