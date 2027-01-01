import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../preview/index.html", import.meta.url), "utf8");
const start = html.indexOf("function generateImageNow(");
const end = html.indexOf("\n\n/* V46.5", start);
assert.ok(start >= 0 && end > start, "generateImageNow source block must exist");

function harness({ localEnabled = false, endpoint = "", localImport, secondaryImport, fetch } = {}) {
  let calls = [];
  let fetchCalls = 0;
  let source = html.slice(start, end);
  source = source.replace(
    'import("/DOMA/local/doma-local-image.js")',
    localImport || 'Promise.reject(new Error("local module unavailable"))'
  );
  source = source.replace(
    'import("local/doma-local-image.js")',
    secondaryImport || 'Promise.reject(new Error("fallback local module unavailable"))'
  );
  const sandbox = {
    IMG_SIZES: { sq: [512, 512] },
    IMG_STYLES: { photo: "photorealistic" },
    realisticImagePrompt: value => value,
    localStorage: { getItem(key) {
      if (key === "doma-local-gen") return localEnabled ? "1" : null;
      if (key === "doma-image-endpoint") return endpoint;
      return null;
    } },
    navigator: { gpu: {} },
    URL: { createObjectURL: () => "blob:doma-test" },
    Blob,
    console: { warn() {} },
    fetchTimeout: async (url, options, timeout) => {
      calls.push(String(url));
      fetchCalls++;
      if (fetch) return fetch(String(url), fetchCalls, options, timeout);
      return { ok: true, blob: async () => new Blob(["x".repeat(2048)], { type: "image/png" }) };
    },
    encodeURIComponent,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(source + "\nglobalThis.__generateImageNow = generateImageNow;", sandbox);
  return { generate: sandbox.__generateImageNow, calls };
}

test("local WebGPU failure falls back to the free image provider", async () => {
  const h = harness({ localEnabled: true });
  const result = await h.generate("a teal elf", "sq", "photo", 7, null, { aborted: false });
  assert.equal(result.provider, "pollinations-image");
  assert.equal(h.calls.length, 1);
  assert.match(h.calls[0], /^https:\/\/image\.pollinations\.ai\/prompt\//);
});

test("local WebGPU success stays on the DOMA engine", async () => {
  const h = harness({
    localEnabled: true,
    localImport: 'Promise.resolve({ domaLocalGenerate: async () => new Blob(["local"], { type: "image/png" }) })'
  });
  const result = await h.generate("a teal elf", "sq", "photo", 7, null, { aborted: false });
  assert.equal(result.provider, "DOMA");
  assert.equal(h.calls.length, 0);
});

test("failed owner image worker falls back to the free image provider", async () => {
  const h = harness({
    endpoint: "https://worker.example/generate",
    fetch: async (url, count) => count === 1
      ? { ok: false, status: 503, text: async () => "unavailable" }
      : { ok: true, blob: async () => new Blob(["x".repeat(2048)], { type: "image/png" }) }
  });
  const result = await h.generate("a teal elf", "sq", "photo", 7, null, { aborted: false });
  assert.equal(result.provider, "pollinations-image");
  assert.equal(h.calls.length, 2);
  assert.equal(h.calls[0], "https://worker.example/generate");
  assert.match(h.calls[1], /^https:\/\/image\.pollinations\.ai\/prompt\//);
});

test("an aborted local generation does not start a fallback request", async () => {
  const h = harness({ localEnabled: true });
  await assert.rejects(h.generate("a teal elf", "sq", "photo", 7, null, { aborted: true }));
  assert.equal(h.calls.length, 0);
});
