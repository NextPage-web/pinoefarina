/**
 * script.js
 * -----------------------------------------------------------------------
 * Bootstrap da aplicação. Só orquestra — a lógica real vive nos módulos.
 * -----------------------------------------------------------------------
 */

import { CONFIG } from './config.js';
import { initUI } from './ui.js';
import { initProducts } from './products.js';
import { initContent } from './content.js';
import { initCartUI } from './cart.js';
import { abrirModalOrcamentoEvento } from './modals.js';

function initLinksGlobais() {
  // Botões de WhatsApp (hero, contato, flutuante) — todos usam a mesma config central.
  document.querySelectorAll('[data-whatsapp-link]').forEach((link) => {
    const msg = encodeURIComponent(CONFIG.whatsapp.mensagemPadrao);
    link.href = `https://wa.me/${CONFIG.whatsapp.numero}?text=${msg}`;
  });

  document.querySelectorAll('[data-instagram-link]').forEach((link) => {
    link.href = CONFIG.instagram.url;
  });
}

function initBotaoOrcamento() {
  document.querySelectorAll('[data-action="fazer-orcamento"]').forEach((btn) =>
    btn.addEventListener('click', abrirModalOrcamentoEvento)
  );
}

function initAnoRodape() {
  const el = document.querySelector('[data-ano-atual]');
  if (el) el.textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', () => {
  initUI();
  initLinksGlobais();
  initBotaoOrcamento();
  initAnoRodape();
  initCartUI();
  initProducts();
  initContent();
});
