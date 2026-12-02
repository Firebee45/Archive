import { marked } from 'https://cdn.jsdelivr.net/npm/marked/+esm';
import { initSiteNav } from '../shared/shared_site_nav.js';
import '../shared/shared_site_nav_element.js';
import { renderBuild } from './archive_index.js';
import { loadArchiveListings, resolveArchiveAsset } from './archive_sql_data.js';

function formatBytes(bytes) {
    if (bytes === null || bytes === undefined) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileExtension(name) {
    const parts = name.split('.');
    return parts.length > 1 ? parts.pop().toUpperCase().slice(0, 6) : 'FILE';
}

async function fetchFileSize(path) {
    try {
        const response = await fetch(path, { method: 'HEAD' });
        const length = response.headers.get('content-length');
        return length ? Number.parseInt(length, 10) : null;
    } catch {
        return null;
    }
}

function buildSection(title, innerHTML, className) {
    return `<div class="Archive-build-section ${className}"><h2 class="Archive-build-section-title">${title}</h2>${innerHTML}</div>`;
}

function renderMarkdownList(markdown, className) {
    return marked.parse(markdown).replace('<ul>', `<ul class="${className}">`);
}

function modelName(filepath) {
    return filepath.split('/').pop().replace(/\.glb$/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
}

function getArchiveBackgroundColor() {
    const channels = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    if (!channels || channels.length < 3) {
        throw new Error('Could not read the archive page background color.');
    }
    return (Number(channels[0]) << 16) | (Number(channels[1]) << 8) | Number(channels[2]);
}

async function fetchAvailableModel(filepath) {
    const path = resolveArchiveAsset(filepath);
    const response = await fetch(path);
    if (response.status === 404) return null;
    if (!response.ok) {
        throw new Error(`Could not load model "${filepath}" (HTTP ${response.status}).`);
    }
    return { filepath, buffer: await response.arrayBuffer() };
}

async function loadAvailableModels(filepaths) {
    const results = await Promise.allSettled(filepaths.map(fetchAvailableModel));
    return results.flatMap((result, index) => {
        if (result.status === 'fulfilled') return result.value ? [result.value] : [];
        console.error(`Could not check model "${filepaths[index]}":`, result.reason);
        return [];
    });
}

async function resolveDownloads(downloads) {
    return Promise.all(downloads.map(async entry => {
        const path = resolveArchiveAsset(entry.filepath);
        return { path, name: entry.text, size: await fetchFileSize(path) };
    }));
}

function renderDownloadCards(items) {
    const cards = items.map(item => `
        <div class="Archive-download-card">
            <div class="Archive-download-icon">${fileExtension(item.name)}</div>
            <div class="Archive-download-meta">
                <span class="Archive-download-name">${item.name}</span>
                <span class="Archive-download-size">${item.size !== null ? formatBytes(item.size) : ''}</span>
            </div>
            <a class="Archive-download-btn" href="${item.path}" download title="Download">&#8681;</a>
        </div>`).join('');
    const allButton = items.length > 1
        ? '<button type="button" class="Archive-download-all">Download All (.zip)</button>'
        : '';
    return `${allButton}<div class="Archive-download-list">${cards}</div>`;
}

function wireDownloadAll(section, items) {
    const button = section.querySelector('.Archive-download-all');
    if (!button) return;
    button.addEventListener('click', async () => {
        button.disabled = true;
        button.textContent = 'Zipping…';
        try {
            const JSZip = (await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm')).default;
            const zip = new JSZip();
            await Promise.all(items.map(async item => {
                const response = await fetch(item.path);
                if (!response.ok) throw new Error(`Could not download ${item.name}.`);
                zip.file(item.name, await response.blob());
            }));
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(zipBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'download.zip';
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
            button.textContent = 'Download All (.zip)';
        } catch (error) {
            console.error('Could not create download archive:', error);
            button.textContent = 'Failed, try again';
        }
        button.disabled = false;
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    initSiteNav();
    const page = document.querySelector('.Archive-build-page');
    const id = new URLSearchParams(window.location.search).get('id');

    if (!id) {
        page.innerHTML = '<p class="Archive-build-error">No build specified.</p>';
        return;
    }

    try {
        const listings = await loadArchiveListings();
        const build = listings.find(listing => listing.id === id);
        if (!build) throw new Error(`No SQL listing found for "${id}".`);
        const models = await loadAvailableModels(build.model);

        document.title = `${build.title} — FireBee Archive`;
        const image = document.querySelector('.Archive-build-image');
        const coverUrl = resolveArchiveAsset(build.cover);
        document.querySelector('.Archive-build-backdrop').src = coverUrl;
        image.src = coverUrl;
        image.alt = build.title;
        document.querySelector('.Archive-build-title').textContent = build.title;
        document.querySelector('.Archive-build-description').innerHTML = marked.parse(build.description || '');
        document.querySelector('.Archive-build-tags').innerHTML = build.tags
            .map(tag => `<span class="Archive-tag">${tag}</span>`)
            .join('');

        const extra = document.querySelector('.Archive-build-extra');
        const sections = [];
        if (models.length) {
            const modelViewer = models.length > 1
                ? '<div class="Archive-build-model-viewer Archive-build-model-viewer--tabbed"><div class="Archive-build-model-tabs" role="tablist" aria-label="3D models"></div><div class="Archive-build-model-stage" role="tabpanel"></div></div>'
                : '<div class="Archive-build-model-viewer" role="tabpanel"></div>';
            sections.push(buildSection(
                '3D Model',
                modelViewer,
                'Archive-build-model'
            ));
        }
        if (build.credits) {
            sections.push(buildSection('Credits', renderMarkdownList(build.credits, 'Archive-build-credits-list'), 'Archive-build-credits-section'));
        }
        if (build.features) {
            sections.push(buildSection('Features', renderMarkdownList(build.features, 'Archive-build-list'), 'Archive-build-features'));
        }
        if (build.downsides) {
            sections.push(buildSection('Downsides', renderMarkdownList(build.downsides, 'Archive-build-list Archive-build-list--downside'), 'Archive-build-downsides'));
        }
        if (build.notes) {
            sections.push(buildSection('Notes', `<div class="Archive-build-note">${marked.parse(build.notes)}</div>`, 'Archive-build-notes'));
        }
        if (build.gallery.length) {
            const images = build.gallery.map(path => {
                const src = resolveArchiveAsset(path);
                return `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${build.title}" loading="lazy"></a>`;
            }).join('');
            sections.push(buildSection('Gallery', `<div class="Archive-build-gallery-grid">${images}</div>`, 'Archive-build-gallery'));
        }
        extra.innerHTML = sections.join('');

        if (models.length) {
            const modelCard = extra.querySelector('.Archive-build-model-viewer');
            const tabList = extra.querySelector('.Archive-build-model-tabs');
            const modelHost = extra.querySelector('.Archive-build-model-stage') || modelCard;
            let activeViewer = null;
            let renderRequest = 0;

            function updateTabBaseline() {
                if (!tabList) return;
                const activeTab = tabList.querySelector('[aria-selected="true"]');
                if (!activeTab) return;
                tabList.style.setProperty('--model-tab-line-before-end', `${activeTab.offsetLeft}px`);
                tabList.style.setProperty(
                    '--model-tab-line-after-start',
                    `${activeTab.offsetLeft + activeTab.offsetWidth}px`
                );
            }

            async function selectModel(index) {
                const request = ++renderRequest;
                if (tabList) {
                    for (const tab of tabList.children) tab.disabled = true;
                }
                if (activeViewer) {
                    activeViewer.dispose();
                    activeViewer = null;
                }
                modelHost.replaceChildren();

                if (tabList) {
                    for (const [tabIndex, tab] of [...tabList.children].entries()) {
                        const selected = tabIndex === index;
                        tab.setAttribute('aria-selected', String(selected));
                        tab.tabIndex = selected ? 0 : -1;
                    }
                    updateTabBaseline();
                    modelHost.setAttribute('aria-label', modelName(models[index].filepath));
                    modelHost.setAttribute('aria-labelledby', tabList.children[index].id);
                }

                try {
                    const viewer = await renderBuild(models[index].buffer, modelHost, {
                        backgroundColor: getArchiveBackgroundColor()
                    });
                    if (request !== renderRequest) {
                        viewer.dispose();
                        return;
                    }
                    activeViewer = viewer;
                } catch (error) {
                    if (request !== renderRequest) return;
                    console.error(`Could not render model "${models[index].filepath}":`, error);
                    modelHost.textContent = `Could not render model "${modelName(models[index].filepath)}".`;
                } finally {
                    if (request === renderRequest && tabList) {
                        for (const tab of tabList.children) tab.disabled = false;
                    }
                }
            }

            if (tabList) {
                window.addEventListener('resize', updateTabBaseline, { passive: true });
                models.forEach((model, index) => {
                    const tab = document.createElement('button');
                    tab.className = 'Archive-build-model-tab';
                    tab.type = 'button';
                    tab.id = `archive-model-tab-${index}`;
                    tab.setAttribute('role', 'tab');
                    tab.setAttribute('aria-selected', 'false');
                    tab.tabIndex = -1;
                    tab.textContent = modelName(model.filepath);
                    tab.addEventListener('click', () => selectModel(index));
                    tab.addEventListener('keydown', event => {
                        let nextIndex;
                        if (event.key === 'ArrowRight') nextIndex = (index + 1) % models.length;
                        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + models.length) % models.length;
                        if (event.key === 'Home') nextIndex = 0;
                        if (event.key === 'End') nextIndex = models.length - 1;
                        if (nextIndex === undefined) return;
                        event.preventDefault();
                        tabList.children[nextIndex].focus();
                        selectModel(nextIndex);
                    });
                    tabList.appendChild(tab);
                });
            }

            await selectModel(0);
        }

        if (build.downloads.length) {
            const downloadSection = document.createElement('div');
            downloadSection.className = 'Archive-build-section Archive-build-downloads';
            extra.appendChild(downloadSection);
            const items = await resolveDownloads(build.downloads);
            downloadSection.innerHTML = `<h2 class="Archive-build-section-title">Downloads</h2>${renderDownloadCards(items)}`;
            wireDownloadAll(downloadSection, items);
        }
    } catch (error) {
        console.error('Could not load build from archive.sql:', error);
        page.innerHTML = `<p class="Archive-build-error">${error.message}</p>`;
    }
});
