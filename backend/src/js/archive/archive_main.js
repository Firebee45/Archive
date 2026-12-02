import { renderArchiveGrid, refreshArchiveLayout } from './archive_ui.js';
import { initSiteNav } from '../shared/shared_site_nav.js';
import { SearchComponent } from '../shared/shared_search_component.js';
import '../shared/shared_site_nav_element.js';
import '../shared/shared_archive_components.js';
import { loadArchiveListings, resolveArchiveAsset } from './archive_sql_data.js';

function toPlainText(markdown) {
    return String(markdown || '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/[*_`#>]/g, '')
        .replace(/\r?\n+/g, ' ')
        .trim();
}

document.addEventListener('DOMContentLoaded', async () => {
    initSiteNav();
    const showcaseContainer = document.querySelector('.Archive-showcase');
    if (!showcaseContainer) return;

    try {
        const listings = await loadArchiveListings();
        const cards = listings.map(listing => ({
            ...listing,
            image: resolveArchiveAsset(listing.cover),
            description: toPlainText(listing.description),
            slug: listing.id
        }));
        const dataPayload = { cards, tagColors: {} };

        renderArchiveGrid(showcaseContainer, dataPayload);
        const searchEngine = new SearchComponent(
            cards,
            matchStates => {
                const domCards = showcaseContainer.querySelectorAll('.Archive-card[data-index]');
                domCards.forEach(card => {
                    const index = Number(card.dataset.index);
                    card.classList.toggle('is-hidden', !matchStates[index]);
                });
                refreshArchiveLayout(showcaseContainer);
            },
            '#archiveSearchEngine'
        );
        searchEngine.init();
    } catch (error) {
        console.error('Could not load archive listings from archive.sql:', error);
        const message = document.createElement('p');
        message.className = 'Archive-build-error';
        message.textContent = `Could not load archive.sql: ${error.message}`;
        showcaseContainer.replaceChildren(message);
    }
});