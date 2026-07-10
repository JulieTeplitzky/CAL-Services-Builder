// lib/data.js
// Two data modes:
//   Snapshot (default): reads the bundled data/services.json committed to the repo.
//   Live: when DATA_SOURCE=live AND a SMARTSHEET_TOKEN is set, fetches the sheet
//         from the Smartsheet API and transforms it into the same shape.
//
// The dashboard UI never knows which mode is active. It just calls getServices().

import snapshot from '../data/services.json';

const SHEET_ID = process.env.SMARTSHEET_SHEET_ID || '5525540483059588';
const TOKEN = process.env.SMARTSHEET_TOKEN;
const MODE = process.env.DATA_SOURCE || 'snapshot';

// Column titles -> keys. Matches the CAL Services Master sheet exactly.
const COL = {
  'Service ID': 'id',
  'Status': 'status',
  'Category': 'category',
  'Subcategory': 'subcategory',
  'Tier': 'tier',
  'Base Service Name': 'name',
  'Type': 'type',
  'Flavor / Enhancement Item': 'flavor',
  'Staff': 'staff',
  'Inferred Crate (size-class)': 'crate',
  'Strategic Attributes': 'attrsRaw',
  'Regional': 'regional',
  'Exclusivity Keys': 'exclusivity',
  'Pre-Supply Tier': 'psTier',
  '2-Day ($)': 'd2',
  '3-Day ($)': 'd3',
  '4-Day ($)': 'd4',
  'Box Status': 'psmStatus',
};

function fixAttrs(raw) {
  if (!raw) return [];
  let s = String(raw)
    .replace('Texture, Crunch, and Multi-Sensory Play', 'Texture/Crunch/Multi-Sensory Play')
    .replace('Crunch, and Multi-Sensory Play', 'Crunch/Multi-Sensory Play');
  return s.split(',').map((a) => a.trim()).filter(Boolean);
}

function crateWeight(s) {
  if (!s) return 0;
  const t = String(s).toLowerCase();
  const count = (w) => (t.match(new RegExp(w, 'g')) || []).length;
  return count('large') * 3 + count('medium') * 2 + count('small') * 1 + count('counter') * 1 + count('fridge') * 2;
}

function intensity(staff, psTier, crate) {
  let score = 0;
  if (staff === '2S') score += 2;
  else if (staff === '1S') score += 1;
  if (psTier && /premium/i.test(psTier)) score += 2;
  if (psTier && /(frozen|blended)/i.test(psTier)) score += 1;
  score += Math.min(crateWeight(crate), 8) >> 1;
  if (score <= 2) return 'Low';
  if (score <= 4) return 'Medium';
  return 'High';
}

// Transforms a flat Smartsheet row list into the nested parent/child service model.
function transformRows(columns, rows) {
  const idxToKey = {};
  columns.forEach((c) => {
    if (COL[c.title]) idxToKey[c.index] = COL[c.title];
  });
  const linkByIndex = {}; // per-row Box hyperlink on the Box Status column
  const boxStatusIndex = columns.find((c) => c.title === 'Box Status')?.index;

  const services = [];
  let cur = null;

  for (const row of rows) {
    const rec = {};
    let boxLink = null;
    for (const cell of row.cells || []) {
      const key = idxToKey[cell.columnId ? null : cell.columnIndex];
      // Smartsheet get_sheet returns columnId; summary returns columnIndex. Handle both.
    }
    // Build from columnIndex (works for both since we map by index below)
    for (const cell of row.cells || []) {
      const ci = cell.columnIndex ?? colIndexById(columns, cell.columnId);
      const key = idxToKey[ci];
      if (key && cell.value != null && cell.value !== '') rec[key] = cell.value;
      if (ci === boxStatusIndex && cell.hyperlink && cell.hyperlink.url) boxLink = cell.hyperlink.url;
    }

    const isParent = rec.id != null || rec.name != null;
    if (isParent) {
      cur = {
        id: rec.id || null,
        status: rec.status || null,
        category: rec.category || null,
        subcategory: rec.subcategory || null,
        tier: rec.tier || null,
        name: rec.name || null,
        type: rec.type || null,
        staff: rec.staff || null,
        crate: rec.crate || null,
        attrs: fixAttrs(rec.attrsRaw),
        regional: rec.regional || null,
        exclusivity: rec.exclusivity || null,
        psTier: rec.psTier || null,
        pricing: { d2: rec.d2 || null, d3: rec.d3 || null, d4: rec.d4 || null },
        psmLink: boxLink,
        psmStatus: rec.psmStatus || null,
        flavors: [],
      };
      cur.intensity = intensity(cur.staff, cur.psTier, cur.crate);
      if (rec.flavor) cur.flavors.push({ name: rec.flavor, psmLink: boxLink });
      services.push(cur);
    } else if (cur && rec.flavor) {
      cur.flavors.push({ name: rec.flavor, psmLink: boxLink });
    }
  }
  return services;
}

function colIndexById(columns, id) {
  const c = columns.find((x) => x.id === id);
  return c ? c.index : -1;
}

async function fetchLive() {
  const res = await fetch(`https://api.smartsheet.com/2.0/sheets/${SHEET_ID}?include=objectValue`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
    // Revalidate at most every 5 minutes so AMs get fresh data without hammering the API.
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Smartsheet API ${res.status}`);
  const sheet = await res.json();
  return transformRows(sheet.columns, sheet.rows);
}

export async function getServices() {
  if (MODE === 'live' && TOKEN) {
    try {
      return await fetchLive();
    } catch (e) {
      // Fail safe: if live fetch breaks, fall back to the snapshot rather than showing nothing.
      console.error('Live Smartsheet fetch failed, using snapshot:', e.message);
      return snapshot;
    }
  }
  return snapshot;
}

export function dataMode() {
  return MODE === 'live' && TOKEN ? 'live' : 'snapshot';
}
