import { initSiteNav } from '../shared/shared_site_nav.js';
import '../shared/shared_site_nav_element.js';
import { formatInline } from '../shared/shared_server_markdown.js';
import { parsePageCopy } from './itemExporter_ui_page_copy.js';
import { loadYamlContent } from '../shared/shared_content_loader.js';

async function loadPageCopy() {
    const content = parsePageCopy(await loadYamlContent(new URL('content.yaml', document.baseURI)));
    document.title = content.title;
    for (const element of document.querySelectorAll('[data-copy]')) {
        const key = element.dataset.copy;
        if (!Object.hasOwn(content.copy, key)) {
            throw new Error(`Missing page copy for "${key}".`);
        }
        element.innerHTML = formatInline(content.copy[key]);
    }
    for (const element of document.querySelectorAll('[data-copy-aria-label]')) {
        const key = element.dataset.copyAriaLabel;
        if (!Object.hasOwn(content.copy, key)) {
            throw new Error(`Missing accessibility copy for "${key}".`);
        }
        element.setAttribute('aria-label', content.copy[key]);
    }
    for (const element of document.querySelectorAll('[data-copy-title]')) {
        const key = element.dataset.copyTitle;
        if (!Object.hasOwn(content.copy, key)) {
            throw new Error(`Missing tooltip copy for "${key}".`);
        }
        element.title = content.copy[key];
    }
    for (const element of document.querySelectorAll('[data-copy-placeholder]')) {
        const key = element.dataset.copyPlaceholder;
        if (!Object.hasOwn(content.copy, key)) {
            throw new Error(`Missing placeholder copy for "${key}".`);
        }
        element.placeholder = content.copy[key];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initSiteNav();
    loadPageCopy().catch(error => {
        console.error('Unable to load Item Exporter page copy:', error);
        const main = document.querySelector('main');
        if (main) {
            const message = document.createElement('p');
            message.className = 'status error';
            message.setAttribute('role', 'alert');
            message.textContent = 'Page content could not be loaded.';
            main.prepend(message);
        }
    });
});
