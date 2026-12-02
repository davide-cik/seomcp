# seomcp

**Search Console, Analytics 4, Bing Webmaster, Cloudflare, Core Web Vitals, GEO/AEO analysis, a schema.org validator and technical SEO checks inside your AI assistant.** Open source, free, made in Italy.

[![npm](https://img.shields.io/npm/v/@contentisking/seomcp)](https://www.npmjs.com/package/@contentisking/seomcp)

[🇮🇹 Versione italiana](README.md) · [Website](https://seomcp.contentisking.guru) · [npm](https://www.npmjs.com/package/@contentisking/seomcp) · [MIT](LICENSE) license

`seomcp` is an [MCP](https://modelcontextprotocol.io) server that lets your AI assistant (Claude, ChatGPT, GitHub Copilot, Gemini CLI, Mistral Vibe and other MCP clients) read your sites' data from Search Console, Google Analytics 4, Bing Webmaster Tools, Cloudflare, PageSpeed Insights and the Chrome UX Report, and analyze public pages: AI crawler access, structured data, redirects, canonicals, sitemaps and broken links. **37 tools and 33 prompts, all read-only.** Ask things like:

> Which queries rank in positions 4-20 over the last 90 days, and which pages should I optimize first?
>
> Compare this month with the same period last year and flag click drops above 30%.
>
> Is this page indexed? Which canonical did Google pick?

## Why you can trust it

- **Read-only.** It only requests the `webmasters.readonly` and `analytics.readonly` Google scopes and cannot change anything in your properties.
- **Your credentials stay on your machine.** No intermediate server, no third-party gateway, no telemetry.
- **Official libraries only:** the MCP SDK, `@googleapis/searchconsole`, `@googleapis/analyticsdata`, `@googleapis/analyticsadmin`, `@googleapis/pagespeedonline`, `@googleapis/chromeuxreport` and `google-auth-library`. Bing, Wikidata, the Knowledge Graph and Common Crawl are plain REST calls to their public APIs. HTML parsing: `htmlparser2` (the engine behind cheerio).
- **Small, readable codebase.** About 7,700 lines of TypeScript in [`src/`](src), easy to audit before you install it.
- **No misuse of the Google Indexing API**, which Google reserves for job postings and livestreams.

## Tools (37)

| Tool | What it does |
|---|---|
| `seomcp_status` | Checks what is configured and explains what is missing |
| `seomcp_guida` | What can I ask: prompts grouped by goal, with requirements and the equivalent plain question |
| `gsc_list_sites` | Accessible Search Console properties |
| `gsc_performance` | Clicks, impressions, CTR and position by query, page, country, device, date or hour, with filters; branded vs non-branded (Google's classification), Google Lens and Circle to Search, several countries or devices at once; beyond 25,000 rows with `fetchAll` |
| `gsc_compare_periods` | Compare against the previous period or the year before: losers and gainers |
| `gsc_striking_distance` | "Striking distance" queries (positions 4-20), sorted by potential |
| `gsc_question_queries` | AEO: real user questions (how, what, why, how much, which…) with type, page, impressions, CTR and position |
| `gsc_inspect_url` | Index status, canonical, last crawl, rich results |
| `gsc_list_sitemaps` | Submitted sitemaps, errors and warnings |
| `ga_list_properties` | Accessible Google Analytics 4 properties and their IDs |
| `ga_report` | Free-form report: any dimensions, metrics and filters |
| `ga_organic_landing_pages` | Organic search landing pages: sessions, engagement, key events, revenue |
| `ga_compare_periods` | Period comparison on any metric: losers and gainers |
| `ga_realtime` | Active users in the last 30 minutes |
| `ga_ai_referrals` | Visits from AI assistants (ChatGPT, Perplexity, Gemini, Copilot, Claude…): per assistant, with landing pages, conversions and change vs the previous period |
| `crux_query` | Real-user Core Web Vitals from Chrome (LCP, INP, CLS): rating and distribution |
| `crux_history` | Weekly trend of real-user Core Web Vitals, up to 40 weeks |
| `psi_analyze` | PageSpeed Insights test: scores, metrics, opportunities and SEO audits |
| `geo_ai_access` | GEO: which AI crawlers can read the site (robots.txt, llms.txt, Content Signals, TDMRep) |
| `geo_page_metrics` | GEO/AEO: page metrics as an AI crawler sees it, plus HTTPS and domain age |
| `geo_page_sections` | GEO/AEO: page text split into sections, with per-section metrics and Gulpease readability (Italian) |
| `aeo_answer_check` | AEO: does the page answer this question? Section, first sentence, length, format, readability, FAQPage |
| `geo_entity` | GEO: is the brand an entity on Wikidata and in Google's Knowledge Graph, linked to the site via sameAs? |
| `geo_common_crawl` | GEO: are the site's pages in Common Crawl, the archive many models are trained on? |
| `schema_validate` | schema.org validator: official vocabulary, Google rich result requirements, consistency with the page. Also on pasted JSON-LD |
| `tech_page_audit` | Technical page checks: redirects, TTFB, indexability, canonical, hreflang, Open Graph, images, headings, security headers |
| `tech_site_check` | Technical site checks: sitemap, URL sample, 404 page, broken internal links |
| `bing_list_sites` | Sites in your Bing Webmaster account |
| `bing_query_stats` | Bing performance by query |
| `bing_page_stats` | Bing performance by page |
| `bing_keyword_stats` | Keyword search volume (defaults to Italy / Italian; set `country` and `language` for other markets) |
| `bing_inbound_links` | Inbound links according to Bing: most linked pages, referring sites, anchor texts (current snapshot) |
| `bing_url_info` | A URL's status in the Bing index: discovered, last crawled, HTTP status, links (also for a whole domain) |
| `bing_crawl` | Crawling according to Bing: pages in the index, responses, errors and URLs with issues |
| `cf_traffic` | Cloudflare: real visits and page views, including visitors who reject cookies |
| `cf_ai_crawlers` | Cloudflare: AI crawlers that actually visit, which pages and which responses |
| `cf_errors` | Cloudflare: pages returning 404 or 5xx to visitors |

Plus 33 **prompts**, grouped by goal like Bing Webmaster Tools' prompt guide: understanding the data (brand vs non-brand traffic, foreign markets, traffic Analytics misses, inbound links, traffic drops, monthly client report, traffic that doesn't convert, Google vs Bing, user questions), improving results (product pages, content to refresh, Google Lens and visual search, striking-distance queries, low-CTR titles and descriptions, keyword cannibalization, Core Web Vitals plan, editorial plan), getting cited by AI (answer optimization for snippets and AI answers, traffic from AI assistants, does AI know who you are (entity and Common Crawl), which AI crawlers really read the site, GEO page audit, AI crawler access, competitor comparison, citable passage) and checks and fixes (why a page is not on Google, pre-publication check, 404 and 5xx errors with redirects, health on Bing, the last few hours, technical audit, structured data, post-migration check). Inside the assistant the guide is the MCP resource `seomcp://prompt`. Details (Italian): [seomcp.contentisking.guru/prompt](https://seomcp.contentisking.guru/prompt/).

**Ready-made questions:** 120 conversation starters in 10 themes (37 need no credentials), in [domande/](domande/README.md) (Italian) and as MCP resources inside seomcp: `seomcp://domande` (index) and `seomcp://domande/<theme>`.

## Install

Requires **Node.js 22+**. Configure only the sources you use.

**Fastest way: guided setup.** Run `npx -y @contentisking/seomcp setup` in a terminal. It asks one question at a time (in Italian), opens the right Google and Bing pages, tests each credential, stores everything in `~/.config/seomcp/config.json` (readable only by you) and adds seomcp to your assistant (Claude Code, Claude Desktop, ChatGPT/Codex, GitHub Copilot, Gemini CLI, Mistral Vibe), backing up any file it changes. No keys end up in the assistant's config.

Manual setup:

1. **Credentials:** see the setup guides for [Google](docs/google-setup.md), [Google Analytics](docs/google-analytics-setup.md), [PageSpeed/CrUX](docs/pagespeed-setup.md) and [Bing](docs/bing-setup.md). They are in Italian, and the steps are the same in English UIs. **Cloudflare** (optional, free plan included) needs a read-only token with *Zone → Zone → Read* and *Zone → Analytics → Read*; leave the token's IP filter empty if your connection has a dynamic IP, as most home connections do. What you get and how to enable it: [Cloudflare page](https://seomcp.contentisking.guru/cloudflare/) (Italian). The [credentials page](https://seomcp.contentisking.guru/credenziali/) (Italian) has direct links to every console screen, a one-click link that enables all six Google APIs, and a generator that fills in the config for your assistant.
2. **Claude Code:**

   ```bash
   claude mcp add seomcp -s user \
     -e GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json \
     -e BING_WEBMASTER_API_KEY=your-key \
     -e SEOMCP_GSC_SITE=sc-domain:yoursite.com \
     -e SEOMCP_COUNTRY=us -e SEOMCP_LANGUAGE=en-US \
     -- npx -y @contentisking/seomcp
   ```

   **Other clients:** the same `npx -y @contentisking/seomcp` command works in Claude Desktop, the ChatGPT desktop app and Codex, GitHub Copilot (VS Code and CLI), Gemini CLI and Mistral Vibe CLI. Step-by-step guides for each one (in Italian) are at [seomcp.contentisking.guru/installa](https://seomcp.contentisking.guru/installa/), and ready-to-copy configs are in the [Italian README](README.md#2-collegalo-al-tuo-assistente).

   > **Web versions are not supported.** claude.ai, chatgpt.com, the Gemini app, Microsoft 365 Copilot and Mistral Vibe on the web only accept remote MCP servers. `seomcp` runs locally so your credentials never leave your machine: use the desktop apps or the CLI. Microsoft 365 Copilot only connects to remote MCP servers as admin-configured federated connectors, so seomcp can't be added yet ([details, in Italian](https://seomcp.contentisking.guru/installa/microsoft-365-copilot/)).

3. **Check:** `npx @contentisking/seomcp doctor`

   > **Seeing `npm warn deprecated node-domexception`?** You can ignore it. It comes from Google's official auth library (`google-auth-library` → `gaxios` → `node-fetch`) and is only needed on old Node versions; on Node 22 it is unused. It will go away when Google updates its dependencies.

All environment variables are listed in the [Italian README](README.md#configurazione).

## Use as a library

The clients work without MCP and never read files or environment variables. You can therefore embed them in your own multi-user app:

```ts
import { GscClient, BingClient } from '@contentisking/seomcp';
const gsc = new GscClient(oauth2ClientWithUserRefreshToken);
```

**A real example: [SEO Audit](https://seoaudit.contentisking.guru).** Content is King's SEO, GEO and AEO audit web app uses seomcp as a library for 15 of its 55 checks: robots.txt and AI crawlers, llms.txt, structured data validation, hreflang, canonical, broken links, domain age, Wikidata entity, Common Crawl presence, real-user Core Web Vitals. The two most recent checks (December 2026) come from here:

- **Sitemap URLs**: `checkUrlStatus` tests a sample of URLs spread across the whole sitemap and reports redirects and errors.
- **Speed fixes**: `PageSpeedClient.analyze` reports the failed Lighthouse 13 insights, sorted by estimated savings.

## Status

Maintained by [Content is King](https://contentisking.guru) **in our spare time**, with no support guarantees. Issues and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

Independent project, not affiliated with Google, Microsoft, Anthropic or OpenAI.
