// =========================================================
// Dent Az — интерактивность лендинга
// =========================================================
document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('is-hidden'), prefersReducedMotion ? 0 : 550);
  });
  // Safety net in case 'load' fires late / assets fail
  setTimeout(() => preloader.classList.add('is-hidden'), 2500);

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById('header');
  const toTop = document.getElementById('toTop');
  const smileFill = document.getElementById('smileFill');
  const SMILE_LEN = smileFill.getTotalLength();
  smileFill.style.strokeDasharray = String(SMILE_LEN);
  smileFill.style.strokeDashoffset = String(SMILE_LEN);

  function onScroll(){
    const scrollY = window.scrollY;
    header.classList.toggle('is-scrolled', scrollY > 8);
    toTop.classList.toggle('is-visible', scrollY > 700);

    // smile progress fill
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;
    smileFill.style.strokeDashoffset = String(SMILE_LEN - SMILE_LEN * progress);
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll('main section[id], section[id]');
  const navLinks = document.querySelectorAll('[data-nav]');
  if ('IntersectionObserver' in window){
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { threshold: 0, rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(sec => navIO.observe(sec));
  }

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  function closeMenu(){
    burger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  /* ---------- Smooth in-page nav (closes menu, accounts for fixed header) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerOffset = 88;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      closeMenu();
    });
  });

  /* ---------- Animated stat counters ---------- */
  const statNums = document.querySelectorAll('.stat__num');
  function animateCount(el){
    const target = parseFloat(el.dataset.count);
    const duration = 1400;
    const start = performance.now();
    function tick(now){
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * eased);
      el.textContent = value.toLocaleString('ru-RU');
      if (p < 1) requestAnimationFrame(tick);
    }
    if (prefersReducedMotion){ el.textContent = target.toLocaleString('ru-RU'); return; }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window){
    const statIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          animateCount(entry.target);
          statIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    statNums.forEach(el => statIO.observe(el));
  } else {
    statNums.forEach(animateCount);
  }

  /* ---------- Before / After comparators ---------- */
  document.querySelectorAll('[data-compare]').forEach(compare => {
    const beforeEl = compare.querySelector('.compare__before');
    const handle = compare.querySelector('.compare__handle');
    let dragging = false;

    function setPosition(clientX){
      const rect = compare.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));
      beforeEl.style.width = pct + '%';
      handle.style.left = pct + '%';
      handle.setAttribute('aria-valuenow', Math.round(pct));
    }

    handle.addEventListener('pointerdown', (e) => { dragging = true; handle.setPointerCapture(e.pointerId); });
    window.addEventListener('pointerup', () => dragging = false);
    compare.addEventListener('pointerdown', (e) => { dragging = true; setPosition(e.clientX); });
    window.addEventListener('pointermove', (e) => { if (dragging) setPosition(e.clientX); });

    handle.addEventListener('keydown', (e) => {
      const rect = compare.getBoundingClientRect();
      const current = parseFloat(beforeEl.style.width) || 50;
      if (e.key === 'ArrowLeft'){ setPosition(rect.left + (rect.width * (current - 5) / 100)); e.preventDefault(); }
      if (e.key === 'ArrowRight'){ setPosition(rect.left + (rect.width * (current + 5) / 100)); e.preventDefault(); }
    });
  });

  /* ---------- Reviews carousel ---------- */
  const track = document.getElementById('reviewsTrack');
  const prevBtn = document.getElementById('reviewPrev');
  const nextBtn = document.getElementById('reviewNext');
  if (track && prevBtn && nextBtn){
    function scrollByCard(dir){
      const card = track.querySelector('.review-card');
      const gap = 24;
      const distance = (card ? card.offsetWidth : 380) + gap;
      track.scrollBy({ left: dir * distance, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
    prevBtn.addEventListener('click', () => scrollByCard(-1));
    nextBtn.addEventListener('click', () => scrollByCard(1));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item__q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-item__a');
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // Close all others (accordion behaviour)
      document.querySelectorAll('.faq-item__q').forEach(otherBtn => {
        if (otherBtn !== btn){
          otherBtn.setAttribute('aria-expanded', 'false');
          otherBtn.closest('.faq-item').querySelector('.faq-item__a').style.maxHeight = null;
        }
      });

      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = isOpen ? null : answer.scrollHeight + 'px';
    });
  });

  /* ---------- Booking form ---------- */
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm){
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // NOTE: GitHub Pages has no backend. Wire this up to Formspree / Telegram bot /
      // your CRM webhook here (fetch('https://formspree.io/f/XXXXX', {...})).
      // For now we show a success state so the UX is complete end-to-end.
      bookingForm.classList.add('is-sent');
      bookingForm.reset();
    });
  }

  /* ---------- Magnetic buttons (desktop only, subtle) ---------- */
  if (window.matchMedia('(hover: hover)').matches && !prefersReducedMotion){
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

});
