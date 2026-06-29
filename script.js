document.addEventListener('DOMContentLoaded', () => {

  /* ---- NAVBAR: transparent → frosted glass ---- */
  const navbar = document.querySelector('.navbar');
  const tick = () => navbar.classList.toggle('scrolled', window.scrollY > 70);
  window.addEventListener('scroll', tick, { passive: true });
  tick();

  /* ---- MOBILE MENU ---- */
  const toggle = document.querySelector('.nav-toggle');
  const menu   = document.querySelector('.nav-menu');

  toggle?.addEventListener('click', () => {
    menu.classList.toggle('active');
    toggle.classList.toggle('active');
  });
  document.querySelectorAll('.nav-menu a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('active');
      toggle.classList.remove('active');
    });
  });
  document.addEventListener('click', e => {
    if (!toggle?.contains(e.target) && !menu?.contains(e.target)) {
      menu?.classList.remove('active');
      toggle?.classList.remove('active');
    }
  });

  /* ---- SMOOTH SCROLL ---- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) window.scrollTo({ top: target.offsetTop - navbar.offsetHeight, behavior: 'smooth' });
    });
  });

  /* ---- INTERSECTION OBSERVER (shared) ---- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -48px 0px' });

  /* ---- SECTION TITLES: slide-in ---- */
  document.querySelectorAll('.section-title').forEach(el => {
    el.classList.add('reveal');
    revealObs.observe(el);
  });

  /* ---- STAGGER REVEALS ---- */
  const groups = [
    { parent: '.stats-grid',      child: '.stat-card',      delay: 65  },
    { parent: '.highlights-grid', child: '.highlight-card', delay: 80  },
    { parent: '.about-details',   child: '.detail-item',    delay: 38  },
    { parent: '.contact-columns', child: '.contact-group',  delay: 110 },
    { parent: '.career-category', child: '.career-item',    delay: 90  },
  ];

  groups.forEach(({ parent, child, delay }) => {
    document.querySelectorAll(parent).forEach(container => {
      [...container.querySelectorAll(child)].forEach((el, i) => {
        el.classList.add('reveal');
        el.style.transitionDelay = `${i * delay}ms`;
        revealObs.observe(el);
      });
    });
  });

  // About image + text columns
  document.querySelectorAll('.about-image, .about-text').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 120}ms`;
    revealObs.observe(el);
  });

  // Pull quote carousel
  document.querySelectorAll('.quote-carousel').forEach(el => {
    el.classList.add('reveal');
    revealObs.observe(el);
  });

  const quoteSlides = document.querySelectorAll('.pull-quote');
  const quoteDots = document.querySelectorAll('.quote-dot');
  if (quoteSlides.length > 1) {
    let qIndex = 0;
    const showQuote = (i) => {
      quoteSlides.forEach(q => q.classList.remove('active'));
      quoteDots.forEach(d => d.classList.remove('active'));
      quoteSlides[i].classList.add('active');
      quoteDots[i]?.classList.add('active');
      qIndex = i;
    };
    let qTimer = setInterval(() => showQuote((qIndex + 1) % quoteSlides.length), 6500);
    quoteDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        clearInterval(qTimer);
        showQuote(i);
        qTimer = setInterval(() => showQuote((qIndex + 1) % quoteSlides.length), 6500);
      });
    });
  }

  /* ---- STAT COUNTER  (handles int, float, %) ---- */
  function animateValue(el, rawStr, duration) {
    const hasPct  = rawStr.endsWith('%');
    const isFloat = rawStr.includes('.');
    const target  = parseFloat(rawStr);
    if (isNaN(target) || target === 0) return;

    const start = performance.now();
    (function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const v = target * (1 - Math.pow(1 - t, 3));
      el.textContent = (isFloat ? v.toFixed(1) : Math.round(v)) + (hasPct ? '%' : '');
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  const statObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      animateValue(e.target, e.target.textContent.trim(), 1500);
      statObs.unobserve(e.target);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number').forEach(el => statObs.observe(el));

  /* ---- CAREER PHOTO PARALLAX (subtle) ---- */
  const careerPhotos = document.querySelectorAll('.career-photo');
  if (careerPhotos.length) {
    window.addEventListener('scroll', () => {
      careerPhotos.forEach(img => {
        const rect = img.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const ratio = (rect.top / window.innerHeight - 0.5) * 0.12;
        img.style.objectPosition = `center ${50 + ratio * 100}%`;
      });
    }, { passive: true });
  }

  /* ---- HERO IMAGE PARALLAX ---- */
  const heroImg = document.querySelector('.hero-image img');
  const heroEl  = document.querySelector('.hero');
  if (heroImg && heroEl) {
    window.addEventListener('scroll', () => {
      const rect = heroEl.getBoundingClientRect();
      if (rect.bottom < 0) return;
      const offset = Math.max(0, -rect.top) * 0.18;
      heroImg.style.transform = `translateY(${offset}px)`;
    }, { passive: true });
  }

  /* ---- ACTIVE NAV LINK ON SCROLL (scrollspy) ---- */
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
  if (sections.length && navLinks.length) {
    const spyObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    sections.forEach(s => spyObs.observe(s));
  }

});
