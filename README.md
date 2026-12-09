# Ludosteria

Applicazione web per il catalogo dei giochi, i prestiti e i rientri. Include ricerca, filtri, visualizzazione in griglia ed elenco, report PDF e importazione ed esportazione JSON.

## Avvio locale

Serve Node.js 22 o successivo. Il progetto non richiede dipendenze npm.

```sh
npm run build
npm start
```

Apri http://127.0.0.1:8080. Puoi cambiare indirizzo e porta impostando le variabili `HOST` e `PORT`.

## Importazione in Git

Estrai lo ZIP, entra nella cartella `ludosteria` e lancia:

```sh
git init -b main
git add .
git commit -m "Importa Ludosteria"
```

Per caricarlo su GitHub, GitLab o un altro servizio, crea un repository vuoto, aggiungi il suo URL come remote `origin` e fai il push di `main`.

## Integrazione nel portale

Puoi pubblicare l’app dietro il reverse proxy del portale e aggiungere un link dal suo menu. Per usare il percorso `/ludosteria/`, configura il proxy affinché inoltri quel percorso al servizio Node rimuovendo il prefisso `/ludosteria`. Reindirizza `/ludosteria` a `/ludosteria/` e proteggi la pagina e le sue rotte con il controllo accessi del portale. In produzione usa HTTPS.

In alternativa, il comando di build crea `dist/server/index.js`, un Worker ES module per Cloudflare Workers. Configura l’entry point e i segreti nell’ambiente del tuo deployment.

## Catalogo e BoardGameGeek

- Puoi aggiungere giochi a mano o ripristinare il tuo catalogo dal JSON esportato dal sito originale.
- Per cercare nel catalogo BGG, carica `boardgames_ranks.csv` nell’app oppure copialo in `dist/bgg-catalog.csv` e ricompila. Lo ZIP contiene il codice dell’importatore. Il catalogo BGG si ottiene da https://boardgamegeek.com/data_dumps/bg_ranks secondo le condizioni di BGG.
- Per il recupero dei dettagli via API imposta `BGG_API_TOKEN` come segreto lato server. Usa un token per l’applicazione approvata da BoardGameGeek. Senza token restano disponibili l’inserimento manuale e l’importazione da XML.

## Dati e cartelle

- `dist/` contiene i sorgenti HTML, CSS e JavaScript.
- `worker/` contiene la logica HTTP e lo script di build.
- `server.mjs` avvia il server Node.

Catalogo, prestiti e storico sono salvati in `localStorage` per browser e origine. Il backup JSON trasferisce il catalogo. Prestiti e storico non vengono trasferiti dall’app originale al portale. Per una gestione condivisa fra postazioni serve collegare l’app a un archivio condiviso del portale.
