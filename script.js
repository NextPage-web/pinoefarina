/* ==========================================================
   Pino&Farina — script.js
   Renderização do cardápio, interações de UI (menus, modais,
   carrinho), animações de entrada e integração com WhatsApp.
   Depende de cart.js (deve ser carregado antes deste arquivo).
========================================================== */

/* ---------- CONFIGURAÇÃO GERAL ---------- */
const WHATSAPP_NUMBER = '5511958927035'; // (11) 95892-7035 — Pino&Farina

/* Catálogo de produtos (dados de exemplo — ajuste nomes, descrições,
   preços e imagens reais quando disponíveis). Cada categoria bate com
   o id do painel/grid correspondente no HTML. */
const PRODUCTS = [
  // ---- PIZZAS ----
  { id: 'pizza-margherita', categoria: 'pizzas', nome: 'Margherita', desc: 'Molho de tomate San Marzano, mussarela de búfala, manjericão fresco e azeite extravirgem.', preco: 48, tag: 'Mais pedida' },
  { id: 'pizza-marinara', categoria: 'pizzas', nome: 'Marinara', desc: 'Molho de tomate, alho laminado, orégano fresco e azeite extravirgem — a clássica napolitana.', preco: 42 },
  { id: 'pizza-funghi', categoria: 'pizzas', nome: 'Funghi e Trufa', desc: 'Mussarela, mix de cogumelos frescos e um toque de azeite trufado.', preco: 56, tag: 'Especial' },
  { id: 'pizza-diavola', categoria: 'pizzas', nome: 'Diavola', desc: 'Molho de tomate, mussarela, calabresa artesanal picante e pimenta biquinho.', preco: 52 },
  { id: 'pizza-quattro-formaggi', categoria: 'pizzas', nome: 'Quattro Formaggi', desc: 'Mussarela, gorgonzola, parmesão e provolone defumado.', preco: 58 },
  { id: 'pizza-burrata', categoria: 'pizzas', nome: 'Burrata e Tomate Confit', desc: 'Base branca, burrata fresca, tomates confitados e manjericão.', preco: 62, tag: 'Premium' },

  // ---- PÃES ----
  { id: 'pao-levain', categoria: 'paes', nome: 'Pão Levain Tradicional', desc: 'Fermentação natural de 48h, casca crocante e miolo aerado.', preco: 28 },
  { id: 'pao-integral', categoria: 'paes', nome: 'Pão Integral de Fermentação Natural', desc: 'Farinha integral, sementes selecionadas e fermentação lenta.', preco: 30 },
  { id: 'pao-azeitona', categoria: 'paes', nome: 'Pão de Azeitonas', desc: 'Levain artesanal recheado com azeitonas pretas e ervas.', preco: 32 },
  { id: 'pao-fococcia', categoria: 'paes', nome: 'Focaccia da Casa', desc: 'Alecrim fresco, flor de sal e azeite extravirgem.', preco: 26 },
  { id: 'pao-doce', categoria: 'paes', nome: 'Pão Doce de Fermentação Natural', desc: 'Toque suave de mel, macio por dentro e dourado por fora.', preco: 24 },

  // ---- DOCES ----
  { id: 'doce-tiramisu', categoria: 'doces', nome: 'Tiramisù da Casa', desc: 'Receita tradicional italiana com café espresso e mascarpone.', preco: 22 },
  { id: 'doce-cannoli', categoria: 'doces', nome: 'Cannoli Siciliano', desc: 'Massa crocante recheada com creme de ricota doce.', preco: 18 },
  { id: 'doce-panna-cotta', categoria: 'doces', nome: 'Panna Cotta', desc: 'Calda de frutas vermelhas artesanal.', preco: 20 },
  { id: 'doce-bomboloni', categoria: 'doces', nome: 'Bomboloni Recheado', desc: 'Sonho italiano recheado com creme de baunilha.', preco: 14 },

  // ---- BEBIDAS ----
  { id: 'bebida-suco', categoria: 'bebidas', nome: 'Suco Natural', desc: 'Sabores da estação, feito na hora.', preco: 12 },
  { id: 'bebida-refri', categoria: 'bebidas', nome: 'Refrigerante Lata', desc: 'Gelado, diversas opções.', preco: 8 },
  { id: 'bebida-agua', categoria: 'bebidas', nome: 'Água com/sem Gás', desc: '500ml.', preco: 6 },
  { id: 'bebida-vinho', categoria: 'bebidas', nome: 'Taça de Vinho Tinto', desc: 'Seleção italiana, harmoniza com as pizzas da casa.', preco: 26 },

  // ---- COMBOS ----
  { id: 'combo-casal', categoria: 'combos', nome: 'Combo Casal', desc: '1 pizza média + 2 bebidas + 1 sobremesa para compartilhar.', preco: 89, tag: 'Economia' },
  { id: 'combo-familia', categoria: 'combos', nome: 'Combo Família', desc: '2 pizzas grandes + pão de alho + 4 bebidas.', preco: 159, tag: 'Economia' },
];

/* ---------- HELPERS ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function formatPrice(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function waLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function showToast(message, type = 'success') {
  const container = $('#toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* ---------- LINKS DE WHATSAPP FIXOS (header, hero, mobile, footer, cta final) ---------- */
function setupStaticWhatsappLinks() {
  const genericMsg = 'Olá! Vim pelo site da Pino&Farina e gostaria de fazer um pedido. 🍕🥖';
  const link = waLink(genericMsg);
  ['#btnHeaderWhatsapp', '#btnHeroWhatsapp', '#btnMobileWhatsapp', '#btnFooterWhatsapp', '#btnPizzaCtaWhatsapp']
    .forEach((sel) => { const el = $(sel); if (el) el.href = link; });
}

/* ---------- RENDERIZAÇÃO DO CARDÁPIO ---------- */
const GRID_BY_CATEGORY = {
  pizzas: '#gridPizzas',
  paes: '#gridPaes',
  doces: '#gridDoces',
  bebidas: '#gridBebidas',
  combos: '#gridCombos',
};

const CATEGORY_ICON = {
  pizzas: 'fa-pizza-slice',
  paes: 'fa-wheat-awn',
  doces: 'fa-cookie-bite',
  bebidas: 'fa-wine-bottle',
  combos: 'fa-box-open',
};

function productCardHTML(product) {
  const icon = CATEGORY_ICON[product.categoria] || 'fa-utensils';
  return `
    <article class="product-card" data-product-id="${product.id}">
      <div class="product-card__image">
        ${product.imagem
          ? `<img src="${product.imagem}" alt="${product.nome}">`
          : `<i class="fa-solid ${icon} product-card__image-icon"></i><span class="product-card__image-caption">Foto em breve</span>`}
        ${product.tag ? `<span class="product-card__tag">${product.tag}</span>` : ''}
      </div>
      <div class="product-card__body">
        <h4 class="product-card__title">${product.nome}</h4>
        <p class="product-card__desc">${product.desc}</p>
        <div class="product-card__footer">
          <span class="product-card__price">${formatPrice(product.preco)}</span>
          <button class="product-card__add-btn" data-action="open-product" data-id="${product.id}" aria-label="Ver ${product.nome}">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </div>
    </article>`;
}

function renderProducts() {
  Object.entries(GRID_BY_CATEGORY).forEach(([categoria, gridSelector]) => {
    const grid = $(gridSelector);
    if (!grid) return;
    const produtosDaCategoria = PRODUCTS.filter((p) => p.categoria === categoria);
    grid.innerHTML = produtosDaCategoria.map(productCardHTML).join('');
  });
}

/* ---------- ABAS DO CARDÁPIO ---------- */
function setupMenuTabs() {
  const tabs = $$('.menu-tabs__btn');
  const panels = $$('.menu-category');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.category;
      tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      panels.forEach((p) => { p.hidden = p.dataset.categoryPanel !== target; });
    });
  });
}

/* ---------- MODAL DE PRODUTO ---------- */
let produtoSelecionado = null;
let qtdSelecionada = 1;

function openProductModal(productId) {
  produtoSelecionado = PRODUCTS.find((p) => p.id === productId);
  if (!produtoSelecionado) return;
  qtdSelecionada = 1;

  $('#productModalTitle').textContent = produtoSelecionado.nome;
  $('#productModalDesc').textContent = produtoSelecionado.desc;
  $('#productModalPrice').textContent = formatPrice(produtoSelecionado.preco);
  $('#productModalNotes').value = '';
  $('#productModalQtyValue').textContent = qtdSelecionada;

  const imgEl = $('#productModalImage');
  if (produtoSelecionado.imagem) {
    imgEl.src = produtoSelecionado.imagem;
    imgEl.alt = produtoSelecionado.nome;
    imgEl.style.display = '';
  } else {
    imgEl.removeAttribute('src');
    imgEl.style.display = 'none';
  }

  toggleModal('#productModal', true);
}

function setupProductModal() {
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-action="open-product"]');
    if (trigger) openProductModal(trigger.dataset.id);
  });

  $('#btnCloseProductModal').addEventListener('click', () => toggleModal('#productModal', false));

  $('#productModalQtyMinus').addEventListener('click', () => {
    qtdSelecionada = Math.max(1, qtdSelecionada - 1);
    $('#productModalQtyValue').textContent = qtdSelecionada;
  });
  $('#productModalQtyPlus').addEventListener('click', () => {
    qtdSelecionada += 1;
    $('#productModalQtyValue').textContent = qtdSelecionada;
  });

  $('#btnConfirmAddToCart').addEventListener('click', () => {
    if (!produtoSelecionado) return;
    const notes = $('#productModalNotes').value;
    Cart.add(produtoSelecionado, qtdSelecionada, notes);
    toggleModal('#productModal', false);
    showToast(`${produtoSelecionado.nome} adicionado ao carrinho!`);
  });
}

/* ---------- CARRINHO (UI) ---------- */
function cartItemHTML(item) {
  return `
    <div class="cart-item" data-line-id="${item.lineId}">
      <div class="cart-item__image" style="display:grid;place-items:center;">
        <i class="fa-solid fa-pizza-slice" style="color:var(--branco);opacity:.6;"></i>
      </div>
      <div class="cart-item__info">
        <h5 class="cart-item__title">${item.nome}</h5>
        ${item.notes ? `<p class="cart-item__notes">Obs: ${item.notes}</p>` : ''}
        <div class="cart-item__qty">
          <button type="button" data-action="decrease" data-line-id="${item.lineId}" aria-label="Diminuir">−</button>
          <span>${item.qty}</span>
          <button type="button" data-action="increase" data-line-id="${item.lineId}" aria-label="Aumentar">+</button>
        </div>
      </div>
      <div class="cart-item__price-col">
        <span class="cart-item__price">${formatPrice(item.preco * item.qty)}</span>
        <button class="cart-item__remove" data-action="remove" data-line-id="${item.lineId}" aria-label="Remover item">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>`;
}

function renderCart() {
  const items = Cart.getItems();
  const list = $('#cartItemsList');
  const emptyState = $('#cartEmptyState');

  if (items.length === 0) {
    list.innerHTML = '';
    list.appendChild(emptyState);
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    list.innerHTML = items.map(cartItemHTML).join('');
  }

  const totalQty = Cart.getTotalQty();
  const total = Cart.getTotal();

  $('#cartBadge').textContent = totalQty;
  $('#floatingCartBadge').textContent = totalQty;
  $('#cartSubtotal').textContent = formatPrice(total);
  $('#checkoutTotal').textContent = formatPrice(total);
  $('#btnGoToCheckout').disabled = totalQty === 0;

  const floatingBtn = $('#btnFloatingCart');
  floatingBtn.hidden = totalQty === 0 || window.innerWidth > 960;
}

function setupCartEvents() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="increase"], [data-action="decrease"], [data-action="remove"]');
    if (!btn) return;
    const { action, lineId } = btn.dataset;
    if (action === 'increase') Cart.increase(lineId);
    if (action === 'decrease') Cart.decrease(lineId);
    if (action === 'remove') Cart.remove(lineId);
  });

  Cart.onChange(renderCart);

  $('#btnOpenCart').addEventListener('click', () => toggleModal('#cartDrawer', true));
  $('#btnFloatingCart').addEventListener('click', () => toggleModal('#cartDrawer', true));
  $('#btnCloseCart').addEventListener('click', () => toggleModal('#cartDrawer', false));

  $('#btnGoToCheckout').addEventListener('click', () => {
    toggleModal('#cartDrawer', false);
    toggleModal('#checkoutModal', true);
  });
}

/* ---------- CHECKOUT (ENVIO DO PEDIDO PARA O WHATSAPP) ---------- */
function setupCheckout() {
  $('#btnCloseCheckout').addEventListener('click', () => toggleModal('#checkoutModal', false));

  $$('input[name="tipoEntrega"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      $('#camposEndereco').hidden = $('input[name="tipoEntrega"]:checked').value !== 'entrega';
    });
  });

  $('#checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const items = Cart.getItems();
    if (items.length === 0) return;

    const nome = $('#clienteNome').value.trim();
    const tipoEntrega = $('input[name="tipoEntrega"]:checked').value;
    const endereco = $('#clienteEndereco').value.trim();
    const complemento = $('#clienteComplemento').value.trim();
    const pagamento = $('#clientePagamento').selectedOptions[0].textContent;
    const obs = $('#clienteObs').value.trim();
    const total = Cart.getTotal();

    let msg = `🛒 *Novo Pedido - Pino&Farina*\n\n📦 Itens:\n`;
    items.forEach((i) => {
      msg += `• ${i.qty}x ${i.nome} - ${formatPrice(i.preco * i.qty)}`;
      if (i.notes) msg += ` (Obs: ${i.notes})`;
      msg += '\n';
    });
    msg += `\n💰 Total: ${formatPrice(total)}\n\n`;
    msg += `📍 Entrega: ${tipoEntrega === 'entrega' ? 'Entrega' : 'Retirada no local'}\n`;
    if (tipoEntrega === 'entrega') {
      msg += `🏠 Endereço: ${endereco}${complemento ? ' - ' + complemento : ''}\n`;
    }
    msg += `👤 Cliente: ${nome}\n💳 Pagamento: ${pagamento}\n`;
    if (obs) msg += `📝 Obs: ${obs}\n`;

    window.open(waLink(msg), '_blank');

    Cart.clear();
    e.target.reset();
    toggleModal('#checkoutModal', false);
    showToast('Pedido enviado! Confirme o envio no WhatsApp.');
  });
}

/* ---------- FORMULÁRIO DE EVENTOS (ORÇAMENTO) ---------- */
function setupEventosForm() {
  const btnAbrir = $('#btnAbrirOrcamento');
  const card = $('#orcamentoFormCard');
  if (btnAbrir && card) {
    btnAbrir.addEventListener('click', () => {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('#orcNome').focus({ preventScroll: true });
    });
  }

  $('#orcamentoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = $('#orcNome').value.trim();
    const pessoas = $('#orcPessoas').value;
    const local = $('#orcLocal').value.trim();
    const data = $('#orcData').value;
    const horario = $('#orcHorario').value;

    const dataFormatada = data ? new Date(data + 'T00:00:00').toLocaleDateString('pt-BR') : '';

    const msg = `🎉 *Orçamento de Evento - Pino&Farina*\n\n` +
      `👤 Nome: ${nome}\n` +
      `👥 Quantidade de pessoas: ${pessoas}\n` +
      `📍 Local do evento: ${local}\n` +
      `📅 Data: ${dataFormatada}\n` +
      `🕒 Horário: ${horario}\n\n` +
      `Gostaria de solicitar um orçamento para rodízio de pizzas.`;

    window.open(waLink(msg), '_blank');
    e.target.reset();
    showToast('Solicitação enviada! Confirme o envio no WhatsApp.');
  });
}

/* ---------- FORMULÁRIO DE TREINAMENTOS (INTERESSE) ---------- */
function setupTreinamentosForm() {
  $('#treinamentoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = $('#treNome').value.trim();
    const telefone = $('#treTelefone').value.trim();
    const email = $('#treEmail').value.trim();

    const msg = `🎓 *Interesse em Treinamento - Pino&Farina*\n\n` +
      `👤 Nome: ${nome}\n` +
      `📞 Telefone: ${telefone}\n` +
      `✉️ E-mail: ${email}\n\n` +
      `Gostaria de saber mais sobre os treinamentos oferecidos.`;

    window.open(waLink(msg), '_blank');
    e.target.reset();
    showToast('Interesse enviado! Confirme o envio no WhatsApp.');
  });
}

/* ---------- PAGAMENTO PIX ---------- */
function setupPix() {
  const qrImg = $('#pixQrImage');
  const qrPlaceholder = $('#pixQrPlaceholder');
  if (qrImg) {
    qrImg.addEventListener('error', () => { qrImg.style.display = 'none'; });
    if (!qrImg.getAttribute('src')) qrImg.style.display = 'none';
  }

  $('#btnCopyPix').addEventListener('click', async () => {
    const chave = $('#pixKeyValue').textContent.trim();
    try {
      await navigator.clipboard.writeText(chave);
      showToast('Chave Pix copiada!');
    } catch (err) {
      showToast('Não foi possível copiar a chave. Copie manualmente.', 'error');
    }
  });
}

/* ---------- MODAIS / OVERLAY ---------- */
function toggleModal(selector, show) {
  const el = $(selector);
  const overlay = $('#overlay');
  if (!el) return;
  el.hidden = !show;
  overlay.hidden = !show;
  document.body.style.overflow = show ? 'hidden' : '';
}

function setupOverlay() {
  $('#overlay').addEventListener('click', () => {
    ['#cartDrawer', '#productModal', '#checkoutModal'].forEach((sel) => toggleModal(sel, false));
    closeMobileNav();
    closeSearch();
  });
}

/* ---------- HEADER: SCROLL, MENU MOBILE, BUSCA ---------- */
function setupHeaderScroll() {
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function closeMobileNav() {
  $('#mobileNav').hidden = true;
  $('#btnMenuToggle').setAttribute('aria-expanded', 'false');
}

function setupMobileNav() {
  const btn = $('#btnMenuToggle');
  const nav = $('#mobileNav');
  btn.addEventListener('click', () => {
    const isOpen = !nav.hidden;
    nav.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
  });
  $$('.mobile-nav__link').forEach((link) => link.addEventListener('click', closeMobileNav));
}

function closeSearch() {
  $('#searchBar').hidden = true;
  $('#btnSearch').setAttribute('aria-expanded', 'false');
}

function setupSearch() {
  const btn = $('#btnSearch');
  const bar = $('#searchBar');
  const input = $('#searchInput');

  btn.addEventListener('click', () => {
    const isOpen = !bar.hidden;
    bar.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
    if (!isOpen) input.focus();
  });
  $('#btnCloseSearch').addEventListener('click', closeSearch);

  input.addEventListener('input', () => {
    const termo = input.value.trim().toLowerCase();
    if (!termo) {
      renderProducts();
      return;
    }
    const encontrados = PRODUCTS.filter((p) => p.nome.toLowerCase().includes(termo));
    Object.values(GRID_BY_CATEGORY).forEach((sel) => { $(sel).innerHTML = ''; });
    encontrados.forEach((p) => {
      $(GRID_BY_CATEGORY[p.categoria]).insertAdjacentHTML('beforeend', productCardHTML(p));
    });
    // Mostra todos os painéis de categoria enquanto há busca ativa
    $$('.menu-category').forEach((panel) => { panel.hidden = false; });
    $('#cardapio').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ---------- STATUS DE FUNCIONAMENTO (ABERTO / FECHADO) ---------- */
function setupHorarioStatus() {
  // 0 = domingo ... 6 = sábado
  const HORARIOS = {
    0: [12, 22], // domingo
    2: [17, 23], // terça
    3: [17, 23], // quarta
    4: [17, 23], // quinta
    5: [17, 23], // sexta
    6: [12, 23], // sábado
    // segunda (1) fechado
  };

  const agora = new Date();
  const dia = agora.getDay();
  const hora = agora.getHours() + agora.getMinutes() / 60;
  const statusEl = $('#lojaStatus');
  const textEl = statusEl.querySelector('.horarios__status-text');

  const horarioHoje = HORARIOS[dia];
  const aberto = horarioHoje && hora >= horarioHoje[0] && hora < horarioHoje[1];

  statusEl.classList.toggle('is-open', !!aberto);
  statusEl.classList.toggle('is-closed', !aberto);
  textEl.textContent = aberto
    ? `Aberto agora — fecha às ${String(horarioHoje[1]).padStart(2, '0')}h`
    : 'Fechado no momento';
}

/* ---------- ANIMAÇÕES DE ENTRADA (SCROLL REVEAL) ---------- */
function setupScrollReveal() {
  const alvos = $$('.reveal, .about__image, .about__content, .product-card, .horarios__info, .horarios__map');
  alvos.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  $$('.reveal').forEach((el) => observer.observe(el));
}

/* ---------- RODAPÉ: ANO ATUAL ---------- */
function setupFooterYear() {
  $('#anoAtual').textContent = new Date().getFullYear();
}

/* ---------- INICIALIZAÇÃO ---------- */
document.addEventListener('DOMContentLoaded', () => {
  setupStaticWhatsappLinks();
  renderProducts();
  setupMenuTabs();
  setupProductModal();
  setupCartEvents();
  setupCheckout();
  setupEventosForm();
  setupTreinamentosForm();
  setupPix();
  setupOverlay();
  setupHeaderScroll();
  setupMobileNav();
  setupSearch();
  setupHorarioStatus();
  setupFooterYear();
  renderCart();
  setupScrollReveal();

  window.addEventListener('resize', renderCart);
});
