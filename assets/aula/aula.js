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
    if (production) { note.hidden = true; form.action = productionEndpoint; }
    form.addEventListener("submit", event => {
      if (production) return;
      event.preventDefault();
      const data = new FormData(form);
      status.textContent = `Teste concluído: origem ${data.get("origem")}, oferta ${data.get("oferta")}, perfil ${data.get("representante") === "pj" ? "empresa" : "pessoa física"}. Nenhum dado foi enviado.`;
      status.focus({ preventScroll: true });
    });
    form.querySelector("button[type=submit]").disabled = false;
  });
})();
