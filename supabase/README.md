# DOMA gateway (Supabase Edge Function) — NOT deployed yet

`functions/doma-gateway/index.ts` is a ready-to-deploy gateway that keeps
provider API keys on the server instead of in the static DOMA client.
It has **not** been deployed and contains **no real keys** — every secret
is read from `Deno.env` (Supabase function secrets).

The live DOMA app does not depend on it: search, image search, URL reading
and places already work keyless from the browser. Deploy this only when a
paid/keyed provider (better search, reliable vision, Google Places
ratings) is wanted.

## Routes (POST JSON, Supabase user JWT required except `/health`)

| Route | Body | Providers (first configured wins, then keyless fallback) |
|---|---|---|
| `/search` | `{query}` | Brave → Tavily → Serper → Wikipedia + Google News RSS |
| `/vision` | `{imageBase64, mimeType, prompt}` or `{imageUrl, prompt}` | Gemini → OpenAI (501 naming the missing secret if neither is set) |
| `/places` | `{query, lat?, lng?}` | Google Places (with ratings) → Photon/OpenStreetMap |
| `/url` | `{url}` | r.jina.ai reader, SSRF-guarded, content flagged `untrusted: true` |
| `/health` | — | `{ok, configured:{search,vision,places}}` (booleans only) |

Auth: `Authorization: Bearer <Supabase user JWT>` is verified against
`SUPABASE_URL/auth/v1/user`. Rate limit: per-user in-memory window
(`RATE_LIMIT_PER_MINUTE`, default 30; per isolate, so a soft guard).
Errors are always `{error:{code,message}}` — no stacks, no provider
bodies, no key material.

## Secrets (set only the ones you use)

```bash
supabase secrets set \
  SUPABASE_URL=https://<project-ref>.supabase.co \
  SUPABASE_ANON_KEY=<publishable-anon-key> \
  ALLOWED_ORIGIN=https://mostafawahdan-tr.github.io \
  BRAVE_SEARCH_API_KEY=... \
  TAVILY_API_KEY=... \
  SERPER_API_KEY=... \
  GEMINI_API_KEY=... \
  OPENAI_API_KEY=... \
  GOOGLE_PLACES_API_KEY=...
```

Optional: `GEMINI_VISION_MODEL`, `OPENAI_VISION_MODEL`,
`RATE_LIMIT_PER_MINUTE`.

Note: `SUPABASE_URL` and `SUPABASE_ANON_KEY` are also injected by the
Supabase platform for Edge Functions; setting them explicitly is harmless
and keeps local `supabase functions serve` working. Never put the
service-role key in the client, and never commit real secret values.

## Deploy (when Mostafa approves)

```bash
supabase link --project-ref <project-ref>
supabase functions deploy doma-gateway
```

Then point the client at
`https://<project-ref>.supabase.co/functions/v1/doma-gateway/<route>`
with the signed-in user's JWT. Until then the client keeps using its
keyless providers.

## Smoke test after deploy

```bash
curl https://<project-ref>.supabase.co/functions/v1/doma-gateway/health
curl -X POST https://<project-ref>.supabase.co/functions/v1/doma-gateway/search \
  -H "Authorization: Bearer <user-jwt>" -H "Content-Type: application/json" \
  -d '{"query":"سعر آيفون 17"}'
```
