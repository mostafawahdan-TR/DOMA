import test from "node:test";
import assert from "node:assert/strict";
import { sha256, parseBuildId, compareManifests } from "../tools/doma-integrity.mjs";
test("SHA-256 is deterministic and standard", () => {
  assert.equal(sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
test("build ID is extracted from runtime stamp", () => {
  assert.equal(parseBuildId('<script>window.DOMA_BUILD="preview-v143-integrity-v1";</script>'), "preview-v143-integrity-v1");
  assert.equal(parseBuildId("<html></html>"), null);
});
test("identical manifests match", () => {
  const m = { schema_version: 1, commit_sha: "abc", build_id: "v1", files: [{ path: "index.html", sha256: "123" }] };
  assert.deepEqual(compareManifests(m, structuredClone(m)), []);
});
test("commit, build and file differences are reported", () => {
  const a = { schema_version: 1, commit_sha: "abc", build_id: "v1", files: [{ path: "index.html", sha256: "123" }] };
  const b = { schema_version: 1, commit_sha: "def", build_id: "v2", files: [{ path: "index.html", sha256: "456" }] };
  assert.deepEqual(compareManifests(a, b), ["commit_sha", "build_id", "file:index.html"]);
});
