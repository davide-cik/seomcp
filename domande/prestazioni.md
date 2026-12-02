# Prestazioni e Core Web Vitals

Dati reali degli utenti Chrome (quelli che Google usa per il ranking) e test di laboratorio con i suggerimenti.

1. **Il sito supera i Core Web Vitals su mobile? Dammi LCP, INP e CLS con il giudizio.**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `crux_query`
    - Risposta: I valori reali al 75° percentile con il giudizio buono, da migliorare o scarso.

2. **Com'è cambiato l'LCP del sito nelle ultime 25 settimane? C'è stato un peggioramento?**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `crux_history`
    - Risposta: L'andamento settimanale con i punti di svolta.

3. **Fai un test PageSpeed su mobile di https://www.esempio.it/ e dimmi le tre correzioni che fanno risparmiare più tempo.**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `psi_analyze`
    - Risposta: Punteggi, metriche e le opportunità ordinate per risparmio.

4. **Confronta i Core Web Vitals reali su mobile e su desktop: dove va peggio?**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `crux_query`
    - Risposta: Le metriche per dispositivo a confronto.

5. **La pagina https://www.esempio.it/categoria/ è più lenta del resto del sito? Confronta pagina e origine.**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `crux_query`
    - Risposta: Metriche della singola pagina contro quelle di tutto il sito.

6. **Il test di laboratorio e i dati reali degli utenti dicono la stessa cosa? Se no, perché?**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `psi_analyze`, `crux_query`
    - Risposta: Le differenze tra laboratorio e campo, spiegate.

7. **Tra le pagine con più clic da Google, quali non superano i Core Web Vitals? Partiamo dalle peggiori tra le più visitate.**
    - Serve: Search Console + API key Google (PageSpeed e CrUX)
    - Tool: `gsc_performance`, `crux_query`
    - Risposta: Le pagine importanti con LCP, INP e CLS da migliorare, in ordine di traffico.

8. **L'INP del sito è peggiorato dopo l'ultimo aggiornamento? Guarda l'andamento delle ultime 10 settimane.**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `crux_history`
    - Risposta: La serie settimanale dell'INP con il momento in cui è cambiato.

9. **Nel test PageSpeed di https://www.esempio.it/ quali insight di Lighthouse non sono superati, e quanto fa risparmiare ciascuno su LCP e FCP?**
    - Serve: API key Google (PageSpeed e CrUX)
    - Tool: `psi_analyze`
    - Risposta: Gli insight non superati in ordine di risparmio, con i millisecondi per metrica e la correzione.

---

Questo file è generato da `src/library/domande.ts` con `npm run domande`: modifica lì le domande. In seomcp le stesse domande sono disponibili come risorse MCP (`seomcp://domande`).
