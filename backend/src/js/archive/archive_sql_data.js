const SQL_WASM_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3';
const SQL_FILE_URL = new URL('../../../../Archive/data/archive.sql', import.meta.url);

let listingsPromise;

function parseJsonArray(value, field, id) {
    if (value === null) return [];
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) {
        throw new Error(`Invalid ${field} JSON for archive listing "${id}".`);
    }
    return parsed;
}

async function loadListings() {
    if (typeof window.initSqlJs !== 'function') {
        throw new Error('sql.js failed to load from its CDN.');
    }

    const response = await fetch(SQL_FILE_URL, { cache: 'no-store' });
    if (!response.ok) {
        throw new Error(`Failed to load archive.sql (HTTP ${response.status}).`);
    }

    const sql = await window.initSqlJs({
        locateFile: filename => `${SQL_WASM_BASE}/${filename}`
    });
    const database = new sql.Database();

    try {
        database.exec(await response.text());
        const result = database.exec(
            'SELECT id, title, cover, credits, version, tags, description, features, downsides, notes, gallery, downloads, model FROM archive_listings ORDER BY title'
        );
        if (!result.length) {
            throw new Error('archive.sql did not return any archive listings.');
        }

        const { columns, values } = result[0];
        return values.map(value => {
            const row = Object.fromEntries(columns.map((column, index) => [column, value[index]]));
            const listing = {
                ...row,
                tags: parseJsonArray(row.tags, 'tags', row.id),
                gallery: parseJsonArray(row.gallery, 'gallery', row.id),
                downloads: parseJsonArray(row.downloads, 'downloads', row.id),
                model: parseJsonArray(row.model, 'model', row.id)
            };
            if (!listing.id || !listing.title || !listing.cover || !listing.version || !listing.description) {
                throw new Error(`Required SQL fields are missing for archive listing "${row.id}".`);
            }
            return listing;
        });
    } finally {
        database.close();
    }
}

export function loadArchiveListings() {
    if (!listingsPromise) listingsPromise = loadListings();
    return listingsPromise;
}

export function resolveArchiveAsset(path) {
    if (!path || path.startsWith('/') || path.includes('..')) {
        throw new Error(`Invalid archive asset path "${path}".`);
    }
    return new URL(`../../../../${path}`, import.meta.url).href;
}
