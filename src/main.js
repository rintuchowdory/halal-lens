import { analyseLabel, STATUS_COPY } from './lib/analyze.js';
import { INGREDIENTS } from './data/ingredients.js';
import { GUIDES } from './data/guides.js';
import { readLabel, extractIngredientBlock } from './lib/ocr.js';
import { detectBarcode, lookupBarcode, barcodeSupport } from './lib/barcode.js';
import { getSettings, saveSettings, getHistory, addToHistory, clearHistory } from './lib/store.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let state = { view: 'home', result: null, settings: getSettings(), mode: 'photo', filter: 'all', query: '' };

/* ---------------- routing ---------------- */
function nav(view) {
  state.view = view;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.nav === view));
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (view === 'scan') { if (state.mode !== 'paste') startCamera(); }
  else stopCamera();
  if (view === 'home') renderHome();
  if (view === 'history') renderHistory();
  if (view === 'ingredients') renderIngredients();
}

document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) { nav(navBtn.dataset.nav); return; }
  const quick = e.target.closest('[data-quick]');
  if (quick) {
    const kind = quick.dataset.quick;
    if (kind === 'guides') { renderGuides(); nav('guide'); return; }
    nav('scan');
    setMode(kind === 'barcode' ? 'barcode' : 'paste');
    return;
  }
  if (e.target.closest('[data-close-sheet]')) closeSheet();
});

/* ---------------- home ---------------- */
function verdictTag(v) {
  const copy = STATUS_COPY[v] || STATUS_COPY.unknown;
  return `<span class="tag bg-${v}">${copy.label}</span>`;
}

function renderHome() {
  const history = getHistory();
  const haramCount = history.filter(h => h.verdict === 'haram').length;
  $('#home-stats').innerHTML = `
    <div class="stat"><b>${history.length}</b><span>labels scanned</span></div>
    <div class="stat"><b>${haramCount}</b><span>flagged haram</span></div>
    <div class="stat"><b>${INGREDIENTS.length}</b><span>indexed ingredients</span></div>`;

  const recent = history.slice(0, 3);
  $('#home-recent').innerHTML = recent.length
    ? recent.map(h => `
      <button class="row-item" data-open="${h.id}">
        <span class="dot ${h.verdict}"></span>
        <span class="meta"><b>${esc(h.name || 'Scanned label')}</b><small>${new Date(h.at).toLocaleString()} · ${h.items.length} ingredients</small></span>
        ${verdictTag(h.verdict)}
      </button>`).join('')
    : `<div class="empty">No scans yet. Start with the label of anything in your kitchen.</div>`;

  $$('#home-recent [data-open]').forEach(btn => btn.onclick = () => {
    const item = getHistory().find(h => h.id === btn.dataset.open);
    if (item) { state.result = item; renderResult(); nav('result'); }
  });
}

/* ---------------- scan console ---------------- */
const cam = { stream: null, detector: null, loop: null, active: false, starting: false };

function setStatus(kind, text) {
  const pill = $('#cam-status');
  pill.className = 'status-pill' + (kind ? ' ' + kind : '');
  $('#cam-status-text').textContent = text;
}

function setMode(mode) {
  state.mode = mode;
  $$('.mode-card').forEach(c => c.classList.toggle('active', c.dataset.mode === mode));
  const paste = mode === 'paste';
  $('#stage-wrap').hidden = paste;
  $('#pane-paste').hidden = !paste;
  $('#stage-tag').textContent = mode === 'barcode' ? 'BARCODE' : 'LABEL';
  $('#manual-wrap').hidden = mode !== 'barcode';
  $('#scan-hint').textContent = mode === 'barcode'
    ? 'Hold the barcode inside the frame, it reads by itself.'
    : 'Fill the frame with the ingredient list, then tap the shutter.';
  if (paste) stopCamera();
  else { startCamera(); if (mode === 'barcode' && cam.active) startLiveDetect(); else stopLiveDetect(); }
}

$$('.mode-card').forEach(card => card.onclick = () => setMode(card.dataset.mode));

function cameraFallback(message) {
  cam.active = false;
  $('#stage').classList.remove('has-video', 'detected');
  $('#cam').hidden = true;
  $('#stage-hint').textContent = message;
  setStatus('', 'gallery');
  stopLiveDetect();
}

async function startCamera() {
  if (cam.active || cam.starting) return;
  if (!navigator.mediaDevices?.getUserMedia) { cameraFallback('This browser has no camera access. Use the gallery button.'); return; }
  cam.starting = true;
  setStatus('busy', 'starting');
  try {
    const stream = await Promise.race([
      navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 7000))
    ]);
    cam.stream = stream;
    cam.active = true;
    const video = $('#cam');
    video.srcObject = stream;
    video.hidden = false;
    await video.play().catch(() => {});
    $('#stage').classList.add('has-video');
    setStatus('live', 'live');
    if (state.mode === 'barcode') startLiveDetect();
  } catch (err) {
    cameraFallback(err && err.name === 'NotAllowedError'
      ? 'Camera blocked. Allow access in the browser, or use the gallery button.'
      : err && err.message === 'timeout'
        ? 'No camera answer. Use the gallery button, or tap the camera icon to retry.'
        : 'No camera available. Use the gallery button.');
  } finally {
    cam.starting = false;
  }
}

function stopCamera() {
  stopLiveDetect();
  if (cam.stream) cam.stream.getTracks().forEach(t => t.stop());
  cam.stream = null;
  cam.active = false;
  const video = $('#cam');
  video.srcObject = null;
  video.hidden = true;
  $('#stage')?.classList.remove('has-video', 'detected');
  setStatus('', 'standby');
}

function startLiveDetect() {
  if (!barcodeSupport() || !cam.active || cam.loop) return;
  if (!cam.detector) {
    cam.detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
  }
  setStatus('live', 'hunting');
  cam.loop = setInterval(async () => {
    if (!cam.active || state.view !== 'scan' || state.mode !== 'barcode') { stopLiveDetect(); return; }
    try {
      const codes = await cam.detector.detect($('#cam'));
      if (codes && codes.length) {
        stopLiveDetect();
        $('#stage').classList.add('detected');
        setStatus('busy', 'code found');
        handleBarcodeCode(codes[0].rawValue);
      }
    } catch { /* frame not ready yet */ }
  }, 400);
}

function stopLiveDetect() {
  if (cam.loop) clearInterval(cam.loop);
  cam.loop = null;
}

function setProgress(pct, text) {
  const box = $('#progress');
  box.hidden = false;
  $('.bar span', box).style.width = `${Math.max(8, Math.round(pct * 100))}%`;
  $('#progress-text').textContent = text;
}
const hideProgress = () => { $('#progress').hidden = true; };

$('#btn-cam-start').onclick = () => { if (cam.active) { stopCamera(); cameraFallback('Camera off. Tap the camera button to restart.'); } else startCamera(); };
$('#btn-gallery').onclick = () => $('#file-gallery').click();
$('#file-gallery').onchange = (e) => handlePhoto(e.target.files[0]);
$('#file-camera').onchange = (e) => handlePhoto(e.target.files[0]);

$('#btn-shutter').onclick = async () => {
  if (state.mode === 'paste') return;
  if (!cam.active) { $('#file-camera').click(); return; }
  if (state.mode === 'barcode') { detectOnce(); return; }
  captureAndRead();
};

function snapshotCanvas() {
  const video = $('#cam');
  const canvas = document.createElement('canvas');
  const w = video.videoWidth || 1280;
  const h = video.videoHeight || 960;
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(video, 0, 0, w, h);
  return canvas;
}

async function detectOnce() {
  if (!barcodeSupport()) { openSheet(sheetHtml('No barcode reader', 'This browser cannot read barcodes. Type the digits under the barcode instead.')); return; }
  try {
    setStatus('busy', 'reading code');
    const detector = cam.detector ||= new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
    const codes = await detector.detect(snapshotCanvas());
    if (!codes || !codes.length) {
      setStatus('live', 'hunting');
      $('#scan-hint').textContent = 'No code in that frame. Move closer and keep it flat, or type the digits below.';
      return;
    }
    $('#stage').classList.add('detected');
    handleBarcodeCode(codes[0].rawValue);
  } catch {
    setStatus('live', 'hunting');
  }
}

async function captureAndRead() {
  const canvas = snapshotCanvas();
  const url = canvas.toDataURL('image/jpeg', 0.9);
  const preview = $('#preview');
  preview.src = url;
  preview.hidden = false;
  $('#btn-shutter').classList.add('busy');
  try {
    setStatus('busy', 'reading');
    setProgress(0.05, 'Reading the label…');
    const raw = await readLabel(canvas, (p) => {
      setProgress(0.1 + p * 0.85, p < 0.99 ? `Reading the label… ${Math.round(p * 100)}%` : 'Finishing up…');
      setStatus('busy', `read ${Math.round(p * 100)}%`);
    });
    setProgress(1, 'Matching ingredients…');
    setStatus('busy', 'matching');
    const block = extractIngredientBlock(raw);
    hideProgress();
    if (!block || block.length < 8) {
      setStatus('live', 'live');
      openSheet(sheetHtml('No text found', 'The frame was too blurry or too dark to read. Get closer, avoid glare, and keep the ingredient list flat.'));
      return;
    }
    finishAnalysis({ text: block, name: '', image: url, source: 'photo' });
  } catch (err) {
    hideProgress();
    setStatus('live', 'live');
    openSheet(sheetHtml('Could not read that photo', `${err.message || 'The reader failed.'} You can type the ingredients in the Text tab instead.`));
  } finally {
    $('#btn-shutter').classList.remove('busy');
  }
}

async function handlePhoto(file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  const img = $('#preview');
  img.src = url;
  img.hidden = false;
  $('#btn-shutter').classList.add('busy');
  try {
    setStatus('busy', 'reading');
    setProgress(0.05, 'Warming up the text reader…');
    const raw = await readLabel(url, (p) => {
      setProgress(0.1 + p * 0.85, p < 0.99 ? `Reading the label… ${Math.round(p * 100)}%` : 'Finishing up…');
      setStatus('busy', `read ${Math.round(p * 100)}%`);
    });
    setProgress(1, 'Matching ingredients…');
    setStatus('busy', 'matching');
    const block = extractIngredientBlock(raw);
    hideProgress();
    if (!block || block.length < 8) {
      setStatus(cam.active ? 'live' : '', cam.active ? 'live' : 'gallery');
      openSheet(sheetHtml('No text found', 'The photo was too blurry or too dark to read. Try again with the ingredient list filling the frame, in good light.'));
      return;
    }
    finishAnalysis({ text: block, name: '', image: url, source: 'photo' });
  } catch (err) {
    hideProgress();
    setStatus(cam.active ? 'live' : '', cam.active ? 'live' : 'gallery');
    openSheet(sheetHtml('Could not read that photo', `${err.message || 'The reader failed.'} You can type the ingredients in the Text tab instead.`));
  } finally {
    $('#btn-shutter').classList.remove('busy');
  }
}

$('#btn-paste').onclick = () => {
  const text = $('#paste-input').value.trim();
  if (text.length < 4) return;
  finishAnalysis({ text, name: '', source: 'paste' });
};

const updatePasteCount = () => {
  const value = $('#paste-input').value;
  $('#paste-count').textContent = value.length;
  $('#paste-words').textContent = value.split(/[,;\n]/).filter(p => p.trim().length > 1).length;
};
$('#paste-input').addEventListener('input', updatePasteCount);

$('#btn-barcode-manual').onclick = () => {
  const code = $('#manual-barcode').value.replace(/\D/g, '');
  if (code.length >= 8) handleBarcodeCode(code);
};

async function handleBarcodeCode(code) {
  try {
    setStatus('busy', 'looking up');
    setProgress(0.6, `Looking up ${code}…`);
    const product = await lookupBarcode(code);
    hideProgress();
    if (!product) {
      setStatus('live', 'hunting');
      openSheet(sheetHtml('Not in the database', `Barcode ${code} is not in Open Food Facts. Scan the ingredient list instead, that works on any product.`));
      return;
    }
    if (!product.ingredients) {
      setStatus('live', 'hunting');
      openSheet(sheetHtml(product.name || 'Product found', 'This product has no ingredient list in the database. Photograph the label and I will read it.'));
      return;
    }
    finishAnalysis({
      text: product.ingredients,
      name: [product.brand, product.name].filter(Boolean).join(' ') || `Product ${code}`,
      image: product.image,
      source: 'barcode'
    });
  } catch {
    hideProgress();
    setStatus('live', 'hunting');
    openSheet(sheetHtml('Lookup failed', 'The product database did not answer. Check your connection and try again.'));
  }
}

/* ---------------- analysis ---------------- */
function finishAnalysis({ text, name, image, source }) {
  const analysis = analyseLabel(text, { strict: state.settings.strict });
  const result = { name: name || guessName(text), image, source, text: analysis.text, items: analysis.items, counts: analysis.counts, verdict: analysis.verdict };
  addToHistory(result);
  state.result = result;
  renderResult();
  nav('result');
}

function guessName(text) {
  const first = (text || '').split(/[,.;\n]/)[0]?.trim() || '';
  return first.length > 2 && first.length < 40 ? `Label · ${first}` : 'Scanned label';
}

const ORDER = { haram: 0, mushbooh: 1, unknown: 2, halal: 3 };

function renderResult() {
  const r = state.result;
  if (!r) { nav('home'); return; }
  const copy = STATUS_COPY[r.verdict] || STATUS_COPY.unknown;
  const items = [...r.items].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const shown = state.settings.showUnknown ? items : items.filter(i => i.status !== 'unknown');
  const c = r.counts || {};

  const icon = r.verdict === 'halal'
    ? '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
    : r.verdict === 'haram' ? '<path d="M7 7l10 10M17 7 7 17"/>' : '<path d="M12 8v5M12 16.5v.5"/>';

  $('#result-body').innerHTML = `
    ${r.image ? `<div class="product-head"><img src="${esc(r.image)}" alt="" /><div><h2>${esc(r.name)}</h2><small>${r.source === 'barcode' ? 'From barcode lookup' : r.source === 'paste' ? 'From pasted text' : 'From photo'}</small></div></div>` : ''}
    <div class="verdict-card ${r.verdict}">
      <div class="badge"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>${copy.label}</div>
      <p>${copy.blurb}</p>
      <div class="counts">
        <span><b>${c.halal || 0}</b> halal</span>
        <span><b>${c.mushbooh || 0}</b> mushbooh</span>
        <span><b>${c.haram || 0}</b> haram</span>
        ${c.unknown ? `<span><b>${c.unknown}</b> unrecognised</span>` : ''}
      </div>
    </div>
    ${!r.image ? `<div class="product-head"><div><h2>${esc(r.name)}</h2><small>${r.items.length} ingredients read</small></div></div>` : ''}
    <div class="list">
      ${shown.map((item, i) => `
        <button class="ing-row" data-ing="${i}">
          <span class="dot ${item.status}"></span>
          <span class="txt"><b>${esc(item.raw)}</b><small>${esc(item.name !== item.raw ? item.name : item.category)}</small></span>
          <span class="tag bg-${item.status}">${STATUS_COPY[item.status].label}</span>
        </button>`).join('')}
    </div>
    <div class="result-actions">
      <button class="btn primary" data-nav="scan">Scan another</button>
      <button class="btn ghost" id="btn-copy">Copy result</button>
    </div>
    <p class="version">Guidance, not a fatwa. Check doubtful items with the manufacturer.</p>`;

  $$('#result-body [data-ing]').forEach(btn => btn.onclick = () => {
    const item = shown[Number(btn.dataset.ing)];
    openIngredientSheet(item);
  });
  $('#btn-copy').onclick = async () => {
    const summary = `${r.name} — ${copy.label}\n` + r.items.map(i => `• ${i.raw}: ${STATUS_COPY[i.status].label}`).join('\n');
    try { await navigator.clipboard.writeText(summary); $('#btn-copy').textContent = 'Copied'; }
    catch { $('#btn-copy').textContent = 'Copy failed'; }
    setTimeout(() => { const b = $('#btn-copy'); if (b) b.textContent = 'Copy result'; }, 1800);
  };
}

/* ---------------- ingredient index ---------------- */
function renderIngredients() {
  const q = state.query.toLowerCase().trim();
  const filter = state.filter;
  const list = INGREDIENTS.filter(i => {
    if (filter !== 'all' && i.status !== filter) return false;
    if (!q) return true;
    return (i.name + ' ' + i.aliases.join(' ') + ' ' + i.reason).toLowerCase().includes(q);
  }).sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.name.localeCompare(b.name));

  $('#ing-list').innerHTML = list.length
    ? list.map((item, i) => `
      <button class="row-item" data-db="${item.id}">
        <span class="dot ${item.status}"></span>
        <span class="meta"><b>${esc(item.name)}</b><small>${esc(item.category)}${item.aliases.length ? ' · ' + esc(item.aliases.slice(0, 3).join(', ')) : ''}</small></span>
        ${verdictTag(item.status)}
      </button>`).join('')
    : `<div class="empty">Nothing matches "${esc(state.query)}" yet.</div>`;

  $$('#ing-list [data-db]').forEach(btn => btn.onclick = () => {
    const item = INGREDIENTS.find(x => x.id === btn.dataset.db);
    if (item) openIngredientSheet({ raw: item.name, name: item.name, status: item.status, category: item.category, reason: item.reason, notes: item.notes });
  });
}

$('#ing-search').oninput = (e) => { state.query = e.target.value; renderIngredients(); };
$$('#ing-filters .chip').forEach(chip => chip.onclick = () => {
  state.filter = chip.dataset.filter;
  $$('#ing-filters .chip').forEach(c => c.classList.toggle('active', c === chip));
  renderIngredients();
});

/* ---------------- history ---------------- */
function renderHistory() {
  const history = getHistory();
  $('#history-list').innerHTML = history.length
    ? history.map(h => `
      <button class="row-item" data-open="${h.id}">
        <span class="dot ${h.verdict}"></span>
        <span class="meta"><b>${esc(h.name || 'Scanned label')}</b><small>${new Date(h.at).toLocaleString()} · ${h.items.length} ingredients</small></span>
        ${verdictTag(h.verdict)}
      </button>`).join('')
    : `<div class="empty">Nothing scanned yet.</div>`;
  $$('#history-list [data-open]').forEach(btn => btn.onclick = () => {
    const item = getHistory().find(h => h.id === btn.dataset.open);
    if (item) { state.result = item; renderResult(); nav('result'); }
  });
}

const clearAll = () => {
  clearHistory();
  renderHistory();
  renderHome();
};
$('#btn-clear-history').onclick = clearAll;
$('#btn-clear-history-2').onclick = clearAll;

/* ---------------- settings ---------------- */
$('#opt-strict').checked = state.settings.strict;
$('#opt-unknown').checked = state.settings.showUnknown;
$('#opt-strict').onchange = (e) => { state.settings = { ...state.settings, strict: e.target.checked }; saveSettings({ strict: e.target.checked }); };
$('#opt-unknown').onchange = (e) => { state.settings = { ...state.settings, showUnknown: e.target.checked }; saveSettings({ showUnknown: e.target.checked }); if (state.result) renderResult(); };

/* ---------------- guides ---------------- */
function renderGuides() {
  $('#guide-body').innerHTML = GUIDES.map(g => `
    <article class="guide"><h2>${esc(g.title)}</h2>${g.body.join('')}</article>`).join('');
}

/* ---------------- sheet ---------------- */
function openSheet(html) {
  $('#sheet').innerHTML = html;
  $('#sheet-wrap').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  $('#sheet-wrap').hidden = true;
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

function sheetHtml(title, body, action = 'Close') {
  return `<div class="grab"></div><h3>${esc(title)}</h3><p>${esc(body)}</p>
    <button class="btn ghost wide" data-close-sheet>${esc(action)}</button>`;
}

function openIngredientSheet(item) {
  const copy = STATUS_COPY[item.status] || STATUS_COPY.unknown;
  openSheet(`
    <div class="grab"></div>
    <span class="kicker">${esc(item.category || 'Ingredient')}</span>
    <h3>${esc(item.raw)}</h3>
    ${item.name && item.name !== item.raw ? `<p style="margin-top:4px;color:var(--muted);font-size:13px">Index entry: ${esc(item.name)}</p>` : ''}
    <div class="chip-row">
      <span class="tag bg-${item.status}">${copy.label}</span>
      <span class="tag bg-unknown">${esc(item.category || '')}</span>
    </div>
    <p>${esc(item.reason || copy.blurb)}</p>
    ${item.notes ? `<div class="note">${esc(item.notes)}</div>` : ''}
    <div class="note" style="margin-top:10px">Schools differ on some doubtful items. If you follow one strictly, turn on Strict mode in Settings and every mushbooh ingredient counts as haram.</div>
    <button class="btn ghost wide" style="margin-top:16px" data-close-sheet>Close</button>`);
}

/* ---------------- boot ---------------- */
renderHome();
nav('home');

// Deep link: /?view=scan|ingredients|history|settings opens that screen directly.
const viewParam = new URLSearchParams(location.search).get('view');
if (viewParam && ['scan', 'ingredients', 'history', 'settings', 'home'].includes(viewParam)) nav(viewParam);

// Demo entry point: /?demo=chocolate|gummies|cheese opens a sample result.
const demo = new URLSearchParams(location.search).get('demo');
if (demo) {
  const SAMPLES = {
    chocolate: { name: 'Dark chocolate 70%', text: 'Ingredients: Cocoa mass, sugar, cocoa butter, soya lecithin (E322), natural vanilla flavouring, milk fat' },
    gummies: { name: 'Fruit gummies', text: 'Glucose syrup, sugar, gelatin, citric acid (E330), colour (E120, E171), natural flavouring, carnauba wax (E903)' },
    cheese: { name: 'Gouda slices', text: 'Zutaten: Milch, Salz, tierisches Lab, Kulturen, Farbstoff (E160a), Konservierungsstoff (E202)' }
  };
  const sample = SAMPLES[demo] || SAMPLES.chocolate;
  finishAnalysis({ text: sample.text, name: sample.name, source: 'paste' });
}
