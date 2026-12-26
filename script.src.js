/* Vatan-Tech Solutions: Accessible interactions & modern enhancements */
document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  // Remove loader once window is loaded
  window.addEventListener('load', () => document.body.classList.add('loaded'));
  if (document.readyState === 'complete') {
    document.body.classList.add('loaded');
  }
  setTimeout(() => document.body.classList.add('loaded'), 1200);

  // Auto copyright year
  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile Navigation toggle
  const menuBtn = $('.menu-btn');
  const nav = $('.nav nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.nav nav a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Scroll progress bar & Back-to-top button
  const progress = $('.progress');
  const topBtn = $('.to-top');
  window.addEventListener('scroll', () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && scrollable > 0) {
      progress.style.width = `${(window.scrollY / scrollable) * 100}%`;
    }
    if (topBtn) {
      topBtn.classList.toggle('show', window.scrollY > 400);
    }
  }, { passive: true });

  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Reveal elements on scroll
  const revealElements = $$('.reveal');
  if (revealElements.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('show');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('show'));
  }

  // Timeline animation observer
  const timeline = $('.timeline');
  if (timeline && 'IntersectionObserver' in window) {
    const timelineObserver = new IntersectionObserver(entries => {
      if (entries[0] && entries[0].isIntersecting) {
        timeline.classList.add('active');
        timelineObserver.unobserve(timeline);
      }
    }, { threshold: 0.3 });
    timelineObserver.observe(timeline);
  }

  // Animated statistics counters
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const end = parseInt(el.dataset.count, 10) || 0;
        const start = performance.now();
        const duration = 1400;

        const tick = now => {
          const progress = Math.min(1, (now - start) / duration);
          el.textContent = Math.floor(progress * end);
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = end;
          }
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(el => counterObserver.observe(el));
  }

  // FAQ Accordion
  $$('.faq-list article').forEach(item => {
    const btn = item.querySelector('button');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // Contact Form Submission via Web3Forms
  const form = $('.contact-form');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('[required]').forEach(input => {
        const isValid = input.checkValidity();
        input.style.borderColor = isValid ? '' : '#ef4444';
        if (!isValid) valid = false;
      });

      if (!valid) return;

      const button = form.querySelector('[type="submit"]');
      const originalText = button ? button.innerHTML : '';
      const isAr = document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl';

      let errorEl = form.querySelector('.form-error');
      if (errorEl) errorEl.style.display = 'none';

      if (button) {
        button.disabled = true;
        button.textContent = isAr ? 'جارٍ الإرسال…' : 'Sending…';
      }

      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        payload.access_key = '666c68e4-1a19-4c17-84e2-bf1a50c3728a';
payload.subject = 'New consultation request — Vatan-Tech Solutions';
payload.from_name = 'Vatan-Tech Website';
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        const result = await response.json().catch(() => null);
        if (!response.ok || !result || !(result.success === true || result.success === 'true')) {
          throw new Error((result && result.message) || 'Email delivery failed');
        }
        form.classList.add('success');
        form.reset();
        // GA4 conversion event — form submission
        if (typeof gtag === 'function') {
          gtag('event', 'generate_lead', {
            event_category: 'Contact Form',
            event_label: 'Free Consultation Request',
            value: 1
          });
        }
      } catch (error) {
        console.error('Contact form submission failed:', error.message);
        if (!errorEl) {
          errorEl = document.createElement('div');
          errorEl.className = 'form-error';
          errorEl.setAttribute('role', 'alert');
          form.appendChild(errorEl);
        }
        errorEl.textContent = isAr
          ? 'تعذر إرسال الطلب حالياً. يرجى التواصل معنا مباشرة عبر واتساب.'
          : 'We could not send your request right now. Please contact us directly on WhatsApp.';
        errorEl.style.display = 'block';
      } finally {
        if (button) {
          button.disabled = false;
          button.innerHTML = originalText;
        }
      }
    });
  }

  // GA4 engagement events
  const whatsappBtn = $('.whatsapp-float');
  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'whatsapp_click', {
          event_category: 'Engagement',
          event_label: 'WhatsApp Float Button'
        });
      }
    });
  }

  $('a.btn[href="#contact"], a.btn[href*="contact"], a.btn[href="#get-started"]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'cta_click', {
          event_category: 'CTA',
          event_label: btn.textContent.trim().substring(0, 50)
        });
      }
    });
  });

  // Button Ripple Effect
  $$('.ripple').forEach(btn => {
    btn.addEventListener('pointerdown', e => {
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty('--x', `${e.clientX - rect.left}px`);
      btn.style.setProperty('--y', `${e.clientY - rect.top}px`);
    });
  });

  // Testimonials Carousel Logic (Responsive & RTL aware)
  const track = $('.testimonial-track');
  const dots = $$('.carousel-dots button');
  const nextBtn = $('.carousel-arrows .next');
  const prevBtn = $('.carousel-arrows .prev');

  if (track) {
    let slide = 0;
    const cards = $$('.testimonial');
    const total = cards.length || 3;
    const isRtl = document.documentElement.dir === 'rtl' || document.documentElement.lang === 'ar';

    function setSlide(n) {
      slide = (n + total) % total;
      if (window.innerWidth <= 620) {
        const direction = isRtl ? 1 : -1;
        track.style.transform = `translateX(${direction * slide * 100}%)`;
        if (nextBtn) nextBtn.style.display = '';
        if (prevBtn) prevBtn.style.display = '';
      } else {
        track.style.transform = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        if (prevBtn) prevBtn.style.display = 'none';
      }
      dots.forEach((d, i) => d.classList.toggle('active', i === slide));
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => setSlide(slide + 1));
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', () => setSlide(slide - 1));
    }
    dots.forEach((d, i) => {
      d.addEventListener('click', () => setSlide(i));
    });

    window.addEventListener('resize', () => setSlide(slide), { passive: true });
  }

  // Hero visual parallax on mousemove (desktop only)
  const hero = $('.hero');
  const visual = $('.hero-visual');
  if (hero && visual) {
    hero.addEventListener('pointermove', e => {
      if (window.innerWidth < 850) return;
      const rect = visual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      visual.style.transform = `translate(${x * 6}px, ${y * 6}px)`;
    });
    hero.addEventListener('pointerleave', () => {
      visual.style.transform = '';
    });
  }
});
