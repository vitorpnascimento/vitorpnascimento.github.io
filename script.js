/* ================================================
   VITOR NASCIMENTO — PORTFOLIO EDITORIAL
   script.js
   ================================================ */

/* ------------------------------------------------
   1. THEME TOGGLE
   ------------------------------------------------ */
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const THEME_KEY   = 'vn-theme';

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
}

(function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  // Default is dark if nothing saved
  applyTheme(saved || 'dark');
})();

themeToggle.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ------------------------------------------------
   2. CUSTOM CURSOR — single diamond with lerp
      Skipped entirely on touch devices
   ------------------------------------------------ */
const cursor    = document.getElementById('cursor');
const isTouch   = window.matchMedia('(hover: none)').matches;

if (!isTouch && cursor) {
  let mouseX = 0, mouseY = 0;
  let cx = 0, cy = 0;

  document.addEventListener('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  (function animateCursor() {
    cx += (mouseX - cx) * 0.22;
    cy += (mouseY - cy) * 0.22;
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
    requestAnimationFrame(animateCursor);
  })();

  // Hover: expand + accent color
  document.querySelectorAll('a, button, .area-item, .exp-tag, .stat-item').forEach(function(el) {
    el.addEventListener('mouseenter', function() { document.body.classList.add('cursor-hover'); });
    el.addEventListener('mouseleave', function() { document.body.classList.remove('cursor-hover'); });
  });

  // Click: quick squish
  document.addEventListener('mousedown', function() { document.body.classList.add('cursor-click'); });
  document.addEventListener('mouseup',   function() { document.body.classList.remove('cursor-click'); });
} else if (cursor) {
  // Touch device: hide cursor element and restore default cursor
  cursor.style.display = 'none';
  document.body.style.cursor = 'auto';
}

/* ------------------------------------------------
   3. PROGRESS BAR
   ------------------------------------------------ */
const progressBar = document.getElementById('progress-bar');

function updateProgressBar() {
  const scrollTop    = window.scrollY;
  const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
  const progress     = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = Math.min(progress, 100) + '%';
}

/* ------------------------------------------------
   4. NAVBAR — scroll effect & active link
   ------------------------------------------------ */
const navbar    = document.getElementById('navbar');
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

function updateNavbar() {
  // Scrolled class
  navbar.classList.toggle('scrolled', window.scrollY > 30);

  // Active link via scroll position
  let current = '';
  sections.forEach(function(sec) {
    const top = sec.offsetTop - 80;
    if (window.scrollY >= top) {
      current = sec.id;
    }
  });

  navLinks.forEach(function(link) {
    const href = link.getAttribute('href').replace('#', '');
    link.classList.toggle('active', href === current);
  });
}

/* ------------------------------------------------
   5. SCROLL TO TOP
   ------------------------------------------------ */
const scrollTopBtn = document.getElementById('scrollTop');

function updateScrollTop() {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
}

scrollTopBtn.addEventListener('click', function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ------------------------------------------------
   Combined scroll handler
   ------------------------------------------------ */
window.addEventListener('scroll', function() {
  updateProgressBar();
  updateNavbar();
  updateScrollTop();
}, { passive: true });

// Call once on init
updateProgressBar();
updateNavbar();
updateScrollTop();

/* ------------------------------------------------
   6. MOBILE HAMBURGER
   ------------------------------------------------ */
const hamburger = document.getElementById('hamburger');
const navList   = document.getElementById('navLinks');

hamburger.addEventListener('click', function() {
  const isOpen = navList.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflowY = isOpen ? 'hidden' : '';
});

// Close when a link is clicked
navList.querySelectorAll('.nav-link').forEach(function(link) {
  link.addEventListener('click', closeMenu);
});

// Close on outside click
document.addEventListener('click', function(e) {
  if (navList.classList.contains('open') && !navbar.contains(e.target)) {
    closeMenu();
  }
});

function closeMenu() {
  navList.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflowY = '';
}

/* ------------------------------------------------
   7. SMOOTH SCROLL (anchor links)
   ------------------------------------------------ */
document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
  anchor.addEventListener('click', function(e) {
    const href   = this.getAttribute('href');
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navHeight = 60;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
    window.scrollTo({ top: top, behavior: 'smooth' });
    // Close mobile menu if open
    closeMenu();
  });
});

/* ------------------------------------------------
   8. SCROLL REVEAL ANIMATIONS + SKILL BARS
   ------------------------------------------------ */
const revealObserver = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (!entry.isIntersecting) return;

    entry.target.classList.add('is-visible');

    // Animate skill bars when .skills-cols (or any reveal parent) comes into view
    entry.target.querySelectorAll('.skill-fill').forEach(function(fill) {
      const targetWidth = fill.getAttribute('data-w');
      if (targetWidth) {
        // Small delay so the transition is visible
        requestAnimationFrame(function() {
          fill.style.width = targetWidth + '%';
        });
      }
    });

    revealObserver.unobserve(entry.target);
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -40px 0px'
});

document.querySelectorAll('.reveal').forEach(function(el) {
  revealObserver.observe(el);
});

/* ------------------------------------------------
   9. CONTACT FORM — validation + mailto
   ------------------------------------------------ */
const form     = document.getElementById('contactForm');
const feedback = document.getElementById('formFeedback');

function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function setFieldError(fieldId, errId, msg) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(errId);
  if (!field || !errEl) return;
  errEl.textContent = msg;
  if (msg) {
    field.classList.add('error');
  } else {
    field.classList.remove('error');
  }
}

function clearFeedback() {
  feedback.textContent = '';
  feedback.className   = '';
  feedback.style.display = 'none';
}

// Live clear errors on input
['fNome', 'fEmail', 'fMensagem'].forEach(function(id) {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('input', function() {
      el.classList.remove('error');
      const errId = 'err' + id.replace('f', '');
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = '';
      clearFeedback();
    });
  }
});

function validateForm() {
  let valid = true;

  // Nome
  const nome = getVal('fNome');
  if (!nome) {
    setFieldError('fNome', 'errNome', 'Por favor, informe seu nome.');
    valid = false;
  } else if (nome.length < 2) {
    setFieldError('fNome', 'errNome', 'Nome muito curto (mínimo 2 caracteres).');
    valid = false;
  } else {
    setFieldError('fNome', 'errNome', '');
  }

  // Email
  const email   = getVal('fEmail');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    setFieldError('fEmail', 'errEmail', 'Por favor, informe seu e-mail.');
    valid = false;
  } else if (!emailRe.test(email)) {
    setFieldError('fEmail', 'errEmail', 'E-mail inválido.');
    valid = false;
  } else {
    setFieldError('fEmail', 'errEmail', '');
  }

  // Mensagem
  const mensagem = getVal('fMensagem');
  if (!mensagem) {
    setFieldError('fMensagem', 'errMensagem', 'Por favor, escreva uma mensagem.');
    valid = false;
  } else if (mensagem.length < 10) {
    setFieldError('fMensagem', 'errMensagem', 'Mensagem muito curta (mínimo 10 caracteres).');
    valid = false;
  } else {
    setFieldError('fMensagem', 'errMensagem', '');
  }

  return valid;
}

form.addEventListener('submit', function(e) {
  e.preventDefault();
  clearFeedback();

  if (!validateForm()) return;

  const nome     = getVal('fNome');
  const email    = getVal('fEmail');
  const assunto  = getVal('fAssunto') || 'Contato pelo Portfólio';
  const mensagem = getVal('fMensagem');

  // Build mailto URL
  const subject = encodeURIComponent('[Portfólio] ' + assunto + ' — ' + nome);
  const body    = encodeURIComponent(
    'Olá Vitor,\n\n' + mensagem + '\n\n---\nEnviado por: ' + nome + '\nE-mail: ' + email
  );
  const mailtoURL = 'mailto:vitorpnascimento2005@gmail.com?subject=' + subject + '&body=' + body;

  // Open default mail client
  window.location.href = mailtoURL;

  // Show success feedback
  setTimeout(function() {
    feedback.textContent = 'Seu cliente de e-mail foi aberto. Obrigado pelo contato!';
    feedback.className   = 'ok';
    form.reset();
  }, 800);
});

/* ------------------------------------------------
   10. FOOTER YEAR
   ------------------------------------------------ */
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
