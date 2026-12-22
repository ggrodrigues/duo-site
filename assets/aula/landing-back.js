(() => {
  const link = document.querySelector('[data-duo-back]');
  if (!link || !document.referrer) return;
  try {
    const previous = new URL(document.referrer);
    if (previous.origin === location.origin && previous.pathname !== location.pathname) {
      link.href = previous.href;
    }
  } catch {}
})();
