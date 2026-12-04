// One-Line Laugh-Off — make.fun entry (program/v1, node22).
// This program emits exactly one original joke line to the entry file
// the bounty gate reads: /output/entry.txt (or the path the runner
// points at). Before writing it checks the line against the published
// gate — UTF-8, 1 to 200 characters, a single line, more than blank
// space, no trailing newline — and after writing it reads the file
// back and checks the bytes on disk again.

import fs from "node:fs";
import path from "node:path";

// The joke, written for this bounty. The setup promises a clever pet
// toy; the twist flips the puzzle onto the owner instead.
const JOKE =
  "I bought my dog a puzzle feeder \u2014 he solved it in four seconds, then stared at me like I was the puzzle.";

const GATE = { min: 1, max: 200 };

function abort(reason: string): never {
  console.error(`entry rejected by gate: ${reason}`);
  process.exit(1);
}

// Count code points, not UTF-16 units, so an astral character counts once.
// Collects every problem instead of stopping at the first, so a failed
// run reports the whole gate state at once.
function checkLine(line: string): void {
  const problems: string[] = [];
  const size = [...line].length;
  if (size < GATE.min) problems.push("line is empty");
  if (size > GATE.max) problems.push(`line is ${size} characters, over the ${GATE.max} limit`);
  if (line.trim() === "") problems.push("line is only whitespace");
  if (/[\r\n]/.test(line)) problems.push("line must be a single line");
  if (/[\u0000-\u001F\u007F]/.test(line)) problems.push("line contains control characters");
  if (problems.length > 0) abort(problems.join("; "));
}

// The grader exposes the output folder as MAKEFUN_OUTPUT_DIR=/output and
// runs with a read-only repo; local runs can point MAKEFUN_OUTPUT at a
// file or a folder instead. Fall back to the bounty default.
function entryFile(): string {
  const direct = process.env.MAKEFUN_OUTPUT;
  if (direct) {
    return direct.endsWith(".txt")
      ? path.resolve(direct)
      : path.resolve(direct, "entry.txt");
  }
  const folder = process.env.MAKEFUN_OUTPUT_DIR;
  if (folder) return path.resolve(folder, "entry.txt");
  return "/output/entry.txt";
}

function run(): void {
  checkLine(JOKE);
  const target = entryFile();
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JOKE, "utf8");
  const onDisk = fs.readFileSync(target, "utf8");
  if (onDisk !== JOKE) abort("file on disk differs from the entry line");
  checkLine(onDisk);
  console.log(`wrote ${target} (${[...JOKE].length} chars, ${Buffer.byteLength(JOKE, "utf8")} bytes)`);
}

run();
