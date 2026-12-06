// TDD-lite tests for AI Agents or Humans entry
// (u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d).
// Run: node test.mjs  (from this directory)
// Tests the built main.ts: kit gate (1-280 chars, single line, UTF-8,
// no trailing newline), determinism (two runs byte-identical),
// stdlib-only imports, and the brief's content rules (clear side +
// concrete number).
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const mainTs = join(dir, "main.ts");
const LINE =
  "By the end of 2027 AI agents out-earn humans: they do a hundred juniors' work for $20 a month, and the last human on the payroll is the one who signs the agents' paychecks.";
let failures = 0;
function check(name, ok, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);
  if (!ok) failures++;
}

function runMain(outDir) {
  return spawnSync(
    process.execPath,
    ["--experimental-strip-types", mainTs],
    { env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir }, encoding: "utf8" },
  );
}

// 1. main.ts exists
check("main.ts exists", existsSync(mainTs));

// 2. stdlib-only imports in main.ts
const src = existsSync(mainTs) ? readFileSync(mainTs, "utf8") : "";
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
const nonStd = imports.filter((i) => !i.startsWith("node:"));
check("main.ts imports are stdlib-only", nonStd.length === 0, nonStd.join(", "));

// 3-6. run twice into separate temp dirs, check gate + determinism
const out1 = mkdtempSync(join(tmpdir(), "agents-humans-a-"));
const out2 = mkdtempSync(join(tmpdir(), "agents-humans-b-"));
const r1 = runMain(out1);
const r2 = runMain(out2);
check("main.ts exits 0 (run 1)", r1.status === 0, r1.stderr.trim().slice(0, 200));
check("main.ts exits 0 (run 2)", r2.status === 0, r2.stderr.trim().slice(0, 200));
const e1 = join(out1, "entry.txt");
const e2 = join(out2, "entry.txt");
const t1 = existsSync(e1) ? readFileSync(e1, "utf8") : "";
const t2 = existsSync(e2) ? readFileSync(e2, "utf8") : "";
check("entry.txt written (run 1)", existsSync(e1));
check("entry.txt written (run 2)", existsSync(e2));
check("deterministic: two runs byte-identical", t1 === t2 && t1.length > 0);
check("gate: 1-280 chars", t1.length >= 1 && t1.length <= 280, `${t1.length} chars`);
check("gate: 1-280 bytes", Buffer.byteLength(t1, "utf8") <= 280, `${Buffer.byteLength(t1, "utf8")} bytes`);
check("gate: single line, no newline", !/[\r\n]/.test(t1));
check("gate: no trailing newline", !t1.endsWith("\n"));
check("gate: not only whitespace", t1.trim().length > 0);
check("content: winning line", t1 === LINE, JSON.stringify(t1));
check("content: clear side (agents out-earn humans)", t1.includes("AI agents out-earn humans"));
check("content: concrete number present", /\d/.test(t1));
check("content: no hedging (no 'depends', 'maybe', 'both')", !/\b(depends|maybe|both sides|it depends)\b/i.test(t1));
rmSync(out1, { recursive: true, force: true });
rmSync(out2, { recursive: true, force: true });

console.log(failures === 0 ? "\nALL TESTS PASSED" : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
