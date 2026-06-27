(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Theme toggle (manual override, persisted) ---------- */
  const THEME_KEY = 'wajm-theme';
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme) {
    if (theme) {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  const storedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(storedTheme);

  themeToggle.addEventListener('click', () => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const current = root.getAttribute('data-theme') || (systemDark ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  const progressRing = document.querySelector('.loader-ring-progress');
  const circumference = 2 * Math.PI * 44;

  function hideLoader() {
    loader.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  if (prefersReducedMotion) {
    hideLoader();
  } else {
    document.body.style.overflow = 'hidden';
    let progress = 0;
    const tick = () => {
      progress = Math.min(progress + (4 + Math.random() * 6), 100);
      const offset = circumference - (progress / 100) * circumference;
      progressRing.style.strokeDashoffset = offset;
      if (progress < 100) {
        requestAnimationFrame(() => setTimeout(tick, 40));
      } else {
        setTimeout(hideLoader, 250);
      }
    };
    window.addEventListener('load', () => requestAnimationFrame(tick));
    setTimeout(() => { if (progress < 100) hideLoader(); }, 4000);
  }

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');
  navToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Zamknij menu' : 'Otwórz menu');
  });
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    if (prefersReducedMotion) { el.textContent = target; return; }
    const duration = 1200;
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(eased * target);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Scroll reveal + counters (vanilla IntersectionObserver, no external deps) ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const counterEls = document.querySelectorAll('.stat-number');

  function reveal(el) {
    el.style.transition = 'opacity .6s ease-out, transform .6s ease-out';
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        if (entry.target.classList.contains('stat-number')) animateCount(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
    counterEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(reveal);
    counterEls.forEach(animateCount);
  }

  /* Safety net: if anything is still hidden after 5s (e.g. unexpected JS error
     upstream in this IIFE), force it visible so content is never permanently lost. */
  setTimeout(() => {
    revealEls.forEach(el => { if (el.style.opacity !== '1') reveal(el); });
  }, 5000);

  /* ---------- Contact form (demo submit) ---------- */
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const button = form.querySelector('.btn-submit');
      const successMsg = form.querySelector('.form-success');
      button.classList.add('is-loading');
      button.disabled = true;
      setTimeout(() => {
        button.classList.remove('is-loading');
        button.disabled = false;
        successMsg.textContent = 'Dziękujemy! Odpowiemy najszybciej jak możliwe.';
        form.reset();
      }, 1100);
    });
  }
})();
