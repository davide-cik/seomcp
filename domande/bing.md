# Bing

Bing conta anche per le AI: le sue ricerche alimentano Copilot e altri assistenti.

1. **Su Bing come va la query "corso SEO" rispetto a Google?**
    - Serve: Bing Webmaster Tools + Search Console
    - Tool: `bing_query_stats`, `gsc_performance`
    - Risposta: Impressioni, clic e posizione sui due motori a confronto.

2. **Quali siti linkano al mio secondo Bing, a quali pagine e con quale testo?**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_inbound_links`
    - Risposta: Le pagine più linkate, i domini di provenienza e i testi dei link: una fotografia attuale.

3. **Quali sono le pagine con più clic su Bing negli ultimi tre mesi?**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_page_stats`
    - Risposta: Classifica delle pagine su Bing.

4. **Come scansiona Bing il mio sito? Pagine nell'indice, errori e URL con problemi.**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_crawl`
    - Risposta: Andamento della scansione e dell'indice, risposte 4xx e 5xx e gli URL da sistemare, ordinati per link interni.

5. **Ci sono query per cui vado bene su Google ma non su Bing, o il contrario?**
    - Serve: Bing Webmaster Tools + Search Console
    - Tool: `bing_query_stats`, `gsc_performance`
    - Risposta: Le query con le differenze più forti tra i due motori.

6. **Quanto vengono cercate queste keyword su Bing in Italia: "noleggio auto", "noleggio auto lungo termine", "noleggio furgoni"?**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_keyword_stats`
    - Risposta: Volumi di ricerca storici per ciascuna keyword.

7. **Quanto vale la keyword "hotel firenze" in Spagna su Bing?**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_keyword_stats`
    - Risposta: Il volume nel mercato indicato invece di quello predefinito.

8. **Quali pagine hanno molti link in entrata secondo Bing ma pochi clic da Google? Sono pagine forti da valorizzare.**
    - Serve: Bing Webmaster Tools + Search Console
    - Tool: `bing_inbound_links`, `gsc_performance`
    - Risposta: Pagine con autorità ma poco traffico, con cosa migliorare.

9. **Bing ha scansionato meno pagine del solito nelle ultime settimane? Ci sono stati picchi di errori 5xx?**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_crawl`
    - Risposta: L'andamento della scansione con i giorni anomali e gli errori del server.

10. **Bing conosce la home e le mie 5 pagine principali? Quando le ha scansionate l'ultima volta e con quale risposta?**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_url_info`
    - Risposta: Pagina per pagina: presente o no nell'indice di Bing, data e risposta dell'ultima scansione.

11. **Fammi un controllo di salute del sito su Bing: pagine nell'indice, errori di scansione, pagine importanti bloccate e link in entrata.**
    - Serve: Bing Webmaster Tools
    - Tool: `bing_crawl`, `bing_url_info`, `bing_inbound_links`
    - Risposta: Una tabella dei problemi con quanti URL coinvolgono e le correzioni in ordine.

---

Questo file è generato da `src/library/domande.ts` con `npm run domande`: modifica lì le domande. In seomcp le stesse domande sono disponibili come risorse MCP (`seomcp://domande`).
