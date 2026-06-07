/* =========================================
   Anvi Elektro AS — app.js
   Hero slideshow + mobile menu + GSAP
   ========================================= */

// ---- DATA ----
const SERVICES = [
  {
    name: 'BELYSNING',
    img: 'https://static.wixstatic.com/media/5cc71f_d2642fe670734d4599628883be017af7~mv2.webp/v1/fill/w_600,h_700,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/1500_bad_LED-striper.webp',
    alt: 'Belysning'
  },
  {
    name: 'VARME',
    img: 'https://static.wixstatic.com/media/5cc71f_9145b1f798ad4648af50806f11f31909~mv2.jpeg/v1/crop/x_32,y_0,w_374,h_438/fill/w_600,h_700,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/varme-2-gulvvarme.jpeg',
    alt: 'Gulvvarme'
  },
  {
    name: 'SMARTHUS',
    img: 'https://static.wixstatic.com/media/5cc71f_a1ac5cd1685248b6b9d2115248fc18e9~mv2.png/v1/crop/x_32,y_0,w_374,h_438/fill/w_600,h_700,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/eaton-miljobilde-864x864.png',
    alt: 'Smarthus'
  },
  {
    name: 'SIKRINGSSKAP',
    img: 'https://static.wixstatic.com/media/5cc71f_78391fa89250427396beb9e05e60336f~mv2.jpg/v1/fill/w_600,h_700,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/sikr.jpg',
    alt: 'Sikringsskap'
  },
  {
    name: 'ELBILLADING',
    img: 'https://static.wixstatic.com/media/5cc71f_fc0abce32bbc4f27a56dc195efdae635~mv2.jpg/v1/crop/x_1224,y_0,w_3233,h_3787/fill/w_600,h_700,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/Zaptec-AP-060923-279403.jpg',
    alt: 'Elbillading Zaptec'
  },
  {
    name: 'MARITIM',
    img: 'https://static.wixstatic.com/media/5cc71f_8639ae9d88b34127927346c979527500~mv2.jpg/v1/crop/x_237,y_0,w_427,h_500/fill/w_600,h_700,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/snarsetvaering_0.jpg',
    alt: 'Maritim elektro'
  }
];

// ---- RENDER SERVICES GRID ----
function renderServices() {
  const grid = document.getElementById('servicesGrid');
  if (!grid) return;

  const isHomePage = window.location.pathname.includes('index') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
  const items = isHomePage ? SERVICES.slice(0, 3) : SERVICES;

  grid.innerHTML = items.map(s => `
    <div class="service-card">
      <div class="service-card-img">
        <img src="${s.img}" alt="${s.alt}" loading="lazy">
      </div>
      <div class="service-card-body">
        <p class="service-card-name">${s.name}</p>
      </div>
    </div>
  `).join('');
}

// ---- HEADER SCROLL ----
function initHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// ---- MOBILE MENU ----
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

// ---- HERO SLIDESHOW ----
function initHero() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  if (!slides.length) return;

  let current = 0;
  let timer;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
  }

  function next() { goTo(current + 1); }

  function start() { timer = setInterval(next, 5000); }
  function stop() { clearInterval(timer); }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      stop();
      goTo(parseInt(dot.dataset.slide));
      start();
    });
  });

  start();
}

// ---- GSAP SCROLL REVEALS ----
function initAnimations() {
  if (typeof gsap === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.querySelectorAll('.reveal').forEach(el => {
      el.style.opacity = 1;
      el.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Hero content
  const heroContent = document.getElementById('heroContent');
  if (heroContent) {
    gsap.fromTo(heroContent,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', delay: 0.3 }
    );
  }

  // All .reveal elements
  gsap.utils.toArray('.reveal').forEach(el => {
    if (el.closest('#hero')) return; // Skip hero (already animated)
    gsap.fromTo(el,
      { opacity: 0, y: 28 },
      {
        opacity: 1, y: 0,
        duration: 0.8,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      }
    );
  });

  // Service cards stagger
  const cards = document.querySelectorAll('.service-card');
  if (cards.length) {
    gsap.fromTo(cards,
      { opacity: 0, y: 32 },
      {
        opacity: 1, y: 0,
        duration: 0.7,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: {
          trigger: cards[0],
          start: 'top 85%',
          once: true
        }
      }
    );
  }

  // Cert items fade in
  gsap.utils.toArray('.cert-item').forEach((item, i) => {
    gsap.fromTo(item,
      { opacity: 0, scale: 0.92 },
      {
        opacity: 1, scale: 1,
        duration: 0.6,
        ease: 'back.out(1.4)',
        delay: i * 0.1,
        scrollTrigger: {
          trigger: item,
          start: 'top 90%',
          once: true
        }
      }
    );
  });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  renderServices();
  initHeader();
  initMobileMenu();
  initHero();
  initAnimations();
});
