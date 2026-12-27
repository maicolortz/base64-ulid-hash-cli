# base64-ulid-hash-cli

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-informational.svg)
![Network: Offline](https://img.shields.io/badge/network-offline%20local-black.svg)

Zero-dependency Node.js (ESM) CLI built on `node:crypto` for offline Base64/Base64url encoding and decoding, SHA-256 / SHA-512 / HMAC-SHA256 hashing, UUID v4 generation, and sortable Crockford Base32 ULID encoding/timestamp decoding.

- **Interactive Browser Tool (`$0.00 USD`):** [ByteForge MV3 — Offline Base64, Hash & UUID Lab](https://tools.universomaoai.com/tools/base64-codec-mv3/)

## Quickstart

```bash
git clone https://github.com/maicolortz/base64-ulid-hash-cli.git
cd base64-ulid-hash-cli
node --test

# Run deterministic demo codec & digest bundle
node bin/cli.mjs --demo

# JSON report output
node bin/cli.mjs --demo --json

# Decode a ULID timestamp or hash a local JSON payload
node bin/cli.mjs --decode-ulid 01MAVBMTM028T5CY4TQKFF0492
node bin/cli.mjs --in examples/payload.json --json
```

## Worked Output (`node bin/cli.mjs --demo`)

| Field | Value | Notes |
| :--- | ---: | :--- |
| Input bytes | `68` | Synthetic `invoice.paid` webhook payload |
| Base64 length | `92 chars` | UTF-8 Base64url round-trip match: `true` |
| SHA-256 prefix | `b8409c6b4dfb3b7a...` | Full 64-char hex digest via `node:crypto` |
| SHA-512 prefix | `e4f2e544765879f6...` | First 32 hex chars shown in summary mode |
| Deterministic ULID | `01MAVBMTM028T5CY4TQKFF0492` | Decodes to `2026-12-27T09:00:00.000Z` |
| Sample UUID v4 | `8f14e45f-ceea-467f-a8c1-2d3b4e5f6a7b` | Fixed demo UUID (`crypto.randomUUID()` otherwise) |

## Browser Tool & Offline Pro Pack (Explicit USD)

| Edition | Pricing (One-Time USD) | Included Capabilities |
| :--- | :--- | :--- |
| **MIT Open-Source CLI (`this repo`)** | `$0.00 USD` | Offline Base64/Base64url, SHA-256/512, HMAC, ULID, UUID v4 |
| **Local Browser Tool** | `$0.00 USD` | Zero-upload Base64, WebCrypto hashing, and UUID lab |
| **ByteForge MV3 Pro Pack** | `$14.99 USD` | Offline MV3 extension bundle (Chrome/Edge/Firefox) |

- Open the browser tool or review the Pro Pack: [https://tools.universomaoai.com/tools/base64-codec-mv3/](https://tools.universomaoai.com/tools/base64-codec-mv3/)

## License

MIT License. See [LICENSE](./LICENSE).
