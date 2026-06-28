/* ════════════════════════════════════════════════════════════════
   Katherine Ochoa — Portfolio JavaScript
   ════════════════════════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────────
   1. DARK MODE
   ────────────────────────────────────────── */
const darkBtn  = document.getElementById('dark-mode-btn');
const darkIcon = document.getElementById('dark-icon');
const html     = document.documentElement;

// Restore preference
const storedTheme = localStorage.getItem('ko-theme') || 'light';
html.setAttribute('data-theme', storedTheme);
updateDarkIcon(storedTheme);

darkBtn.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('ko-theme', next);
  updateDarkIcon(next);
});

function updateDarkIcon(theme) {
  darkIcon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

/* ──────────────────────────────────────────
   2. NAVBAR: SCROLL SHRINK + ACTIVE LINK
   ────────────────────────────────────────── */
const navbar   = document.getElementById('navbar');
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function updateNavbar() {
  // Shrink on scroll
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active section highlight
  let current = '';
  sections.forEach(sec => {
    const top = sec.getBoundingClientRect().top;
    if (top <= 100) current = sec.id;
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

/* ──────────────────────────────────────────
   3. HAMBURGER MENU
   ────────────────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const navLinksContainer = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  const isOpen = navLinksContainer.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

// Close on link click (mobile)
navLinksContainer.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinksContainer.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close on outside click
document.addEventListener('click', e => {
  if (!navbar.contains(e.target)) {
    navLinksContainer.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
});

/* ──────────────────────────────────────────
   4. SCROLL PROGRESS BAR
   ────────────────────────────────────────── */
const progressBar = document.getElementById('scroll-progress');

function updateProgress() {
  const scrollTop  = window.scrollY;
  const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
  const progress   = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;
  progressBar.setAttribute('aria-valuenow', Math.round(progress));
}

window.addEventListener('scroll', updateProgress, { passive: true });

/* ──────────────────────────────────────────
   5. INTERSECTION OBSERVER — Card animations
   ────────────────────────────────────────── */
const animatedCards = document.querySelectorAll('.animate-card');

const cardObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Once visible, no need to keep observing
        cardObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

animatedCards.forEach(card => cardObserver.observe(card));

/* ──────────────────────────────────────────
   6. SOFTWARE BAR ANIMATION (width: 0 → level)
   ────────────────────────────────────────── */
const swBars = document.querySelectorAll('.sw-bar');

// Initially set to 0; animate when card becomes visible
swBars.forEach(bar => {
  bar.style.width = '0%';
});

const barObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const level = entry.target.style.getPropertyValue('--level') || '0';
        // Short delay for stagger feel
        setTimeout(() => {
          entry.target.style.width = `${level}%`;
        }, 200);
        barObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

swBars.forEach(bar => barObserver.observe(bar));

/* ──────────────────────────────────────────
   7. MODAL
   ────────────────────────────────────────── */
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('open');
  modal.focus();
  document.body.style.overflow = 'hidden';

  // Trap focus inside modal
  trapFocus(modal);
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

// Close modal with Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      closeModal(m.id);
    });
  }
});

function trapFocus(element) {
  const focusable = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last  = focusable[focusable.length - 1];

  element.addEventListener('keydown', function onKeyDown(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) { last.focus(); e.preventDefault(); }
    } else {
      if (document.activeElement === last) { first.focus(); e.preventDefault(); }
    }

    // Stop trapping when modal closes
    if (!element.classList.contains('open')) {
      element.removeEventListener('keydown', onKeyDown);
    }
  });
}

// Expose globally for inline handlers
window.openModal  = openModal;
window.closeModal = closeModal;

/* ──────────────────────────────────────────
   8. SMOOTH BACKGROUND GRADIENT on SCROLL
   ────────────────────────────────────────── */
// The CSS gradient is already defined; here we add a subtle parallax-like hue shift
// to reinforce the scroll experience using CSS custom property transitions.
const body = document.body;
let ticking = false;

function updateBgGradient() {
  const progress = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
  // Shift hue slightly as user scrolls — light mode only
  if (html.getAttribute('data-theme') === 'light') {
    const hueShift = progress * 12; // up to 12deg hue rotation
    body.style.filter = `hue-rotate(${hueShift}deg)`;
  } else {
    body.style.filter = '';
  }
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateBgGradient);
    ticking = true;
  }
}, { passive: true });

/* ──────────────────────────────────────────
   9. HERO PHOTO — placeholder auto-show
   ────────────────────────────────────────── */
const profilePhoto = document.getElementById('profile-photo');
const photoFallback = document.getElementById('photo-fallback');

if (profilePhoto) {
  // If image hasn't loaded and there's an error, onerror in HTML handles it.
  // If src is the placeholder path that doesn't exist, show fallback immediately.
  profilePhoto.addEventListener('error', () => {
    profilePhoto.style.display = 'none';
    photoFallback.style.display = 'flex';
  });
  // Trigger check in case already errored
  if (!profilePhoto.complete || profilePhoto.naturalWidth === 0) {
    profilePhoto.style.display = 'none';
    photoFallback.style.display = 'flex';
  }
}

/* ──────────────────────────────────────────
   10. ACTIVE NAV on FIRST LOAD
   ────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  updateProgress();
});

/* ──────────────────────────────────────────
   11. SMOOTH SCROLL OFFSET (for fixed nav)
   ────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
    const offset = target.getBoundingClientRect().top + window.scrollY - navH - 16;
    window.scrollTo({ top: offset, behavior: 'smooth' });
  });
});
