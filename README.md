# pi-smart-web

A [pi](https://pi.dev) extension that registers three tools in one place:

| Tool | What it does |
|---|---|
| `web_fetch` | Fetch one URL with browser-grade TLS/HTTP2 fingerprinting (wreq-js) and extract readable content (Defuddle). Supports `markdown`, `html`, `text`, `json`, and `raw` output, attachments, redirects, alternate links, proxies, and per-call timeouts. |
| `batch_web_fetch` | Fetch many URLs with bounded concurrency, streaming per-item progress to the TUI. |
| `web_search` | Search DuckDuckGo's no-JavaScript HTML endpoint and return each query's results as readable markdown, followed by a summary of every result link ready to fetch. |

## Provenance

Vendored and adapted from two MIT-licensed projects:

- [`Thinkscape/agent-smart-fetch`](https://github.com/Thinkscape/agent-smart-fetch)
  (`pi-smart-fetch` and its `smart-fetch-core` package) — Copyright (c) 2026 Thinkscape.
- [`joematthews/pi-smart-web-search`](https://github.com/joematthews/pi-smart-web-search)
  (`web_search`) — Copyright (c) 2026 Joe Matthews.
  See [`LICENSE.pi-smart-web-search`](./LICENSE.pi-smart-web-search).

## Layout

```
index.ts            combined entry point (registers all three tools)
fetch.ts            web_fetch / batch_web_fetch pi adapter
fetch-settings.ts   smartFetch* settings resolution
search.ts           web_search tool
search-markdown.ts  web_search result rendering
core/               vendored smart-fetch-core (extraction, formatting, batching)
```

## Install

This directory is a user extension: pi discovers
`~/.pi/agent/extensions/pi-smart-web/` automatically. Install its runtime
dependencies once with:

```bash
cd ~/.pi/agent/extensions/pi-smart-web
npm install
```

## Settings

Global `~/.pi/agent/settings.json` and project `.pi/settings.json` are both read:

```json
{
  "smartFetchVerboseByDefault": false,
  "smartFetchDefaultMaxChars": 50000,
  "smartFetchDefaultTimeoutMs": 15000,
  "smartFetchDefaultBrowser": "chrome_145",
  "smartFetchDefaultOs": "windows",
  "smartFetchDefaultRemoveImages": false,
  "smartFetchDefaultIncludeReplies": "extractors",
  "smartFetchDefaultBatchConcurrency": 8,
  "smartFetchTempDir": "/tmp/smart-fetch-pi",
  "smartWebSearch": { "resultsPerQuery": 5 }
}
```

Legacy `webFetch*` aliases are still supported.

## Typecheck

```bash
npm run typecheck
```
