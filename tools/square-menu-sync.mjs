#!/usr/bin/env node
// Pulls the Bodega Market catalog from Square and saves it for the site to build from.
//
//   node tools/square-menu-sync.mjs                 live, needs SQUARE_ACCESS_TOKEN (read access to items and merchant profile)
//   node tools/square-menu-sync.mjs --from a.json   from saved Square responses (catalog searches and a location), any order
//
// It writes data/square-menu.json: the menu as plain data, with sizes, add-ons, stock and opening hours.
// The order page and the Oceanside menu board are both built from that file, so rebuild the site after it changes.
//
// The token never reaches the browser.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://connect.squareup.com/v2';
const LOCATION = process.env.SQUARE_LOCATION_ID || 'L656D8NSXKJR5';

// The heading each Square category gets on the site. One that Square adds later keeps its own Square name.
const HEADINGS = { 'Specialty Lattes': 'Specialty lattes', Coffees: 'Coffee', Matcha: 'Matcha', 'Teas & Refreshers': 'Teas and refreshers', 'Whole Bean Coffee': 'Whole bean coffee' };
// Spelling slips in the Square catalog, corrected on the site only. The register and Bodega Market's own
// ordering page still show the originals. Delete a line here once the item is fixed in Square.
const SPELLING = [[/\bChat Latte\b/g, 'Chai Latte'], [/Sandwhich/g, 'Sandwich'], [/\bChees\b/g, 'Cheese'], [/spinich/gi, 'spinach'], [/provalone/gi, 'provolone'], [/green, apple/gi, 'green apple'], [/rockys matcha/gi, "Rocky's Matcha"]];
const spell = s => SPELLING.reduce((t, [from, to]) => t.replace(from, to), s);

async function square(path, body) {
  const token = process.env.SQUARE_ACCESS_TOKEN;
  if (!token) throw new Error('SQUARE_ACCESS_TOKEN is not set');
  const res = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) throw new Error(`Square returned ${res.status} for ${path}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}
async function fetchLive() {
  const objects = [];
  let cursor;
  do {
    const page = await square('/catalog/search', { object_types: ['ITEM', 'CATEGORY', 'MODIFIER_LIST'], limit: 100, ...(cursor ? { cursor } : {}) });
    objects.push(...(page.objects || []));
    cursor = page.cursor;
  } while (cursor);
  return { objects, location: (await square(`/locations/${LOCATION}`)).location };
}
function readSaved(files) {
  const objects = [];
  let location = null;
  for (const f of files) {
    const d = JSON.parse(readFileSync(f, 'utf8'));
    objects.push(...(d.objects || []));
    location = d.location || (d.locations || []).find(l => l.id === LOCATION) || location;
  }
  return { objects, location };
}

const tidy = s => (s || '').replace(/\s+/g, ' ').replace(/[\s,;-]+$/, '').trim();
// "Fuji, Green Apple & Lime" reads better on the site as "Fuji, green apple and lime"
const sentence = s => { const t = tidy(s).replace(/\s*&\s*/g, ' and '); return t ? t[0].toUpperCase() + t.slice(1).toLowerCase() : ''; };
const cap = s => { const t = tidy(s); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
const key = s => s.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);

function normalise(objects) {
  const live = o => !o.is_deleted;
  const regular = objects.filter(o => o.type === 'CATEGORY' && o.category_data?.category_type === 'REGULAR_CATEGORY');
  const byKey = new Map(regular.map(o => [key(o.category_data.name), { name: o.category_data.name, ordinal: o.category_data.parent_category?.ordinal ?? 0 }]));
  // Menu categories (the online ordering menu) share names with the regular ones, give or take an apostrophe.
  const cats = new Map(objects.filter(o => o.type === 'CATEGORY').map(o => [o.id, byKey.get(key(o.category_data.name))]));
  const lists = new Map(objects.filter(o => o.type === 'MODIFIER_LIST' && live(o)).map(o => [o.id, o.modifier_list_data]));

  const sections = new Map();
  const skipped = [];
  for (const o of objects.filter(o => o.type === 'ITEM' && live(o))) {
    const d = o.item_data;
    const here = o.present_at_all_locations ? !(o.absent_at_location_ids || []).includes(LOCATION) : (o.present_at_location_ids || []).includes(LOCATION);
    const cat = cats.get(d.reporting_category?.id) || (d.categories || []).map(c => cats.get(c.id)).find(Boolean);
    if (d.is_archived || !here || !cat) { skipped.push({ name: d.name, why: d.is_archived ? 'archived' : !here ? 'not at this location' : 'no category' }); continue; }

    // Square names sometimes carry the ingredients in brackets, or the cup size on the end.
    let name = d.name, note = '';
    const paren = name.match(/^(.*?)\s*\((.+)\)\s*$/);
    if (paren) { name = paren[1]; note = sentence(paren[2]); }
    const size = name.match(/^(.*?)\s+(\d+)\s*oz$/i);
    if (size) { name = size[1]; note = note || `${size[2]} oz`; }
    if (!note) note = sentence(d.description_plaintext || d.description);

    const vars = (d.variations || []).filter(v => live(v) && v.item_variation_data?.price_money)
      .sort((a, b) => (a.item_variation_data.ordinal ?? 0) - (b.item_variation_data.ordinal ?? 0));
    if (!vars.length) { skipped.push({ name: d.name, why: 'no fixed price' }); continue; }
    const soldOutAt = v => (v.item_variation_data.location_overrides || []).some(l => l.location_id === LOCATION && l.sold_out);
    const variations = vars.map(v => ({ id: v.id, name: v.item_variation_data.name, amount: v.item_variation_data.price_money.amount, soldOut: soldOutAt(v) }));

    // Add-ons: Square's own lists, with the per item limits where the item sets them.
    const modifierLists = (d.modifier_list_info || []).filter(i => i.enabled !== false && lists.has(i.modifier_list_id)).map(i => {
      const l = lists.get(i.modifier_list_id);
      const single = l.selection_type !== 'MULTIPLE';
      const options = (l.modifiers || []).filter(m => live(m) && !m.modifier_data.hidden_online)
        .sort((a, b) => (a.modifier_data.ordinal ?? 0) - (b.modifier_data.ordinal ?? 0))
        .map(m => ({ id: m.id, name: cap(m.modifier_data.name), amount: m.modifier_data.price_money?.amount || 0 }));
      const min = i.min_selected_modifiers > 0 ? i.min_selected_modifiers : 0;
      const max = i.max_selected_modifiers > 0 ? i.max_selected_modifiers : single ? 1 : options.length;
      return { id: i.modifier_list_id, name: tidy(l.name), min, max, options, ordinal: l.ordinal ?? 0 };
    }).filter(l => l.options.length).sort((a, b) => a.ordinal - b.ordinal).map(({ ordinal, ...l }) => l);

    if (!sections.has(cat.name)) sections.set(cat.name, { name: cat.name, heading: HEADINGS[cat.name] || cat.name, ordinal: cat.ordinal, items: [] });
    if (note.toLowerCase() === (HEADINGS[cat.name] || cat.name).toLowerCase()) note = '';
    sections.get(cat.name).items.push({ id: o.id, name: spell(tidy(name).replace(/\s+-\s+/g, ', ')), note: spell(note), soldOut: variations.every(v => v.soldOut), variations, modifierLists });
  }
  return { sections: [...sections.values()].sort((a, b) => a.ordinal - b.ordinal).map(({ ordinal, ...s }) => s), skipped };
}

// Opening hours as [open, close] in minutes after midnight per weekday, Sunday first. null means closed.
function hours(location) {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  return days.map(d => {
    const p = (location?.business_hours?.periods || []).filter(x => x.day_of_week === d);
    return p.length ? [Math.min(...p.map(x => mins(x.start_local_time))), Math.max(...p.map(x => mins(x.end_local_time)))] : null;
  });
}

const from = process.argv.indexOf('--from');
const { objects, location } = from > -1 ? readSaved(process.argv.slice(from + 1)) : await fetchLive();
const { sections, skipped } = normalise(objects);
if (!sections.length) throw new Error('Square returned no categorised items, so nothing was written');
const body = { location: { id: LOCATION, name: location?.name || 'Bodega Market', timezone: location?.timezone || 'America/Los_Angeles', hours: hours(location) }, sections };
const menu = { source: 'Square catalog, Bodega Market', synced: new Date().toISOString(), ...body };

// Leave the files alone when only the timestamp would change, so a quiet day makes no commit.
const jsonPath = join(ROOT, 'data', 'square-menu.json');
let previous = null;
try { previous = JSON.parse(readFileSync(jsonPath, 'utf8')); } catch {}
if (previous && JSON.stringify({ location: previous.location, sections: previous.sections }) === JSON.stringify(body)) {
  console.log('No menu changes in Square.');
} else {
  mkdirSync(dirname(jsonPath), { recursive: true });
  writeFileSync(jsonPath, JSON.stringify(menu, null, 2) + '\n');
  console.log(`Wrote ${sections.reduce((n, s) => n + s.items.length, 0)} items in ${sections.length} sections.`);
}
for (const s of skipped) console.log(`Skipped "${s.name}": ${s.why}`);
