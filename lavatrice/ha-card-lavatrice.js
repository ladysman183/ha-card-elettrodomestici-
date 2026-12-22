/* ha-card-lavatrice v1.0 - Lavatrice e asciugatrice per Home Assistant
 * di Ladysman183 - github.com/ladysman183 - Licenza MIT
 * Un solo file, nessuna dipendenza. */
(() => {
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
class C extends CardBase {
  verifica(c) { this.obbligatorio(c, ['potenza']); }
  predefiniti() { return { nome: 'Lavatrice', tipo: 'lavatrice', soglia: 5, scalda: 1000 }; }
  stile() { return `
.c{--a:#64748b;--g1:#1e293b88}.c.gira{--a:#38bdf8;--g1:#0c4a6e99}.c.caldo{--a:#fb923c;--g1:#7c2d1299}.c.fine{--a:#4ade80;--g1:#14532d99}
.w{display:flex;gap:18px;align-items:center}.o{width:212px;flex:none}.ce{transform-origin:110px 110px}.gira .ce,.caldo .ce{animation:ce 2.6s linear infinite}.caldo .ce{animation-duration:4s}@keyframes ce{to{transform:rotate(360deg)}}
.on{opacity:0;transition:opacity .8s}.gira .on,.caldo .on{opacity:1}.o1{animation:o1 3s linear infinite}.o2{animation:o1 5s linear infinite reverse}@keyframes o1{to{transform:translateX(-160px)}}
.asc .on{display:none}.bo{animation:bo 2.4s ease-in infinite}@keyframes bo{from{transform:translateY(40px);opacity:0}40%{opacity:.9}to{transform:translateY(-70px);opacity:0}}
.gh{stroke:var(--a);transition:stroke .5s;filter:drop-shadow(0 0 7px var(--a))}.fine .gh{animation:pu 1.2s infinite}@keyframes pu{50%{opacity:.35}}
.d{flex:1;min-width:0}.d h2{margin:0 0 4px;font-size:23px;line-height:1.15;color:#fff}.w2{font-size:40px;font-weight:800;color:var(--a);line-height:1.1;margin:12px 0 0;white-space:nowrap}.w2 small{font-size:18px}
.bt{margin-top:14px;padding:12px;border-radius:14px;text-align:center;font-weight:800;background:#4ade80;color:#052e16;display:none}.fine .bt.si{display:block}`; }
  struttura() { const p = ['#f472b6', '#facc15', '#a3e635', '#c084fc', '#f8fafc', '#fb7185'].map((q, i) => { const a = i * 60 * Math.PI / 180, x = 110 + 38 * Math.cos(a), y = 110 + 38 * Math.sin(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="25" ry="16" fill="${q}" opacity=".92" transform="rotate(${i * 60 + 70} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('');
    return `<div class="t"><i class="pt"></i><span class="nome"></span><span class="s stato"></span></div><div class="w"><svg class="o k" viewBox="0 0 220 220"><defs><clipPath id="v"><circle cx="110" cy="110" r="76"/></clipPath><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset=".5" stop-color="#64748b"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs><circle cx="110" cy="110" r="104" fill="url(#g)"/><circle cx="110" cy="110" r="94" fill="#0b1118"/><circle class="gh" cx="110" cy="110" r="86" fill="none" stroke-width="7"/>
<g clip-path="url(#v)"><circle cx="110" cy="110" r="76" fill="#111b27"/><g class="ce"><g fill="#ffffff22">${Array.from({ length: 18 }, (_, i) => `<circle cx="${(110 + 66 * Math.cos(i * Math.PI / 9)).toFixed(1)}" cy="${(110 + 66 * Math.sin(i * Math.PI / 9)).toFixed(1)}" r="3"/>`).join('')}</g>${p}</g>
<g class="on"><path class="o2" d="M20 118q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V230H20z" fill="#0ea5e9" opacity=".35"/><path class="o1" d="M20 128q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V230H20z" fill="#38bdf8" opacity=".5"/>${[70, 95, 128, 150].map((x, i) => `<circle class="bo" style="animation-delay:-${i * .6}s" cx="${x}" cy="150" r="${4 + i % 3 * 2}" fill="#fff" opacity=".6"/>`).join('')}</g></g><path d="M58 74a66 66 0 0 1 46-30" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45"/></svg>
<div class="d"><h2 class="fr"></h2><div class="m da"></div><div class="w2"><span class="wt"></span> <small>W</small></div><div class="m cc"></div><div class="bt k">Svuotata ✓</div></div></div>`; }
  collega() {
    const c = this.config; this.$('.c').classList.toggle('asc', c.tipo === 'asciugatrice');
    this.$('.o').onclick = () => this.dettagli(c.potenza);
    this.$('.bt').classList.toggle('si', !!c.da_svuotare); this.$('.bt').onclick = () => this.servizio('input_boolean', 'turn_off', { entity_id: c.da_svuotare });
  }
  disegna() {
    const c = this.config, w = this.watt(c.potenza), va = c.in_funzione ? (this.st(c.in_funzione) || {}).state === 'on' : w != null && w > c.soglia, fine = !va && (this.st(c.da_svuotare) || {}).state === 'on', caldo = va && w >= c.scalda, asc = c.tipo === 'asciugatrice', k = this.$('.c').classList;
    k.toggle('gira', va && !caldo); k.toggle('caldo', caldo); k.toggle('fine', fine);
    this.testo('.nome', c.nome); this.testo('.stato', w == null ? 'NON DISPONIBILE' : va ? 'IN FUNZIONE' : fine ? 'FINITO' : 'FERMA');
    this.testo('.fr', va ? (asc ? 'Sta asciugando' : caldo ? "Scalda l'acqua" : 'Sta lavando') : fine ? 'Bucato pronto!' : 'A riposo');
    this.testo('.da', va && c.in_funzione ? this.fa(c.in_funzione) : fine ? `finito ${this.fa(c.da_svuotare)}`.replace('finito adesso', 'finito adesso') : '');
    this.testo('.wt', n0(w));
    const e = this.num(c.energia_ciclo); this.testo('.cc', e == null ? 'consumo adesso' : `ciclo ${n0(e, 2)} kWh${c.tariffa ? ` · ${n0(e * c.tariffa, 2)} €` : ''}`);
  }
}
if (!customElements.get('ha-card-lavatrice')) customElements.define('ha-card-lavatrice', C);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'ha-card-lavatrice', name: 'Lavatrice e asciugatrice', description: 'Card animata di Ladysman183' });
})();
