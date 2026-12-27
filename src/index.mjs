/**
 * Offline Base64/Base64url codec, SHA-256/SHA-512/HMAC digests, UUID v4,
 * and Crockford Base32 ULID generator/decoder. Zero external dependencies.
 */
import crypto from "node:crypto";

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CROCKFORD_MAP = Object.fromEntries([...CROCKFORD].map((ch, idx) => [ch, idx]));

export function encodeBase64(text) {
  return Buffer.from(String(text ?? ""), "utf8").toString("base64");
}

export function decodeBase64(b64) {
  return Buffer.from(String(b64 ?? ""), "base64").toString("utf8");
}

export function encodeBase64Url(text) {
  return Buffer.from(String(text ?? ""), "utf8").toString("base64url");
}

export function decodeBase64Url(b64url) {
  return Buffer.from(String(b64url ?? ""), "base64url").toString("utf8");
}

export function computeDigest(text, alg = "sha256") {
  return crypto.createHash(alg).update(String(text ?? ""), "utf8").digest("hex");
}

export function computeHmac(text, secret, alg = "sha256") {
  return crypto.createHmac(alg, String(secret ?? "")).update(String(text ?? ""), "utf8").digest("hex");
}

export function encodeUlidTime(timestampMs) {
  let time = Math.floor(Number(timestampMs));
  if (!Number.isFinite(time) || time < 0 || time > 0xffffffffffff) {
    throw new Error(`ULID timestamp out of 48-bit range: ${timestampMs}`);
  }
  const chars = new Array(10);
  for (let i = 9; i >= 0; i -= 1) {
    chars[i] = CROCKFORD[time % 32];
    time = Math.floor(time / 32);
  }
  return chars.join("");
}

export function generateUlid(timestampMs = Date.now(), randomBytes = null) {
  const timePart = encodeUlidTime(timestampMs);
  const rand = randomBytes ? Buffer.from(randomBytes) : crypto.randomBytes(10);
  if (rand.length !== 10) {
    throw new Error("ULID random entropy must be exactly 10 bytes (80 bits).");
  }
  // Convert 80 random bits -> 16 Crockford Base32 characters
  let bits = 0n;
  for (const byte of rand) bits = (bits << 8n) | BigInt(byte);
  const randChars = new Array(16);
  for (let i = 15; i >= 0; i -= 1) {
    randChars[i] = CROCKFORD[Number(bits & 31n)];
    bits >>= 5n;
  }
  return timePart + randChars.join("");
}

export function decodeUlidTimestamp(ulid) {
  const clean = String(ulid ?? "").trim().toUpperCase();
  if (!/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(clean)) {
    throw new Error(`Invalid ULID format: "${ulid}"`);
  }
  let ms = 0;
  for (let i = 0; i < 10; i += 1) {
    ms = ms * 32 + CROCKFORD_MAP[clean[i]];
  }
  return {
    ulid: clean,
    timestampMs: ms,
    isoUtc: new Date(ms).toISOString(),
  };
}

export function generateUuidV4() {
  return crypto.randomUUID();
}

export function runBundle(payload, options = {}) {
  const text = String(payload ?? "");
  const timestampMs = options.timestampMs ?? Date.now();
  const ulid = generateUlid(timestampMs, options.randomBytes ?? null);
  const uuid = options.fixedUuid || generateUuidV4();
  const b64 = encodeBase64(text);
  const b64url = encodeBase64Url(text);
  const sha256 = computeDigest(text, "sha256");
  const sha512 = computeDigest(text, "sha512");
  const decodedCheck = decodeBase64Url(b64url) === text;
  const hmacSha256 = options.hmacKey ? computeHmac(text, options.hmacKey, "sha256") : null;

  return {
    tool: "base64-ulid-hash-cli",
    version: "1.0.0",
    inputBytes: Buffer.byteLength(text, "utf8"),
    base64: b64,
    base64Length: b64.length,
    base64Url: b64url,
    roundTripMatch: decodedCheck,
    sha256,
    sha512Prefix: sha512.slice(0, 32),
    hmacSha256,
    ulid,
    ulidIsoUtc: decodeUlidTimestamp(ulid).isoUtc,
    uuidV4: uuid,
  };
}

export const DEMO_INPUT = {
  payload: '{"event":"invoice.paid","tenant":"northstar-lab","amountUsd":149.00}',
  timestampMs: Date.UTC(2026, 11, 27, 9, 0, 0),
  randomBytes: [0x12, 0x34, 0x56, 0x78, 0x9a, 0xbc, 0xde, 0xf0, 0x11, 0x22],
  fixedUuid: "8f14e45f-ceea-467f-a8c1-2d3b4e5f6a7b",
};
