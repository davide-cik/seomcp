# Traffico e andamento

Come va il sito su Google: clic, impressioni, posizioni e confronti tra periodi.

1. **Come è andato il sito negli ultimi 28 giorni rispetto ai 28 precedenti? Dammi i totali e le 10 query che calano di più.**
    - Serve: Search Console
    - Tool: `gsc_compare_periods`
    - Risposta: Totali a confronto e l'elenco dei cali più forti.

2. **Confronta questo mese con lo stesso periodo dell'anno scorso e segnala le pagine che hanno perso più del 30% dei clic.**
    - Serve: Search Console
    - Tool: `gsc_compare_periods`
    - Risposta: Le pagine in calo rispetto all'anno prima, con la variazione percentuale.

3. **Mostrami l'andamento giorno per giorno dei clic negli ultimi 90 giorni e dimmi se ci sono cali improvvisi.**
    - Serve: Search Console
    - Tool: `gsc_performance`
    - Risposta: La serie giornaliera e i giorni anomali da indagare.

4. **Da quali paesi e da quali dispositivi arrivano i clic? Qualcosa è cambiato negli ultimi tre mesi?**
    - Serve: Search Console
    - Tool: `gsc_performance`, `gsc_compare_periods`
    - Risposta: Ripartizione per paese e dispositivo, con le differenze tra periodi.

5. **Quali sono le 20 pagine con più clic da Google e qual è la loro posizione media?**
    - Serve: Search Console
    - Tool: `gsc_performance`
    - Risposta: Classifica delle pagine con clic, impressioni, CTR e posizione.

6. **Quanto traffico arriva da Google Immagini, da Google Lens e Cerchia e cerca, e da Discover, e su quali pagine?**
    - Serve: Search Console
    - Tool: `gsc_performance`
    - Risposta: I dati per tipo di ricerca (immagini, multimodale, Discover), pagina per pagina.

7. **Quante visite reali ha avuto il sito negli ultimi 7 giorni secondo Cloudflare, comprese quelle di chi rifiuta i cookie? Confrontale con Google Analytics.**
    - Serve: token Cloudflare (sola lettura) + Google Analytics 4
    - Tool: `cf_traffic`, `ga_report`
    - Risposta: Visite e pagine viste giorno per giorno, con la differenza rispetto ad Analytics.

8. **Quanta parte dei clic viene da ricerche con il nome del brand? Usa la classificazione di Google e confronta con il mese prima.**
    - Serve: Search Console
    - Tool: `gsc_performance`, `gsc_compare_periods`
    - Risposta: Clic e impressioni brand e non brand con le quote e la variazione; se la proprietà non è idonea alla classificazione di Google, la separazione con il nome del sito.

9. **Il calo di clic delle ultime settimane dipende da meno impressioni, da un CTR più basso o da posizioni peggiori?**
    - Serve: Search Console
    - Tool: `gsc_compare_periods`, `gsc_performance`
    - Risposta: Una diagnosi del calo scomposta tra impressioni, CTR e posizione.

10. **Quali pagine hanno guadagnato più clic nelle ultime 4 settimane, e cosa hanno in comune?**
    - Serve: Search Console
    - Tool: `gsc_compare_periods`
    - Risposta: Le pagine in crescita con le query che le spingono e un'ipotesi sul perché.

11. **Il traffico cala nel fine settimana o in certi giorni? Mostrami i clic giorno per giorno delle ultime 8 settimane.**
    - Serve: Search Console
    - Tool: `gsc_performance`
    - Risposta: L'andamento giornaliero con gli schemi che si ripetono di settimana in settimana.

12. **Com'è andata oggi su Google rispetto a ieri, ora per ora? Dimmi anche fino a che ora i dati sono completi.**
    - Serve: Search Console
    - Tool: `gsc_performance`
    - Risposta: Clic e impressioni ora per ora degli ultimi giorni, con l'ultima ora ancora parziale segnalata.

13. **Come vado in Germania, Francia e Spagna rispetto all'Italia, solo su mobile? Confronta clic, CTR e posizione per paese.**
    - Serve: Search Console
    - Tool: `gsc_performance`, `gsc_compare_periods`
    - Risposta: Una tabella per paese, con i mercati dove il sito cresce e quelli dove perde.

14. **Quanta parte del traffico reale non arriva in Google Analytics? Confronta giorno per giorno le visite di Cloudflare con le sessioni delle ultime 4 settimane.**
    - Serve: token Cloudflare (sola lettura) + Google Analytics 4
    - Tool: `cf_traffic`, `ga_report`
    - Risposta: Il rapporto tra le due fonti come intervallo, i giorni anomali e cosa controllare (banner dei cookie, tag mancanti).

---

Questo file è generato da `src/library/domande.ts` con `npm run domande`: modifica lì le domande. In seomcp le stesse domande sono disponibili come risorse MCP (`seomcp://domande`).
