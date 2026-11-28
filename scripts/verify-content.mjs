#!/usr/bin/env node
/**
 * Verifies day content: the reference solution must pass all tests,
 * the buggy bug-hunt starter must fail at least one test, and the
 * challenge starter must not pass (it raises NotImplementedError).
 *
 * Usage: node scripts/verify-content.mjs [day01 day02 ... | iday01 iday02 ... | sday01 ... | gday01 ...]
 * GenAI days are day01..day10; interview-track days are iday01..iday10;
 * system-design days are sday01..; genai-interview days are gday01...
 * Exit code is non-zero when any check fails.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = new URL("../src/content", import.meta.url).pathname;
const wanted = process.argv.slice(2);
function subdirFiles(sub, prefix) {
  const d = join(dir, sub);
  if (!existsSync(d)) return [];
  return readdirSync(d)
    .filter((f) => /^day\d{2}\.ts$/.test(f))
    .sort()
    .map((f) => join(sub, f));
}
const files = [
  ...readdirSync(dir)
    .filter((f) => /^day\d{2}\.ts$/.test(f))
    .sort()
    .map((f) => f),
  ...subdirFiles("interview", "iday"),
  ...subdirFiles("sysdesign", "sday"),
  ...subdirFiles("genai-interview", "gday"),
].filter((f) => wanted.length === 0 || wanted.includes(f.replace(".ts", "").replace("genai-interview/day", "gday").replace("sysdesign/day", "sday").replace("interview/day", "iday")));

function extractBlocks(text) {
  const blocks = {};
  const re = /(\w+): String\.raw`([\s\S]*?)`/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    blocks[m[1]] = m[2];
  }
  return blocks;
}

function runPython(code) {
  const tmp = join(mkdtempSync(join(tmpdir(), "verify-")), "test.py");
  writeFileSync(tmp, code);
  try {
    const out = execFileSync("python3", [tmp], { encoding: "utf8", timeout: 60000 });
    return { ok: true, out };
  } catch (err) {
    return { ok: false, out: (err.stdout || "") + (err.stderr || "") };
  }
}

function resultLine(out) {
  const m = /RESULT: (\d+)\/(\d+) passed/.exec(out);
  return m ? { passed: Number(m[1]), total: Number(m[2]) } : null;
}

let failures = 0;

for (const file of files) {
  const text = readFileSync(join(dir, file), "utf8");
  const [challengePart, ...rest] = text.split("bugHunt:");
  const bugPart = rest.join("bugHunt:");
  const c = extractBlocks(challengePart);
  const b = extractBlocks(bugPart);

  const checks = [
    { name: "challenge solution passes", code: `${c.solution}\n${c.tests}`, expect: "pass" },
    { name: "challenge starter fails", code: `${c.starter}\n${c.tests}`, expect: "fail" },
    { name: "bug-hunt solution passes", code: `${b.solution}\n${b.tests}`, expect: "pass" },
    { name: "bug-hunt starter fails", code: `${b.starter}\n${b.tests}`, expect: "fail" },
  ];

  for (const check of checks) {
    if (!check.code.includes("RESULT")) {
      console.log(`  SKIP ${file} — ${check.name} (no test block found)`);
      continue;
    }
    const { ok, out } = runPython(check.code);
    const r = resultLine(out);
    const fullPass = ok && r !== null && r.passed === r.total;
    const passed = check.expect === "pass" ? fullPass : !fullPass;
    const detail = r ? `${r.passed}/${r.total}` : ok ? "no RESULT line" : "crashed";
    console.log(`  ${passed ? "PASS" : "FAIL"} ${file} — ${check.name} (${detail})`);
    if (!passed) {
      failures += 1;
      console.log(out.slice(0, 2000));
    }
  }

  // TryIt examples: each must run cleanly and print exactly its stored
  // expected output. `code:` blocks only exist in sections (challenge /
  // bug-hunt code uses starter / solution / tests keys), so a global scan
  // of the file is safe; the Nth code block pairs with the Nth
  // expectedOutput string in file order.
  const tryItCode = [...text.matchAll(/code: String\.raw`([\s\S]*?)`/g)].map((m) => m[1]);
  const tryItExpected = [...text.matchAll(/expectedOutput: ("(?:[^"\\]|\\.)*")/g)].map((m) =>
    JSON.parse(m[1]),
  );
  if (tryItCode.length !== tryItExpected.length) {
    console.log(
      `  FAIL ${file} — TryIt blocks mismatched (${tryItCode.length} code blocks, ${tryItExpected.length} expected outputs)`,
    );
    failures += 1;
  }
  tryItCode.forEach((code, i) => {
    const expected = tryItExpected[i];
    if (expected === undefined) return;
    const { ok, out } = runPython(code);
    const match = ok && out.replace(/\s+$/, "") === expected.replace(/\s+$/, "");
    console.log(`  ${match ? "PASS" : "FAIL"} ${file} — TryIt example ${i + 1}`);
    if (!match) {
      failures += 1;
      console.log(`  expected:\n${expected}\n  got:\n${out.slice(0, 2000)}`);
    }
  });
}

if (files.length === 0) {
  console.log("No day files found.");
  process.exit(1);
}
console.log(failures === 0 ? "All content checks passed." : `${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
