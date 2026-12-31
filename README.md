# DOMA

DOMA is a browser-based AI assistant and PWA. The interface, conversation history, settings, and configured provider keys are stored in the browser by default. This does **not** mean every feature is local-only: AI, search, image understanding, weather, maps, sign-in, and optional sync contact external services.

## Data-flow and privacy disclosure

The destinations below are identified in the inspected `preview/index.html`. Actual requests depend on the feature used, configured provider keys, fallback behavior, and user actions. This inventory is a code-level disclosure, not a statement that third-party retention practices have been independently verified.

| Feature | External destinations | Data that may leave the device | Controls and local alternatives |
|---|---|---|---|
| AI chat | Kilo.ai, Pollinations, LLM7; optionally Google Gemini, OpenRouter, Groq, or a user-configured OpenAI-compatible endpoint | Prompt and conversation context sent to the provider being tried; fallback may send it to another provider | Chat history is local by default. Avoid sending confidential content. Provider retention is governed by each provider's policy. |
| Image understanding | Google Gemini when configured, or Kilo.ai vision | Resized attached image and prompt | There is currently no separate per-image confirmation. Do not attach confidential images unless provider transmission is acceptable. No integrated local vision model is available. |
| Search and news | Wikipedia, DuckDuckGo, Crossref, Google News RSS via rss2json | Search terms; RSS query passed through rss2json | Skip live search to keep a query local. |
| URL reading and assisted search | r.jina.ai, AllOrigins, Google, Bing, DuckDuckGo, YouTube | Requested URL or search phrase | Do not submit private/authenticated URLs; read locally instead. |
| Books, images and media | Open Library, Internet Archive, Openverse, Wikimedia Commons | Search terms and selected resource requests | Skip these network features for local-only work. |
| Maps and location lookup | OpenStreetMap, Photon, Nominatim | Search phrase or geographic location supplied for lookup | Do not enter a location if you do not want it sent. |
| Weather and currency | Open-Meteo, open.er-api.com | Requested city/coordinates or currency query | Live values require an external service. |
| Sign-in, sync and visits | Supabase | Authentication data; conversations when signed in and sync is enabled; a random visitor ID and visit timestamp are currently sent to `doma_visits` before login | Sync can be paused in Privacy settings. The anonymous visit ping currently has no UI opt-out; its removal/retention is pending an owner policy decision. |
| Fonts and document/OCR libraries | Google Fonts, cdnjs, jsDelivr | Browser requests for fonts and library assets | Document extraction/OCR runs in the browser after libraries load; loading a library is not intended to upload the document. |

### Storage, retention and consent

- Browser-local data includes chat history, settings, configured user API keys, memory preferences, diagnostics, and the random visitor identifier.
- Optional account sync sends eligible conversation data to Supabase when signed in and sync is enabled.
- Third-party AI/search/proxy providers receive the data described above. DOMA does not centrally control or verify their retention periods; consult each provider's current privacy terms.
- Image understanding currently sends the selected image to a remote vision provider without a separate confirmation prompt for each image.
- No claim is made here that all network destinations are exhaustive until the release-time URL/fetch audit and regression test are complete.
- Local-only alternatives: keep work in local notes/history, disable sync, avoid remote AI/search/vision features, and do not enter confidential content into external tools.

## Project documentation

- The privacy matrix is also displayed in the app's Settings → Privacy section.
- This document describes the inspected Preview code. It is not a legal privacy notice and does not replace review and approval of the final legal entity, retention policy, and provider choices.
