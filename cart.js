/**
 * cart.js
 * -----------------------------------------------------------------------
 * Estado do carrinho + renderização do painel lateral.
 * Usa um padrão pub/sub simples: quem precisar reagir a mudanças do
 * carrinho chama cartState.subscribe(fn). Nenhum outro módulo manipula
 * o array de itens diretamente.
 *
 * TODO [FIREBASE]: quando houver autenticação, o carrinho pode ser
 * persistido em `carrinhos/{uid}` e sincronizado em tempo real (onSnapshot),
 * bastando plugar essa persistência dentro de _persist()/_hydrate() abaixo.
 * -----------------------------------------------------------------------
 */

import { CONFIG } from './config.js';

const STORAGE_KEY = 'pf_cart_v1';

function _formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

class CartState {
  constructor() {
    this.items = this._hydrate();
    this._subscribers = [];
  }

  subscribe(fn) {
    this._subscribers.push(fn);
    fn(this.getSnapshot());
    return () => {
      this._subscribers = this._subscribers.filter((s) => s !== fn);
    };
  }

  _notify() {
    const snapshot = this.getSnapshot();
    this._persist();
    this._subscribers.forEach((fn) => fn(snapshot));
  }

  _persist() {
    // Persistência local apenas para não perder o carrinho ao navegar
    // entre seções da mesma página. TODO [FIREBASE]: trocar por Firestore.
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch (e) {
      /* sessionStorage indisponível — segue sem persistência */
    }
  }

  _hydrate() {
    try {
      const salvo = sessionStorage.getItem(STORAGE_KEY);
      return salvo ? JSON.parse(salvo) : [];
    } catch (e) {
      return [];
    }
  }

  addItem(produto) {
    const existente = this.items.find((i) => i.id === produto.id);
    if (existente) {
      existente.quantidade += 1;
    } else {
      this.items.push({
        id: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        imagem: produto.imagem,
        quantidade: 1
      });
    }
    this._notify();
  }

  removeItem(id) {
    this.items = this.items.filter((i) => i.id !== id);
    this._notify();
  }

  updateQuantidade(id, quantidade) {
    const item = this.items.find((i) => i.id === id);
    if (!item) return;
    item.quantidade = Math.max(1, quantidade);
    this._notify();
  }

  clear() {
    this.items = [];
    this._notify();
  }

  getSubtotal() {
    return this.items.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
  }

  getTotalItens() {
    return this.items.reduce((soma, item) => soma + item.quantidade, 0);
  }

  getSnapshot() {
    return {
      items: [...this.items],
      subtotal: this.getSubtotal(),
      totalItens: this.getTotalItens()
    };
  }
}

export const cartState = new CartState();

/**
 * Monta a mensagem formatada e abre o WhatsApp com o pedido preenchido.
 * TODO [FIREBASE]: antes de abrir o WhatsApp, salvar o pedido em
 * `pedidos/{id}` para termos histórico e status de atendimento.
 */
export function finalizarPedidoWhatsApp() {
  if (cartState.items.length === 0) return;

  const linhas = cartState.items.map(
    (item) => `• ${item.quantidade}x ${item.nome} — ${_formatarMoeda(item.preco * item.quantidade)}`
  );

  const mensagem = [
    '*Novo pedido — Pino&Farina*',
    '',
    ...linhas,
    '',
    `*Total: ${_formatarMoeda(cartState.getSubtotal())}*`,
    '',
    'Aguardo confirmação, obrigado!'
  ].join('\n');

  const url = `https://wa.me/${CONFIG.whatsapp.numero}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, '_blank', 'noopener');
}

// ---------------------------------------------------------------------
// Renderização do painel lateral (view). Mantida no mesmo arquivo por
// coesão, mas isolada em funções puras que só leem o snapshot recebido.
// ---------------------------------------------------------------------

function _renderCartItem(item) {
  return `
    <li class="cart-item" data-cart-item="${item.id}">
      <img class="cart-item__img" src="${item.imagem}" alt="${item.nome}" loading="lazy" />
      <div class="cart-item__info">
        <p class="cart-item__nome">${item.nome}</p>
        <p class="cart-item__preco">${_formatarMoeda(item.preco)}</p>
        <div class="cart-item__qty">
          <button type="button" class="qty-btn" data-action="diminuir" aria-label="Diminuir quantidade">−</button>
          <span class="qty-valor">${item.quantidade}</span>
          <button type="button" class="qty-btn" data-action="aumentar" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <button type="button" class="cart-item__remover" data-action="remover" aria-label="Remover item">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
    </li>`;
}

export function initCartUI() {
  const listaEl = document.querySelector('[data-cart-list]');
  const subtotalEl = document.querySelector('[data-cart-subtotal]');
  const totalEl = document.querySelector('[data-cart-total]');
  const badgeEl = document.querySelector('[data-cart-badge]');
  const vazioEl = document.querySelector('[data-cart-empty]');
  const finalizarBtn = document.querySelector('[data-cart-finalizar]');

  if (!listaEl) return;

  cartState.subscribe(({ items, subtotal, totalItens }) => {
    listaEl.innerHTML = items.map(_renderCartItem).join('');
    subtotalEl.textContent = _formatarMoeda(subtotal);
    totalEl.textContent = _formatarMoeda(subtotal);
    badgeEl.textContent = totalItens;
    badgeEl.classList.toggle('is-visible', totalItens > 0);
    vazioEl.hidden = items.length > 0;
    finalizarBtn.disabled = items.length === 0;
  });

  // Event delegation: um único listener cuida de todos os itens,
  // inclusive os renderizados dinamicamente depois.
  listaEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const li = btn.closest('[data-cart-item]');
    const id = li.dataset.cartItem;
    const item = cartState.items.find((i) => i.id === id);

    switch (btn.dataset.action) {
      case 'aumentar':
        cartState.updateQuantidade(id, item.quantidade + 1);
        break;
      case 'diminuir':
        if (item.quantidade === 1) {
          cartState.removeItem(id);
        } else {
          cartState.updateQuantidade(id, item.quantidade - 1);
        }
        break;
      case 'remover':
        cartState.removeItem(id);
        break;
    }
  });

  finalizarBtn.addEventListener('click', finalizarPedidoWhatsApp);
}
