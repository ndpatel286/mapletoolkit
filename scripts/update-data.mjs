/*
 * Maple Toolkit — automatic data updater.
 *
 * Runs in GitHub Actions every 4 hours (see .github/workflows/daily-update.yml).
 * It reads IRCC's official Express Entry rounds data file — the same file
 * that powers the government's own Rounds of Invitations page — and rewrites
 * data.json at the repo root with the 5 most recent draws and the current
 * candidate pool size. immigration.html renders its draws table from
 * data.json, so a new draw appears on the site within hours, with nobody
 * touching the page.
 *
 * Safety rules:
 * - If the feed cannot be fetched or fails validation, the script exits
 *   without changing data.json (the workflow then makes no commit).
 * - data.json is only rewritten when the draws or pool size actually
 *   changed, so quiet days produce no commits.
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const FEED_URL = 'https://www.canada.ca/content/dam/ircc/documents/json/ee_rounds_123_en.json';
const DATA_FILE = new URL('../data.json', import.meta.url);

function cleanName(name) {
  return String(name || '')
    .replace(/,?\s*\d{4}-Version\s*\d+/i, '')   // drop "2026-Version 2" (with or without a comma before it)
    .replace(/French-Language/gi, 'French-language')
    .replace(/Canadian Work Experience/g, 'Canadian work experience')
    .trim();
}

function toInt(v) {
  const n = parseInt(String(v).replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(n) ? n : NaN;
}

async function main() {
  const res = await fetch(FEED_URL, {
    headers: { 'User-Agent': 'MapleToolkit-AutoUpdate/1.0 (+https://mapletoolkit.ca)' },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error('Feed HTTP ' + res.status);
  const feed = await res.json();
  if (!feed || !Array.isArray(feed.rounds) || feed.rounds.length < 5) {
    throw new Error('Feed shape unexpected — no rounds array');
  }

  const draws = feed.rounds.slice(0, 5).map(r => ({
    number: toInt(r.drawNumber),
    date: String(r.drawDate || ''),
    dateFull: String(r.drawDateFull || ''),
    name: cleanName(r.drawName),
    invitations: toInt(r.drawSize),
    crs: toInt(r.drawCRS),
  }));

  // Strict validation — anything odd means: change nothing.
  const now = Date.now();
  for (const d of draws) {
    if (!d.number || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) throw new Error('Bad draw row: ' + JSON.stringify(d));
    if (!(d.crs >= 100 && d.crs <= 1300)) throw new Error('CRS out of range: ' + d.crs);
    if (!(d.invitations >= 1 && d.invitations <= 30000)) throw new Error('Invitations out of range: ' + d.invitations);
    if (!d.name || d.name.length < 3) throw new Error('Missing draw name');
    const t = new Date(d.date + 'T12:00:00Z').getTime();
    if (!(t > now - 400 * 864e5 && t < now + 2 * 864e5)) throw new Error('Draw date implausible: ' + d.date);
  }
  const pool = toInt(feed.rounds[0].dd18);
  if (!(pool > 50000 && pool < 1000000)) throw new Error('Pool size implausible: ' + pool);

  const torontoToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto', year: 'numeric', month: 'long', day: 'numeric',
  }).format(new Date());

  const next = {
    drawsUpdated: torontoToday,
    poolCandidates: pool,
    draws,
  };

  let current = null;
  if (existsSync(DATA_FILE)) {
    try { current = JSON.parse(readFileSync(DATA_FILE, 'utf8')); } catch { current = null; }
  }
  const same = current
    && current.poolCandidates === next.poolCandidates
    && Array.isArray(current.draws)
    && current.draws.length === next.draws.length
    && current.draws.every((d, i) => d.number === next.draws[i].number && d.crs === next.draws[i].crs && d.invitations === next.draws[i].invitations);

  if (same) {
    console.log('No change — latest draw is still #' + draws[0].number + ' (' + draws[0].dateFull + ').');
    return;
  }
  writeFileSync(DATA_FILE, JSON.stringify(next, null, 2) + '\n');
  console.log('data.json updated — latest draw #' + draws[0].number + ', ' + draws[0].dateFull + ', ' + draws[0].name + ', CRS ' + draws[0].crs + ', pool ' + pool + '.');
}

main().catch(err => {
  console.error('Auto-update skipped: ' + err.message);
  process.exit(0); // never fail the workflow for a feed problem; just change nothing
});
