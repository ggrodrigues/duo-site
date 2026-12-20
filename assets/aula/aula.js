(() => {
  "use strict";
  // Release switches: keep false in review. Dates and product terms need sign-off before release.
  const released = { all: true, training: false, precise: false };
  // Populate full date, time and zone for both sessions before enabling individual intake.
  const individualDates = "";
  const productionEndpoint = "https://formsubmit.co/duosolucoesam@gmail.com";
  if (released.all && released.training && individualDates) {
    const dates = document.querySelector("[data-al-training-dates]");
    const notice = document.querySelector("[data-al-training-notice]");
    if (dates) dates.textContent = individualDates;
    if (notice) notice.textContent = "Preencha o formulário para pedir sua inscrição. A vaga e o pagamento serão confirmados pela DUO.";
  }
  const campaign = "aula_ia_2026_12_22";
  const accepted = new Set([campaign, "site"]);
  const params = new URLSearchParams(location.search);
  const source = accepted.has(params.get("origem")) ? params.get("origem") : document.body.dataset.aulaOffline === "yes" ? campaign : "site";
  document.querySelectorAll("[data-aula-attribution]").forEach(link => {
    if (!link.href.startsWith("http")) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    url.searchParams.set("origem", source);
    link.href = url.href;
  });
  document.querySelectorAll("[data-aula-form]").forEach(form => {
    const type = form.elements.representante;
    const company = form.elements.empresa;
    const container = form.querySelector("[data-al-company]");
    const note = form.querySelector("[data-al-note]");
    const status = form.querySelector(".al-response");
    const region = form.dataset.eligible;
    const production = location.protocol === "https:" && location.hostname === "duosolucoesam.com.br" && released.all && (region === "released" || released[region] === true) && (region !== "training" || form.elements.oferta.value !== "treinamento-individual" || individualDates.trim() !== "");
    function sync() {
      const visible = type.value === "pj";
      container.hidden = !visible;
      company.required = visible;
      company.disabled = !visible;
      if (!visible) company.value = "";
    }
    type.addEventListener("change", sync);
    sync();
    form.elements.origem.value = source;

    const button = form.querySelector("button[type=submit]");
    const initialLabel = button.innerHTML;
    const whatsapp = form.querySelector("[data-al-whatsapp]");
    const rawWaText = "Olá! Tenho interesse em: " + form.elements.pedido.value +
      " (" + form.elements.produto.value.toUpperCase() + "). " +
      (source === campaign ? "Vim pela aula Ferramentas de Engenharia com IA." : "Vim pelo site da DUO.");
    if (whatsapp) whatsapp.href = "https://wa.me/5592981490442?text=" + encodeURIComponent(rawWaText);
    if (whatsapp) {
      const intro = form.closest(".al-form-panel")?.firstElementChild;
      intro?.append(whatsapp.closest(".al-wa-options"));
    }
    let sending = false;
    function feedback(mode, message, focus = false) {
      status.dataset.state = mode;
      status.textContent = message;
      if (focus) status.focus({ preventScroll: false });
    }
    if (production) {
      note.textContent = "O envio abre outra aba para confirmação do serviço. Seu preenchimento fica aqui.";
      note.hidden = false;
      form.action = productionEndpoint;
      form.target = "_blank";
      form.setAttribute("rel", "noopener");
    }
    form.addEventListener("submit", event => {
      if (sending) { event.preventDefault(); return; }
      if (!production) {
        event.preventDefault();
        const scenario = params.get("simular");
        if (scenario !== "demora" && scenario !== "erro") {
          feedback("preview", "Prévia: a solicitação passaria pela validação. Nenhum dado foi enviado.", true);
          return;
        }
      }

      // Keep the provider's native POST and any CAPTCHA in its own tab. There is
      // no cross-origin completion signal; never report an inbox delivery here.
      sending = true;
      button.disabled = true;
      button.textContent = production ? "Abrindo envio…" : "Simulando envio…";
      feedback("sending", production
        ? "Confira a nova aba e complete a verificação, se aparecer."
        : "Prévia: simulando a espera pela confirmação.");
      window.setTimeout(() => {
        sending = false;
        button.innerHTML = initialLabel;
        button.disabled = false;
        feedback("uncertain", production
          ? "Não consigo confirmar por aqui. Veja a outra aba. Se não recebeu uma confirmação, use o WhatsApp; seus dados continuam neste formulário."
          : params.get("simular") === "erro"
            ? "Prévia: o serviço não confirmou o envio. O preenchimento foi mantido."
            : "Prévia: a confirmação demorou. O preenchimento foi mantido.", !production && document.activeElement === document.body);
      }, production ? 12000 : 1100);
    });
    button.disabled = false;
  });

  // One accessible dialog per page. Move the existing form, preserving its values
  // and submission listener; do not share personal fields between different offers.
  const panels = new Map();
  document.querySelectorAll(".al-form-panel[id]").forEach(panel => {
    if (!panel.querySelector("[data-aula-form]")) return;
    panels.set(panel.id, panel);
  });
  if (!panels.size || typeof HTMLDialogElement === "undefined" ||
      typeof HTMLDialogElement.prototype.showModal !== "function") return;

  const dialog = document.createElement("dialog");
  dialog.className = "al al-offer-modal";
  dialog.innerHTML = '<div class="al-modal-frame"><button type="button" class="al-modal-close" aria-label="Fechar formulário" autofocus><span aria-hidden="true">×</span></button><div class="al-modal-content"></div></div>';
  document.body.append(dialog);
  const close = dialog.querySelector(".al-modal-close");
  const content = dialog.querySelector(".al-modal-content");
  let current = null;
  let opener = null;

  const slots = new Map();
  for (const panel of panels.values()) {
    const slot = document.createComment("offer form");
    panel.before(slot);
    slots.set(panel, slot);
    panel.hidden = true;
  }
  function show(panel, trigger) {
    if (!panel || dialog.open) return;
    current = panel;
    opener = trigger;
    const heading = panel.querySelector("h2[id]");
    dialog.setAttribute("aria-labelledby", heading.id);
    panel.hidden = false;
    content.append(panel);
    dialog.showModal();
    dialog.scrollTop = 0;
    close.focus({ preventScroll: true });
  }
  function panelFromHash(hash) {
    return hash.startsWith("#") ? panels.get(hash.slice(1)) : undefined;
  }
  for (const trigger of document.querySelectorAll("a[href]")) {
    const href = trigger.getAttribute("href");
    const panel = panelFromHash(href);
    if (!panel) continue;
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.addEventListener("click", e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      show(panel, trigger);
    });
  }
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (!current) return;
    const panel = current, trigger = opener;
    current = null;
    opener = null;
    // Keep the same form element and its data available when reopened.
    panel.hidden = true;
    slots.get(panel)?.after(panel);
    try {
      if (panelFromHash(location.hash) === panel) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
    } catch { /* copied/file:// previews can restrict history */ }
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    else document.querySelector("h1")?.focus({ preventScroll: true });
  });
  function showFromHash() {
    const panel = panelFromHash(location.hash);
    if (!panel) return;
    const trigger = [...document.querySelectorAll("a[href]")].find(a => a.getAttribute("href") === location.hash);
    show(panel, trigger || null);
  }
  window.addEventListener("hashchange", showFromHash);
  showFromHash();

})();
