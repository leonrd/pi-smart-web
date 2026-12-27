// pi-smart-web -- one local pi extension that combines:
//
//   * smart-fetch's `web_fetch` and `batch_web_fetch` tools (browser-grade TLS
//     fingerprinting via wreq-js + Defuddle extraction), and
//   * pi-smart-web-search's `web_search` tool (DuckDuckGo HTML results rendered
//     as readable markdown ready to fetch).
//
// Vendored and adapted from two MIT-licensed projects:
//   https://github.com/Thinkscape/agent-smart-fetch (Thinkscape)
//   https://github.com/joematthews/pi-smart-web-search (Joe Matthews)
//
// Host-provided packages (@earendil-works/pi-coding-agent, @earendil-works/pi-tui,
// typebox) are peer dependencies only. pi aliases them to its own copies when the
// extension loads, so nothing is bundled or duplicated here.

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import registerSmartFetch from "./fetch";
import registerWebSearch from "./search";

export default function registerPiSmartWeb(pi: ExtensionAPI): void {
  registerSmartFetch(pi);
  registerWebSearch(pi);
}
