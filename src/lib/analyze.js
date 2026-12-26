import { INGREDIENTS, ALIAS_MAP } from '../data/ingredients.js';

const NOISE = /^(ingredients?\b|contains\b|composition\b|best before|store in|allergen|may contain|produced by|manufactured|nutrition|typical values|per 100\s?g|www\.|https?:|tel[\s:]|e-?mail)/i;

export function normalise(text) {
  return (text || '')
    .replace(/\r/g, '\n')
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\(\s*\)/g, '')
    .trim();
}

/** Split a label into individual ingredient phrases, keeping parenthetical detail. */
export function splitIngredients(text) {
  const clean = normalise(text)
    .replace(/^\s*(ingredients?|zutaten|ingrédients|ingredientes|içindekiler|المكونات|composition|contains|enthält)\s*[:\-]?\s*/i, '')
    .replace(/\n/g, ', ');
  const parts = [];
  let depth = 0, buf = '';
  for (const ch of clean) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if ((ch === ',' || ch === ';' || ch === '•' || ch === '|') && depth === 0) {
      parts.push(buf); buf = '';
    } else buf += ch;
  }
  parts.push(buf);
  return parts
    .map(p => p.replace(/^[\s\-–*:.]+/, '').replace(/[\s.:]+$/, '').trim())
    .map(p => p.replace(/\s*[:\-–]\s*(?=\d{1,3}\s?%)/, ' '))
    .filter(p => p.length > 1 && !/^\d+([.,]\d+)?\s?%$/.test(p) && !NOISE.test(p));
}

function matchE(seg) {
  const found = seg.match(/\bE\s?-?\s?(\d{3,4})\s?([a-z])?(?:\(([ivx]+)\))?/i);
  if (!found) return null;
  const code = 'e' + found[1] + (found[2] ? found[2].toLowerCase() : '');
  if (ALIAS_MAP.has(code)) return ALIAS_MAP.get(code);
  if (ALIAS_MAP.has('e' + found[1])) return ALIAS_MAP.get('e' + found[1]);
  const base = INGREDIENTS.find(i => i.aliases.includes('e' + found[1]));
  return base || null;
}

const ALIASES_BY_LENGTH = [...ALIAS_MAP.entries()]
  .filter(([k]) => k.length > 3 && !/^e\d/.test(k))
  .sort((a, b) => b[0].length - a[0].length);

function matchAlias(seg) {
  const s = seg.toLowerCase().replace(/\s+/g, ' ').trim();
  if (ALIAS_MAP.has(s)) return ALIAS_MAP.get(s);
  const withoutPct = s.replace(/\d+([.,]\d+)?\s?%/g, '').replace(/\s+/g, ' ').trim();
  if (ALIAS_MAP.has(withoutPct)) return ALIAS_MAP.get(withoutPct);
  for (const [alias, item] of ALIASES_BY_LENGTH) {
    if (s === alias) return item;
    const re = new RegExp(`(^|[^a-z])${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z])`);
    if (re.test(s)) return item;
  }
  return null;
}

export function analyseIngredient(seg) {
  const match = matchE(seg) || matchAlias(seg);
  return {
    raw: seg.trim(),
    id: match ? match.id : null,
    name: match ? match.name : seg.trim(),
    status: match ? match.status : 'unknown',
    category: match ? match.category : 'Unrecognised',
    reason: match ? match.reason : 'Not in the database yet. Check the source with the manufacturer or a halal certifier.',
    notes: match ? match.notes : '',
    ecode: matchE(seg) ? matchE(seg).id.toUpperCase() : null
  };
}

const RANK = { haram: 3, unknown: 2, mushbooh: 2, halal: 1 };

export function verdictFor(items, { strict = false } = {}) {
  if (!items.length) return 'unknown';
  const worst = Math.max(...items.map(i => RANK[i.status] || 0));
  if (worst === 3) return 'haram';
  if (worst === 2) return strict ? 'haram' : 'mushbooh';
  return 'halal';
}

export function analyseLabel(text, opts = {}) {
  const segments = splitIngredients(text);
  const seen = new Set();
  const items = [];
  for (const seg of segments) {
    const item = analyseIngredient(seg);
    const key = item.raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(item);
  }
  const counts = {
    halal: items.filter(i => i.status === 'halal').length,
    mushbooh: items.filter(i => i.status === 'mushbooh').length,
    haram: items.filter(i => i.status === 'haram').length,
    unknown: items.filter(i => i.status === 'unknown').length
  };
  return { items, counts, verdict: verdictFor(items, opts), text: normalise(text) };
}

export const STATUS_COPY = {
  halal: { label: 'Halal', short: 'H', blurb: 'No forbidden ingredient detected.' },
  mushbooh: { label: 'Mushbooh', short: '?', blurb: 'Doubtful, needs verification with the maker.' },
  haram: { label: 'Haram', short: 'X', blurb: 'Contains a forbidden ingredient.' },
  unknown: { label: 'Unknown', short: '–', blurb: 'Ingredient not recognised yet.' }
};
