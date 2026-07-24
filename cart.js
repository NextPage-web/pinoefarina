/* ==========================================================
   Pino&Farina — cart.js
   Responsável apenas pelo ESTADO do carrinho: adicionar, remover,
   atualizar quantidade, calcular total e persistir em localStorage.
   Não manipula o DOM — a renderização fica a cargo do script.js.
========================================================== */

const Cart = (() => {
  const STORAGE_KEY = 'pinoefarina_cart';
  let items = [];
  const listeners = [];

  /* Carrega o carrinho salvo (se existir) ao iniciar */
  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      items = saved ? JSON.parse(saved) : [];
    } catch (e) {
      items = [];
    }
  }

  /* Persiste o estado atual e notifica quem está "escutando" o carrinho */
  function persistAndNotify() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    listeners.forEach((fn) => fn(items));
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  function add(product, qty = 1, notes = '') {
    const lineId = `${product.id}::${notes.trim()}`;
    const existing = items.find((i) => i.lineId === lineId);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        lineId,
        id: product.id,
        nome: product.nome,
        preco: product.preco,
        qty,
        notes: notes.trim(),
      });
    }
    persistAndNotify();
  }

  function updateQty(lineId, qty) {
    const item = items.find((i) => i.lineId === lineId);
    if (!item) return;
    item.qty = Math.max(1, qty);
    persistAndNotify();
  }

  function increase(lineId) {
    const item = items.find((i) => i.lineId === lineId);
    if (item) updateQty(lineId, item.qty + 1);
  }

  function decrease(lineId) {
    const item = items.find((i) => i.lineId === lineId);
    if (!item) return;
    if (item.qty <= 1) {
      remove(lineId);
    } else {
      updateQty(lineId, item.qty - 1);
    }
  }

  function remove(lineId) {
    items = items.filter((i) => i.lineId !== lineId);
    persistAndNotify();
  }

  function clear() {
    items = [];
    persistAndNotify();
  }

  function getItems() {
    return items;
  }

  function getTotalQty() {
    return items.reduce((sum, i) => sum + i.qty, 0);
  }

  function getTotal() {
    return items.reduce((sum, i) => sum + i.qty * i.preco, 0);
  }

  load();

  return { add, updateQty, increase, decrease, remove, clear, getItems, getTotalQty, getTotal, onChange };
})();
