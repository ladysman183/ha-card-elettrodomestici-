# 🧺 Lavatrice smart · card per Home Assistant

<p align="center"><img src="ha-card-lavatrice.gif" width="460" alt="Lavatrice smart: card animata"></p>

**La lavatrice vecchia diventa smart con una presa.** L'oblò gira sulla dashboard, vedi quanto costa il ciclo e ti arriva una notifica quando il bucato è pronto.

Un solo file, **nessun altro componente da installare**. Gratis e in italiano. 🇮🇹

> ⭐ **Ti piace? Lascia una stella in alto a destra!** Mi aiuta a pubblicarne altre, sempre gratis.

*La GIF mostra la card vera con valori di esempio.*

---

## ✨ Cosa fa

| | | |
|---|---|---|
| 🌀 | **Oblò animato** | Gira, si riempie d'acqua, diventa arancione quando scalda |
| 💶 | **Costo del ciclo** | kWh ed euro, con il pacchetto incluso |
| 🔔 | **Bucato pronto** | Notifica sul telefono a fine lavaggio |
| ✅ | **Svuotata** | Un tocco per segnare che l'hai svuotata |
| 🔥 | **Anche asciugatrice** | Basta `tipo: asciugatrice` |

## 🧰 Cosa serve

- **Home Assistant**
- Una **presa che misura i watt e i kWh**, adatta alla potenza della tua lavatrice → [cerca presa 16A con misura consumi su Amazon](https://www.amazon.it/s?k=presa+smart+zigbee+16A+misura+consumi&tag=ladysman183-21)

⚠️ La lavatrice assorbe molta corrente: usa una presa con portata adeguata (di solito 16 A), niente ciabatte, e controlla che non scaldi.

---

## 🚀 Installazione passo passo

### 1️⃣ Il file della card
1. Scarica **[ha-card-lavatrice.js](./ha-card-lavatrice.js)** (aprilo e premi l'icona di download).
2. Con **File editor** o **Studio Code Server** mettilo in `/config/www/`. Se la cartella `www` non esiste, creala e riavvia Home Assistant.
3. Vai in **Impostazioni → Dashboard → ⋮ → Risorse → Aggiungi risorsa**.
4. URL: `/local/ha-card-lavatrice.js?v=1` · Tipo: **Modulo JavaScript** → **Crea**.
5. Ricarica la pagina con **Cmd/Ctrl + Shift + R**.

### 2️⃣ La card
1. Dashboard → ✏️ **Modifica** → **Aggiungi card** → **Manuale**.
2. Cancella l'esempio e incolla tutto:

```yaml
type: custom:ha-card-lavatrice
nome: Lavatrice
tipo: lavatrice                                # oppure asciugatrice
potenza: sensor.presa_lavatrice_potenza        # i watt della presa
in_funzione: input_boolean.lavatrice_in_funzione
da_svuotare: input_boolean.lavatrice_da_svuotare
energia_ciclo: sensor.lavatrice_energia_ciclo
tariffa: 0.25                                  # euro per kWh
```

3. Cambia i nomi dei sensori con i tuoi (li trovi in **Strumenti per sviluppatori → Stati**) e salva.

> 💡 Aggiungi `sfondo: trasparente` se vuoi lo sfondo della tua dashboard.

### 3️⃣ Il pacchetto (notifica e costo del ciclo)
1. In `configuration.yaml` devono essere attivi i packages:

```yaml
homeassistant:
  packages: !include_dir_named packages
```

2. Crea `/config/packages/lavatrice_smart.yaml` e incolla tutto **[lavatrice_smart.yaml](./lavatrice_smart.yaml)**.
3. Cambia i tre nomi scritti in cima al file.
4. **Strumenti per sviluppatori → YAML → Verifica configurazione**, poi **riavvia** Home Assistant.

> Senza pacchetto la card funziona lo stesso: togli le righe `in_funzione`, `da_svuotare`, `energia_ciclo` e `tariffa`.

---

## ❓ Problemi frequenti

**`Custom element doesn't exist: ha-card-lavatrice`.** Controlla l'URL della risorsa e che sia un *Modulo JavaScript*, poi ricarica con Cmd/Ctrl + Shift + R. Sull'app chiudi e riapri.

**Dice "finito" a metà lavaggio.** La tua lavatrice fa pause lunghe. Nel pacchetto alza `for: "00:03:00"`, per esempio a 6 minuti.

**Non parte mai.** Controlla quanti watt fa a riposo e durante il lavaggio, poi cambia `above: 10` e `below: 5`.

**Ho anche l'asciugatrice.** Copia il pacchetto con un altro nome di file, sostituisci ovunque `lavatrice` con `asciugatrice` (anche "Lavatrice" nei nomi) e aggiungi una seconda card con `tipo: asciugatrice`.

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
