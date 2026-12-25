// pi extension: registers the KI:connect models, so that no ~/.pi/agent/models.json
// is needed, asks before tools that need access rights (permission gate below), and type-checks the
// agent's .ts changes before it answers (automatic feedback below).
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const here = dirname(fileURLToPath(import.meta.url));
const { models } = JSON.parse(readFileSync(join(here, "models.json"), "utf8"));

// The KI:connect key comes from /login kiconnect (saved by pi in ~/.pi/agent/auth.json).
// KICONNECT_BASE_URL only points the provider at another server, e.g. a local test server.
const base_url = process.env.KICONNECT_BASE_URL?.trim() || "https://chat.kiconnect.nrw/api/v1";

// Tools that only read and are free inside the project. Everything else asks.
const read_only = new Set(["read", "grep", "find", "ls"]);
// Folders outside the project that may be read without asking (skills).
// Modern Web Guidance: search and retrieve only read guides from the network and write
// nothing. Only this exact form is free: one quoted argument, no pipes, redirects or "$".
const free_command = /^\s*(npx(\.cmd)? (--offline )?-y |pnpx )modern-web-guidance@latest (search|retrieve) ("[^"$`\\]*"|'[^']*')( --skill-version [\w.-]+)?\s*$/;
// The kit's own skills are free too: as a pi package they live outside the project.
const free_dirs = [join(homedir(), ".agents", "skills"), join(homedir(), ".pi", "agent", "skills"), join(here, "..", "skills"), join(here, "skills")];

const inside = (dir: string, path: string) => {
  const rel = relative(dir, path);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
};

// Without the webwriter-agent section in AGENTS.md the agent does not know its role and
// rules. Compares the text between the markers with the section this kit ships
// (line endings and surrounding spaces ignored).
function setup_hint(cwd: string): string {
  const read_or_empty = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");
  const section = (text: string) => text.replace(/\r\n/g, "\n").match(/<!-- webwriter-agent:start[^>]*-->([\s\S]*?)<!-- webwriter-agent:end -->/)?.[1].trim();
  const ours = section(read_or_empty(join(here, "..", "skills", "webwriter-setup", "agents-section.md")));
  const theirs = section(read_or_empty(join(cwd, "AGENTS.md")));
  if (theirs === undefined) return '\n\nThis project is not set up for me yet: say "Set up the WebWriter kit" and I add my rules to AGENTS.md.';
  if (ours !== undefined && theirs !== ours) return '\n\nThe WebWriter rules in AGENTS.md are older than this kit: say "Update the WebWriter kit" to update them.';
  return "";
}

export default function (pi: ExtensionAPI) {
  pi.registerProvider("kiconnect", {
    name: "KI:connect",
    baseUrl: base_url,
    api: "openai-completions",
    models: models.map((model: any) => ({ ...model, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 } })),
  });

  // /ww-browser: short form of /browser-auth for WebWriter (needs pi-agent-browser-native).
  // Shows pi's browser window with WebWriter, e.g. to import the local package; "/ww-browser hide" hides it again.
  pi.registerCommand("ww-browser", {
    description: "Show pi's WebWriter browser window (to import your package). /ww-browser hide: hide it again",
    handler: async (args, ctx) => {
      if (!pi.getCommands().some((command) => command.name === "browser-auth")) {
        ctx.ui.notify("The browser extension is not loaded. Install it once: npm install -g agent-browser@0.45.0 && agent-browser install, then pi install npm:pi-agent-browser-native@0.9.52 (see the README).", "warning");
        return;
      }
      const hide = args.trim() === "hide";
      pi.sendUserMessage(hide ? "/browser-auth --profile webwriter --headless" : "/browser-auth --profile webwriter https://run.webwriter.app/", { expandPromptTemplates: true });
    },
  });

  // Permission gate. Approvals hold for the current session only and are reset by /new.
  const allowed_kinds = new Set<string>(); // "Yes, all ... in this project"
  const allowed_calls = new Set<string>(); // "Yes, only this"

  // Cmd+V with an image: terminals such as VS Code's paste only text, so with an image in the
  // clipboard they send an empty bracketed paste. Turn it into Ctrl+V, pi's own paste, which
  // reads images and files from the clipboard. Only inside pi; the shell is not affected.
  const empty_paste = "\x1b[200~\x1b[201~";
  let stop_paste_fix: (() => void) | undefined;

  // The welcome shows while the session has no messages yet. Start-up entries such as
  // model_change and thinking_level_change do not count.
  pi.on("session_start", async (event, ctx) => {
    // Only when KI:connect is (or would be) used: developers may log in to another provider.
    const kiconnect = !ctx.model || ctx.model.provider === "kiconnect";
    if (ctx.hasUI && kiconnect && !(await ctx.modelRegistry.getApiKeyForProvider("kiconnect").catch(() => undefined))) {
      ctx.ui.notify("No KI:connect API key. Type /login kiconnect and paste your key (saved once for this computer). For another provider, type /login.", "warning");
    }
    if (ctx.hasUI && ctx.mode === "tui") {
      stop_paste_fix?.();
      stop_paste_fix = ctx.ui.onTerminalInput((data) =>
        data.includes(empty_paste) ? { data: data.split(empty_paste).join("\x16") } : undefined);
    }
    if (event.reason === "new" || event.reason === "resume" || event.reason === "fork") {
      allowed_kinds.clear();
      allowed_calls.clear();
    }
    // Welcome message in a new chat (not when a chat is resumed or reloaded).
    // Shown in the chat without starting a turn.
    if ((event.reason === "startup" || event.reason === "new") && ctx.hasUI && !ctx.sessionManager.getEntries().some((entry) => (entry as { type?: string }).type === "message" || (entry as { type?: string }).type === "custom_message")) {
      pi.sendMessage({
        customType: "webwriter-welcome",
        display: true,
        content:
          "Hi, I am the WebWriter agent. I help you build and improve WebWriter widgets: ask me anything about your widget, WebWriter, " +
          "snippets or localization.\n\nYou can also ask me to test your widget in the browser: I open WebWriter in my own tab " +
          "in a separate Chrome browser (after asking you), check it there and read the console. Set it up once with /ww-browser." +
          setup_hint(ctx.cwd),
      });
    }
  });

  // Automatic feedback: when the agent changed .ts files in the project, the shared script
  // (also usable by other agents' hooks) runs tsc once before the agent answers. Errors in
  // the project's own files go back to the agent, which may continue once per user prompt
  // to fix them. Each check is recorded as a "webwriter-typecheck" entry in the session
  // (not sent to the model), e.g. for evaluation. WEBWRITER_AGENT_TYPECHECK=0 turns it off.
  const typecheck_script = join(here, "..", "skills", "webwriter-verify", "scripts", "typecheck.mjs");
  const changed_ts = new Set<string>();
  let typecheck_retried = false;
  type TypecheckResult = { status: "ok" | "errors" | "not_checked"; command?: string; count?: number; errors?: string[]; reason?: string };
  const run_typecheck = (cwd: string, files: string[], signal?: AbortSignal) =>
    new Promise<TypecheckResult | undefined>((done) => {
      execFile(process.execPath, [typecheck_script, "--json", ...files], { cwd, signal, timeout: 120_000 }, (_error, stdout) => {
        try {
          done(JSON.parse(String(stdout).trim().split("\n").pop() ?? ""));
        } catch {
          done(undefined); // the check itself failed: say nothing rather than guess
        }
      });
    });

  pi.on("before_agent_start", async (event) => {
    if (event.messageType === "user") typecheck_retried = false;
  });

  pi.on("tool_result", async (event, ctx) => {
    if ((event.toolName !== "write" && event.toolName !== "edit") || event.isError || typeof event.input.path !== "string") return;
    const path = resolve(ctx.cwd, event.input.path);
    if (/\.[cm]?tsx?$/.test(path) && !path.endsWith(".d.ts") && inside(ctx.cwd, path) && !/[\\/]node_modules[\\/]/.test(path)) changed_ts.add(path);
  });

  pi.on("agent_before_settle", async (event, ctx) => {
    if (changed_ts.size === 0 || process.env.WEBWRITER_AGENT_TYPECHECK === "0" || !existsSync(typecheck_script)) return;
    const files = [...changed_ts];
    changed_ts.clear();
    const result = await run_typecheck(ctx.cwd, files, ctx.signal);
    if (!result || result.status === "not_checked") return;
    const retry = result.status === "errors" && !typecheck_retried;
    const record = {
      type: "custom" as const,
      customType: "webwriter-typecheck",
      data: { files: files.map((file) => relative(ctx.cwd, file)), status: result.status, count: result.count ?? 0, after_retry: typecheck_retried },
    };
    if (result.status === "ok") return { entries: [...event.entries, record] };
    typecheck_retried = true;
    if (ctx.hasUI) ctx.ui.notify(`TypeScript: ${result.count} error(s) after the agent's changes${retry ? ", sent to the agent to fix" : ", still there after its retry"}.`, retry ? "info" : "warning");
    const message = {
      type: "custom_message" as const,
      customType: "webwriter-typecheck",
      display: false,
      content:
        `Automatic TypeScript check after your changes (${result.command}) found ${result.count} error(s) in the project's own files:\n\n` +
        `${(result.errors ?? []).slice(0, 20).join("\n")}\n\n` +
        (retry ? "Fix them before you answer, or tell the user why you cannot." : "They are still there: name them in your answer, do not call the change done."),
    };
    return { entries: [...event.entries, record, message], continue: retry || event.continue };
  });

  // The agent's own words before the tool call (AGENTS.md asks for one or two sentences:
  // what and why). ctx.sessionManager is up to date through the current tool-calling message.
  function agent_reason(ctx: { sessionManager: { getEntries(): unknown[] } }): string {
    const entries = ctx.sessionManager.getEntries() as { type?: string; message?: { role?: string; content?: unknown } }[];
    const last = [...entries].reverse().find((entry) => entry.type === "message" && entry.message?.role === "assistant");
    const parts = Array.isArray(last?.message?.content) ? (last.message.content as { type?: string; text?: string; thinking?: string }[]) : [];
    const text = parts.filter((part) => part.type === "text").map((part) => part.text ?? "").join(" ").replace(/\s+/g, " ").trim();
    if (text) return text.length > 600 ? `…${text.slice(-600)}` : text;
    const thought = parts.filter((part) => part.type === "thinking").map((part) => part.thinking ?? "").join(" ").replace(/\s+/g, " ").trim();
    return thought ? `(from its thoughts) …${thought.slice(-400)}` : "(No reason given.)";
  }

  pi.on("tool_call", async (event, ctx) => {
    const input = event.input as Record<string, unknown>;
    const path = typeof input.path === "string" ? resolve(ctx.cwd, input.path) : ctx.cwd;
    const outside = !inside(ctx.cwd, path);
    const rel_parts = path.split(/[\\/]/);
    const in_env_dir = rel_parts.slice(0, -1).some((part) => part === ".env" || part.startsWith(".env."));
    const file_name = rel_parts.at(-1) ?? "";
    const env_file = in_env_dir || ((file_name === ".env" || file_name.startsWith(".env.")) && file_name !== ".env.example");

    // why: in plain words, why this kind of action needs a yes
    // .env holds the API keys. The agent never needs it (the extension reads it), so any tool
    // call that names it is blocked without asking; .env.example stays allowed.
    const names_env = (text: string) => /(^|[\s\/\\"'=<>|;&(])\.env(?!\.example)(\.[\w-]+)?(?=$|[\s"'|;&)<>])/.test(text);
    if (env_file || ((event.toolName === "bash" || event.toolName === "powershell") && names_env(String(input.command)))) {
      return { block: true, reason: "The .env file holds the user's API keys. Never read, change or print it, also not with commands. If a key seems to be missing or wrong, ask the user to check .env themselves." };
    }

    let kind: string, what: string, detail: string, why: string;
    if (event.toolName === "bash" || event.toolName === "powershell") {
      if (free_command.test(String(input.command))) return undefined;
      kind = "commands"; what = "Run this command in the terminal?"; detail = String(input.command);
      why = "Terminal commands can change or delete files, install packages and use the network.";
    } else if (read_only.has(event.toolName)) {
      if (!outside || free_dirs.some((dir) => inside(dir, path))) return undefined;
      kind = "outside"; what = "Read outside the project?"; detail = path;
      why = "The file is not part of this project and may be private.";
    } else if (event.toolName === "edit" || event.toolName === "write") {
      kind = outside ? "" : "edits"; what = `${event.toolName === "edit" ? "Change" : "Create or overwrite"} this file${outside ? " outside the project" : ""}?`; detail = path;
      why = outside ? "The file is not part of this project." : "This changes a file in your project.";
    } else if (event.toolName === "agent_browser") {
      // pi's browser: its own Chrome with the profile "webwriter", separate from the user's Chrome
      const args = Array.isArray(input.args) ? input.args.map(String) : [];
      kind = "browser"; what = "Test in a separate Chrome browser?"; detail = args.join(" ").slice(0, 300) || JSON.stringify(input).slice(0, 300);
      why = "pi uses its own Chrome window (profile \"webwriter\", hidden unless you run /ww-browser), not your Chrome. Your tabs and documents are not touched; it works in its own WebWriter tab.";
    } else {
      kind = `tool:${event.toolName}`; what = `Use the tool "${event.toolName}"?`; detail = JSON.stringify(input).slice(0, 300);
      why = "This tool acts outside the normal file tools.";
    }

    const key = `${event.toolName}\n${detail}`;
    if ((kind && allowed_kinds.has(kind)) || allowed_calls.has(key)) return undefined;
    if (!ctx.hasUI) return { block: true, reason: "Needs the user's permission, and there is no UI to ask. Tell the user what you wanted to do." };

    const once = "Yes, only this";
    const all = kind === "commands" ? "Yes, all commands in this project (this session)"
      : kind === "edits" ? "Yes, all file changes in this project (this session)"
      : kind === "outside" ? "Yes, all reading outside the project (this session)"
      : kind === "browser" ? "Yes, test in this browser for this session"
      : kind ? `Yes, ${event.toolName} always (this session)` : undefined;
    const no = "No";
    const question = `${what}\n\n  ${detail}\n\n${agent_reason(ctx)}\n\n(${why})`;
    const choice = await ctx.ui.select(question, all ? [once, all, no] : [once, no]);

    if (choice === once) { allowed_calls.add(key); return undefined; }
    if (choice === all && kind) { allowed_kinds.add(kind); return undefined; }
    return { block: true, reason: "The user declined this. Do not try it another way; ask the user how to continue." };
  });
}
