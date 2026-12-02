/*! MyApp v0.1 | mountable build: MyApp.mount(el, opts) / MyApp.unmount() */
(function () {
'use strict';
/* MyApp — a mountable Ag-Op Center app (starter).
   Contract (docs/host-contract.md):
     const api = await MyApp.mount(elOrSelector, opts);   // resolves once libraries are loaded and the app is drawn
     MyApp.unmount();                                      // the host calls this from UI.teardown
     MyApp.version
   Rules this file follows (AGENTS.md):
     - only window.MyApp is global; everything else stays inside this closure
     - every DOM id/class/data attribute is prefixed mya-; all CSS is under .mya
     - the app fills the box it's given and never takes over the window
     - window/document listeners, timers and maps are removed on unmount; late async work is dropped */

const VERSION = 'v0.1';
const MARKUP = "<div class=\"mya-head\">\n  <button class=\"mya-btn ghost\" data-mya-back hidden>\u2190 <span data-mya-backlbl>Back</span></button>\n  <div class=\"mya-title\"><b>MyApp</b><span class=\"mya-ver\">v0.1</span></div>\n  <label class=\"mya-pick\"><span>Field</span><select class=\"mya-inp\" data-mya-field></select></label>\n</div>\n<div class=\"mya-body\">\n  <section class=\"mya-map\" data-mya-map></section>\n  <section class=\"mya-panel\">\n    <div class=\"mya-card\">\n      <h3 data-mya-fname>Pick a field</h3>\n      <div class=\"mya-muted\" data-mya-fsub></div>\n    </div>\n    <div class=\"mya-card\">\n      <label class=\"mya-f\"><span>Rate <span class=\"mya-muted\">(lb/ac)</span></span>\n        <input class=\"mya-inp\" data-mya-rate inputmode=\"decimal\" placeholder=\"e.g. 120\"></label>\n      <div class=\"mya-out\" data-mya-out>\u2014</div>\n      <button class=\"mya-btn pri\" data-mya-save disabled>Save</button>\n    </div>\n    <p class=\"mya-muted mya-note\">Starter app \u2014 replace this panel with your tool. Estimates only; see the app's terms.</p>\n  </section>\n</div>\n";
const LEAFLET = { js: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', css: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css' };

let M = null; // the mounted instance: { root, opts, map, layer, off: [], alive }

/* ---------- small helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 1) => (n == null || isNaN(n) ? '—' : Number(n).toLocaleString(undefined, { maximumFractionDigits: d }));
const q = (sel) => M.root.querySelector(sel);
// a listener on window/document that unmount() removes
function listen(target, type, fn, o) { target.addEventListener(type, fn, o); M.off.push(() => target.removeEventListener(type, fn, o)); }

// Load a script/stylesheet once. Reuse what the page already has (Ag-Op Center already loads Leaflet 1.9.4 on window.L).
const loaded = {};
function loadScript(src, ready) {
  if (ready && ready()) return Promise.resolve();
  if (loaded[src]) return loaded[src];
  loaded[src] = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; bad(new Error('Could not load ' + src)); }; document.head.appendChild(s); });
  return loaded[src];
}
function loadCSS(href) {
  if ([...document.styleSheets].some((s) => s.href === href) || document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
}
async function loadLibraries() {
  loadCSS(LEAFLET.css);
  await loadScript(LEAFLET.js, () => window.L && window.L.version && window.L.version.startsWith('1.9'));
}

/* ---------- data from the host ---------- */
const fields = () => (M.opts.data && M.opts.data.fields) || [];
const farmOf = (f) => ((M.opts.data && M.opts.data.farms) || []).find((x) => x.id === f.farmId);
const growerOf = (fa) => fa && ((M.opts.data && M.opts.data.growers) || []).find((x) => x.id === fa.growerId);
const fieldById = (id) => fields().find((f) => f.id === id);
// "Grower › Farm › Field"
const fullName = (f) => { const fa = farmOf(f), g = growerOf(fa); return [g && g.name, fa && fa.name, f.name].filter(Boolean).join(' › '); };
// this field's crop by year from the organization's cropping seasons: { 2026: 'Corn' } (main crop, not double crops)
function cropsByYear(fieldId) {
  const out = {};
  for (const s of (M.opts.data && M.opts.data.seasons) || []) if (s.fieldId === fieldId && s.crop && !s.double) out[s.year] = s.crop;
  return out;
}

/* ---------- drawing ---------- */
function drawFieldPicker() {
  const sel = q('[data-mya-field]');
  sel.innerHTML = '<option value="">Pick a field…</option>' + fields().map((f) => `<option value="${esc(f.id)}">${esc(fullName(f))}</option>`).join('');
  sel.value = M.fieldId || '';
  sel.onchange = () => setField(sel.value);
}
function drawMap() {
  const box = q('[data-mya-map]');
  if (!M.map) {
    M.map = window.L.map(box, { zoomControl: true, attributionControl: true });
    window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imagery © Esri' }).addTo(M.map);
  }
  if (M.layer) { M.layer.remove(); M.layer = null; }
  const f = fieldById(M.fieldId), all = fields().filter((x) => x.geom);
  M.layer = window.L.geoJSON({ type: 'FeatureCollection', features: all.map((x) => ({ type: 'Feature', properties: { id: x.id }, geometry: x.geom })) }, {
    style: (ft) => (ft.properties.id === M.fieldId ? { color: '#ffd84d', weight: 3, fillOpacity: 0.15 } : { color: '#ffffff', weight: 1.5, fillOpacity: 0.05 }),
    onEachFeature: (ft, l) => l.on('click', () => setField(ft.properties.id)),
  }).addTo(M.map);
  const target = f && f.geom ? window.L.geoJSON(f.geom) : M.layer;
  const b = target.getBounds && target.getBounds();
  if (b && b.isValid()) M.map.fitBounds(b, { padding: [24, 24] }); else M.map.setView([38.9, -98.8], 6);
  setTimeout(() => M && M.map && M.map.invalidateSize(), 0);
}
function drawPanel() {
  const f = fieldById(M.fieldId);
  q('[data-mya-fname]').textContent = f ? f.name : 'Pick a field';
  const crops = f ? cropsByYear(f.id) : {}, yrs = Object.keys(crops).sort().reverse().slice(0, 3);
  q('[data-mya-fsub]').innerHTML = f ? `${esc(fullName(f))}<br>${fmt(f.acres)} ac${yrs.length ? ' · ' + yrs.map((y) => `${y} ${esc(crops[y])}`).join(', ') : ''}` : 'Choose one on the map or from the list.';
  calc();
}
function calc() {
  const f = fieldById(M.fieldId), rate = parseFloat(q('[data-mya-rate]').value);
  const ok = !!f && rate > 0;
  q('[data-mya-out]').textContent = ok ? `${fmt(rate * f.acres, 0)} lb total on ${fmt(f.acres)} ac` : '—';
  q('[data-mya-save]').disabled = !ok || !M.opts.onSave;
}
function setField(id) {
  M.fieldId = fieldById(id) ? id : null;
  q('[data-mya-field]').value = M.fieldId || '';
  drawPanel(); drawMap();
}

/* ---------- mount / unmount ---------- */
async function mount(target, opts = {}) {
  if (M) unmount();
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) throw new Error('MyApp.mount: no element');
  const me = (M = { root: null, opts, map: null, layer: null, off: [], alive: true, fieldId: opts.fieldId || null });
  el.innerHTML = '<div class="mya"><div class="mya-wait">Loading…</div></div>';
  me.root = el.firstElementChild;
  await loadLibraries();
  if (!me.alive || M !== me) return null; // unmounted while loading: drop it
  me.root.innerHTML = MARKUP;

  if (opts.onBack) { const b = q('[data-mya-back]'); b.hidden = false; q('[data-mya-backlbl]').textContent = opts.backLabel || 'Back'; b.onclick = () => opts.onBack(); }
  q('[data-mya-rate]').oninput = calc;
  q('[data-mya-save]').onclick = async () => {
    const f = fieldById(M.fieldId), rate = parseFloat(q('[data-mya-rate]').value);
    const btn = q('[data-mya-save]'); btn.disabled = true;
    try {
      const msg = await opts.onSave({ app: 'myapp', appVersion: VERSION, field: { id: f.id, name: f.name, acres: f.acres }, rate, units: 'lb/ac', total: rate * f.acres, created: new Date().toISOString() });
      if (msg && opts.toast) opts.toast(msg);
    } catch (e) { if (opts.toast) opts.toast(e.message || 'Could not save'); }
    finally { if (M === me) calc(); }
  };
  listen(window, 'resize', () => M && M.map && M.map.invalidateSize());

  drawFieldPicker(); drawPanel(); drawMap();
  return { setField, version: VERSION };
}
function unmount() {
  if (!M) return;
  const me = M; M = null; me.alive = false;
  me.off.forEach((fn) => fn());
  if (me.map) me.map.remove();
  if (me.root && me.root.parentNode) me.root.parentNode.innerHTML = '';
}

window.MyApp = { mount, unmount, version: VERSION, loadLibraries };

})();
