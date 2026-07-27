/**
 * ui.js
 * -----------------------------------------------------------------------
 * Efeitos visuais globais, desacoplados de qualquer lógica de negócio:
 * header que reage ao scroll, menu mobile, scroll reveal, loading screen,
 * botão voltar ao topo e abertura do carrinho lateral.
 * -----------------------------------------------------------------------
 */

/** Header transparente no topo, sólido ao rolar — via IntersectionObserver
 *  observando um "sentinela" invisível logo abaixo do topo da página. */
function initHeaderScroll() {
  const header = document.querySelector('[data-header]');
  const sentinela = document.querySelector('[data-header-sentinel]');
  if (!header || !sentinela) return;

  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting),
    { threshold: 0 }
  );
  observer.observe(sentinela);
}

function initMenuMobile() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-nav]');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const aberto = nav.classList.toggle('is-open');
    toggle.classList.toggle('is-active', aberto);
    toggle.setAttribute('aria-expanded', String(aberto));
    document.body.classList.toggle('no-scroll', aberto);
  });

  nav.querySelectorAll('a').forEach((link) =>
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.classList.remove('is-active');
      document.body.classList.remove('no-scroll');
    })
  );
}

/** Observer global de scroll-reveal, reaproveitado por módulos que
 *  inserem conteúdo dinamicamente depois do load inicial (products/content). */
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  // Exposto globalmente para que products.js/content.js registrem
  // elementos inseridos dinamicamente após a carga inicial.
  window.__pfScrollObserver = observer;
}

function initLoadingScreen() {
  const loader = document.querySelector('[data-loading-screen]');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('is-hidden');
      setTimeout(() => loader.remove(), 700);
    }, 300);
  });
}

function initBackToTop() {
  const btn = document.querySelector('[data-back-to-top]');
  if (!btn) return;

  window.addEventListener(
    'scroll',
    () => btn.classList.toggle('is-visible', window.scrollY > 600),
    { passive: true }
  );

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initCartToggle() {
  const abrirBtns = document.querySelectorAll('[data-cart-open]');
  const fecharBtn = document.querySelector('[data-cart-close]');
  const painel = document.querySelector('[data-cart-panel]');
  const overlay = document.querySelector('[data-cart-overlay]');
  if (!painel || !overlay) return;

  const abrir = () => {
    painel.classList.add('is-open');
    overlay.classList.add('is-open');
    document.body.classList.add('no-scroll');
  };
  const fechar = () => {
    painel.classList.remove('is-open');
    overlay.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  };

  abrirBtns.forEach((btn) => btn.addEventListener('click', abrir));
  fecharBtn?.addEventListener('click', fechar);
  overlay.addEventListener('click', fechar);
}

/** Smooth scroll para os links internos do menu, considerando o header fixo. */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const alvo = document.querySelector(link.getAttribute('href'));
      if (!alvo) return;
      e.preventDefault();
      const offset = document.querySelector('[data-header]')?.offsetHeight || 0;
      window.scrollTo({
        top: alvo.getBoundingClientRect().top + window.scrollY - offset + 1,
        behavior: 'smooth'
      });
    });
  });
}

export function initUI() {
  initLoadingScreen();
  initHeaderScroll();
  initMenuMobile();
  initScrollReveal();
  initBackToTop();
  initCartToggle();
  initSmoothScroll();
}
