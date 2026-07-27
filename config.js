/**
 * config.js
 * -----------------------------------------------------------------------
 * Configuração central da aplicação.
 * Qualquer dado que hoje é "fixo" mas que amanhã pode vir de variáveis
 * de ambiente, painel administrativo ou Firebase Remote Config deve
 * viver aqui — nunca espalhado pelo restante do código.
 * -----------------------------------------------------------------------
 */

export const CONFIG = {
  // TODO [FIREBASE]: substituir pelos dados reais do estabelecimento
  whatsapp: {
    numero: '5511999999999', // formato internacional, sem espaços/símbolos
    mensagemPadrao: 'Olá! Vim pelo site da Pino&Farina e gostaria de fazer um pedido.'
  },

  instagram: {
    url: 'https://instagram.com/pinoefarina',
    handle: '@pinoefarina'
  },

  endereco: {
    linha1: 'Rua Exemplo, 123 — Bairro',
    linha2: 'São Paulo - SP',
    mapaEmbedUrl: '' // TODO [FIREBASE/MAPS]: inserir URL do Google Maps embed
  },

  horarioFuncionamento: [
    { dias: 'Terça a Sexta', horas: '08h às 22h' },
    { dias: 'Sábado', horas: '08h às 23h' },
    { dias: 'Domingo', horas: '08h às 14h' },
    { dias: 'Segunda', horas: 'Fechado' }
  ],

  // Flags de features — permitem ligar/desligar integrações futuras
  // sem precisar mexer no restante do código.
  features: {
    firebaseEnabled: false,
    checkoutOnlineEnabled: false
  }
};
