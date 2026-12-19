// DOMA gateway — Supabase Edge Function (Deno).
//
// Purpose: hold provider API keys server-side so the static DOMA client
// never ships secrets. NOT deployed yet; see ../README.md (supabase/README.md)
// for deploy steps. No real keys live in this file — everything secret is
// read from Deno.env (Supabase function secrets).
//
// Routes (POST, JSON):
//   /search  { query: string }
//            -> { results: [{title,url,desc,source,date}], provider }
//            Providers: Brave (BRAVE_SEARCH_API_KEY) -> Tavily
//            (TAVILY_API_KEY) -> Serper (SERPER_API_KEY) -> keyless
//            fallback (Wikipedia + Google News RSS).
//   /vision  { imageBase64?: string, mimeType?: string, imageUrl?: string,
//              prompt?: string }
//            -> { text, provider }
//            Providers: Gemini (GEMINI_API_KEY) -> OpenAI (OPENAI_API_KEY).
//            501 with the missing secret names when neither is configured.
//   /places  { query: string, lat?: number, lng?: number }
//            -> { places: [{name,address,lat,lng,url}], provider }
//            Providers: Google Places (GOOGLE_PLACES_API_KEY) -> keyless
//            Photon/OpenStreetMap fallback.
//   /url     { url: string }
//            -> { url, title, text, fetchedAt }  (SSRF-guarded, capped)
//   /health  -> { ok: true, configured: { search, vision, places } }
//
// Auth: every route except /health requires a Supabase user JWT in
// `Authorization: Bearer <jwt>`; it is verified against
// SUPABASE_URL/auth/v1/user. Rate limit: simple per-user in-memory window
// (per isolate — a soft guard, not a billing-grade limiter).

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const ALLOWED_ORIGIN =
  Deno.env.get("ALLOWED_ORIGIN") ?? "https://mostafawahdan-tr.github.io";

const RATE_LIMIT = Number(Deno.env.get("RATE_LIMIT_PER_MINUTE") ?? "30");
const hits = new Map<string, number[]>();

function corsHeaders(): HeadersInit {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "authorization, content-type, apikey",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() },
  });
}

/** Safe error shape: never leak stacks, provider bodies, or key material. */
function fail(status: number, code: string, message: string): Response {
  return json({ error: { code, message } }, status);
}

async function verifyUser(req: Request): Promise<string | null> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return null;
    const user = await r.json();
    return typeof user?.id === "string" ? user.id : null;
  } catch {
    return null;
  }
}

function rateLimited(userId: string, route: string): boolean {
  const key = `${userId}:${route}`;
  const now = Date.now();
  const window = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  window.push(now);
  hits.set(key, window);
  return window.length > RATE_LIMIT;
}

async function fetchJson(
  url: string,
  init: RequestInit,
  timeoutMs = 15000,
): Promise<any> {
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  if (!r.ok) throw new Error(`upstream HTTP ${r.status}`);
  return await r.json();
}

function isSafePublicUrl(u: string): boolean {
  let url: URL;
  try {
    url = new URL(u);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const h = url.hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".local") || h === "::1") return false;
  const ip = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ip) {
    const a = Number(ip[1]), b = Number(ip[2]);
    if (a === 127 || a === 10 || a === 0) return false;
    if (a === 192 && b === 168) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 169 && b === 254) return false; // link-local / cloud metadata
  }
  return true;
}

/* ---------------- /search ---------------- */

interface SearchResult {
  title: string;
  url: string;
  desc: string;
  source: string;
  date: string;
}

async function searchBrave(q: string, key: string): Promise<SearchResult[]> {
  const j = await fetchJson(
    `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&count=8`,
    { headers: { "X-Subscription-Token": key, Accept: "application/json" } },
  );
  return (j.web?.results ?? []).map((r: any) => ({
    title: String(r.title ?? ""),
    url: String(r.url ?? ""),
    desc: String(r.description ?? "").slice(0, 320),
    source: "Brave Search",
    date: String(r.page_age ?? r.age ?? ""),
  })).filter((r: SearchResult) => r.url);
}

async function searchTavily(q: string, key: string): Promise<SearchResult[]> {
  const j = await fetchJson("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: key, query: q, max_results: 8 }),
  });
  return (j.results ?? []).map((r: any) => ({
    title: String(r.title ?? ""),
    url: String(r.url ?? ""),
    desc: String(r.content ?? "").slice(0, 320),
    source: "Tavily",
    date: String(r.published_date ?? ""),
  })).filter((r: SearchResult) => r.url);
}

async function searchSerper(q: string, key: string): Promise<SearchResult[]> {
  const j = await fetchJson("https://google.serper.dev/search", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-KEY": key },
    body: JSON.stringify({ q, num: 8 }),
  });
  return (j.organic ?? []).map((r: any) => ({
    title: String(r.title ?? ""),
    url: String(r.link ?? ""),
    desc: String(r.snippet ?? "").slice(0, 320),
    source: "Serper (Google)",
    date: String(r.date ?? ""),
  })).filter((r: SearchResult) => r.url);
}

async function searchKeyless(q: string): Promise<SearchResult[]> {
  const ar = /[\u0600-\u06FF]/.test(q);
  const wikiLang = ar ? "ar" : "en";
  const wikiUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query`
    + `&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=4`
    + `&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exsentences=3`
    + `&format=json`;
  const rss = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}`
    + (ar ? "&hl=ar&gl=EG&ceid=EG:ar" : "&hl=en");
  const [wiki, news] = await Promise.allSettled([
    fetchJson(wikiUrl, {}),
    fetch(rss, { signal: AbortSignal.timeout(12000) }).then((r) => r.text()),
  ]);
  const out: SearchResult[] = [];
  if (wiki.status === "fulfilled") {
    const pages = wiki.value.query?.pages ?? {};
    for (const p of Object.values<any>(pages)) {
      out.push({
        title: String(p.title ?? ""),
        url: String(p.fullurl ?? ""),
        desc: String(p.extract ?? "").slice(0, 320),
        source: ar ? "ويكيبيديا" : "Wikipedia",
        date: "",
      });
    }
  }
  if (news.status === "fulfilled") {
    const items = news.value.match(/<item>[\s\S]*?<\/item>/g) ?? [];
    for (const item of items.slice(0, 6)) {
      const pick = (tag: string) =>
        (item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`))?.[1] ?? "")
          .replace(/<[^>]+>/g, "").trim();
      const title = pick("title"), link = pick("link");
      if (title && link) {
        out.push({
          title,
          url: link,
          desc: "",
          source: pick("source") || "Google News",
          date: pick("pubDate"),
        });
      }
    }
  }
  return out.filter((r) => r.url).slice(0, 8);
}

async function handleSearch(body: any): Promise<Response> {
  const q = String(body?.query ?? "").trim().slice(0, 300);
  if (!q) return fail(400, "bad_request", "query is required");
  const attempts: Array<[string, string | undefined, (q: string, k: string) => Promise<SearchResult[]>]> = [
    ["brave", Deno.env.get("BRAVE_SEARCH_API_KEY"), searchBrave],
    ["tavily", Deno.env.get("TAVILY_API_KEY"), searchTavily],
    ["serper", Deno.env.get("SERPER_API_KEY"), searchSerper],
  ];
  for (const [name, key, fn] of attempts) {
    if (!key) continue;
    try {
      const results = await fn(q, key);
      if (results.length) return json({ results, provider: name });
    } catch {
      // fall through to the next provider, then keyless
    }
  }
  try {
    const results = await searchKeyless(q);
    return json({ results, provider: "keyless-fallback" });
  } catch {
    return fail(502, "search_unavailable", "Search providers are unavailable right now.");
  }
}

/* ---------------- /vision ---------------- */

async function visionGemini(body: any, key: string): Promise<string> {
  const model = Deno.env.get("GEMINI_VISION_MODEL") ?? "gemini-2.5-flash";
  const prompt = String(body?.prompt ?? "Describe this image in detail.");
  let imagePart: unknown;
  if (body?.imageBase64) {
    imagePart = {
      inline_data: {
        mime_type: String(body.mimeType ?? "image/jpeg"),
        data: String(body.imageBase64),
      },
    };
  } else if (body?.imageUrl && isSafePublicUrl(String(body.imageUrl))) {
    const r = await fetch(String(body.imageUrl), {
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw new Error("image fetch failed");
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.byteLength > 6_000_000) throw new Error("image too large");
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) {
      bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    }
    imagePart = {
      inline_data: {
        mime_type: r.headers.get("content-type") ?? "image/jpeg",
        data: btoa(bin),
      },
    };
  } else {
    throw new Error("imageBase64 or a safe imageUrl is required");
  }
  const j = await fetchJson(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }, imagePart] }],
      }),
    },
    60000,
  );
  const text = (j.candidates?.[0]?.content?.parts ?? [])
    .map((p: any) => p.text ?? "").join("").trim();
  if (!text) throw new Error("empty vision reply");
  return text;
}

async function visionOpenAI(body: any, key: string): Promise<string> {
  const model = Deno.env.get("OPENAI_VISION_MODEL") ?? "gpt-4o-mini";
  const prompt = String(body?.prompt ?? "Describe this image in detail.");
  const url = body?.imageBase64
    ? `data:${String(body.mimeType ?? "image/jpeg")};base64,${String(body.imageBase64)}`
    : String(body?.imageUrl ?? "");
  if (!url || (body?.imageUrl && !isSafePublicUrl(url))) {
    throw new Error("imageBase64 or a safe imageUrl is required");
  }
  const j = await fetchJson("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [{
        role: "user",
        content: [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url } },
        ],
      }],
    }),
  }, 60000);
  const text = String(j.choices?.[0]?.message?.content ?? "").trim();
  if (!text) throw new Error("empty vision reply");
  return text;
}

async function handleVision(body: any): Promise<Response> {
  const gemini = Deno.env.get("GEMINI_API_KEY");
  const openai = Deno.env.get("OPENAI_API_KEY");
  if (!gemini && !openai) {
    return fail(501, "vision_not_configured",
      "Vision is not configured. Set GEMINI_API_KEY or OPENAI_API_KEY as a function secret.");
  }
  if (gemini) {
    try {
      return json({ text: await visionGemini(body, gemini), provider: "gemini" });
    } catch { /* fall through */ }
  }
  if (openai) {
    try {
      return json({ text: await visionOpenAI(body, openai), provider: "openai" });
    } catch { /* fall through */ }
  }
  return fail(502, "vision_unavailable", "Vision providers are unavailable right now.");
}

/* ---------------- /places ---------------- */

interface Place {
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
  url: string;
}

async function placesGoogle(body: any, key: string): Promise<Place[]> {
  const q = String(body?.query ?? "").trim();
  const j = await fetchJson("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask":
        "places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.rating",
    },
    body: JSON.stringify({ textQuery: q, maxResultCount: 8 }),
  });
  return (j.places ?? []).map((p: any) => ({
    name: String(p.displayName?.text ?? ""),
    address: String(p.formattedAddress ?? ""),
    lat: p.location?.latitude ?? null,
    lng: p.location?.longitude ?? null,
    url: String(p.googleMapsUri ?? ""),
    rating: p.rating ?? null,
  })).filter((p: Place) => p.name);
}

async function placesPhoton(body: any): Promise<Place[]> {
  const q = String(body?.query ?? "").trim();
  let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=10`;
  if (typeof body?.lat === "number" && typeof body?.lng === "number") {
    url += `&lat=${body.lat}&lon=${body.lng}`;
  }
  const j = await fetchJson(url, {});
  const seen = new Set<string>();
  const out: Place[] = [];
  for (const f of j.features ?? []) {
    const pr = f.properties ?? {};
    const c = f.geometry?.coordinates ?? [];
    if (!pr.name || seen.has(pr.name)) continue;
    seen.add(pr.name);
    out.push({
      name: String(pr.name),
      address: [pr.street, pr.district ?? pr.locality, pr.city, pr.country]
        .filter(Boolean).join(", "),
      lat: typeof c[1] === "number" ? c[1] : null,
      lng: typeof c[0] === "number" ? c[0] : null,
      url: typeof c[1] === "number"
        ? `https://www.openstreetmap.org/?mlat=${c[1]}&mlon=${c[0]}#map=17/${c[1]}/${c[0]}`
        : "",
    });
    if (out.length >= 8) break;
  }
  return out;
}

async function handlePlaces(body: any): Promise<Response> {
  const q = String(body?.query ?? "").trim().slice(0, 200);
  if (!q) return fail(400, "bad_request", "query is required");
  const key = Deno.env.get("GOOGLE_PLACES_API_KEY");
  if (key) {
    try {
      const places = await placesGoogle(body, key);
      if (places.length) return json({ places, provider: "google-places" });
    } catch { /* fall through to keyless */ }
  }
  try {
    return json({ places: await placesPhoton(body), provider: "photon-osm" });
  } catch {
    return fail(502, "places_unavailable", "Places providers are unavailable right now.");
  }
}

/* ---------------- /url ---------------- */

async function handleUrl(body: any): Promise<Response> {
  const url = String(body?.url ?? "").trim();
  if (!isSafePublicUrl(url)) {
    return fail(400, "bad_request", "A public http(s) URL is required.");
  }
  try {
    const r = await fetch(`https://r.jina.ai/${url}`, {
      signal: AbortSignal.timeout(45000),
    });
    if (!r.ok) throw new Error(`reader HTTP ${r.status}`);
    const text = (await r.text()).trim();
    if (text.length < 40) throw new Error("too little text");
    const title = text.match(/^Title:\s*(.+)$/m)?.[1]?.trim() ?? url;
    // Content is untrusted data; the client must wrap it before model use.
    return json({
      url,
      title,
      text: text.slice(0, 12000),
      fetchedAt: new Date().toISOString(),
      untrusted: true,
    });
  } catch {
    return fail(502, "url_unavailable", "Could not read that page right now.");
  }
}

/* ---------------- router ---------------- */

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  const path = new URL(req.url).pathname.replace(/\/+$/, "");
  const route = path.split("/").pop() ?? "";

  if (route === "health") {
    return json({
      ok: true,
      configured: {
        search: Boolean(
          Deno.env.get("BRAVE_SEARCH_API_KEY") ||
            Deno.env.get("TAVILY_API_KEY") ||
            Deno.env.get("SERPER_API_KEY"),
        ),
        vision: Boolean(
          Deno.env.get("GEMINI_API_KEY") || Deno.env.get("OPENAI_API_KEY"),
        ),
        places: Boolean(Deno.env.get("GOOGLE_PLACES_API_KEY")),
      },
    });
  }

  if (req.method !== "POST") return fail(405, "method_not_allowed", "POST only");
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return fail(500, "not_configured",
      "SUPABASE_URL / SUPABASE_ANON_KEY secrets are missing.");
  }
  const userId = await verifyUser(req);
  if (!userId) return fail(401, "unauthorized", "A valid Supabase user JWT is required.");
  if (rateLimited(userId, route)) {
    return fail(429, "rate_limited", "Too many requests; try again in a minute.");
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return fail(400, "bad_request", "JSON body required.");
  }

  switch (route) {
    case "search":
      return handleSearch(body);
    case "vision":
      return handleVision(body);
    case "places":
      return handlePlaces(body);
    case "url":
      return handleUrl(body);
    default:
      return fail(404, "not_found", "Unknown route. Use /search, /vision, /places, /url, /health.");
  }
});
