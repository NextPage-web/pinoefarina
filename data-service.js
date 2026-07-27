/**
 * data-service.js
 * -----------------------------------------------------------------------
 * ÚNICA camada que "sabe" de onde os dados vêm.
 *
 * Hoje: retorna arrays locais, simulando uma chamada assíncrona (Promise).
 * Amanhã [FIREBASE]: cada função abaixo passa a fazer getDocs(collection(db, "..."))
 * e resolver com o snapshot mapeado para o MESMO formato de objeto.
 *
 * Regra de ouro: nenhum outro módulo do projeto deve acessar os arrays
 * abaixo diretamente. Tudo passa por estas funções exportadas.
 * -----------------------------------------------------------------------
 */

// -------------------------------------------------------------------------
// "Banco de dados" local — modelo de documento já pensado no formato
// que o Firestore usaria (id + campos planos).
// -------------------------------------------------------------------------

const _paes = [
  {
    id: 'pao-fermentacao-natural',
    categoria: 'paes',
    nome: 'Pão de Fermentação Natural',
    descricao: 'Levain de 48 horas, crosta crocante e miolo alveolado. Feito com farinha italiana tipo 00.',
    preco: 28.0,
    imagem: 'images/paes/fermentacao-natural.jpg',
    disponivel: true,
    destaque: true
  },
  {
    id: 'pao-ciabatta',
    categoria: 'paes',
    nome: 'Ciabatta Artesanal',
    descricao: 'Textura leve e aerada, casca fina. Perfeita para sanduíches ou para acompanhar azeite.',
    preco: 22.0,
    imagem: 'images/paes/ciabatta.jpg',
    disponivel: true,
    destaque: false
  },
  {
    id: 'pao-focaccia-alecrim',
    categoria: 'paes',
    nome: 'Focaccia de Alecrim e Flor de Sal',
    descricao: 'Azeite extravirgem, alecrim fresco e flor de sal. Assada em forno de pedra.',
    preco: 26.0,
    imagem: 'images/paes/focaccia.jpg',
    disponivel: true,
    destaque: true
  },
  {
    id: 'pao-integral',
    categoria: 'paes',
    nome: 'Pão Integral de Grãos',
    descricao: 'Mistura de grãos e sementes, fermentação lenta de 24 horas.',
    preco: 24.0,
    imagem: 'images/paes/integral.jpg',
    disponivel: true,
    destaque: false
  }
];

const _pizzas = [
  {
    id: 'pizza-margherita',
    categoria: 'pizzas',
    nome: 'Margherita',
    descricao: 'Molho de tomate San Marzano, mussarela de búfala, manjericão fresco e azeite extravirgem.',
    preco: 62.0,
    imagem: 'images/pizzas/margherita.jpg',
    disponivel: true,
    destaque: true
  },
  {
    id: 'pizza-tartufo',
    categoria: 'pizzas',
    nome: 'Tartufo Nero',
    descricao: 'Creme de trufas negras, fontina, cogumelos salteados e raspas de parmesão.',
    preco: 89.0,
    imagem: 'images/pizzas/tartufo.jpg',
    disponivel: true,
    destaque: true
  },
  {
    id: 'pizza-diavola',
    categoria: 'pizzas',
    nome: 'Diavola',
    descricao: 'Sopressata picante, mussarela, molho de tomate e pimenta calabresa.',
    preco: 68.0,
    imagem: 'images/pizzas/diavola.jpg',
    disponivel: true,
    destaque: false
  },
  {
    id: 'pizza-quattro-formaggi',
    categoria: 'pizzas',
    nome: 'Quattro Formaggi',
    descricao: 'Mussarela, gorgonzola, parmesão e provolone, finalizada com mel trufado.',
    preco: 74.0,
    imagem: 'images/pizzas/quattro-formaggi.jpg',
    disponivel: true,
    destaque: false
  }
];

const _eventosGaleria = [
  { id: 'evt-1', imagem: 'images/eventos/evento-01.jpg', legenda: 'Casamento ao ar livre' },
  { id: 'evt-2', imagem: 'images/eventos/evento-02.jpg', legenda: 'Evento corporativo' },
  { id: 'evt-3', imagem: 'images/eventos/evento-03.jpg', legenda: 'Estação de pizzas ao vivo' },
  { id: 'evt-4', imagem: 'images/eventos/evento-04.jpg', legenda: 'Mesa de pães artesanais' }
];

const _treinamentos = [
  {
    id: 'curso-paes',
    nome: 'Panificação Artesanal',
    descricao: 'Do levain à crosta perfeita: técnicas de fermentação natural, modelagem e forno de pedra.',
    duracao: '3 encontros · 4h cada',
    imagem: 'images/treinamentos/curso-paes.jpg'
  },
  {
    id: 'curso-pizza',
    nome: 'Pizza Napoletana',
    descricao: 'Massa de alta hidratação, biga e o ponto exato de fermentação para uma pizza autêntica.',
    duracao: '2 encontros · 4h cada',
    imagem: 'images/treinamentos/curso-pizza.jpg'
  }
];

// -------------------------------------------------------------------------
// Utilitário interno — simula latência de rede real (assim a UI já nasce
// preparada para estados de loading, sem precisar refatorar depois).
// -------------------------------------------------------------------------
function _resolveAsync(data, delay = 200) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), delay);
  });
}

// -------------------------------------------------------------------------
// API pública do serviço de dados
// -------------------------------------------------------------------------

/** @returns {Promise<Array>} lista de pães */
export async function getPaes() {
  // TODO [FIREBASE]: return getDocs(collection(db, "produtos")).where("categoria","==","paes")
  return _resolveAsync(_paes);
}

/** @returns {Promise<Array>} lista de pizzas */
export async function getPizzas() {
  // TODO [FIREBASE]: return getDocs(collection(db, "produtos")).where("categoria","==","pizzas")
  return _resolveAsync(_pizzas);
}

/** @param {string} id
 *  @returns {Promise<Object|null>} produto único, usado pelo carrinho para revalidar preços */
export async function getProdutoPorId(id) {
  const todos = [..._paes, ..._pizzas];
  const encontrado = todos.find((p) => p.id === id) || null;
  return _resolveAsync(encontrado, 50);
}

/** @returns {Promise<Array>} galeria de fotos de eventos */
export async function getEventosGaleria() {
  // TODO [FIREBASE STORAGE]: substituir por listAll() do Storage
  return _resolveAsync(_eventosGaleria);
}

/** @returns {Promise<Array>} cursos/treinamentos disponíveis */
export async function getTreinamentos() {
  // TODO [FIREBASE]: return getDocs(collection(db, "treinamentos"))
  return _resolveAsync(_treinamentos);
}

/**
 * Envia um orçamento de evento.
 * Hoje apenas loga e resolve com sucesso simulado.
 * @param {Object} payload
 */
export async function enviarOrcamentoEvento(payload) {
  // TODO [FIREBASE]: return addDoc(collection(db, "orcamentos_eventos"), payload)
  console.info('[data-service] Orçamento de evento (mock):', payload);
  return _resolveAsync({ sucesso: true, id: `mock-${Date.now()}` }, 400);
}

/**
 * Envia manifestação de interesse em treinamento.
 * Hoje apenas loga e resolve com sucesso simulado.
 * @param {Object} payload
 */
export async function enviarInteresseTreinamento(payload) {
  // TODO [FIREBASE]: return addDoc(collection(db, "interesse_treinamentos"), payload)
  console.info('[data-service] Interesse em treinamento (mock):', payload);
  return _resolveAsync({ sucesso: true, id: `mock-${Date.now()}` }, 400);
}
