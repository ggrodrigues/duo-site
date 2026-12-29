(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 600px)');
  const hero = document.querySelector('.hero');
  const video = document.getElementById('hero-video');
  const control = document.getElementById('hero-motion-control');
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const constrained = () => !!conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));

  // The two encodes come from the exact 14-second original footage.
  // Only the appropriate size is requested. A poster is always available before playback.
  if (hero && video && control) {
    const label = control.querySelector('.video-control-label');
    let wanted = !reduced.matches && !constrained();
    let visible = true;
    let requested = false;
    let operation = 0;
    const update = () => {
      const playing = !video.paused && !video.ended;
      control.classList.toggle('is-playing', playing);
      const action = playing ? 'Pausar' : 'Reproduzir';
      control.setAttribute('aria-label', action + ' vídeo de fundo');
      control.title = action + ' vídeo de fundo';
      label.textContent = action + ' fundo';
    };
    function loadVideo() {
      if (requested) return;
      requested = true;
      video.src = mobile.matches
        ? '/assets/home/hero-motion-mobile.mp4'
        : '/assets/home/hero-motion-desktop.mp4';
      video.muted = true;
      video.defaultMuted = true;
    }
    function sync() {
      const current = ++operation;
      if (wanted && visible && !document.hidden) {
        loadVideo();
        video.play().then(() => {
          if (current === operation && (!wanted || !visible || document.hidden)) video.pause();
          update();
        }).catch(() => {
          if (current === operation) wanted = false;
          update();
        });
      } else {
        video.pause();
        update();
      }
    }
    control.hidden = false;
    video.addEventListener('play', update);
    video.addEventListener('pause', update);
    video.addEventListener('error', () => { wanted = false; update(); });
    control.addEventListener('click', () => {
      wanted = video.paused;
      sync();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        sync();
      }, { threshold: 0.05 }).observe(hero);
    } else sync();
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', () => {
      if (reduced.matches) { wanted = false; sync(); }
    });
    if (conn && conn.addEventListener) conn.addEventListener('change', () => {
      if (constrained()) { wanted = false; sync(); }
    });
    update();
  }

  // Observe independent content chunks, not entire sections. Each plays once.
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const groups = [
    ['.hero-copy h1,.hero-copy p,.hero-copy .actions', 95],
    ['.hero-photo', 100],
    ['.section-head', 0],
    ['.solution-card', 100],
    ['.trial-copy,.trial-visual', 105],
    ['.faq details', 75],
    ['.project-card', 100],
    ['.idea', 0],
    ['.journal-inner', 0],
    ['.quote-panel', 0]
  ];
  const elements = [];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal-in');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12, rootMargin:'0px 0px -2% 0px' });
  for (const [selector, stagger] of groups) {
    document.querySelectorAll(selector).forEach((el, i) => {
      if (getComputedStyle(el).display === 'none') return;
      // On the phone, cards are sequential rather than a horizontal stagger.
      const delay = mobile.matches ? Math.min(i % 2, 1) * Math.min(stagger, 55) : (i % 4) * stagger;
      el.style.setProperty('--reveal-delay', delay + 'ms');
      el.classList.add('reveal-pending');
      elements.push(el);
      observer.observe(el);
      el.addEventListener('focusin', () => {
        el.classList.add('reveal-in');
        observer.unobserve(el);
      }, {once:true});
    });
  }
  // If the OS preference changes, reveal everything immediately.
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    observer.disconnect();
    elements.forEach(el => el.classList.add('reveal-in'));
  });
})();
