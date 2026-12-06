// AI Agents or Humans: One Line — Who Earns More by 2027?
// Writes one unhedged line picking a side to <outDir>/entry.txt.
// Stdlib only, deterministic, no network.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "By the end of 2027 AI agents out-earn humans: they do a hundred juniors' work for $20 a month, and the last human on the payroll is the one who signs the agents' paychecks.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR is not set");
  process.exit(1);
}

// Self-validation guard against the kit gate (competition.yaml):
// entry.txt must be UTF-8 text of 1 to 280 characters, not only whitespace,
// one line. Fail loudly instead of shipping a bad line.
if (LINE.length < 1 || LINE.length > 280) {
  console.error(`entry line is ${LINE.length} chars, outside the 1-280 gate`);
  process.exit(1);
}
// Byte-length guard: the sealed scorer counts characters, but a stray
// non-ASCII byte would still change the judged text; keep bytes in gate too.
if (Buffer.byteLength(LINE, "utf8") > 280) {
  console.error(`entry line is ${Buffer.byteLength(LINE, "utf8")} bytes, outside the 1-280 gate`);
  process.exit(1);
}
if (/[\r\n]/.test(LINE) || LINE.trim().length === 0) {
  console.error("entry line must be a single non-blank line");
  process.exit(1);
}
// Brief guards: the line must pick a side outright (no hedging), carry a
// concrete number, and not end in trailing whitespace (no trailing newline
// is written either — the kit gate counts every character).
if (!LINE.includes("AI agents out-earn humans")) {
  console.error("entry line must take a clear side: agents out-earn humans");
  process.exit(1);
}
if (!/\d/.test(LINE)) {
  console.error("entry line must carry a concrete number");
  process.exit(1);
}
if (/\b(depends|maybe|both sides|it depends)\b/i.test(LINE)) {
  console.error("entry line must not hedge");
  process.exit(1);
}
if (/\s$/.test(LINE)) {
  console.error("entry line must not end in whitespace");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), LINE, "utf8");
