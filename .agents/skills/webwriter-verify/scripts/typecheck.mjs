#!/usr/bin/env node
// TypeScript check of a widget project, as "Before you say a change is done" in AGENTS.md
// describes it: `tsc --noEmit -p .` with a tsconfig.json, otherwise `tsc --noEmit <files>`.
// Errors inside node_modules are dropped: @webwriter/lit ships its .ts sources, so tsc
// reports errors there that the widget did not cause (--skipLibCheck does not cover .ts).
// Used by the pi extension and agent hooks; agents and developers can run it by hand too.
//
// Usage, in the project folder: node <path>/typecheck.mjs [--json] [changed .ts files…]
// Exit code: 0 no errors in the project's own files (or not checked), 1 own errors.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, relative, resolve } from "node:path";

const args = process.argv.slice(2);
const as_json = args.includes("--json");
const cwd = process.cwd();
const in_node_modules = (path) => /(^|[\\/])node_modules[\\/]/.test(path);
const files = args
  .filter((arg) => arg !== "--json")
  .map((file) => resolve(cwd, file))
  .filter((file) => /\.[cm]?tsx?$/.test(file) && !file.endsWith(".d.ts") && !in_node_modules(file) && existsSync(file));
const has_config = existsSync(join(cwd, "tsconfig.json"));
const tsc = join(cwd, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
const max_shown = 20;

function finish(result) {
  if (as_json) {
    console.log(JSON.stringify(result));
  } else if (result.status === "not_checked") {
    console.log(`TypeScript: not checked (${result.reason}).`);
  } else if (result.status === "ok") {
    console.log(`TypeScript: no errors in the project's own files (${result.command}).`);
  } else {
    const shown = result.errors.slice(0, max_shown).join("\n");
    const more = result.count > max_shown ? `\n… and ${result.count - max_shown} more` : "";
    console.log(`TypeScript: ${result.count} error(s) in the project's own files (${result.command}):\n${shown}${more}`);
  }
  process.exit(result.status === "errors" ? 1 : 0);
}

if (!existsSync(tsc)) finish({ status: "not_checked", reason: "TypeScript is not installed in this project" });
if (!has_config && files.length === 0) finish({ status: "not_checked", reason: "no tsconfig.json and no changed .ts files given" });

const tsc_args = ["--noEmit", "--pretty", "false", ...(has_config ? ["-p", "."] : files.map((file) => relative(cwd, file)))];
const command = `npx tsc ${tsc_args.join(" ")}`;
const run = spawnSync(tsc, tsc_args, { cwd, encoding: "utf8", timeout: 120_000, shell: process.platform === "win32" });
if (run.error) finish({ status: "not_checked", reason: run.error.message, command });

// One error = its first line ("file(line,col): error TS…" or "error TS…") plus indented lines.
const blocks = [];
for (const line of `${run.stdout ?? ""}\n${run.stderr ?? ""}`.split(/\r?\n/)) {
  if (!line.trim()) continue;
  if (/^\s/.test(line) && blocks.length) blocks[blocks.length - 1].push(line);
  else blocks.push([line]);
}
const errors = blocks
  .filter((block) => /\berror TS\d+/.test(block[0]) && !in_node_modules(block[0].split("(")[0]))
  .map((block) => block.join("\n"));
finish(errors.length ? { status: "errors", command, count: errors.length, errors } : { status: "ok", command });
