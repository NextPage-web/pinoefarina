/**
 * modals.js
 * -----------------------------------------------------------------------
 * Engine única de modal. Os modais de "Fazer Orçamento" e "Tenho Interesse"
 * usam exatamente a mesma engine — só muda a configuração (campos, título,
 * validação e callback de envio). Novos formulários futuros (ex.: um
 * formulário de reserva) reaproveitam esta mesma função.
 * -----------------------------------------------------------------------
 */

import { validarFormulario, validators } from './forms-validation.js';
import { enviarOrcamentoEvento, enviarInteresseTreinamento } from './data-service.js';

const overlayEl = document.querySelector('[data-modal-overlay]');
const containerEl = document.querySelector('[data-modal-container]');

let _fecharAtual = null;

function _renderCampo(campo) {
  const comum = `id="${campo.name}" name="${campo.name}" placeholder="${campo.placeholder || ''}"`;

  if (campo.tipo === 'textarea') {
    return `
      <div class="form-field">
        <label for="${campo.name}">${campo.label}</label>
        <textarea ${comum} rows="3"></textarea>
        <span class="form-field__error" data-field-error="${campo.name}"></span>
      </div>`;
  }

  return `
    <div class="form-field">
      <label for="${campo.name}">${campo.label}</label>
      <input type="${campo.tipo || 'text'}" ${comum} />
      <span class="form-field__error" data-field-error="${campo.name}"></span>
    </div>`;
}

/**
 * Abre um modal genérico.
 * @param {Object} config
 * @param {string} config.titulo
 * @param {string} config.subtitulo
 * @param {Array}  config.campos - [{ name, label, tipo, placeholder }]
 * @param {Object} config.schemaValidacao - regras por campo (ver forms-validation.js)
 * @param {Function} config.onSubmit - async (valores) => void
 * @param {string} config.textoBotao
 */
export function openModal(config) {
  containerEl.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <button type="button" class="modal__fechar" data-modal-fechar aria-label="Fechar">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
      <h3 id="modal-titulo" class="modal__titulo">${config.titulo}</h3>
      ${config.subtitulo ? `<p class="modal__subtitulo">${config.subtitulo}</p>` : ''}
      <form class="modal__form" data-modal-form novalidate>
        ${config.campos.map(_renderCampo).join('')}
        <div class="modal__feedback" data-modal-feedback role="status"></div>
        <button type="submit" class="btn btn--primario btn--full">${config.textoBotao || 'Enviar'}</button>
      </form>
    </div>`;

  overlayEl.hidden = false;
  requestAnimationFrame(() => overlayEl.classList.add('is-open'));
  document.body.classList.add('no-scroll');

  const form = containerEl.querySelector('[data-modal-form]');
  const feedbackEl = containerEl.querySelector('[data-modal-feedback]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { valido, valores } = validarFormulario(form, config.schemaValidacao);
    if (!valido) return;

    const btnSubmit = form.querySelector('button[type="submit"]');
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Enviando...';
    feedbackEl.textContent = '';
    feedbackEl.className = 'modal__feedback';

    try {
      await config.onSubmit(valores);
      feedbackEl.textContent = config.mensagemSucesso || 'Recebido! Em breve entraremos em contato.';
      feedbackEl.classList.add('modal__feedback--sucesso');
      form.reset();
      setTimeout(closeModal, 1800);
    } catch (erro) {
      feedbackEl.textContent = 'Não foi possível enviar agora. Tente novamente.';
      feedbackEl.classList.add('modal__feedback--erro');
      console.error('[modals] erro ao enviar formulário:', erro);
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = config.textoBotao || 'Enviar';
    }
  });

  const fechar = (e) => {
    if (e.target === overlayEl || e.target.closest('[data-modal-fechar]')) closeModal();
  };
  overlayEl.addEventListener('click', fechar);
  _fecharAtual = fechar;

  document.addEventListener('keydown', _escFecha);
}

function _escFecha(e) {
  if (e.key === 'Escape') closeModal();
}

export function closeModal() {
  overlayEl.classList.remove('is-open');
  document.body.classList.remove('no-scroll');
  document.removeEventListener('keydown', _escFecha);
  if (_fecharAtual) overlayEl.removeEventListener('click', _fecharAtual);
  setTimeout(() => {
    overlayEl.hidden = true;
    containerEl.innerHTML = '';
  }, 250);
}

// ---------------------------------------------------------------------
// Configurações específicas — só dados, a engine acima é 100% genérica.
// ---------------------------------------------------------------------

export function abrirModalOrcamentoEvento() {
  openModal({
    titulo: 'Fazer Orçamento',
    subtitulo: 'Conte os detalhes do seu evento e retornamos com uma proposta.',
    textoBotao: 'Solicitar Orçamento',
    mensagemSucesso: 'Orçamento recebido! Retornaremos em até 24h.',
    campos: [
      { name: 'nome', label: 'Nome', placeholder: 'Seu nome completo' },
      { name: 'telefone', label: 'Telefone', tipo: 'tel', placeholder: '(11) 99999-9999' },
      { name: 'pessoas', label: 'Quantidade de pessoas', tipo: 'number', placeholder: 'Ex.: 50' },
      { name: 'local', label: 'Local do evento', placeholder: 'Endereço ou nome do espaço' },
      { name: 'data', label: 'Data', tipo: 'date' },
      { name: 'horario', label: 'Horário', tipo: 'time' },
      { name: 'observacoes', label: 'Observações', tipo: 'textarea', placeholder: 'Preferências, restrições alimentares, formato do evento...' }
    ],
    schemaValidacao: {
      nome: [validators.required],
      telefone: [validators.required, validators.telefone],
      pessoas: [validators.required, validators.numeroPositivo],
      local: [validators.required],
      data: [validators.required, validators.dataFutura],
      horario: [validators.required],
      observacoes: []
    },
    onSubmit: (valores) => enviarOrcamentoEvento(valores)
  });
}

export function abrirModalInteresseTreinamento(cursoId) {
  openModal({
    titulo: 'Tenho Interesse',
    subtitulo: 'Deixe seus dados que nossa equipe entra em contato com as próximas turmas.',
    textoBotao: 'Enviar Interesse',
    mensagemSucesso: 'Recebemos seu interesse! Em breve entraremos em contato.',
    campos: [
      { name: 'nome', label: 'Nome', placeholder: 'Seu nome completo' },
      { name: 'telefone', label: 'Telefone', tipo: 'tel', placeholder: '(11) 99999-9999' },
      { name: 'email', label: 'E-mail', tipo: 'email', placeholder: 'voce@email.com' }
    ],
    schemaValidacao: {
      nome: [validators.required],
      telefone: [validators.required, validators.telefone],
      email: [validators.required, validators.email]
    },
    onSubmit: (valores) => enviarInteresseTreinamento({ ...valores, cursoId })
  });
}
