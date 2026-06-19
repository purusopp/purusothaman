/**
 * Purusothaman R — Portfolio Script
 * Author  : Purusothaman R
 * Handles : Loader, Particle canvas, Typing effect, Scroll reveal,
 *           Navbar, Animated counters, Skills tabs, Theme toggle,
 *           Back-to-top, Custom cursor, Contact form, Hamburger menu
 */

'use strict';

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ─────────────────────────────────────────────
   1. LOADER
───────────────────────────────────────────── */
window.addEventListener('load', () => {
  const loader = $('#loader');
  // Let the fill animation complete (~1.8s) then fade
  setTimeout(() => {
    loader.classList.add('hidden');
    // Remove from DOM after transition
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  }, 2000);
});

/* ─────────────────────────────────────────────
   2. CUSTOM CURSOR
───────────────────────────────────────────── */
(function initCursor() {
  const cursor   = $('#cursor');
  const follower = $('#cursorFollower');
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let followX = 0, followY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Smooth follower
  function animateFollower() {
    const dx = mouseX - followX;
    const dy = mouseY - followY;
    followX += dx * 0.12;
    followY += dy * 0.12;
    follower.style.left = followX + 'px';
    follower.style.top  = followY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Enlarge on interactive elements
  $$('a, button, .tab-btn, .project-card, .service-card, .skill-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(2)';
      follower.style.transform = 'translate(-50%,-50%) scale(1.5)';
      follower.style.opacity = '0.3';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(1)';
      follower.style.transform = 'translate(-50%,-50%) scale(1)';
      follower.style.opacity = '0.6';
    });
  });
})();

/* ─────────────────────────────────────────────
   3. PARTICLE CANVAS — "Tech Lattice"
───────────────────────────────────────────── */
(function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas) return;

  // Respect reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.style.display = 'none';
    return;
  }

  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const PARTICLE_COUNT = 60;
  const CONNECTION_DIST = 130;
  const PARTICLE_SIZE   = 2.2;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', () => { resize(); init(); });
  resize();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.size = Math.random() * PARTICLE_SIZE + 1;
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99,102,241,${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }
  init();

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p = particles[i], q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < CONNECTION_DIST) {
          const opacity = (1 - dist / CONNECTION_DIST) * 0.25;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(99,102,241,${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ─────────────────────────────────────────────
   4. TYPED TEXT EFFECT
───────────────────────────────────────────── */
(function initTyping() {
  const el = $('#typedText');
  if (!el) return;

  const phrases = [
    'enterprise web apps.',
    'RESTful APIs.',
    'SQL Server solutions.',
    'clean, testable code.',
    'full-stack .NET systems.',
  ];

  let phraseIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const phrase  = phrases[phraseIdx];
    const current = deleting
      ? phrase.substring(0, charIdx - 1)
      : phrase.substring(0, charIdx + 1);

    el.textContent = current;
    deleting ? charIdx-- : charIdx++;

    let delay = deleting ? 55 : 90;

    if (!deleting && charIdx === phrase.length) {
      delay = 1800; // pause at end
      deleting = true;
    } else if (deleting && charIdx === 0) {
      deleting  = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      delay = 350;
    }
    setTimeout(type, delay);
  }
  setTimeout(type, 1200); // start after loader
})();

/* ─────────────────────────────────────────────
   5. NAVBAR: sticky + active link on scroll
───────────────────────────────────────────── */
(function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  function onScroll() {
    // Sticky background
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    // Active section highlight
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 100;
      if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ─────────────────────────────────────────────
   6. HAMBURGER MOBILE MENU
───────────────────────────────────────────── */
(function initHamburger() {
  const btn   = $('#hamburger');
  const links = $('#navLinks');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  });

  // Close on link click
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', false);
    });
  });
})();

/* ─────────────────────────────────────────────
   7. DARK / LIGHT THEME TOGGLE
───────────────────────────────────────────── */
(function initTheme() {
  const btn  = $('#themeToggle');
  const icon = $('#themeIcon');
  const body = document.body;
  if (!btn) return;

  const saved = localStorage.getItem('theme') || 'dark';
  applyTheme(saved);

  btn.addEventListener('click', () => {
    const next = body.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('theme', next);
  });

  function applyTheme(theme) {
    body.dataset.theme = theme;
    if (icon) {
      icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
  }
})();

/* ─────────────────────────────────────────────
   8. SCROLL REVEAL (Intersection Observer)
───────────────────────────────────────────── */
(function initReveal() {
  const items = $$('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger cards in a group
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  // Add stagger delays for grid children
  $$('.skills-grid, .projects-grid, .services-grid, .about-highlights').forEach(grid => {
    [...grid.children].forEach((child, idx) => {
      child.dataset.delay = idx * 80;
    });
  });

  items.forEach(el => observer.observe(el));
})();

/* ─────────────────────────────────────────────
   9. ANIMATED SKILL BARS
   Trigger when the tab is shown and section is visible
───────────────────────────────────────────── */
(function initSkillBars() {
  function animateBarsIn(panel) {
    $$('.skill-fill', panel).forEach(bar => {
      setTimeout(() => bar.classList.add('animated'), 100);
    });
  }

  // Observe skills section
  const skillsSection = $('#skills');
  if (!skillsSection) return;

  const sectionObserver = new IntersectionObserver(
    entries => {
      if (entries[0].isIntersecting) {
        const activePanel = $('.skills-panel.active');
        if (activePanel) animateBarsIn(activePanel);
        sectionObserver.disconnect();
      }
    },
    { threshold: 0.2 }
  );
  sectionObserver.observe(skillsSection);

  // Tab switching
  $$('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.tab-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const tabId = 'tab-' + btn.dataset.tab;
      $$('.skills-panel').forEach(panel => panel.classList.remove('active'));
      const panel = $('#' + tabId);
      if (panel) {
        panel.classList.add('active');
        // Re-run reveal for newly visible cards
        $$('.reveal', panel).forEach(el => el.classList.add('visible'));
        animateBarsIn(panel);
      }
    });
  });
})();

/* ─────────────────────────────────────────────
   10. ANIMATED COUNTERS
───────────────────────────────────────────── */
(function initCounters() {
  const counters = $$('.stat-num');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const dur    = 1400;
        const step   = 16;
        const increment = target / (dur / step);
        let current = 0;

        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            el.textContent = target;
            clearInterval(timer);
          } else {
            el.textContent = Math.floor(current);
          }
        }, step);

        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach(el => observer.observe(el));
})();

/* ─────────────────────────────────────────────
   11. BACK TO TOP BUTTON
───────────────────────────────────────────── */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ─────────────────────────────────────────────
   12. CONTACT FORM — EmailJS + 3D flip
   ⚠️  Replace YOUR_PUBLIC_KEY, YOUR_SERVICE_ID, YOUR_TEMPLATE_ID
       with your actual EmailJS credentials from emailjs.com
───────────────────────────────────────────── */
(function initContactForm() {
  // ── EmailJS config ── replace these three values ──
  const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';   // e.g. 'abc123XYZ'
  const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';   // e.g. 'service_xxxxxx'
  const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';  // e.g. 'template_xxxxxx'

  // Init EmailJS
  if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  const form    = $('#contactForm');
  const card    = $('#form3dCard');
  const sendBtn = $('#sendBtn');
  const errDiv  = $('#formError');
  const reBtn   = $('#sendAnother');

  if (!form) return;

  // ── 3D tilt on mouse move ──
  const scene = $('#form3dScene');
  const frontFace = form.closest('.form-3d-front');
  if (scene && frontFace) {
    scene.addEventListener('mousemove', e => {
      if (card && card.classList.contains('flipped')) return;
      const rect = scene.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rx = (-dy * 8).toFixed(2);
      const ry = ( dx * 8).toFixed(2);
      frontFace.style.setProperty('--rx', rx + 'deg');
      frontFace.style.setProperty('--ry', ry + 'deg');
    });
    scene.addEventListener('mouseleave', () => {
      frontFace.style.setProperty('--rx', '0deg');
      frontFace.style.setProperty('--ry', '0deg');
    });
  }

  // ── Form submit ──
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (errDiv) errDiv.textContent = '';

    // Validate
    const inputs = $$('[required]', form);
    let valid = true;
    inputs.forEach(input => {
      input.style.borderColor = '';
      if (!input.value.trim()) {
        input.style.borderColor = '#ef4444';
        valid = false;
      }
    });
    if (!valid) {
      if (errDiv) errDiv.textContent = 'Please fill in all required fields.';
      return;
    }

    // Loading state
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';

    try {
      if (typeof emailjs !== 'undefined' && EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID') {
        // Real EmailJS send
        const params = {
          from_name : (form.from_fname.value + ' ' + form.from_lname.value).trim(),
          reply_to  : form.reply_to.value,
          subject   : form.subject.value,
          message   : form.message.value,
        };
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params);
      } else {
        // Simulate if keys not configured
        await new Promise(r => setTimeout(r, 1600));
      }

      // Flip to success face
      form.reset();
      if (card) card.classList.add('flipped');

      // Re-animate SVG paths each time
      $$('.success-circle-path, .success-check-path').forEach(p => {
        p.style.animation = 'none';
        p.getBoundingClientRect(); // reflow
        p.style.animation = '';
      });

    } catch (err) {
      console.error('EmailJS error:', err);
      if (errDiv) errDiv.textContent = 'Failed to send. Please try again or email directly.';
    } finally {
      sendBtn.disabled = false;
      sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    }
  });

  // ── Send another ──
  if (reBtn) {
    reBtn.addEventListener('click', () => {
      if (card) card.classList.remove('flipped');
    });
  }
})();

/* ─────────────────────────────────────────────
   13. SMOOTH SCROLL for anchor links
───────────────────────────────────────────── */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ─────────────────────────────────────────────
   14. TIMELINE — stagger items with different delays
───────────────────────────────────────────── */
(function initTimeline() {
  $$('.timeline-item').forEach((item, i) => {
    item.dataset.delay = i * 150;
  });
})();
