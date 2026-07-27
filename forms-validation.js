/**
 * forms-validation.js
 * -----------------------------------------------------------------------
 * Validação genérica e reutilizável de formulários.
 * Não conhece nenhum formulário específico — recebe regras e devolve
 * resultado. Isso permite reaproveitar em qualquer modal futuro.
 * -----------------------------------------------------------------------
 */

export const validators = {
  required: (valor) => (valor?.toString().trim().length > 0 ? null : 'Campo obrigatório.'),

  telefone: (valor) => {
    const digitos = (valor || '').replace(/\D/g, '');
    if (digitos.length < 10 || digitos.length > 11) return 'Telefone inválido. Use DDD + número.';
    return null;
  },

  email: (valor) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(valor || '') ? null : 'E-mail inválido.';
  },

  numeroPositivo: (valor) => {
    const n = Number(valor);
    return Number.isFinite(n) && n > 0 ? null : 'Informe um número válido.';
  },

  dataFutura: (valor) => {
    if (!valor) return 'Informe uma data.';
    const dataInformada = new Date(`${valor}T00:00:00`);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return dataInformada >= hoje ? null : 'A data deve ser hoje ou uma data futura.';
  }
};

/**
 * Valida um formulário HTML com base num schema de regras.
 * @param {HTMLFormElement} form
 * @param {Object} schema - { nomeDoCampo: [validators.required, validators.email] }
 * @returns {{ valido: boolean, erros: Object, valores: Object }}
 */
export function validarFormulario(form, schema) {
  const erros = {};
  const valores = {};

  Object.entries(schema).forEach(([campo, regras]) => {
    const input = form.elements.namedItem(campo);
    const valor = input ? input.value : '';
    valores[campo] = valor;

    for (const regra of regras) {
      const mensagem = regra(valor);
      if (mensagem) {
        erros[campo] = mensagem;
        break;
      }
    }
  });

  aplicarErrosNoDOM(form, erros);

  return { valido: Object.keys(erros).length === 0, erros, valores };
}

/**
 * Aplica/limpa classes e mensagens de erro visualmente, sem framework.
 */
function aplicarErrosNoDOM(form, erros) {
  form.querySelectorAll('[data-field-error]').forEach((el) => {
    el.textContent = '';
  });
  form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

  Object.entries(erros).forEach(([campo, mensagem]) => {
    const input = form.elements.namedItem(campo);
    const erroEl = form.querySelector(`[data-field-error="${campo}"]`);
    if (input) input.classList.add('is-invalid');
    if (erroEl) erroEl.textContent = mensagem;
  });
}
