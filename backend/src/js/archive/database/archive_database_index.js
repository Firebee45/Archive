import { marked } from "https://cdn.jsdelivr.net/npm/marked/lib/marked.esm.js";

const SQL_WASM_BASE = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3";
const DEFAULT_DB_PATH = "./data/sql/archive.sqlite";

let sqlPromise = null;
let cachedDb = null;
let cachedDbPath = null;

function getSql() {
  if (typeof window.initSqlJs !== "function") {
    throw new Error("sql.js failed to load (window.initSqlJs is missing).");
  }
  if (!sqlPromise) {
    sqlPromise = window.initSqlJs({
      locateFile: (file) => `${SQL_WASM_BASE}/${file}`,
    });
  }
  return sqlPromise;
}

async function openDatabase(dbPath = DEFAULT_DB_PATH) {
  if (cachedDb && cachedDbPath === dbPath) {
    return cachedDb;
  }

  const SQL = await getSql();
  const sep = dbPath.includes("?") ? "&" : "?";
  const response = await fetch(`${dbPath}${sep}t=${Date.now()}`);

  if (!response.ok) {
    throw new Error(`Failed to load SQLite file "${dbPath}" (HTTP ${response.status})`);
  }

  const buffer = await response.arrayBuffer();
  cachedDb = new SQL.Database(new Uint8Array(buffer));
  cachedDbPath = dbPath;
  return cachedDb;
}

function parseJsonArray(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function renderMarkdownSafe(md = "") {
  if (!md.trim()) return "";
  return marked
    .parse(md)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "");
}

function extractModuleCode(code = "") {
  const trimmed = String(code).trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^<script\b[^>]*>([\s\S]*?)<\/script>$/i);
  return match ? match[1].trim() : trimmed;
}

function run3dRenderPayload(code) {
  const jsCode = extractModuleCode(code);
  if (!jsCode) return;

  document.getElementById("archive-3d-payload")?.remove();
  const scriptEl = document.createElement("script");
  scriptEl.type = "module";
  scriptEl.id = "archive-3d-payload";
  scriptEl.textContent = jsCode;
  document.body.appendChild(scriptEl);
}

function rowToEntry(columns, values) {
  const raw = {};
  columns.forEach((col, index) => {
    raw[col] = values[index];
  });

  return {
    id: raw.id ?? "",
    title: raw.title ?? "",
    description: raw.description ?? "",
    cover: raw.cover ?? "",
    creditMarkdown: raw.credit ?? "",
    creditHtml: renderMarkdownSafe(raw.credit ?? ""),
    tags: raw.tags
      ? String(raw.tags).split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    features: parseJsonArray(raw.features),
    downsides: parseJsonArray(raw.downsides),
    notes: raw.notes ?? "",
    gallery: parseJsonArray(raw.gallery),
    downloads: parseJsonArray(raw.downloads),
    render3d: raw.render_3d ?? "",
  };
}

function renderEntry(container, entryId, entry) {
  if (!container) return;

  if (!entry) {
    container.textContent = `No archive entry found for ID "${entryId}".`;
    return;
  }

  container.innerHTML = `
    <h1>${entry.title}</h1>
    <p><strong>ID:</strong> <code>${entry.id}</code></p>
    <p>${entry.description}</p>
    ${entry.render3d ? `<div id="viewer"></div>` : ""}
    ${entry.cover ? `<p><strong>Cover:</strong> <code>${entry.cover}</code></p>` : ""}
    ${entry.creditHtml ? `<div><strong>Credit:</strong> ${entry.creditHtml}</div>` : ""}
    ${entry.tags.length ? `<p><strong>Tags:</strong> ${entry.tags.join(", ")}</p>` : ""}
    ${entry.features.length ? `<h2>Features</h2><ul>${entry.features.map((f) => `<li>${f}</li>`).join("")}</ul>` : ""}
    ${entry.downsides.length ? `<h2>Downsides</h2><ul>${entry.downsides.map((d) => `<li>${d}</li>`).join("")}</ul>` : ""}
    ${entry.notes ? `<p><strong>Notes:</strong> ${entry.notes}</p>` : ""}
    ${entry.gallery.length ? `<h2>Gallery</h2><ul>${entry.gallery.map((g) => `<li><code>${g}</code></li>`).join("")}</ul>` : ""}
    ${entry.downloads.length ? `<h2>Downloads</h2><ul>${entry.downloads.map((dl) => `<li><a href="${dl}" download><code>${dl}</code></a></li>`).join("")}</ul>` : ""}
  `;

  if (entry.render3d) {
    run3dRenderPayload(entry.render3d);
  }
}

export async function getEntryById(
  id,
  { dbPath = DEFAULT_DB_PATH, targetSelector = "#entry-view" } = {}
) {
  const targetId = id ? String(id).trim() : "";
  const container = document.querySelector(targetSelector);

  if (!targetId) {
    if (container) container.textContent = "No entry ID passed to getEntryById().";
    return null;
  }

  try {
    const db = await openDatabase(dbPath);
    const stmt = db.prepare("SELECT * FROM archive_entries WHERE LOWER(id) = LOWER(?) LIMIT 1;");

    let entry = null;
    try {
      stmt.bind([targetId]);
      if (stmt.step()) {
        entry = rowToEntry(stmt.getColumnNames(), stmt.get());
      }
    } finally {
      stmt.free();
    }

    renderEntry(container, targetId, entry);
    return entry;
  } catch (err) {
    if (container) {
      container.textContent = `Error: ${err.message}`;
    }
    throw err;
  }
}