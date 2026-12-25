#!/usr/bin/env node
// Hooks for automatic TypeScript feedback in agents that run commands at fixed moments
// (Claude Code, Codex). Same behavior as the pi extension: remember which .ts files the
// agent changed, check them once when it wants to stop, send errors back once.
//
//   node agent-hook.mjs record   PostToolUse after file edits: remembers the changed .ts files
//   node agent-hook.mjs stop     Stop: runs typecheck.mjs on them; on errors asks the agent
//                                to continue once (stop_hook_active prevents a second time)
//
// The hook input arrives as JSON on stdin. WEBWRITER_AGENT_TYPECHECK=0 turns the check off.
// Codex support follows its documentation and is not tested yet.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const mode = process.argv[2];
const input = (() => {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
})();
const cwd = typeof input.cwd === "string" ? input.cwd : process.cwd();
const key = createHash("sha256").update(`${input.session_id ?? ""}|${cwd}`).digest("hex").slice(0, 16);
const state_path = join(tmpdir(), `webwriter-typecheck-${key}.json`);
const read_state = () => {
  try {
    return JSON.parse(readFileSync(state_path, "utf8"));
  } catch {
    return [];
  }
};
const is_ts = (path) => /\.[cm]?tsx?$/.test(path) && !path.endsWith(".d.ts") && !/(^|[\\/])node_modules[\\/]/.test(path);

if (process.env.WEBWRITER_AGENT_TYPECHECK === "0") process.exit(0);

if (mode === "record") {
  const tool_input = input.tool_input ?? {};
  const paths = [];
  // Claude Code: Write, Edit, MultiEdit carry file_path
  for (const field of ["file_path", "path"]) if (typeof tool_input[field] === "string") paths.push(tool_input[field]);
  // Codex: apply_patch carries patch text with "*** Add File: …" / "*** Update File: …" lines
  for (const field of ["command", "patch", "input"]) {
    const text = Array.isArray(tool_input[field]) ? tool_input[field].join("\n") : tool_input[field];
    if (typeof text !== "string") continue;
    for (const match of text.matchAll(/^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm)) paths.push(match[1].trim());
  }
  const changed = paths.map((path) => resolve(cwd, path)).filter(is_ts);
  if (changed.length) writeFileSync(state_path, JSON.stringify([...new Set([...read_state(), ...changed])]));
  process.exit(0);
}

if (mode === "stop") {
  const files = read_state().filter((file) => existsSync(file));
  rmSync(state_path, { force: true });
  if (files.length === 0) process.exit(0);
  const script = join(dirname(fileURLToPath(import.meta.url)), "typecheck.mjs");
  let result;
  try {
    result = JSON.parse(execFileSync(process.execPath, [script, "--json", ...files], { cwd, encoding: "utf8", timeout: 120_000 }).trim());
  } catch (error) {
    // exit code 1 = errors found: the JSON is still on stdout
    try {
      result = JSON.parse(String(error.stdout ?? "").trim());
    } catch {
      process.exit(0); // the check itself failed: say nothing rather than guess
    }
  }
  if (result.status !== "errors") process.exit(0);
  const errors = result.errors.slice(0, 20).join("\n");
  if (input.stop_hook_active) {
    // already continued once for this: do not block again, only tell the user
    console.log(JSON.stringify({ systemMessage: `TypeScript: ${result.count} error(s) still there after the agent's retry.` }));
    process.exit(0);
  }
  console.log(JSON.stringify({
    decision: "block",
    reason:
      `Automatic TypeScript check after your changes (${result.command}) found ${result.count} error(s) in the project's own files:\n\n${errors}\n\n` +
      "Fix them before you answer, or tell the user why you cannot.",
  }));
  process.exit(0);
}

console.error("Usage: node agent-hook.mjs record|stop  (hook input as JSON on stdin)");
process.exit(0);
