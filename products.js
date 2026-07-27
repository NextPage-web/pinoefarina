/**
 * products.js
 * -----------------------------------------------------------------------
 * Renderização de produtos. Não sabe se os dados vieram de um array local
 * ou do Firebase — apenas consome data-service.js e desenha os cards.
 * O mesmo template de card é usado em Pães e Pizzas (zero duplicação).
 * -----------------------------------------------------------------------
 */

import { getPaes, getPizzas } from './data-service.js';
import { cartState } from './cart.js';

function _formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Template genérico de card — reutilizado para qualquer categoria.
 * @param {Object} produto
 */
function renderProductCard(produto) {
  return `
    <article class="product-card reveal" data-product-id="${produto.id}">
      <div class="product-card__media">
        <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy"
             onerror="this.src='https://placehold.co/600x450/1c1815/ebdfc9?text=Pino%26Farina'" />
        ${produto.destaque ? '<span class="product-card__badge">Destaque</span>' : ''}
      </div>
      <div class="product-card__body">
        <h3 class="product-card__nome">${produto.nome}</h3>
        <p class="product-card__descricao">${produto.descricao}</p>
        <div class="product-card__footer">
          <span class="product-card__preco">${_formatarMoeda(produto.preco)}</span>
          <button type="button" class="btn btn--adicionar" data-action="adicionar">
            Adicionar
          </button>
        </div>
      </div>
    </article>`;
}

/**
 * Renderiza uma lista de produtos dentro de um container e liga o
 * evento de "adicionar ao carrinho" via delegação (um único listener).
 * @param {string} containerSelector
 * @param {Function} fetchFn - função assíncrona de data-service.js
 */
async function renderProductList(containerSelector, fetchFn) {
  const container = document.querySelector(containerSelector);
  if (!container) return;

  container.innerHTML = '<div class="products-loading">Carregando...</div>';

  try {
    const produtos = await fetchFn();
    container.innerHTML = produtos.map(renderProductCard).join('');
    _observarReveal(container);
  } catch (erro) {
    container.innerHTML = '<p class="products-erro">Não foi possível carregar os produtos agora.</p>';
    console.error('[products] erro ao carregar lista:', erro);
  }

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="adicionar"]');
    if (!btn) return;
    const card = btn.closest('[data-product-id]');
    const id = card.dataset.productId;

    fetchFn().then((produtos) => {
      const produto = produtos.find((p) => p.id === id);
      if (produto) {
        cartState.addItem(produto);
        _microfeedback(btn);
      }
    });
  });
}

/** Pequena microinteração de confirmação no botão, sem libs externas. */
function _microfeedback(btn) {
  const textoOriginal = btn.textContent;
  btn.textContent = 'Adicionado ✓';
  btn.classList.add('btn--sucesso');
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = textoOriginal;
    btn.classList.remove('btn--sucesso');
    btn.disabled = false;
  }, 1200);
}

/** Aplica o scroll-reveal aos cards recém-inseridos no DOM. */
function _observarReveal(container) {
  const alvo = window.__pfScrollObserver;
  if (!alvo) return;
  container.querySelectorAll('.reveal').forEach((el) => alvo.observe(el));
}

export function initProducts() {
  renderProductList('[data-product-list="paes"]', getPaes);
  renderProductList('[data-product-list="pizzas"]', getPizzas);
}
