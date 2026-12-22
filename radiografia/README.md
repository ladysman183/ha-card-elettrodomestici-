# 🩻 Elettrodomestici ai raggi X · card per Home Assistant

<p align="center"><img src="ha-card-radiografia.gif" width="420" alt="Elettrodomestici animati"></p>

**Guarda cosa c'è dentro, senza smontare niente.** 16 elettrodomestici passati ai raggi X, con motori, pompe e resistenze in movimento, che si muovono solo quando lavorano davvero.

Un solo file, **nessun altro componente da installare**. Gratis e in italiano. 🇮🇹

> ⭐ **Ti piace? Lascia una stella in alto a destra!** Mi aiuta a pubblicarne altre, sempre gratis.

*La GIF mostra la card vera con valori di esempio.*

---

## 🔌 I 16 elettrodomestici

Il nome della prima colonna va scritto alla riga `elettrodomestico:`.

| Nome da scrivere | | Cosa si vede dentro |
|---|---|---|
| `lavatrice` | 🧺 Lavatrice | Cestello, molle, pompa e motore |
| `lavastoviglie` | 🍽️ Lavastoviglie | Getti, pompa e resistenza |
| `forno` | 🍞 Forno | Grill, ventola e resistenza |
| `microonde` | 🥣 Microonde | Magnetron, ventola e motorino |
| `friggitrice` | 🍟 Friggitrice ad aria | Motore, ventola e resistenza |
| `piastra` | 🥩 Piastra BBQ | Resistenze sopra e sotto |
| `caffe` | ☕ Macchina del caffè | Caldaia, pompa e serbatoio |
| `tostapane` | 🍞 Tostapane | Resistenze e molla |
| `impastatrice` | 🍰 Robot da cucina | Motore, ingranaggi e gancio |
| `frigo` | 🧊 Frigorifero | Compressore e serpentine del gas |
| `clima` | ❄️ Climatizzatore | Batteria, ventole e motore |
| `scaldabagno` | 🛁 Scalda bagno | Resistenza e liquido che gira |
| `ventola` | 🌀 Ventola PC | Pale, bobine e magnete |
| `laser` | 🔥 Incisore laser | Diodo, lente e cinghia |
| `compressore` | 💨 Compressore | Pistone, biella e serbatoio |
| `piscina` | 🏊 Pompa piscina | Filtro, girante e motore |

## ✨ Cosa fa

| | | |
|---|---|---|
| ⚡ | **Watt in diretta** | Barra: più consuma, più si riempie |
| 💶 | **Costo** | Euro all'ora e di oggi |
| 🎛️ | **Velocità** | L'animazione accelera con la potenza |
| ⏻ | **Accendi e spegni** | Con doppio tocco, per evitare errori |
| 🔍 | **Pezzi interni** | Disegno semplificato, non lo schema del tuo modello |
| 💡 | **Luce che scorre** | Passa solo quando l'apparecchio lavora |

## 🧰 Cosa serve

- **Home Assistant**
- Una **presa o un modulo smart che misura i watt**, adatto alla potenza dell'apparecchio → [cerca prese con misura consumi su Amazon](https://www.amazon.it/s?k=presa+smart+zigbee+16A+misura+consumi&tag=ladysman183-21)

⚠️ Usa una presa o un modulo con portata adeguata, niente ciabatte, e **non accendere a distanza apparecchi che scaldano**: il tasto serve soprattutto a spegnere.

---

## 🚀 Installazione passo passo

### 1️⃣ Il file della card
1. Scarica **[ha-card-radiografia.js](./ha-card-radiografia.js)** (aprilo e premi l'icona di download).
2. Con **File editor** o **Studio Code Server** mettilo in `/config/www/`. Se la cartella `www` non esiste, creala e riavvia Home Assistant.
3. Vai in **Impostazioni → Dashboard → ⋮ → Risorse → Aggiungi risorsa**.
4. URL: `/local/ha-card-radiografia.js?v=1` · Tipo: **Modulo JavaScript** → **Crea**.
5. Ricarica la pagina con **Cmd/Ctrl + Shift + R**.

### 2️⃣ La card
1. Dashboard → ✏️ **Modifica** → **Aggiungi card** → **Manuale**.
2. Cancella l'esempio e incolla tutto:

```yaml
type: custom:ha-card-radiografia
elettrodomestico: lavatrice              # scegli un nome dalla tabella della guida
nome: Lavatrice
potenza: sensor.lavatrice_potenza        # i watt
interruttore: switch.lavatrice           # facoltativo: il tasto accendi/spegni
energia_oggi: sensor.lavatrice_energia   # facoltativo: i kWh di oggi
corrente: sensor.lavatrice_corrente      # facoltativo: gli ampere
tariffa: 0.25                            # euro per kWh, guarda la tua bolletta
massimo: 2200                            # watt massimi del tuo apparecchio
```

3. Cambia i nomi dei sensori con i tuoi (li trovi in **Strumenti per sviluppatori → Stati**) e salva.
4. Per un altro elettrodomestico ripeti e cambia `elettrodomestico:`, `nome:` e i sensori.

> 💡 Per il climatizzatore puoi aggiungere `climatizzatore: climate.salotto`: la card capisce da sola se raffredda o riscalda.

### 3️⃣ Tutti insieme (facoltativo)
Vuoi una pagina intera? In **[tutti_i_16.yaml](./tutti_i_16.yaml)** c'è la vista già pronta: crea una nuova vista, aprila in YAML e incolla tutto, poi cancella quelli che non hai.

---

## ❓ Problemi frequenti

**`Custom element doesn't exist: ha-card-radiografia`.** Controlla l'URL della risorsa e che sia un *Modulo JavaScript*, poi ricarica con Cmd/Ctrl + Shift + R. Sull'app chiudi e riapri.

**`elettrodomestico: scegli tra...`.** Il nome è scritto diverso da quello della tabella: usa tutto minuscolo e senza accenti.

**Resta sempre "A riposo".** La potenza è sotto la soglia: aggiungi `soglia: 3` (in watt).

**Sembra acceso anche da fermo.** Il tuo apparecchio consuma un po' in standby: alza la soglia, per esempio `soglia: 20`.

**Ho aggiornato il file ma vedo la versione vecchia.** Nella risorsa cambia `?v=1` in `?v=2`.

---

📚 **[Tutte le card di questa raccolta](../README.md)**

💬 **Domande?** Apri una Issue oppure scrivimi su TikTok e YouTube: **Ladysman183** · [Tutti i link](https://linktr.ee/ladysman183)

📄 Licenza MIT: puoi usarla, modificarla e condividerla liberamente.

<sub>Il link Amazon è affiliato: in qualità di Affiliato Amazon ricevo un guadagno dagli acquisti idonei, a te non costa nulla in più.</sub>
