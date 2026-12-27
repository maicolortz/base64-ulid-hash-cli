import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEMO_INPUT,
  encodeBase64,
  decodeBase64,
  encodeBase64Url,
  decodeBase64Url,
  computeDigest,
  computeHmac,
  generateUlid,
  decodeUlidTimestamp,
} from "../src/index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliPath = path.resolve(__dirname, "../bin/cli.mjs");
const samplePath = path.resolve(__dirname, "../examples/payload.json");

test("Base64 and Base64url round-trip UTF-8 safely without padding issues", () => {
  const sample = "hello+world/utf8=ok";
  assert.equal(decodeBase64(encodeBase64(sample)), sample);
  const urlEnc = encodeBase64Url(sample);
  assert.equal(urlEnc.includes("+"), false);
  assert.equal(urlEnc.includes("/"), false);
  assert.equal(urlEnc.includes("="), false);
  assert.equal(decodeBase64Url(urlEnc), sample);
});

test("computeDigest computes standard SHA-256 hex digest", () => {
  assert.equal(
    computeDigest("abc", "sha256"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});

test("computeHmac generates deterministic HMAC-SHA256 output", () => {
  const mac1 = computeHmac("payload", "local-test-label", "sha256");
  const mac2 = computeHmac("payload", "local-test-label", "sha256");
  assert.equal(mac1.length, 64);
  assert.equal(mac1, mac2);
});

test("ULID generation and timestamp decoding are exact and sortable", () => {
  const ts1 = Date.UTC(2026, 0, 1, 0, 0, 0);
  const ts2 = ts1 + 5000;
  const u1 = generateUlid(ts1, DEMO_INPUT.randomBytes);
  const u2 = generateUlid(ts2, DEMO_INPUT.randomBytes);
  assert.equal(u1.length, 26);
  assert.ok(u1 < u2);
  assert.equal(decodeUlidTimestamp(u1).timestampMs, ts1);
  assert.equal(decodeUlidTimestamp(u2).timestampMs, ts2);
});

test("CLI --demo --json and --in fixture execute cleanly", () => {
  const out = execFileSync(process.execPath, [cliPath, "--demo", "--json"], { encoding: "utf8" });
  const parsed = JSON.parse(out);
  assert.equal(parsed.tool, "base64-ulid-hash-cli");
  assert.equal(parsed.roundTripMatch, true);
  assert.equal(parsed.ulid.length, 26);

  const fileOut = execFileSync(process.execPath, [cliPath, "--in", samplePath, "--json"], { encoding: "utf8" });
  const fileParsed = JSON.parse(fileOut);
  assert.equal(fileParsed.sha256.length, 64);
});
