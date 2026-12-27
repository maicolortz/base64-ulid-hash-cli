#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DEMO_INPUT, decodeBase64Url, decodeUlidTimestamp, runBundle } from "../src/index.mjs";

function printHelp() {
  console.log(`base64-ulid-hash-cli — Offline Base64/Base64url, SHA-256, UUID v4 & ULID CLI

Usage:
  node bin/cli.mjs --demo [--json]
  node bin/cli.mjs --text <value> [--hmac-key <key>] [--json]
  node bin/cli.mjs --in <file> [--json]
  node bin/cli.mjs --decode-b64url <value>
  node bin/cli.mjs --decode-ulid <ulid>
  node bin/cli.mjs --help

Flags:
  --demo                 Run deterministic demo bundle on synthetic webhook payload
  --text <string>        Encode and hash an inline UTF-8 string
  --in <path>            Read UTF-8 payload from a local file
  --hmac-key <string>    Optional HMAC-SHA256 signing key label/value
  --decode-b64url <val>  Decode a Base64url string to UTF-8
  --decode-ulid <ulid>   Extract 48-bit timestamp from a Crockford Base32 ULID
  --json                 Output structured JSON report
  --help                 Show this help message
`);
}

function parseArgs(argv) {
  const args = { demo: false, json: false, help: false, text: null, inPath: null, hmacKey: null, decodeB64Url: null, decodeUlid: null };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--demo") args.demo = true;
    else if (token === "--json") args.json = true;
    else if (token === "--help" || token === "-h") args.help = true;
    else if (token === "--text" && argv[i + 1]) args.text = argv[++i];
    else if (token === "--in" && argv[i + 1]) args.inPath = argv[++i];
    else if (token === "--hmac-key" && argv[i + 1]) args.hmacKey = argv[++i];
    else if (token === "--decode-b64url" && argv[i + 1]) args.decodeB64Url = argv[++i];
    else if (token === "--decode-ulid" && argv[i + 1]) args.decodeUlid = argv[++i];
    else throw new Error(`Unknown flag: ${token}`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.demo && args.text === null && !args.inPath && !args.decodeB64Url && !args.decodeUlid)) {
    printHelp();
    return;
  }

  if (args.decodeB64Url) {
    console.log(decodeBase64Url(args.decodeB64Url));
    return;
  }
  if (args.decodeUlid) {
    const info = decodeUlidTimestamp(args.decodeUlid);
    console.log(args.json ? JSON.stringify(info, null, 2) : `${info.ulid} -> ${info.isoUtc} (${info.timestampMs} ms)`);
    return;
  }

  const report = args.demo
    ? runBundle(DEMO_INPUT.payload, DEMO_INPUT)
    : runBundle(
        args.inPath ? fs.readFileSync(path.resolve(args.inPath), "utf8") : args.text,
        { hmacKey: args.hmacKey },
      );

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log("base64-ulid-hash-cli — Codec & Digest Report");
  console.log("--------------------------------------------");
  console.log(`Input bytes   : ${report.inputBytes}`);
  console.log(`Base64 length : ${report.base64Length} chars (round-trip: ${report.roundTripMatch})`);
  console.log(`Base64url     : ${report.base64Url}`);
  console.log(`SHA-256       : ${report.sha256}`);
  console.log(`SHA-512[0:32] : ${report.sha512Prefix}`);
  if (report.hmacSha256) console.log(`HMAC-SHA256   : ${report.hmacSha256}`);
  console.log(`ULID          : ${report.ulid} (${report.ulidIsoUtc})`);
  console.log(`UUID v4       : ${report.uuidV4}`);
  console.log("");
  console.log("Browser companion: https://tools.universomaoai.com/tools/base64-codec-mv3/ ($0.00 USD)");
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
