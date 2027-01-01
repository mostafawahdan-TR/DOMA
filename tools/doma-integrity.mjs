#!/usr/bin/env node
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "mostafawahdan-TR/DOMA";
const LIVE_FILES = ["preview/index.html", "preview/sw.js", "preview/manifest.json"];
export function sha256(data) { return createHash("sha256").update(data).digest("hex"); }
export function parseBuildId(html) { return html.match(/window\\.DOMA_BUILD\\s*=\\s*["']([^"']+)["']/)?.[1] ?? null; }
export function compareManifests(expected, actual) {
  const problems = [];
  if (expected.schema_version !== actual.schema_version) problems.push("schema_version");
  if (expected.commit_sha !== actual.commit_sha) problems.push("commit_sha");
  if (expected.build_id !== actual.build_id) problems.push("build_id");
  const left = new Map(expected.files.map((f) => [f.path, f.sha256]));
  const right = new Map(actual.files.map((f) => [f.path, f.sha256]));
  for (const name of new Set([...left.keys(), ...right.keys()])) if (left.get(name) !== right.get(name)) problems.push("file:" + name);
  return problems;
}
function git(args) { return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim(); }
export async function buildManifest() {
  const commit = git(["rev-parse", "HEAD"]);
  let branch = "detached";
  try { branch = git(["branch", "--show-current"]) || "detached"; } catch {}
  const tracked = git(["ls-files", "-z"]).split("\\0").filter(Boolean).sort();
  const files = [];
  for (const relative of tracked) {
    const bytes = await readFile(path.join(ROOT, relative));
    files.push({ path: relative, size: bytes.length, sha256: sha256(bytes) });
  }
  const html = await readFile(path.join(ROOT, "preview/index.html"), "utf8");
  return { schema_version: 1, repository: REPO, commit_sha: commit, branch, build_id: parseBuildId(html), generated_at: new Date().toISOString(), files };
}
async function verifyLive(baseUrl) {
  const base = new URL(baseUrl.endsWith("/") ? baseUrl : baseUrl + "/");
  const mismatches = [];
  for (const relative of LIVE_FILES) {
    const response = await fetch(new URL(relative, base), { cache: "no-store" });
    if (!response.ok) throw new Error("LIVE_HTTP_" + response.status + " " + relative);
    const remote = Buffer.from(await response.arrayBuffer());
    const local = await readFile(path.join(ROOT, relative));
    const remoteHash = sha256(remote), localHash = sha256(local);
    if (remoteHash !== localHash) mismatches.push({ path: relative, local: localHash, live: remoteHash });
  }
  if (mismatches.length) { console.error("LIVE MISMATCH", JSON.stringify(mismatches, null, 2)); return false; }
  console.log("LIVE MATCH", JSON.stringify({ base_url: base.href, files: LIVE_FILES }, null, 2));
  return true;
}
async function main() {
  const [mode, value] = process.argv.slice(2);
  if (mode === "--write") {
    if (!value) throw new Error("Usage: --write <output.json>");
    const manifest = await buildManifest();
    await mkdir(path.dirname(path.resolve(value)), { recursive: true });
    await writeFile(value, JSON.stringify(manifest, null, 2) + "\\n");
    console.log("MANIFEST_WRITTEN", value, "COMMIT", manifest.commit_sha, "FILES", manifest.files.length, "BUILD", manifest.build_id);
    return;
  }
  if (mode === "--compare") {
    if (!value) throw new Error("Usage: --compare <manifest.json>");
    const expected = JSON.parse(await readFile(value, "utf8")), actual = await buildManifest();
    const problems = compareManifests(expected, actual);
    if (problems.length) { console.error("MISMATCH", problems.join(", ")); process.exitCode = 1; return; }
    console.log("MATCH", actual.commit_sha, "FILES", actual.files.length, "BUILD", actual.build_id);
    return;
  }
  if (mode === "--verify-live") {
    if (!await verifyLive(value || "https://mostafawahdan-tr.github.io/DOMA/")) process.exitCode = 1;
    return;
  }
  throw new Error("Usage: --write <file> | --compare <manifest> | --verify-live [site-base-url]");
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((error) => { console.error("DOMA_INTEGRITY_ERROR", error); process.exitCode = 1; });
