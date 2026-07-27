/**
 * content.js
 * -----------------------------------------------------------------------
 * Renderização de conteúdo institucional (galeria de Eventos e cards de
 * Treinamentos). Segue o mesmo princípio dos demais módulos: consome
 * data-service.js e nunca acessa dados "brutos" diretamente.
 * -----------------------------------------------------------------------
 */

import { getEventosGaleria, getTreinamentos } from './data-service.js';
import { abrirModalInteresseTreinamento } from './modals.js';

async function renderEventosGaleria() {
  const container = document.querySelector('[data-eventos-galeria]');
  if (!container) return;

  const fotos = await getEventosGaleria();
  container.innerHTML = fotos
    .map(
      (foto) => `
      <figure class="gallery-item reveal">
        <img src="${foto.imagem}" alt="${foto.legenda}" loading="lazy"
             onerror="this.src='https://placehold.co/500x500/1c1815/ebdfc9?text=Pino%26Farina'" />
        <figcaption>${foto.legenda}</figcaption>
      </figure>`
    )
    .join('');
  container.querySelectorAll('.reveal').forEach((el) => window.__pfScrollObserver?.observe(el));
}

function _renderCursoCard(curso) {
  return `
    <article class="curso-card reveal" data-curso-id="${curso.id}">
      <div class="curso-card__media">
        <img src="${curso.imagem}" alt="${curso.nome}" loading="lazy"
             onerror="this.src='https://placehold.co/600x400/1c1815/ebdfc9?text=Pino%26Farina'" />
      </div>
      <div class="curso-card__body">
        <h3>${curso.nome}</h3>
        <p class="curso-card__descricao">${curso.descricao}</p>
        <p class="curso-card__duracao">${curso.duracao}</p>
        <button type="button" class="btn btn--outline" data-action="tenho-interesse">Tenho Interesse</button>
      </div>
    </article>`;
}

async function renderTreinamentos() {
  const container = document.querySelector('[data-treinamentos-lista]');
  if (!container) return;

  const cursos = await getTreinamentos();
  container.innerHTML = cursos.map(_renderCursoCard).join('');
  container.querySelectorAll('.reveal').forEach((el) => window.__pfScrollObserver?.observe(el));

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="tenho-interesse"]');
    if (!btn) return;
    const cursoId = btn.closest('[data-curso-id]').dataset.cursoId;
    abrirModalInteresseTreinamento(cursoId);
  });
}

export function initContent() {
  renderEventosGaleria();
  renderTreinamentos();
}
