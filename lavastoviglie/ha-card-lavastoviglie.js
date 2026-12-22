/* ha-card-lavastoviglie v1.0 - Lavastoviglie per Home Assistant
 * di Ladysman183 - github.com/ladysman183 - Licenza MIT
 * Un solo file, nessuna dipendenza. */
(() => {
const DATI = {"nome": "Lavastoviglie", "massimo": 2200, "soglia": 10, "colore": "#60a5fa", "acceso": "Sta lavando"};
const TIPO = 'lavastoviglie';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const n0 = (v, d = 0) => v == null ? '—' : v.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const STILE = `
:host{display:block;container-type:inline-size}*{box-sizing:border-box}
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
const STILE2 = () => `
.ge{opacity:0;stroke:#93c5fd;stroke-width:3;stroke-linecap:round;stroke-dasharray:7 9}.on .ge{opacity:.9;animation:ge .5s linear infinite}@keyframes ge{to{stroke-dashoffset:-16}}.br{transform-box:fill-box;transform-origin:center}.on .br{animation:br 1.1s ease-in-out infinite}@keyframes br{50%{transform:scaleX(-1)}}.sc1{opacity:0;fill:#fff}.on .sc1{animation:va 3s ease-out infinite}`;
const EXTRA = null;
const SCENA = () => `<rect x="82" y="12" width="236" height="162" rx="12" fill="url(#me)" stroke="#ffffff22"/><rect x="96" y="22" width="208" height="16" rx="5" fill="#0b1118"/><circle class="pu" cx="112" cy="30" r="4" fill="var(--a)"/><text class="si2" x="292" y="35" text-anchor="end" font-size="11" font-weight="700" fill="var(--a)">ON</text><rect x="98" y="44" width="204" height="120" rx="10" fill="#0a1622" stroke="#94a3b8" stroke-width="3"/><rect class="gl" x="100" y="46" width="200" height="116" fill="url(#ca)" opacity=".5"/><path d="M122 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#f8fafc" stroke="#94a3b8"/><ellipse cx="124" cy="74" rx="6" ry="17" fill="#f8fafc" stroke="#94a3b8"/><path d="M144 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#dbeafe" stroke="#94a3b8"/><ellipse cx="146" cy="74" rx="6" ry="17" fill="#dbeafe" stroke="#94a3b8"/><path d="M166 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#fecdd3" stroke="#94a3b8"/><ellipse cx="168" cy="74" rx="6" ry="17" fill="#fecdd3" stroke="#94a3b8"/><path d="M188 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#f8fafc" stroke="#94a3b8"/><ellipse cx="190" cy="74" rx="6" ry="17" fill="#f8fafc" stroke="#94a3b8"/><path d="M210 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#dbeafe" stroke="#94a3b8"/><ellipse cx="212" cy="74" rx="6" ry="17" fill="#dbeafe" stroke="#94a3b8"/><path d="M232 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#fecdd3" stroke="#94a3b8"/><ellipse cx="234" cy="74" rx="6" ry="17" fill="#fecdd3" stroke="#94a3b8"/><path d="M254 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#f8fafc" stroke="#94a3b8"/><ellipse cx="256" cy="74" rx="6" ry="17" fill="#f8fafc" stroke="#94a3b8"/><path d="M276 78a11 17 0 0 1 0-32" transform="translate(0 12)" fill="#dbeafe" stroke="#94a3b8"/><ellipse cx="278" cy="74" rx="6" ry="17" fill="#dbeafe" stroke="#94a3b8"/><path d="M108 94h184" stroke="#cbd5e1" stroke-width="3"/><path d="M116 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M138 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M160 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M182 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M204 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M226 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M248 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M270 94V80" stroke="#cbd5e1" stroke-width="2"/><path d="M292 94V80" stroke="#cbd5e1" stroke-width="2"/><path class="ge" d="M170 136L118 98"/><path class="ge" d="M185 136L159 98"/><path class="ge" d="M200 136L200 98"/><path class="ge" d="M215 136L241 98"/><path class="ge" d="M230 136L282 98"/><g class="br"><rect x="146" y="134" width="108" height="9" rx="4.500" fill="url(#ac)"/></g><rect x="194" y="140" width="12" height="16" fill="#64748b"/><path d="M100 152q25-7 50 0t50 0 50 0 50 0v10H100z" fill="#3b82f6" opacity=".55" class="si2"/><circle class="sc1" style="animation-delay:-0.00s" cx="116" cy="150" r="3.0" opacity=".7"/><circle class="sc1" style="animation-delay:-0.37s" cx="140" cy="150" r="4.5" opacity=".7"/><circle class="sc1" style="animation-delay:-0.74s" cx="164" cy="150" r="6.0" opacity=".7"/><circle class="sc1" style="animation-delay:-1.11s" cx="188" cy="150" r="3.0" opacity=".7"/><circle class="sc1" style="animation-delay:-1.48s" cx="212" cy="150" r="4.5" opacity=".7"/><circle class="sc1" style="animation-delay:-1.85s" cx="236" cy="150" r="6.0" opacity=".7"/><circle class="sc1" style="animation-delay:-2.22s" cx="260" cy="150" r="3.0" opacity=".7"/><circle class="sc1" style="animation-delay:-2.59s" cx="284" cy="150" r="4.5" opacity=".7"/>`;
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
  lavastoviglie(p, C, t, on) { p.R(16, 32, 4, 2, C.K); p.R(44, 32, 4, 2, C.K); p.B(12, 2, 40, 31); p.R(13, 8, 38, 1, C.D); p.R(16, 4, 5, 2, C.M); display(p, C, 38, 3, 11, on, t); p.R(15, 10, 34, 21, C.K); p.R(16, 11, 32, 19, on ? '#0f3345' : '#151b22');
    if (on) for (let i = 0; i < 22; i++) { const x = 17 + (i * 7) % 30, y = 12 + (i * 5 + t * 1.6) % 16; p.R(x, y, 1, 2, i % 3 ? W1 : W3); }
    for (const x of [19, 24, 29]) { p.R(x, 13, 3, 6, '#fff'); p.R(x + 2, 13, 1, 6, '#c6d3d9'); } p.R(35, 14, 4, 5, C.a); p.R(39, 15, 1, 3, C.a); p.R(42, 14, 4, 5, '#e05263'); p.R(16, 20, 32, 1, C.D); for (const x of [19, 23, 27, 31]) { p.R(x, 22, 2, 5, '#fff'); } p.R(36, 23, 9, 4, C.M); p.R(16, 28, 32, 1, C.D); const w = on ? Math.abs(Math.round(Math.cos(t * .4) * 12)) : 12; p.R(32 - w, 29, w * 2 + 1, 1, C.a); if (on) for (let i = 0; i < 5; i++) p.P(17 + (i * 7 + t) % 30, 28 - i % 2, '#fff'); }
};
const BOX = {"lavastoviglie": [81, 11, 319, 175]};
// ---- tecnico, radiografia, mattoncini, circuito e led ----
Object.assign(COLORI, {
  tecnico: { K: '#fff', L: '#fff', M: '#cfe3f3', D: '#9cc3e2', a: '#ffd27a', b: '#ffe7b5', c1: '#235b8c', c2: '#17426a', bo: '#0f3252', s1: '#1f5686', s2: '#1a4a75', x: '#ffffff', m: '#c3dbee' },
  radiografia: { K: '#f2fbff', L: '#f2fbff', M: '#cfe9f8', D: '#6f9db6', a: '#a9deff', b: '#ffffff', c1: '#10242f', c2: '#070f15', bo: '#1f4257', s1: '#1b3a4a', s2: '#081218', x: '#e8f7ff', m: '#9fc0d1' },
  mattoncini: { K: '#1b252b', L: '#eef3f5', M: '#c3d0d6', D: '#8fa4ae', a: '#ff9d2e', b: '#ffcf8a', f: '#000001', c1: '#4a6069', c2: '#2f3f46', bo: '#172126', s1: '#000001', s2: '#000001', x: '#ffffff', m: '#c9d5da' },
  circuito: { K: '#d9b45a', L: '#f1dba0', M: '#c9d2d6', D: '#3f9c86', a: '#ffd27a', b: '#fff0c9', c1: '#14473f', c2: '#0a2823', bo: '#2d7a69', s1: '#114039', s2: '#0c302a', x: '#eafff8', m: '#a5d3c7' },
  led: { K: '#f5a524', L: '#000001', M: '#000001', D: '#6b430d', a: '#ff6a1f', b: '#ffd27a', f: '#000001', c1: '#171b20', c2: '#0b0e11', bo: '#2b333b', s1: '#000001', s2: '#000001', x: '#f1f4f8', m: '#a7b2c0' }
});
const FORME = ':is(rect,circle,ellipse,path,polygon,line)';
const EXT = {
  tecnico: `.c{border-radius:8px;font-family:"DejaVu Sans Mono","SF Mono",Menlo,Consolas,monospace}.sc{border-radius:4px;background:repeating-linear-gradient(0deg,#ffffff30 0 1px,#0000 1px 20%),repeating-linear-gradient(90deg,#ffffff30 0 1px,#0000 1px 12.500%),repeating-linear-gradient(0deg,#ffffff14 0 1px,#0000 1px 5%),repeating-linear-gradient(90deg,#ffffff14 0 1px,#0000 1px 3.125%),#1d4f7a}.q div,.bt,.on .bt{border-radius:4px}.q div{background:#0000;border:1px solid #ffffff55}.q div{padding:8px}.q b{font-size:13.500px}.q .m{font-size:10px}.w{font-size:38px}
.dis ${FORME}:not([fill="none"]){fill:#1d4f7a!important;stroke:#fff!important;stroke-width:1.700px!important;filter:none!important}.dis ${FORME}[fill="none"]{stroke:#fff!important;stroke-width:2px!important}.dis [fill="#fff"][opacity],.dis .gl{display:none}.dis :is([fill="var(--a)"],[stroke="var(--a)"]){stroke:#ffd27a!important}.dis text{fill:#ffd27a!important}.dis .va{stroke:#cfe3f3!important}
.dis{animation:trac .900s ease-out both}@keyframes trac{from{clip-path:inset(-20px 100% -20px 0)}to{clip-path:inset(-20px 0 -20px 0)}}.qu{fill:none;stroke:#ffd27a;stroke-width:1.500}.qt{fill:#ffd27a;font-size:12px}`,
  radiografia: `.sc{background:radial-gradient(60% 70% at 50% 50%,#2a5368,#0a161d)}.dis ${FORME}:not([fill="none"]):not(.sp-t):not(.sp-e):not(.sp-f){fill:#cfeeff!important;fill-opacity:.17;stroke:#eefaff!important;stroke-width:1.300px!important;stroke-opacity:.75;filter:none!important}.dis ${FORME}[fill="none"]{stroke:#f2fbff!important;stroke-opacity:.8}.dis .sp-t{stroke:#bfe4f7!important;stroke-opacity:.5}.dis .sp-e{stroke:#fff!important}.dis .gl{display:none}.dis :is(text,.et){display:none}
.lum{opacity:0}.on .lum{opacity:1;animation:lum 3.600s ease-in-out infinite}@keyframes lum{0%,to{transform:translateX(-60px)}50%{transform:translateX(400px)}}.qt{fill:#d9f1ff;font-weight:800}`,
  circuito: `.c{border-radius:14px}.sc{border-radius:8px}.q div{background:#0003;border:1px solid #2d7a69}
.dis ${FORME}:not([fill="none"]){fill:#12171a!important;stroke:#d9b45a!important;stroke-width:1.600px!important;vector-effect:non-scaling-stroke;filter:none!important}.dis ${FORME}[fill="none"]{stroke:#d9b45a!important;stroke-width:2px!important;vector-effect:non-scaling-stroke}.dis [fill="#fff"][opacity],.dis .gl{display:none}.on .dis :is([fill="var(--a)"],[stroke="var(--a)"],.va){stroke:#5fd4ff!important}.dis text{fill:#ffd27a!important}
.pi2{fill:none;stroke:#3f9c86;stroke-width:3}.co2{fill:none;stroke:#ffd27a;stroke-width:3.500;stroke-linecap:round;stroke-dasharray:14 66;opacity:0;stroke-width:4}.on .co2{opacity:1;animation:co2 calc(var(--v)*.8) linear infinite}@keyframes co2{to{stroke-dashoffset:-80}}.spi{fill:#4a2c12}.on .spi{fill:#ff9d2e;filter:drop-shadow(0 0 5px #ff9d2e)}`,
  mattoncini: '.sc,canvas.sc{background:radial-gradient(90% 90% at 50% 40%,#6d8791,#4a6069);image-rendering:auto}',
  led: '.sc,canvas.sc{background:#07090b;image-rendering:auto}.c:not(.on) :is(.w,.e b){color:#6b7682}.ld i{border-radius:50%;height:auto;aspect-ratio:1}'
};
// misure tipiche in millimetri: si cambiano con larghezza: e altezza:
const MIS = { lavatrice: [600, 850], forno: [595, 595], caffe: [280, 320], friggitrice: [300, 330], microonde: [480, 280], frigo: [1200, 1850], lavastoviglie: [600, 820], clima: [850, 300], piscina: [600, 350], laser: [400, 400], compressore: [600, 600], piastra: [340, 180], tostapane: [300, 190], impastatrice: [360, 350], ventola: [120, 120], scaldabagno: [500, 1200] };
const DISEGNO = {
  tecnico(k) { const c = k.config, t = k.tipo(), [x, y, X, Y] = BOX[t], [w, h] = MIS[t], s = Math.min(1, 262 / (X - x), 146 / (Y - y)), W = (X - x) * s, H = (Y - y) * s, a = 196 - W / 2, b = 30 + (152 - H) / 2, A = a + W, B = b + H;
    return `<g class="dis"><g transform="translate(${a - x * s} ${b - y * s}) scale(${s})">${SCENA(t)}</g></g><path class="qu" d="M${a} ${b - 4}V${b - 18}M${A} ${b - 4}V${b - 18}M${a} ${b - 13}H${A}M${a - 4} ${b - 9}l8-8M${A - 4} ${b - 9}l8-8M${A + 4} ${b}h16M${A + 4} ${B}h16M${A + 14} ${b}V${B}M${A + 10} ${b + 4}l8-8M${A + 10} ${B + 4}l8-8"/><path class="qu" opacity=".7" stroke-dasharray="14 4 3 4" d="M${a + W / 2} ${b - 6}V${B + 8}"/><text class="qt" x="${a + W / 2 + 6}" y="${b - 17}">${esc(c.larghezza || w)}</text><text class="qt" transform="translate(${A + 28} ${b + H / 2 + 14}) rotate(-90)">${esc(c.altezza || h)}</text><path class="qu" style="stroke:#fff" d="M6 200h150v26H6zM58 200v26"/><text class="qt" x="13" y="217" style="fill:#fff;font-size:10.500px">TAV ${String(Object.keys(MIS).indexOf(t) + 1).padStart(2, '0')}</text><text class="qt" x="65" y="217" style="fill:#fff;font-size:10.500px">mm indicativi</text>`; },
  radiografia(k) { return `<linearGradient id="lu1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#dff5ff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><g class="dis" transform="translate(0 6)">${SPA[k.tipo()]()}</g><rect class="lum" y="0" width="60" height="232" fill="url(#lu1)"/><text class="qt" x="16" y="30" font-size="20">R</text><path d="M380 50v130M373 50h14M377 76h7M373 102h14M377 128h7M373 154h14M377 180h7" stroke="#d9f1ff" stroke-width="2" fill="none" opacity=".7"/>`; },
  circuito(k) { const t = k.tipo(), [x, y, X, Y] = BOX[t], s = Math.min(226 / (X - x), 176 / (Y - y)), v = [36, 64, 92, 120, 148, 176, 204]; let p = '', o = '';
    v.forEach((q, i) => { for (const d of [1, -1]) { const X0 = 200 + d * 134, X1 = 200 + d * (186 - (i % 2) * 14), z = q < 120 ? -9 : q > 120 ? 9 : 0; p += `M${X0} ${q}h${d * 14}l${d * 10} ${z}H${X1}`; o += `<circle cx="${X1}" cy="${q + z}" r="4.500" fill="#0c302a" stroke="#3f9c86" stroke-width="3"/>`; } });
    return `<path class="pi2" d="${p}"/><path class="co2" d="${p}"/>${o}<rect x="78" y="10" width="244" height="212" rx="7" fill="#12171a" stroke="#05080a" stroke-width="2"/>${v.map(q => `<path d="M68 ${q - 6}h10v12h-10zM322 ${q - 6}h10v12h-10z" fill="#c9d2d6"/>`).join('')}<circle cx="90" cy="22" r="4" fill="#c9d2d6"/><circle class="spi" cx="310" cy="22" r="5"/><g class="dis"><g transform="translate(${200 - (x + X) / 2 * s} ${118 - (y + Y) / 2 * s}) scale(${s})">${SCENA(t)}</g></g>`; }
};
// da 64x36 quadretti a lampadine LED o a mattoncini: ridisegna solo quelli che cambiano
const TELA = {
  led(g, d, v) { for (let y = 0; y < 36; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4; if (v && v[i] === d[i] && v[i + 1] === d[i + 1] && v[i + 2] === d[i + 2]) continue; let r = d[i], q = d[i + 1], b = d[i + 2]; const on = r * .3 + q * .6 + b * .1 > 36, m = Math.max(r, q, b), X = x * 10, Y = y * 10; if (on && m < 140) { const k = 140 / m; r *= k; q *= k; b *= k; } g.fillStyle = '#07090b'; g.fillRect(X, Y, 10, 10); if (on) { g.fillStyle = `rgba(${r},${q},${b},.2)`; g.fillRect(X, Y, 10, 10); } g.fillStyle = on ? `rgb(${r},${q},${b})` : '#161b20'; g.beginPath(); g.arc(X + 5, Y + 5, on ? 4.3 : 3.6, 0, 6.3); g.fill(); if (on) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X + 3, Y + 2.5, 2, 2); } } },
  mattoncini(g, d, v) { const q = (x, y) => { if (x < 0 || y < 0 || x > 63 || y > 35) return 1; const i = (y * 64 + x) * 4; return d[i] << 16 | d[i + 1] << 8 | d[i + 2]; }, h = c => '#' + c.toString(16).padStart(6, '0');
    const nuova = y => { if (!v) return true; for (let i = y * 256; i < Math.min(9216, y * 256 + 512); i++) if (v[i] !== d[i]) return true; return false; };
    for (let y = 0; y < 36; y++) { if (!nuova(y)) continue; const Y = y * 10; g.clearRect(0, Y, 640, 10);
      for (let x = 0; x < 64;) { const c = q(x, y); if (c === 1) { x++; continue; } let n = 1; const m = 4 - (x + (y % 2) * 2) % 4; while (n < m && q(x + n, y) === c) n++; const X = x * 10, w = n * 10; g.fillStyle = h(c); g.fillRect(X, Y, w, 10); g.fillStyle = 'rgba(255,255,255,.38)'; g.fillRect(X + 1, Y + 1, w - 2, 2); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(X, Y + 8.5, w, 1.5); g.fillRect(X + w - 1.2, Y, 1.2, 10); x += n; }
      for (let x = 0; x < 64; x++) { const c = q(x, y + 1); if (c !== 1 && q(x, y) === 1) { g.fillStyle = h(c); g.fillRect(x * 10 + 2, Y + 6.5, 6, 3.5); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x * 10 + 2, Y + 6.5, 6, 1.2); } } } }
};
// ---- vestito comune degli stili pixel e spaccato, con due famiglie di colori: notte e petrolio ----
const NUOVO = C => `
.c{--a:${C.a};--b:${C.b};--K:${C.K};--L:${C.L};--M:${C.M};--D:${C.D};color:${C.x};border:3px solid ${C.bo};border-radius:28px;background:linear-gradient(160deg,${C.c1},${C.c2})}.c:after{display:none}.m,.w small{color:${C.m}}
.pt{border-radius:3px;box-shadow:none}.t .s,.c:not(.on) .s{background:${C.bo};color:${C.a}}.c:not(.on) .s{color:${C.m}}.w,.e b{color:${C.a}}.c:not(.on) :is(.w,.e b){color:${C.M}}.c:not(.on) .pt{background:${C.D}}
.sc{border:3px solid ${C.bo};border-radius:22px;background:radial-gradient(90% 90% at 50% 40%,${C.s1},${C.s2})}canvas.sc{display:block;width:100%;image-rendering:pixelated;background:${C.s2}}
.ld i{height:11px;border-radius:2px;background:#0003}.ld i.si{background:${C.a};box-shadow:none}.ld i:nth-child(n+20).si{background:#ff6b3d}.q div{background:#0003;border-radius:12px}
.bt,.on .bt{background:${C.bo};color:${C.x};border-radius:12px;box-shadow:inset 0 0 0 2px ${C.D}}.c.sp .bt{background:${C.a};color:#1d1204;box-shadow:none}`;
// motore comune degli elettrodomestici: watt, costo, consumo, tasto e scena animata
class Elettro extends CardBase {
  verifica(c) { this.obbligatorio(c, ['potenza']); if (['spaccato', 'radiografia'].includes(c.stile) && typeof SPA === 'undefined') throw new Error('stile: scegli tra tech, pixel, tecnico, circuito, mattoncini, led'); }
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
.on .fu{animation:fu .9s linear infinite}@keyframes fu{to{stroke-dashoffset:-24}}${STILE2(this.tipo())}${this.nuovo() ? NUOVO(this.tinta()) + (typeof SPC === 'string' ? SPC : '') + '@container (max-width:340px){.c{padding:14px}.q{gap:6px}.q div{padding:8px 7px}.q b{font-size:14px}.q .m{font-size:10px}.t{font-size:15px}.t .s{font-size:10.500px;padding:4px 8px}.w{font-size:36px}}' + (EXT[this.config.stile] || '') : ''}`; }
  nuovo() { return ['pixel', 'spaccato', 'tecnico', 'radiografia', 'mattoncini', 'circuito', 'led'].includes(this.config.stile); }
  tinta() { return COLORI[this.config.stile] || COLORI[this.config.colori] || COLORI[this.config.stile === 'spaccato' ? 'petrolio' : 'notte']; }
  struttura() { return `<div class="t"><i class="pt"></i><span class="nome"></span><span class="s stato"></span></div><div class="h"><div class="w"><span class="wt"></span> <small class="wu"></small></div><div class="e"><b class="eh"></b><span class="m">all'ora</span></div></div>
<div class="sw">${this.config.stile === 'pixel' ? '<canvas class="sc k" width="64" height="36"></canvas>' : TELA[this.config.stile] ? '<canvas class="sc k" width="640" height="360"></canvas>' : `<svg class="sc k" viewBox="0 0 400 ${this.config.stile === 'spaccato' ? 214 : DISEGNO[this.config.stile] ? 232 : 190}"><defs><linearGradient id="me" x2="0" y2="1"><stop offset="0" stop-color="var(--m1,#475569)"/><stop offset="1" stop-color="var(--m2,#1e2937)"/></linearGradient><linearGradient id="ac" x2="1" y2="1"><stop offset="0" stop-color="var(--n1,#f1f5f9)"/><stop offset=".5" stop-color="var(--n2,#94a3b8)"/><stop offset="1" stop-color="var(--n3,#cbd5e1)"/></linearGradient><radialGradient id="ca"><stop offset="0" stop-color="var(--a)"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></radialGradient><linearGradient id="ca1" x2="1"><stop stop-color="var(--D)"/><stop offset=".1" stop-color="var(--L)"/><stop offset=".6" stop-color="var(--L)"/><stop offset="1" stop-color="var(--D)"/></linearGradient></defs>${DISEGNO[this.config.stile] ? DISEGNO[this.config.stile](this) : `<ellipse cx="200" cy="${this.config.stile === 'spaccato' ? 206 : 176}" rx="150" ry="9" fill="#000" opacity=".45"/>${this.config.stile === 'spaccato' ? SPA[this.tipo()]() : SCENA(this.tipo())}`}</svg>`}</div>
<div class="ld">${'<i></i>'.repeat(24)}</div><div class="q"><div><b class="b1"></b><span class="m m1"></span></div><div><b class="b2"></b><span class="m m2"></span></div><div><b class="b3"></b><span class="m m3"></span></div></div><div class="bt k"></div>`; }
  collega() {
    const c = this.config; this._l = [...this.shadowRoot.querySelectorAll('.ld i')]; this.$('.sc').onclick = () => this.dettagli(c.potenza);
    const cv = this.$('canvas'); this._f = cv ? cv.getContext('2d') : null; this._g = this._f; if (TELA[c.stile]) { const o = document.createElement('canvas'); o.width = 64; o.height = 36; this._g = o.getContext('2d', { willReadFrequently: true }); } this._ph = 0; this._v = null; this.avvia();
    const b = this.$('.bt'); b.style.display = c.interruttore ? '' : 'none';
    // due tocchi per accendere o spegnere: niente comandi per sbaglio
    b.onclick = () => { if (c.conferma && !this._cf) { this._cf = true; this.disegna(); this._tm = setTimeout(() => { this._cf = false; this.disegna(); }, 4000); return; } clearTimeout(this._tm); this._cf = false; this.servizio('homeassistant', 'toggle', { entity_id: c.interruttore }); this.disegna(); };
  }
  // stile pixel: 8 disegni al secondo, fermo quando l'apparecchio è spento o la pagina è nascosta
  tipo() { return TIPO; }
  avvia() { if (this._iv || !this._g) return; this._iv = setInterval(() => { if (!this.isConnected) { clearInterval(this._iv); this._iv = 0; } else if (this._g && this._on && this._vis !== false && !document.hidden) this.pixel(); }, 125); }
  connectedCallback() { this.avvia(); if (!this._io && window.IntersectionObserver) { this._io = new IntersectionObserver(e => { this._vis = e[e.length - 1].isIntersecting; }); this._io.observe(this); } }
  disconnectedCallback() { clearInterval(this._iv); this._iv = 0; }
  pixel() { const g = this._g, C = this.config.stile === 'led' && this.tipo() === 'ventola' ? { ...this.tinta(), L: '#f5a524', M: '#8a5a14' } : this.tinta(), t = Date.now(); this._ph += Math.min(.5, (t - (this._t0 || t)) / 1000) * (5 + 5 * (this._p || 0)); this._t0 = t; g.fillStyle = C.s2; g.fillRect(0, 0, 64, 36); g.fillStyle = C.s1; g.fillRect(6, 0, 52, 30); g.fillStyle = C.f; g.fillRect(0, 29, 64, 7); PIX[this.tipo()](pennello(g, C), C, Math.floor(this._ph), !!this._on, this.$('.c').classList.contains('caldo')); if (TELA[this.config.stile]) { const d = g.getImageData(0, 0, 64, 36).data; TELA[this.config.stile](this._f, d, this._v); this._v = d; } }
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
class C extends Elettro {}
if (!customElements.get('ha-card-lavastoviglie')) customElements.define('ha-card-lavastoviglie', C);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'ha-card-lavastoviglie', name: 'Lavastoviglie', description: 'Card animata di Ladysman183' });
})();
