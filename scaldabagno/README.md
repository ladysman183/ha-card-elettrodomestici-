# 🛁 Scalda bagno · card per Home Assistant

<p align="center"><img src="ha-card-scaldabagno.gif" width="460" alt="Scalda bagno: card animata"></p>

**Bagno caldo prima della doccia, e si spegne da solo.** Le barre diventano roventi e vedi quanto costa ogni ora.

Un solo file, **nessun altro componente da installare**. Gratis e in italiano. 🇮🇹

> ⭐ **Ti piace? Lascia una stella in alto a destra!** Mi aiuta a pubblicarne altre, sempre gratis.

*La GIF mostra la card vera con valori di esempio.*

---

## ✨ Cosa fa

| | | |
|---|---|---|
| 🛁 | **Scena animata** | Si muove solo quando l'apparecchio lavora davvero |
| ⚡ | **Watt in diretta** | Barra a LED: più consuma, più si accende |
| 💶 | **Costo** | Euro all'ora e di oggi |
| 🎨 | **6 stili** | Tech, pixel, disegno tecnico, circuito, mattoncini e LED |
| 🎛️ | **Velocità** | Le animazioni accelerano con la potenza |
| ⏻ | **Accendi e spegni** | Con doppio tocco, per evitare errori |
| 🧮 | **kWh corretti** | Converte da sola i sensori in Wh |

## 🧰 Cosa serve

- **Home Assistant**
- Una **presa o un modulo smart che misura i watt**, adatto alla potenza dell'apparecchio → [cerca prese con misura consumi su Amazon](https://www.amazon.it/s?k=presa+smart+zigbee+16A+misura+consumi&tag=ladysman183-21)

⚠️ Solo apparecchi adatti al bagno e montati a norma. Usa una presa o un modulo con portata adeguata, niente ciabatte, e **non accendere a distanza apparecchi che scaldano**: il tasto serve soprattutto a spegnere.

---

## 🚀 Installazione passo passo

### 1️⃣ Il file della card
1. Scarica **[ha-card-scaldabagno.js](./ha-card-scaldabagno.js)** (aprilo e premi l'icona di download).
2. Con **File editor** o **Studio Code Server** mettilo in `/config/www/`. Se la cartella `www` non esiste, creala e riavvia Home Assistant.
3. Vai in **Impostazioni → Dashboard → ⋮ → Risorse → Aggiungi risorsa**.
4. URL: `/local/ha-card-scaldabagno.js?v=1` · Tipo: **Modulo JavaScript** → **Crea**.
5. Ricarica la pagina con **Cmd/Ctrl + Shift + R**.

### 2️⃣ La card
1. Dashboard → ✏️ **Modifica** → **Aggiungi card** → **Manuale**.
2. Cancella l'esempio e incolla tutto:

```yaml
type: custom:ha-card-scaldabagno
nome: Scalda bagno
potenza: sensor.scaldabagno_potenza             # i watt
interruttore: switch.scaldabagno                # facoltativo: il tasto accendi/spegni
energia_oggi: sensor.scaldabagno_energia_oggi   # facoltativo: i kWh di oggi
temperatura: sensor.scaldabagno_temperatura     # facoltativo
tariffa: 0.25                            # euro per kWh, guarda la tua bolletta
massimo: 1500                            # watt massimi del tuo apparecchio
stile: tech                              # tech, pixel, tecnico, circuito, mattoncini o led
```

3. Cambia i nomi dei sensori con i tuoi (li trovi in **Strumenti per sviluppatori → Stati**) e salva.

> 💡 Aggiungi `sfondo: trasparente` se vuoi lo sfondo della tua dashboard.

## 🎨 Scegli lo stile

Sono 6 e basta cambiare la riga `stile:`: `tech`, `pixel`, `tecnico`, `circuito`, `mattoncini`, `led`. Eccone due:

| `stile: pixel` | `stile: tecnico` |
|---|---|
| <img src="stile-pixel.gif" width="300"> | <img src="stile-tecnico.gif" width="300"> |

### 3️⃣ L'automazione (facoltativa)
Dopo 45 minuti di lavoro continuo lo spegne e ti avvisa. Cambia il tempo in `for:` come preferisci.

1. **Impostazioni → Automazioni → Crea automazione → Crea nuova automazione**.
2. Menu ⋮ in alto a destra → **Modifica in YAML**.
3. Incolla **[automazione.yaml](./automazione.yaml)**, cambia i nomi con i tuoi e salva.

Al posto di `notify.notify` puoi mettere il tuo telefono, per esempio `notify.mobile_app_iphone_di_mario`.

---

## ❓ Problemi frequenti

**`Custom element doesn't exist: ha-card-scaldabagno`.** Controlla l'URL della risorsa e che sia un *Modulo JavaScript*, poi ricarica con Cmd/Ctrl + Shift + R. Sull'app chiudi e riapri.

**Resta sempre "A riposo".** La potenza è sotto la soglia: aggiungi `soglia: 3` (in watt).

**Vedo "In funzione" anche da fermo.** Il tuo apparecchio consuma un po' in standby: alza la soglia, per esempio `soglia: 20`.

**Voglio un altro colore.** Aggiungi `colore: "#22d3ee"`.

**Non voglio la conferma.** Aggiungi `conferma: false`.

**Ho aggiornato il file ma vedo la versione vecchia.** Nella risorsa cambia `?v=1` in `?v=2`.

---

## 🔗 Altri progetti
- 📚 **[Tutte le card di questa raccolta](../README.md)**
- 🔥 [Card animate: pompa di calore, caldaia, piano cottura](https://github.com/ladysman183/ha-card-animate)
- 🌡️ [Card temperature](https://github.com/ladysman183/ha-card-temperature)
- 📬 [Cassetta della posta smart](https://github.com/ladysman183/ha-card-posta)
- 📆 [Calendario e promemoria](https://github.com/ladysman183/ha-calendario-promemoria)
- 🗑️ [Raccolta differenziata](https://github.com/ladysman183/ha-card-spazzatura)
- 💧 [Contatore acqua smart](https://github.com/ladysman183/contatore-acqua-smart)

---

💬 **Domande?** Apri una Issue oppure scrivimi su TikTok e YouTube: **Ladysman183** · [Tutti i link](https://linktr.ee/ladysman183)

📄 Licenza MIT: puoi usarla, modificarla e condividerla liberamente.

<sub>Il link Amazon è affiliato: in qualità di Affiliato Amazon ricevo un guadagno dagli acquisti idonei, a te non costa nulla in più.</sub>
