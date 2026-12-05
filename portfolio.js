const projectGrid = document.getElementById('projectGrid');

function escapePortfolioHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

if (projectGrid) {
  const projects = window.PORTFOLIO_PROJECTS;
  if (!Array.isArray(projects) || !projects.length) {
    console.error('Portfolio project data is missing or empty.');
    projectGrid.innerHTML = '<p class="portfolio-loading">The project list could not be loaded. Please refresh the page.</p>';
  } else {
    projectGrid.innerHTML = projects.map(project => {
      const slug = escapePortfolioHtml(project.slug);
      const title = escapePortfolioHtml(project.title);
      const categories = escapePortfolioHtml(project.categories.join(' '));
      const image = escapePortfolioHtml(project.image);
      const imageAlt = escapePortfolioHtml(project.imageAlt);
      const imageLabel = escapePortfolioHtml(project.imageLabel);
      const file = escapePortfolioHtml(project.file);
      const pageCount = Number(project.pages);
      const pageLabel = pageCount === 1 ? 'page' : 'pages';

      return `
        <article class="project-card reveal" id="project-${slug}" role="listitem" data-categories="${categories}">
          <button class="project-image" type="button" data-plan-file="${file}" data-plan-title="${title}" aria-label="Preview ${title}">
            <img src="${image}" alt="${imageAlt}" loading="lazy" decoding="async">
            <span class="image-label">${imageLabel}</span>
            <span class="image-view">Open preview <span aria-hidden="true">↗</span></span>
          </button>
          <div class="project-info">
            <div><span>${title}</span><small>${escapePortfolioHtml(project.categoryLabel)} · ${pageCount} ${pageLabel}</small></div>
            <span class="arrow" aria-hidden="true">→</span>
          </div>
        </article>`;
    }).join('');

    const targetId = decodeURIComponent(window.location.hash.slice(1));
    if (targetId) {
      requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView());
    }
  }
  projectGrid.setAttribute('aria-busy', 'false');
}
