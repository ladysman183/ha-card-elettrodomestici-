/* ha-card-pixel v1.0 - Elettrodomestici pixel anni 90 per Home Assistant
 * di Ladysman183 - github.com/ladysman183 - Licenza MIT
 * Un solo file, nessuna dipendenza. */
(() => {
const TIPI = {"forno": {"nome": "Forno", "massimo": 3500, "soglia": 10, "acceso": "In cottura"}, "friggitrice": {"nome": "Friggitrice ad aria", "massimo": 1800, "soglia": 10, "acceso": "In cottura"}, "caffe": {"nome": "Macchina del caffè", "massimo": 1500, "soglia": 10, "acceso": "Sta erogando"}, "microonde": {"nome": "Microonde", "massimo": 1200, "soglia": 10, "acceso": "Sta scaldando"}, "frigo": {"nome": "Frigorifero", "massimo": 250, "soglia": 20, "acceso": "Compressore attivo"}, "lavastoviglie": {"nome": "Lavastoviglie", "massimo": 2200, "soglia": 10, "acceso": "Sta lavando"}, "clima": {"nome": "Climatizzatore", "massimo": 1500, "soglia": 20, "acceso": "Raffredda"}, "piscina": {"nome": "Pompa piscina", "massimo": 1000, "soglia": 20, "acceso": "Filtra l'acqua"}, "laser": {"nome": "Incisore laser", "massimo": 1000, "soglia": 5, "acceso": "Sta incidendo"}, "compressore": {"nome": "Compressore", "massimo": 2200, "soglia": 10, "acceso": "Carica aria"}, "piastra": {"nome": "Piastra BBQ", "massimo": 2200, "soglia": 10, "acceso": "Sta grigliando"}, "tostapane": {"nome": "Tostapane", "massimo": 1000, "soglia": 10, "acceso": "Sta tostando"}, "impastatrice": {"nome": "Robot da cucina", "massimo": 1500, "soglia": 10, "acceso": "Sta impastando"}, "ventola": {"nome": "Ventola PC", "massimo": 40, "soglia": 1, "acceso": "Raffredda"}, "scaldabagno": {"nome": "Scalda bagno", "massimo": 1500, "soglia": 10, "acceso": "Sta scaldando"}, "lavatrice": {"nome": "Lavatrice", "massimo": 2200, "soglia": 10, "acceso": "Sta lavando"}};
const DATI = {}, TIPO = '', STILE2 = '', SCENA = () => '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const n0 = (v, d = 0) => v == null ? '—' : v.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const STILE = `
:host{display:block}*{box-sizing:border-box}
.c{display:block;position:relative;overflow:hidden;border-radius:24px;padding:18px;color:#e6edf6;font-family:var(--primary-font-family,Roboto,sans-serif);
background:radial-gradient(120% 90% at 0 0,var(--g1,#16324a55),#0000 60%),linear-gradient(160deg,#131a24,#090d13);border:1px solid #ffffff1a;box-shadow:0 12px 30px #0006}
.c.vetro{background:none;box-shadow:none}
.t{display:flex;align-items:center;gap:10px;font-size:17px;font-weight:700;margin-bottom:12px}
.t .s{margin-left:auto;font-size:12px;font-weight:700;padding:5px 11px;border-radius:99px;background:#ffffff14;color:var(--a,#38bdf8);white-space:nowrap}
.pt{width:9px;height:9px;border-radius:50%;background:var(--a,#38bdf8);box-shadow:0 0 10px var(--a,#38bdf8)}
.m{color:#8ea0b5;font-size:12px}svg{display:block;width:100%}svg text{font-family:inherit}
.k{cursor:pointer}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
class CardBase extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  setConfig(c) {
    this.verifica(c || {});
    this.config = { ...this.predefiniti(), ...c };
    this._fatto = false;
    if (this._hass) this._aggiorna();
  }
  set hass(h) { this._hass = h; this._aggiorna(); }
  get hass() { return this._hass; }
  getCardSize() { return 6; }
  predefiniti() { return {}; }
  verifica() {}
  obbligatorio(c, campi) { for (const k of campi) if (!c[k]) throw new Error(`Nella card manca "${k}:"`); }
  _aggiorna() {
    if (!this.config || !this._hass) return;
    if (!this._fatto) {
      this.shadowRoot.innerHTML = `<style>${STILE}${this.stile()}</style><ha-card class="c${this.config.sfondo === 'trasparente' ? ' vetro' : ''}">${this.struttura()}</ha-card>`;
      this._fatto = true; this._lista = null;
      if (this.collega) this.collega();
    }
    this.disegna();
  }
  $(s) { return this.shadowRoot.querySelector(s); }
  testo(s, v) { const e = this.$(s); if (e && e.textContent !== String(v)) e.textContent = v; }
  st(id) { return id ? this._hass.states[id] : undefined; }
  ok(id) { const s = this.st(id); return !!s && !['unavailable', 'unknown'].includes(s.state); }
  num(id) { const v = this.ok(id) ? parseFloat(this.st(id).state) : NaN; return Number.isFinite(v) ? v : null; }
  // legge una potenza e la porta sempre in watt, anche se il sensore è in kW
  watt(id) { const v = this.num(id); if (v == null) return null; return this.st(id).attributes.unit_of_measurement === 'kW' ? v * 1000 : v; }
  nomeDi(id) { const s = this.st(id); return (s && s.attributes.friendly_name) || id; }
  fa(id) {
    const s = this.st(id); if (!s) return '';
    const m = Math.max(0, Math.floor((Date.now() - new Date(s.last_changed)) / 60000));
    return m < 1 ? 'adesso' : m < 60 ? `da ${m} min` : m < 1440 ? `da ${Math.floor(m / 60)} h ${m % 60} min` : `da ${Math.floor(m / 1440)} g`;
  }
  dettagli(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
  servizio(d, s, dati) { return this._hass.callService(d, s, dati); }
}
const EXTRA = (k, C, on) => { const s = k.st(k.config.climatizzatore); if (!s) return; const h = s.state === 'heat'; C.classList.toggle('caldo', h); C.style.setProperty('--ar', h ? '#ff8a3d' : '#8fdcf5'); if (!k.nuovo()) C.style.setProperty('--a', h ? '#fb923c' : k.config.colore); if (on && h) k.testo('.stato', 'RISCALDA'); const t = s.attributes.temperature; if (t != null) k.testo('.gr', n0(t) + '°'); };
// ---- stile pixel anni 90: ogni elettrodomestico è disegnato quadretto per quadretto su una griglia 64x36 ----
const COLORI = {
  notte: { K: '#0b0f15', L: '#b9c5d3', M: '#8494a8', D: '#566378', a: '#f5a524', b: '#ffd27a', f: '#1b212b', c1: '#262c36', c2: '#171b22', bo: '#0a0d12', s1: '#3a4456', s2: '#232a36', x: '#f1f4f8', m: '#a7b2c0' },
  petrolio: { K: '#142025', L: '#e6eef1', M: '#b3c4cb', D: '#7b929c', a: '#ff9d2e', b: '#ffd09a', f: '#34464e', c1: '#4a6069', c2: '#2f3f46', bo: '#172126', s1: '#6d8791', s2: '#4a6069', x: '#ffffff', m: '#c9d5da' }
};
const pennello = (g, C) => {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, P = (x, y, c) => R(x, y, 1, 1, c);
  const O = (cx, cy, r, c) => { for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r + .4) P(cx + x, cy + y, c); };
  // scocca con bordo nero, luce e ombra
  const B = (x, y, w, h, c = C.L, o = C.M) => { R(x + 1, y, w - 2, h, C.K); R(x, y + 1, w, h - 2, C.K); R(x + 1, y + 1, w - 2, h - 2, c); R(x + w - 3, y + 1, 2, h - 2, o); R(x + 1, y + h - 2, w - 2, 1, o); };
  const F = (x, y, t, h = 7) => { for (let i = 0; i < 3; i++) { const k = (t + i * h / 3) % h; P(x + (Math.floor(k / 2 + i) % 2), y - k, k < h - 3 ? '#e8eef4' : '#8593a5'); } };
  const Z = (x, y, s, m) => s.split('/').forEach((r, j) => [...r].forEach((q, i) => { if (m[q]) P(x + i, y + j, m[q]); }));
  const L = (x, y, X, Y, c) => { const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1); for (let i = 0; i <= n; i++) P(x + (X - x) * i / n, y + (Y - y) * i / n, c); };
  return { R, P, O, B, F, Z, L };
};
const W1 = '#2aa3cf', W2 = '#1b7da3', W3 = '#8fdcf5', PA = '#d98b45', PS = '#8a4f1d', BU = '#0b0f15';
const display = (p, C, x, y, w, on, t) => { p.R(x, y, w, 4, BU); if (on) for (let i = 1; i < w - 1; i += 2) p.P(x + i, y + 1 + ((i >> 1) % 2), (Math.floor(t / 4) + i) % 7 ? C.a : C.b); else p.P(x + 1, y + 2, C.D); };
const FIORE = 'x.x.x/.xxx./xx.xx/.xxx./x.x.x';
const PIX = {
  lavatrice(p, C, t, on) { p.R(20, 32, 4, 2, C.K); p.R(40, 32, 4, 2, C.K); p.B(17, 2, 30, 31); p.R(18, 8, 28, 1, C.D); p.R(20, 4, 7, 3, C.M); p.R(30, 4, 3, 3, on ? C.a : C.D); display(p, C, 36, 3, 9, on, t); p.O(32, 20, 9.4, C.K); p.O(32, 20, 8.3, C.M); p.O(32, 20, 7, '#0f1a22');
    for (let y = 0; y <= 6; y++) for (let x = -7; x <= 7; x++) if (x * x + (y + 1) * (y + 1) <= 49) { const o = on ? Math.round(Math.sin(x * .8 + t * .7) * .8) : 0; if (y + o >= 0) p.P(32 + x, 21 + y, y > 3 ? W2 : W1); }
    const q = (i, r, w, h, c, d) => { const a = on ? t * .45 + i : i + 2.2; const x = 32 + Math.cos(a) * r - w / 2, y = 21 + Math.sin(a) * r * .75 - h / 2; p.R(x, y, w, h, c); p.R(x + 1, y, 1, 1, d); }; q(0, 3.6, 4, 3, C.a, C.b); q(2.2, 3.4, 4, 3, '#fff', '#c6d3d9'); q(4.3, 3.6, 3, 3, '#e05263', '#ff9aa6');
    p.P(28, 15, '#8fb3c4'); p.P(29, 14, '#8fb3c4'); p.P(30, 14, '#8fb3c4'); if (on) { p.P(27 + t % 9, 18, '#fff'); p.P(36 - t % 7, 17, '#fff'); } },
  forno(p, C, t, on) { p.R(17, 32, 4, 2, C.K); p.R(43, 32, 4, 2, C.K); p.B(13, 3, 38, 30); p.R(14, 10, 36, 1, C.D); for (const x of [17, 21, 41, 45]) p.R(x, 5, 3, 3, on ? C.a : C.D); display(p, C, 27, 5, 11, on, t); p.R(17, 12, 30, 2, C.D); p.R(17, 16, 30, 14, C.K);
    if (on) { p.R(18, 17, 28, 12, '#5b2606'); p.R(20, 18, 24, 10, '#7d360a'); const g = Math.floor(t / 2) % 2; p.R(19, 17, 26, 1, g ? C.a : C.b); p.R(19, 28, 26, 1, g ? C.b : C.a); } else p.R(18, 17, 28, 12, '#151b22');
    p.R(19, 26, 26, 1, C.D); const h = on ? Math.round(1 + Math.sin(t * .12)) : 0; p.R(25, 23 - h, 14, 3 + h, on ? PA : '#5f4a38'); p.R(27, 22 - h, 10, 1, on ? PA : '#5f4a38'); for (const x of [28, 32, 36]) p.R(x, 23 - h, 1, 2, on ? PS : '#3e3026'); if (on) { p.F(24, 3, t); p.F(39, 3, t + 3); } },
  caffe(p, C, t, on) { p.B(42, 5, 8, 26, C.a, C.b); p.R(43, 6, 5, 7, '#1c3440'); p.R(43, 8 + (on ? Math.floor(t / 14) % 4 : 0), 5, 5, W1); p.B(17, 12, 28, 21); p.R(21, 13, 18, 17, C.K); p.R(22, 14, 16, 15, '#141a21'); p.B(14, 3, 33, 11); display(p, C, 18, 6, 10, on, t); p.R(33, 6, 3, 3, on ? C.a : C.D); p.R(38, 6, 3, 3, C.D); p.R(27, 14, 6, 2, C.D); p.R(14, 30, 34, 4, C.K); p.R(15, 31, 32, 2, C.M);
    const k = on ? Math.min(5, Math.floor(t / 6) % 9) : 0; if (on && k < 5) { p.R(28, 16, 1, 13 - k, t % 2 ? '#8a4b16' : '#a9641f'); p.R(31, 16, 1, 13 - k, t % 2 ? '#a9641f' : '#8a4b16'); }
    p.R(25, 23, 10, 6, '#fff'); p.R(35, 24, 2, 1, '#fff'); p.R(36, 25, 1, 2, '#fff'); p.R(35, 27, 2, 1, '#fff'); p.R(26, 29, 8, 1, '#c6d3d9'); if (k) p.R(26, 28 - k, 8, k, '#6b3510'); if (on) { p.F(23, 21, t, 5); p.F(37, 20, t + 2, 5); } },
  friggitrice(p, C, t, on) { p.R(20, 2, 24, 31, C.K); p.R(18, 5, 28, 28, C.K); p.R(16, 10, 32, 22, C.K); p.R(21, 3, 22, 29, C.L); p.R(19, 6, 26, 26, C.L); p.R(17, 11, 30, 20, C.L); p.R(43, 7, 2, 24, C.M); p.R(45, 12, 2, 18, C.M); p.R(22, 4, 8, 1, '#fff'); display(p, C, 26, 6, 12, on, t); p.R(20, 13, 24, 13, C.K); p.R(21, 14, 22, 11, on ? '#4a2407' : '#151b22');
    const f = [[22, 0], [25, 3], [28, 5], [31, 1], [34, 4], [37, 2], [40, 6]]; f.forEach(([x, o], i) => { const j = on ? Math.max(0, Math.round(Math.sin(t * .8 + o) * 3)) : 0; p.R(x, 21 - j, 2, 4, on ? '#ffcf4a' : '#7a6a3c'); p.P(x, 21 - j, on ? '#fff0b0' : '#8f7f52'); }); if (on) for (let i = 0; i < 4; i++) p.P(22 + (t * 2 + i * 6) % 20, 15 + i % 2, C.a);
    p.R(28, 27, 8, 4, C.K); p.R(29, 28, 6, 2, on ? C.a : C.D); if (on) { p.F(21, 3, t); p.F(41, 3, t + 3); } },
  microonde(p, C, t, on) { p.R(12, 30, 4, 3, C.K); p.R(48, 30, 4, 3, C.K); p.B(8, 7, 48, 24); p.R(11, 10, 30, 18, C.K); p.R(12, 11, 28, 16, on ? '#5a3d08' : '#151b22'); if (on) { p.R(14, 12, 24, 14, '#7c560c'); for (let i = 0; i < 3; i++) { const x = 38 - (t + i * 9) % 27; for (let y = 0; y < 8; y++) p.P(x + [0, 1, 1, 0, 0, 1, 1, 0][y], 13 + y, C.b); } }
    p.R(15, 25, 22, 1, '#c6d3d9'); const x = on ? Math.round(Math.sin(t * .25) * 6) : 0; p.R(21 + x, 21, 10, 3, '#e05263'); p.R(22 + x, 24, 8, 1, '#b23a49'); p.R(22 + x, 20, 8, 1, '#ffd98a'); display(p, C, 43, 10, 10, on, t); for (let i = 0; i < 6; i++) p.R(44 + (i % 3) * 3, 16 + Math.floor(i / 3) * 3, 2, 2, C.D); p.R(44, 23, 8, 4, C.K); p.R(45, 24, 6, 2, on ? C.a : C.D); if (on) p.F(26 + x, 19, t, 5); },
  frigo(p, C, t, on) { p.B(21, 1, 23, 33); p.R(23, 3, 18, 28, C.K); p.R(24, 4, 16, 26, on ? '#d8f0fb' : '#6f8794'); p.B(7, 1, 14, 33); p.R(17, 9, 2, 9, C.D); p.R(9, 4, 4, 3, on ? C.a : C.D); for (const y of [11, 18, 24]) p.R(24, y, 16, 1, C.D);
    p.R(25, 5, 3, 6, '#fff'); p.R(25, 7, 3, 2, W1); p.R(30, 6, 2, 5, '#3fae5a'); p.R(30, 5, 2, 1, '#8a4f1d'); p.R(34, 8, 5, 3, '#ffcf4a'); p.P(36, 9, '#e0a92c'); p.R(25, 15, 3, 3, '#e05263'); p.P(26, 14, '#3fae5a'); p.R(29, 15, 3, 3, C.a); p.R(34, 13, 4, 5, '#c96b3b'); p.R(34, 14, 4, 1, '#fff'); p.R(26, 21, 11, 3, '#7ccf72'); p.R(28, 20, 6, 1, '#a9e59f'); p.R(26, 26, 12, 4, '#a8cddc');
    if (on) for (let i = 0; i < 6; i++) p.P(25 + (i * 5 + Math.floor(t / 5)) % 15, 5 + (t * .6 + i * 6) % 24, i % 2 ? '#fff' : W1); if (on) for (let i = 0; i < 4; i++) p.P(46 + (i * 3 + t * .4) % 9, 12 + (i * 7 + t * .5) % 18, W3); },
  lavastoviglie(p, C, t, on) { p.R(16, 32, 4, 2, C.K); p.R(44, 32, 4, 2, C.K); p.B(12, 2, 40, 31); p.R(13, 8, 38, 1, C.D); p.R(16, 4, 5, 2, C.M); display(p, C, 38, 3, 11, on, t); p.R(15, 10, 34, 21, C.K); p.R(16, 11, 32, 19, on ? '#0f3345' : '#151b22');
    if (on) for (let i = 0; i < 22; i++) { const x = 17 + (i * 7) % 30, y = 12 + (i * 5 + t * 1.6) % 16; p.R(x, y, 1, 2, i % 3 ? W1 : W3); }
    for (const x of [19, 24, 29]) { p.R(x, 13, 3, 6, '#fff'); p.R(x + 2, 13, 1, 6, '#c6d3d9'); } p.R(35, 14, 4, 5, C.a); p.R(39, 15, 1, 3, C.a); p.R(42, 14, 4, 5, '#e05263'); p.R(16, 20, 32, 1, C.D); for (const x of [19, 23, 27, 31]) { p.R(x, 22, 2, 5, '#fff'); } p.R(36, 23, 9, 4, C.M); p.R(16, 28, 32, 1, C.D); const w = on ? Math.abs(Math.round(Math.cos(t * .4) * 12)) : 12; p.R(32 - w, 29, w * 2 + 1, 1, C.a); if (on) for (let i = 0; i < 5; i++) p.P(17 + (i * 7 + t) % 30, 28 - i % 2, '#fff'); },
  tostapane(p, C, t, on) { const k = t % 40, u = !on ? 7 : k < 4 ? 7 : k < 30 ? 1 : k < 33 ? 12 : 7, c = on && k > 4 ? (k < 14 ? '#e8c07a' : k < 24 ? '#d89a4a' : '#b9722b') : '#e8c07a';
    for (const x of [19, 34]) { p.R(x, 13 - u, 11, 20, C.K); p.R(x - 1, 15 - u, 13, 4, C.K); p.R(x + 1, 14 - u, 9, 18, PS); p.R(x, 16 - u, 11, 2, PS); p.R(x + 2, 15 - u, 7, 16, c); p.P(x + 3, 17 - u, '#fff4d8'); } p.B(11, 13, 42, 19); p.R(14, 32, 5, 2, C.K); p.R(45, 32, 5, 2, C.K); p.R(17, 12, 30, 2, on && k > 3 && k < 30 ? C.a : C.K); p.R(14, 15, 14, 1, '#fff'); display(p, C, 17, 21, 12, on, t); p.R(33, 20, 5, 5, C.K); p.R(34, 21, 3, 3, on ? C.a : C.D); const y = on && k > 3 && k < 30 ? 25 : 17; p.R(53, 16, 2, 13, C.D); p.R(52, y, 5, 3, C.K); p.R(53, y + 1, 4, 1, C.a); if (on && k > 6 && k < 30) { p.F(23, 11, t); p.F(41, 11, t + 3); } },
  clima(p, C, t, on, caldo) { p.B(7, 3, 50, 13); p.R(10, 5, 28, 1, '#fff'); display(p, C, 43, 5, 10, on, t); p.R(10, 11, 44, 3, C.K); if (on) p.R(11, 12 + Math.floor(t / 5) % 2, 42, 1, C.a); const a = caldo ? [C.a, C.b, '#ff6b3d'] : [W1, W3, '#fff'];
    if (on) { for (let i = 0; i < 6; i++) for (let y = 0; y < 14; y++) { const v = (y + t) % 5; if (v < 3) p.P(12 + i * 8 + Math.round(Math.sin(y * .6 + i) * 1.2) - y * .25, 18 + y, a[v > 1 ? 1 : 0]); }
      if (caldo) for (let i = 0; i < 4; i++) p.P(10 + i * 13, 19 + (t + i * 5) % 14, a[2]); else for (let i = 0; i < 3; i++) p.Z(11 + i * 17, 17 + Math.floor(t * .5 + i * 6) % 14, FIORE, { x: '#fff' }); } else p.Z(28, 21, 'zzzz/...z/..z./.z../zzzz', { z: C.D }); },
  piscina(p, C, t, on) { p.R(3, 14, 32, 20, C.K); p.R(4, 15, 30, 18, '#0c3a4c'); for (let x = 0; x < 30; x++) { const y = 17 + (on ? Math.round(Math.sin((x + t) * .5) * .9) : 0); p.R(4 + x, y, 1, 33 - y, W1); p.P(4 + x, y, W3); p.R(4 + x, 26, 1, 7, W2); } const d = on ? Math.round(Math.sin(t * .3)) : 0, dx = 12 + (on ? Math.round(Math.sin(t * .08) * 5) : 0); p.R(dx, 13 + d, 8, 4, '#ffd23f'); p.R(dx + 5, 9 + d, 4, 5, '#ffd23f'); p.R(dx + 9, 11 + d, 2, 1, '#ff8a2a'); p.P(dx + 7, 10 + d, BU); p.R(dx + 1, 14 + d, 4, 1, '#e0a92c');
    p.R(34, 28, 10, 3, C.D); p.R(34, 8, 3, 9, C.D); p.R(34, 6, 16, 3, C.D); p.R(47, 6, 3, 9, C.D); if (on) for (let i = 0; i < 5; i++) { p.P(35 + (t + i * 2) % 9, 29, W3); p.P(49 - (t + i * 4) % 15, 7, W3); } p.B(41, 14, 20, 18); p.O(48, 23, 5.4, C.K); p.O(48, 23, 4.3, '#0f1a22'); for (let i = 0; i < 3; i++) { const a = (on ? t * .6 : 0) + i * 2.094; p.L(48, 23, 48 + Math.cos(a) * 4, 23 + Math.sin(a) * 4, on ? C.a : C.D); } p.P(48, 23, '#fff'); for (const y of [18, 21, 24, 27]) p.R(56, y, 3, 1, C.D); p.R(43, 32, 4, 2, C.K); p.R(54, 32, 4, 2, C.K); p.R(43, 16, 3, 2, on ? C.a : C.D); },
  laser(p, C, t, on) { p.B(5, 3, 5, 30); p.B(54, 3, 5, 30); p.R(5, 31, 54, 3, C.K); p.R(6, 32, 52, 1, C.M); p.R(12, 25, 40, 6, PS); p.R(13, 25, 38, 4, PA); for (const x of [18, 29, 41]) p.R(x, 27, 6, 1, '#b9722b'); const k = on ? 32 + Math.round(Math.sin(t * .16) * 13) : 32, q = 'M'; for (let x = 19; x <= 45; x++) if (!on || Math.sin(t * .16) * 13 + 32 > x || Math.floor(t / 39) % 2) p.P(x, 26 + (x % 4 < 2 ? 0 : 1), '#4a240a'); p.R(9, 7, 46, 4, C.K); p.R(9, 8, 46, 2, C.D); for (let x = 10; x < 54; x += 3) p.P(x, 9, C.L);
    p.B(k - 5, 4, 11, 12, C.a, C.b); p.R(k - 3, 6, 6, 3, BU); if (on) p.R(k - 2, 7, 4, 1, t % 2 ? '#ff5a6e' : '#fff'); p.R(k - 1, 16, 3, 2, C.K); if (on) { p.R(k, 18, 1, 8, t % 2 ? '#ff2d4a' : '#ff8a98'); p.R(k - 1, 25, 3, 1, '#fff2b0'); for (let i = 0; i < 6; i++) { const a = i * 1.3 + Math.floor(t / 3), r = 1 + (t + i) % 5; p.P(k + Math.cos(a) * r * 1.4, 25 - Math.abs(Math.sin(a)) * r, i % 2 ? '#ffd23f' : '#ff7a2a'); } p.F(k + 3, 22, t, 5); } },
  compressore(p, C, t, on) { const j = on ? t % 2 : 0; p.R(10, 28 + j * 0, 4, 3, C.K); p.O(16, 30, 3.4, C.K); p.O(16, 30, 1.6, C.L); p.R(42, 27, 4, 7, C.K); p.R(6, 17 - j, 44, 12, C.K); p.R(4, 19 - j, 48, 8, C.K); p.R(7, 18 - j, 42, 10, C.a); p.R(5, 20 - j, 46, 6, C.a); p.R(8, 19 - j, 40, 1, C.b); p.R(10, 23 - j, 34, 3, BU); const n = on ? 4 + Math.floor(t / 3) % 29 : 5; p.R(11, 24 - j, n, 1, on ? '#7ff08c' : C.D); p.B(11, 6 - j, 18, 12); for (const x of [14, 17, 20, 23]) p.R(x, 8 - j, 1, 8, C.D); p.B(29, 4 - j, 9, 14, C.M, C.D); const s = on ? [0, 1, 2, 1][Math.floor(t) % 4] : 0; p.R(31, 6 - j + s, 5, 3, C.K); p.R(33, 9 - j + s, 1, 5, C.L);
    p.R(46, 12 - j, 1, 6, C.D); p.O(47, 8 - j, 5.4, C.K); p.O(47, 8 - j, 4.3, '#fff'); const a = on ? -2.6 + (Math.floor(t / 3) % 29) / 29 * 3.6 : -2.6; p.L(47, 8 - j, 47 + Math.cos(a) * 3.5, 8 - j + Math.sin(a) * 3.5, '#e0313f'); p.R(52, 22 - j, 4, 2, C.D); if (on) for (let i = 0; i < 4; i++) p.R(56 + (t + i * 2) % 8, 22 + (i % 3) - 1, 2, 1, '#e8eef4'); },
  piastra(p, C, t, on) { p.R(9, 12, 2, 12, C.K); p.R(53, 12, 2, 12, C.K); p.R(12, 4, 40, 9, C.K); p.R(10, 6, 44, 8, C.K); p.R(13, 5, 38, 8, C.L); p.R(11, 7, 42, 6, C.L); p.R(11, 12, 42, 1, C.M); p.R(26, 2, 12, 3, C.K); p.R(27, 3, 10, 1, on ? C.a : C.D); p.R(8, 24, 48, 7, C.K); p.R(9, 25, 46, 5, C.M); p.R(13, 31, 5, 3, C.K); p.R(46, 31, 5, 3, C.K); display(p, C, 27, 26, 11, on, t); p.R(10, 22, 44, 2, C.K); for (let x = 11; x < 53; x += 2) p.P(x, 22, on ? (Math.floor(t / 2) + x) % 5 ? C.a : C.b : C.D);
    if (on) for (let x = 12; x < 53; x += 3) { const h = 1 + Math.floor(Math.abs(Math.sin(t * .5 + x)) * 3); p.R(x, 22 - h, 1, h, C.a); p.P(x, 22 - h, '#ffd23f'); } const c = on ? '#9c3d24' : '#c4574a'; p.R(14, 18, 14, 4, c); p.R(16, 17, 10, 1, c); for (const x of [17, 20, 23]) p.R(x, 18, 1, 3, '#5c1f12'); p.P(26, 18, '#f0d8c8'); p.R(32, 19, 10, 3, '#c96b3b'); p.R(33, 19, 1, 3, '#8a3d1c'); p.R(37, 19, 1, 3, '#8a3d1c'); p.R(45, 19, 5, 3, '#4fae5a'); p.R(46, 20, 3, 1, '#a9e59f'); if (on) { p.F(20, 16, t); p.F(37, 17, t + 2); p.F(47, 17, t + 4); } },
  impastatrice(p, C, t, on) { p.R(10, 29, 42, 5, C.K); p.R(11, 30, 40, 3, C.M); p.R(11, 6, 12, 25, C.K); p.R(12, 7, 10, 23, C.a); p.R(11, 2, 36, 12, C.K); p.R(13, 1, 32, 14, C.K); p.R(12, 3, 34, 10, C.a); p.R(14, 2, 30, 12, C.a); p.R(15, 3, 20, 1, C.b); p.R(36, 6, 8, 4, C.L); p.O(17, 21, 2, on ? '#fff' : C.D); display(p, C, 18, 6, 11, on, t); p.R(35, 15, 3, 3, C.D); const w = on ? [4, 3, 1, 3][Math.floor(t) % 4] : 4; p.L(36, 18, 36 - w, 22, C.L); p.L(36, 18, 36 + w, 22, C.L); p.R(36, 18, 1, 9, C.L); p.R(36 - w, 22, 1, 4, C.L); p.R(36 + w, 22, 1, 4, C.L);
    p.R(25, 19, 1, 6, C.K); p.R(26, 21, 21, 8, C.K); p.R(24, 19, 25, 2, C.K); p.R(25, 19, 23, 1, '#fff'); p.R(27, 21, 19, 7, C.L); p.R(43, 21, 3, 7, C.M); p.R(29, 29, 15, 1, C.K); const h = on ? Math.floor(t / 2) % 2 : 0; p.R(29, 18 - h, 14, 1 + h, '#fff1cf'); p.R(31 + (on ? t % 7 : 2), 17 - h, 4, 1, '#fff1cf'); if (on) for (let i = 0; i < 3; i++) p.P(27 + (t * 3 + i * 7) % 20, 15 - (t + i) % 3 + 2, '#fff'); },
  ventola(p, C, t, on) { p.B(15, 1, 34, 33, C.D, '#3b4657'); for (const [x, y] of [[18, 4], [45, 4], [18, 30], [45, 30]]) p.R(x - 1, y - 1, 2, 2, C.L); const H = ['#22d3ee', '#7c8cff', '#c77dff', '#ff6bb5', '#ff9d2e', '#7ff08c']; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; p.P(32 + Math.cos(a) * 14, 17.5 + Math.sin(a) * 14, on ? H[Math.floor(i / 15 + t * .5) % 6] : C.K); } p.O(32, 17.5, 12.6, BU);
    for (let i = 0; i < 5; i++) for (let r = 3; r < 12; r += .5) for (let w = 0; w < .62; w += .07) { const a = (on ? t * .55 : .3) + i * 1.2566 + r * .055 + w; p.P(32 + Math.cos(a) * r, 17.5 + Math.sin(a) * r, w < .16 ? C.L : C.M); } p.O(32, 17.5, 3.4, C.K); p.O(32, 17.5, 2.2, on ? C.a : C.D); },
  scaldabagno(p, C, t, on) { for (const x of [18, 44]) { p.R(x - 1, 1, 5, 33, C.K); p.R(x, 2, 3, 31, C.L); p.R(x + 2, 2, 1, 31, C.M); } for (const y of [4, 9, 14, 20, 25, 29]) { p.R(21, y - 1, 24, 4, C.K); const v = on && (Math.floor(t / 3) + y) % 7 < 5; p.R(21, y, 24, 2, on ? (v ? C.a : '#ff6b3d') : C.M); p.R(21, y, 24, 1, on ? C.b : C.L); }
    p.R(25, 7, 16, 16, C.K); p.R(26, 7, 14, 15, '#fff'); p.R(26, 16, 14, 2, '#3fa7c9'); p.R(26, 19, 14, 1, '#3fa7c9'); for (let x = 26; x < 40; x += 2) p.P(x, 22, '#fff'); p.R(38, 7, 2, 9, '#c6d3d9'); p.R(47, 26, 8, 6, C.K); display(p, C, 48, 27, 6, on, t); if (on) { p.F(23, 5, t, 5); p.F(33, 6, t + 2, 6); p.F(42, 5, t + 3, 5); for (let i = 0; i < 4; i++) p.P([12, 14, 51, 53][i], 28 - (t * .7 + i * 6) % 24, C.a); } }
};
// ---- vestito comune degli stili pixel e spaccato, con due famiglie di colori: notte e petrolio ----
const NUOVO = C => `
.c{--a:${C.a};--b:${C.b};--K:${C.K};--L:${C.L};--M:${C.M};--D:${C.D};color:${C.x};border:3px solid ${C.bo};border-radius:28px;background:linear-gradient(160deg,${C.c1},${C.c2})}.c:after{display:none}.m,.w small{color:${C.m}}
.pt{border-radius:3px;box-shadow:none}.t .s,.c:not(.on) .s{background:${C.bo};color:${C.a}}.c:not(.on) .s{color:${C.m}}.w,.e b{color:${C.a}}.c:not(.on) :is(.w,.e b){color:${C.M}}.c:not(.on) .pt{background:${C.D}}
.sc{border:3px solid ${C.bo};border-radius:22px;background:radial-gradient(90% 90% at 50% 40%,${C.s1},${C.s2})}canvas.sc{display:block;width:100%;image-rendering:pixelated;background:${C.s2}}
.ld i{height:11px;border-radius:2px;background:#0003}.ld i.si{background:${C.a};box-shadow:none}.ld i:nth-child(n+20).si{background:#ff6b3d}.q div{background:#0003;border-radius:12px}
.bt,.on .bt{background:${C.bo};color:${C.x};border-radius:12px;box-shadow:inset 0 0 0 2px ${C.D}}.c.sp .bt{background:${C.a};color:#1d1204;box-shadow:none}`;
// ---- stile industriale: lamiera, bulloni, display e lancetta ----
const IND = `
.c{--m1:#f2b21b;--m2:#a86f06;--n1:#e5e7eb;--n2:#8b929c;--n3:#c9ced6;border-radius:8px;border:3px solid #15181c;color:#e8eaed;font-family:"Roboto Mono","SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace;background:radial-gradient(circle at 14px 14px,#c7ccd3 0 2px,#5d646e 2.500px 5.500px,#0000 6px),radial-gradient(circle at calc(100% - 14px) 14px,#c7ccd3 0 2px,#5d646e 2.500px 5.500px,#0000 6px),radial-gradient(circle at 14px calc(100% - 14px),#c7ccd3 0 2px,#5d646e 2.500px 5.500px,#0000 6px),radial-gradient(circle at calc(100% - 14px) calc(100% - 14px),#c7ccd3 0 2px,#5d646e 2.500px 5.500px,#0000 6px),repeating-linear-gradient(90deg,#ffffff07 0 1px,#0000 1px 4px),linear-gradient(#4a5058,#2f343a);padding:24px 22px;box-shadow:inset 0 0 0 2px #7b838d,0 10px 24px #0008}
.c:after{display:none}.m{color:#b8bec7}.t{text-transform:uppercase;letter-spacing:.06em;font-size:16px;margin:0 6px 10px}.pt{width:17px;height:17px;border:3px solid #15181c;background:#22c55e!important;box-shadow:0 0 12px #22c55e,0 0 0 2px #8b929c!important}.c:not(.on) .pt{background:#7f1d1d!important;box-shadow:0 0 0 2px #8b929c!important}.on .pt{animation:pu 1.200s infinite}
.t .s,.c:not(.on) .s{border-radius:3px;background:#15181c;color:#f2b21b}.hz{height:13px;margin:0 0 10px;border:2px solid #15181c;background:repeating-linear-gradient(-45deg,#f2b21b 0 13px,#15181c 13px 26px)}.on .hz{background-size:36.770px 100%;animation:hz 1.400s linear infinite}@keyframes hz{to{background-position:36.770px 0}}
.h{background:#0b0f0a;border:3px solid #15181c;box-shadow:inset 0 0 14px #000,0 0 0 1px #8b929c;padding:10px 14px;align-items:center}.w,.w small,.e b{color:#ffb000;text-shadow:0 0 12px #ff8c0099}.w{font-size:38px}.c:not(.on) :is(.w,.w small,.e b){color:#7a5a16;text-shadow:none}
.sc{border-radius:4px;border:3px solid #15181c;background:repeating-linear-gradient(0deg,#ffffff0a 0 1px,#0000 1px 19px),repeating-linear-gradient(90deg,#ffffff0a 0 1px,#0000 1px 19px),linear-gradient(#262b31,#15191d)}
.ld{display:none}.ga{margin:10px 0;background:#e9e4d4;border:3px solid #15181c;border-radius:4px;box-shadow:inset 0 3px 9px #0006}.ga .lc{transform:translateX(calc(var(--p)*348px));transition:transform .9s cubic-bezier(.3,1.500,.5,1)}
.q div{border-radius:3px;background:#1b1f24;border:2px solid #15181c;box-shadow:inset 0 0 0 1px #59616b;padding:9px}.q b{color:#f3f4f6;font-size:15px}.q .m{font-size:10px}.bt,.on .bt{border-radius:5px;background:linear-gradient(#e5433b,#9f1d17);color:#fff;border:3px solid #15181c;box-shadow:inset 0 2px 0 #ffffff55,0 4px 0 #15181c;text-transform:uppercase;letter-spacing:.08em}.c.sp .bt{background:linear-gradient(#2fb75a,#14692f)}.bt:active{transform:translateY(3px)}`;
const STRUM = `<svg class="ga" viewBox="0 0 400 54"><rect x="322" y="8" width="52" height="10" fill="#dc2626"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${26 + i * 17.4} 8v${i % 5 ? 10 : 18}" stroke="#15181c" stroke-width="${i % 5 ? 1.500 : 3}"/>`).join('')}${[0, 25, 50, 75, 100].map((v, i) => `<text x="${26 + i * 87}" y="41" text-anchor="middle" font-size="12" font-weight="700" fill="#15181c">${v}</text>`).join('')}<g class="lc"><path d="M26 4v44" stroke="#dc2626" stroke-width="3.500" stroke-linecap="round"/><circle cx="26" cy="48" r="5" fill="#15181c"/></g><text x="392" y="17" text-anchor="end" font-size="11" font-weight="700" fill="#15181c">%</text></svg>`;
// motore comune degli elettrodomestici: watt, costo, consumo, tasto e scena animata
class Elettro extends CardBase {
  verifica(c) { this.obbligatorio(c, ['potenza']); }
  predefiniti() { return { tariffa: 0.25, massimo: 2000, soglia: 10, conferma: true, colore: '#f97316', acceso: 'In funzione', ...DATI }; }
  stile() { return `
.c{--a:${esc(this.config.colore).replace(/&#35;/g, '#')};--g1:#1e293b88;--p:0;--v:2s}.c:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;border:1.5px solid var(--a);opacity:0;transition:opacity .6s}.c.on:after{opacity:.75}.c:not(.on) .pt{background:#64748b;box-shadow:none}.c:not(.on) .s{color:#94a3b8}
.h{display:flex;justify-content:space-between;align-items:flex-end;margin:-2px 0 10px}.w{font-size:44px;font-weight:800;line-height:1;color:#fff;white-space:nowrap}.w small{font-size:19px;color:#8ea0b5}.e{text-align:right}.e b{display:block;font-size:22px;color:var(--a);white-space:nowrap}.c:not(.on) .e b{color:#64748b}
.sc{border-radius:20px;background:radial-gradient(70% 90% at 50% 60%,color-mix(in srgb,var(--a) calc(var(--p)*26%),#0000),#0000),linear-gradient(#0d141d,#0a0f16);border:1px solid #ffffff12}
.ld{display:flex;gap:4px;margin:12px 0}.ld i{flex:1;height:9px;border-radius:3px;background:#ffffff12;transition:background .35s,box-shadow .35s}.ld i.si{background:var(--a);box-shadow:0 0 8px var(--a)}
.q{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.q div{background:#ffffff0d;border-radius:14px;padding:9px 11px;min-width:0}.q b{display:block;font-size:17px;white-space:nowrap}.q .m{font-size:11px;white-space:nowrap}
.bt{margin-top:11px;padding:12px;border-radius:14px;text-align:center;font-weight:800;font-size:15px;background:#ffffff14;transition:background .3s,color .3s}.on .bt{color:var(--a)}.bt.cf{background:#fbbf24!important;color:#231700!important}
.gl,.si2{opacity:0;transition:opacity .9s}.on .gl{opacity:calc(.35 + .65*var(--p))}.on .si2{opacity:1}
.gi{transform-box:fill-box;transform-origin:center}.on .gi{animation:gi var(--v) linear infinite}@keyframes gi{to{transform:rotate(360deg)}}
.va{opacity:0;fill:none;stroke:#e2e8f0;stroke-width:4;stroke-linecap:round}.on .va{animation:va 2.6s ease-out infinite}@keyframes va{0%{transform:translateY(12px);opacity:0}35%{opacity:.6}to{transform:translateY(-26px);opacity:0}}
.on .pu{animation:pu 1.5s ease-in-out infinite}@keyframes pu{50%{opacity:.35}}.on .vi{animation:vi .16s linear infinite}@keyframes vi{25%{transform:translate(.7px,-.6px)}75%{transform:translate(-.7px,.6px)}}
.on .fu{animation:fu .9s linear infinite}@keyframes fu{to{stroke-dashoffset:-24}}${STILE2}${this.nuovo() ? NUOVO(this.tinta()) + (typeof SPC === 'string' ? SPC : '') : this.config.stile === 'industriale' ? IND : ''}`; }
  nuovo() { return ['pixel', 'spaccato'].includes(this.config.stile); }
  tinta() { return COLORI[this.config.colori] || COLORI[this.config.stile === 'spaccato' ? 'petrolio' : 'notte']; }
  struttura() { return `<div class="t"><i class="pt"></i><span class="nome"></span><span class="s stato"></span></div><div class="h"><div class="w"><span class="wt"></span> <small class="wu"></small></div><div class="e"><b class="eh"></b><span class="m">all'ora</span></div></div>
${this.config.stile === 'industriale' ? '<div class="hz"></div>' : ''}<div class="sw">${this.config.stile === 'pixel' ? '<canvas class="sc k" width="64" height="36"></canvas>' : `<svg class="sc k" viewBox="0 0 400 ${this.config.stile === 'spaccato' ? 214 : 190}"><defs><linearGradient id="me" x2="0" y2="1"><stop offset="0" stop-color="var(--m1,#475569)"/><stop offset="1" stop-color="var(--m2,#1e2937)"/></linearGradient><linearGradient id="ac" x2="1" y2="1"><stop offset="0" stop-color="var(--n1,#f1f5f9)"/><stop offset=".5" stop-color="var(--n2,#94a3b8)"/><stop offset="1" stop-color="var(--n3,#cbd5e1)"/></linearGradient><radialGradient id="ca"><stop offset="0" stop-color="var(--a)"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></radialGradient><linearGradient id="ca1" x2="1"><stop stop-color="var(--D)"/><stop offset=".1" stop-color="var(--L)"/><stop offset=".6" stop-color="var(--L)"/><stop offset="1" stop-color="var(--D)"/></linearGradient></defs><ellipse cx="200" cy="${this.config.stile === 'spaccato' ? 206 : 176}" rx="150" ry="9" fill="#000" opacity=".45"/>${this.config.stile === 'spaccato' ? SPA[this.tipo()]() : SCENA()}</svg>`}</div>
${this.config.stile === 'industriale' ? STRUM : ''}<div class="ld">${'<i></i>'.repeat(24)}</div><div class="q"><div><b class="b1"></b><span class="m m1"></span></div><div><b class="b2"></b><span class="m m2"></span></div><div><b class="b3"></b><span class="m m3"></span></div></div><div class="bt k"></div>`; }
  collega() {
    const c = this.config; this._l = [...this.shadowRoot.querySelectorAll('.ld i')]; this.$('.sc').onclick = () => this.dettagli(c.potenza);
    const cv = this.$('canvas'); this._g = cv ? cv.getContext('2d') : null; this._ph = 0; this.avvia();
    const b = this.$('.bt'); b.style.display = c.interruttore ? '' : 'none';
    // due tocchi per accendere o spegnere: niente comandi per sbaglio
    b.onclick = () => { if (c.conferma && !this._cf) { this._cf = true; this.disegna(); this._tm = setTimeout(() => { this._cf = false; this.disegna(); }, 4000); return; } clearTimeout(this._tm); this._cf = false; this.servizio('homeassistant', 'toggle', { entity_id: c.interruttore }); this.disegna(); };
  }
  // stile pixel: 8 disegni al secondo, fermo quando l'apparecchio è spento o la pagina è nascosta
  tipo() { return TIPO; }
  avvia() { if (this._iv || !this._g) return; this._iv = setInterval(() => { if (!this.isConnected) { clearInterval(this._iv); this._iv = 0; } else if (this._g && this._on && !document.hidden) this.pixel(); }, 125); }
  connectedCallback() { this.avvia(); }
  disconnectedCallback() { clearInterval(this._iv); this._iv = 0; }
  pixel() { const g = this._g, C = this.tinta(), t = Date.now(); this._ph += Math.min(.5, (t - (this._t0 || t)) / 1000) * (5 + 5 * (this._p || 0)); this._t0 = t; g.fillStyle = C.s2; g.fillRect(0, 0, 64, 36); g.fillStyle = C.s1; g.fillRect(6, 0, 52, 30); g.fillStyle = C.f; g.fillRect(0, 29, 64, 7); PIX[this.tipo()](pennello(g, C), C, Math.floor(this._ph), !!this._on, this.$('.c').classList.contains('caldo')); }
  // energia di oggi sempre in kWh: converte i Wh e corregge i sensori che sbagliano unità
  kwh(id) { let v = this.num(id); if (v == null) return null; const u = String(this.st(id).attributes.unit_of_measurement || '').toLowerCase(); if (u === 'wh') v /= 1000; const lim = this.config.massimo * 24 / 1000; for (let i = 0; i < 2 && v > lim; i++) v /= 1000; return v; }
  disegna() {
    const c = this.config, i = (this.st(c.interruttore) || {}).state, off = i === 'off', w0 = this.watt(c.potenza), w = off ? 0 : w0, on = w != null && w >= c.soglia, C = this.$('.c'), p = on ? Math.max(.08, Math.min(1, w / c.massimo)) : 0;
    C.classList.toggle('on', on); C.style.setProperty('--p', p.toFixed(2)); C.style.setProperty('--v', ['3.2s', '2.4s', '1.7s', '1.2s', '.8s'][Math.min(4, Math.floor(p * 5))]);
    this.testo('.nome', c.nome); C.classList.toggle('sp', off); this.testo('.stato', w == null ? 'NON DISPONIBILE' : on ? c.acceso.toUpperCase() : off ? 'SPENTO' : 'A RIPOSO');
    this.testo('.wt', w == null ? '—' : w >= 1000 ? n0(w / 1000, 2) : n0(w)); this.testo('.wu', w >= 1000 ? 'kW' : 'W'); this.testo('.eh', w == null ? '—' : `${n0(w / 1000 * c.tariffa, w > 0 && w / 1000 * c.tariffa < .1 ? 3 : 2)} €`);
    this._l.forEach((x, n) => x.classList.toggle('si', on && n < Math.round(p * 24)));
    const k = this.kwh(c.energia_oggi), T = this.num(c.temperatura), A = this.num(c.corrente);
    this.testo('.b1', k == null ? '—' : `${n0(k, 2)} kWh`); this.testo('.m1', k == null ? 'consumo oggi' : `oggi · ${n0(k * c.tariffa, 2)} €`);
    this.testo('.b2', T != null ? `${n0(T, 1)} °C` : A != null ? `${n0(off ? 0 : A, 2)} A` : `${n0(p * 100)}%`); this.testo('.m2', T != null ? 'temperatura' : A != null ? 'corrente' : 'del massimo');
    const id = c.interruttore || c.potenza; this.testo('.b3', c.interruttore && this.ok(id) ? this.fa(id).replace('da ', '') : on ? 'Attivo' : 'Fermo'); this.testo('.m3', c.interruttore ? (off ? 'spento da' : 'acceso da') : 'adesso');
    const b = this.$('.bt'); b.classList.toggle('cf', !!this._cf); this.testo('.bt', this._cf ? 'Tocca ancora per confermare' : off ? '⏻ Accendi' : '⏻ Spegni');
    if (typeof EXTRA === 'function') EXTRA(this, C, on); this._on = on; this._p = p; if (this._g) this.pixel();
  }
}
class C extends Elettro {
  verifica(c) { super.verifica(c); if (!TIPI[c.elettrodomestico]) throw new Error('elettrodomestico: scegli tra ' + Object.keys(TIPI).sort().join(', ')); this._tipo = c.elettrodomestico; }
  predefiniti() { return { ...super.predefiniti(), ...TIPI[this._tipo], stile: 'pixel' }; }
  tipo() { return this._tipo; }
}
if (!customElements.get('ha-card-pixel')) customElements.define('ha-card-pixel', C);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'ha-card-pixel', name: 'Elettrodomestici pixel anni 90', description: 'Card animata di Ladysman183' });
})();
