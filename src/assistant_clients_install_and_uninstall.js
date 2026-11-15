// One entry per assistant: how to find it on this computer, and how to add AkOOre to it
// or take AkOOre out of it.
//
// Every install/uninstall receives a context:
//   { endpoint, token, paths, dryRun, log, openUrl, runCommand, commandExists }
// and returns { status: "added" | "removed" | "unchanged" | "manual" | "failed", detail }.

import fs from "node:fs";
import path from "node:path";
import { spawnSync, spawn } from "node:child_process";

import { SERVER_NAME, addressWithToken, maskToken } from "./akoore_endpoint_and_token.js";
import {
  jsonWithServer,
  jsonWithoutServer,
  parseJsonConfig,
  readTextFile,
  serializeJson,
  tomlHasServer,
  tomlWithServer,
  tomlWithoutServer,
  writeFileWithBackup,
} from "./config_file_reading_and_writing.js";

// ---------- helpers the CLI passes in (tests replace them) ----------

function quoteForWindowsShell(arg) {
  return /[\s"]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg;
}

export function commandExists(command) {
  const result =
    process.platform === "win32"
      ? spawnSync(`${command} --version`, { shell: true, stdio: "ignore", timeout: 15000 })
      : spawnSync(command, ["--version"], { stdio: "ignore", timeout: 15000 });
  return result.status === 0;
}

export function runCommand(command, args, { quiet = false } = {}) {
  const stdio = quiet ? "ignore" : "inherit";
  const result =
    process.platform === "win32"
      ? spawnSync([command, ...args.map(quoteForWindowsShell)].join(" "), { shell: true, stdio, timeout: 60000 })
      : spawnSync(command, args, { stdio, timeout: 60000 });
  return { ok: result.status === 0, status: result.status };
}

export function openUrl(url) {
  try {
    const [command, args] =
      process.platform === "win32"
        ? ["cmd", ["/c", "start", "", url]]
        : process.platform === "darwin"
          ? ["open", [url]]
          : ["xdg-open", [url]];
    spawn(command, args, { detached: true, stdio: "ignore" }).on("error", () => {}).unref();
    return true;
  } catch {
    return false;
  }
}

// ---------- configuration-file assistants ----------

function jsonFileClient({ id, label, pathKey, containerKey, entry, command }) {
  return {
    id,
    label,
    kind: "file",
    target: (ctx) => ctx.paths[pathKey],
    detect: (ctx) => fs.existsSync(path.dirname(ctx.paths[pathKey])) || (command ? ctx.commandExists(command) : false),
    isConfigured(ctx) {
      const file = ctx.paths[pathKey];
      const data = parseJsonConfig(readTextFile(file), file);
      const container = data[containerKey];
      return Boolean(container && typeof container === "object" && container[SERVER_NAME]);
    },
    install(ctx) {
      const file = ctx.paths[pathKey];
      const data = parseJsonConfig(readTextFile(file), file);
      const text = serializeJson(jsonWithServer(data, containerKey, SERVER_NAME, entry(ctx), file));
      if (ctx.dryRun) return { status: "added", detail: `would write ${file}` };
      const { backup } = writeFileWithBackup(file, text);
      return { status: "added", detail: backup ? `${file} (backup: ${path.basename(backup)})` : file };
    },
    uninstall(ctx) {
      const file = ctx.paths[pathKey];
      const original = readTextFile(file);
      if (original === null) return { status: "unchanged", detail: `${file} does not exist` };
      const { data, removed } = jsonWithoutServer(parseJsonConfig(original, file), containerKey, SERVER_NAME, file);
      if (!removed) return { status: "unchanged", detail: `AkOOre was not in ${file}` };
      if (ctx.dryRun) return { status: "removed", detail: `would rewrite ${file}` };
      const { backup } = writeFileWithBackup(file, serializeJson(data));
      return { status: "removed", detail: `${file} (backup: ${path.basename(backup)})` };
    },
  };
}

const authorizationHeader = (ctx) => ({ Authorization: `Bearer ${ctx.token}` });

const geminiCli = jsonFileClient({
  id: "gemini",
  label: "Gemini CLI",
  pathKey: "gemini",
  containerKey: "mcpServers",
  command: "gemini",
  // httpUrl = streamable HTTP; in Gemini CLI "url" means the older SSE transport.
  entry: (ctx) => ({ httpUrl: ctx.endpoint, headers: authorizationHeader(ctx) }),
});

const cursor = jsonFileClient({
  id: "cursor",
  label: "Cursor",
  pathKey: "cursor",
  containerKey: "mcpServers",
  entry: (ctx) => ({ url: ctx.endpoint, headers: authorizationHeader(ctx) }),
});

const vscode = jsonFileClient({
  id: "vscode",
  label: "VS Code",
  pathKey: "vscode",
  containerKey: "servers",
  entry: (ctx) => ({ type: "http", url: ctx.endpoint, headers: authorizationHeader(ctx) }),
});

const codexCli = {
  id: "codex",
  label: "OpenAI Codex CLI",
  kind: "file",
  target: (ctx) => ctx.paths.codex,
  detect: (ctx) => fs.existsSync(path.dirname(ctx.paths.codex)) || ctx.commandExists("codex"),
  isConfigured: (ctx) => tomlHasServer(readTextFile(ctx.paths.codex), SERVER_NAME),
  install(ctx) {
    const file = ctx.paths.codex;
    const text = tomlWithServer(readTextFile(file), SERVER_NAME, { url: ctx.endpoint, token: ctx.token });
    if (ctx.dryRun) return { status: "added", detail: `would write ${file}` };
    const { backup } = writeFileWithBackup(file, text);
    return { status: "added", detail: backup ? `${file} (backup: ${path.basename(backup)})` : file };
  },
  uninstall(ctx) {
    const file = ctx.paths.codex;
    const original = readTextFile(file);
    if (original === null) return { status: "unchanged", detail: `${file} does not exist` };
    const { text, removed } = tomlWithoutServer(original, SERVER_NAME);
    if (!removed) return { status: "unchanged", detail: `AkOOre was not in ${file}` };
    if (ctx.dryRun) return { status: "removed", detail: `would rewrite ${file}` };
    const { backup } = writeFileWithBackup(file, `${text.trimEnd()}\n`);
    return { status: "removed", detail: `${file} (backup: ${path.basename(backup)})` };
  },
};

// ---------- Claude Code: its own command does the writing ----------

const claudeCode = {
  id: "claude-code",
  label: "Claude Code",
  kind: "command",
  target: () => "claude mcp add (user scope)",
  detect: (ctx) => ctx.commandExists("claude"),
  isConfigured: (ctx) => ctx.runCommand("claude", ["mcp", "get", SERVER_NAME], { quiet: true }).ok,
  install(ctx) {
    const args = [
      "mcp", "add", "--transport", "http", "--scope", "user", SERVER_NAME, ctx.endpoint,
      "--header", `Authorization: Bearer ${ctx.token}`,
    ];
    if (ctx.dryRun) return { status: "added", detail: maskToken(`would run: claude ${args.join(" ")}`, ctx.token) };
    // Replace an older entry (a rotated token) rather than fail on the duplicate name.
    ctx.runCommand("claude", ["mcp", "remove", SERVER_NAME, "--scope", "user"], { quiet: true });
    const result = ctx.runCommand("claude", args, { quiet: true });
    return result.ok
      ? { status: "added", detail: "claude mcp add (user scope)" }
      : { status: "failed", detail: `claude mcp add exited with status ${result.status}` };
  },
  uninstall(ctx) {
    if (ctx.dryRun) return { status: "removed", detail: "would run: claude mcp remove akoore --scope user" };
    const result = ctx.runCommand("claude", ["mcp", "remove", SERVER_NAME, "--scope", "user"], { quiet: true });
    return result.ok
      ? { status: "removed", detail: "claude mcp remove (user scope)" }
      : { status: "unchanged", detail: "AkOOre was not in Claude Code's user configuration" };
  },
};

// ---------- web assistants: nothing to write, a page to open ----------

function webClient({ id, label, settingsUrl, steps }) {
  return {
    id,
    label,
    kind: "web",
    target: () => settingsUrl,
    detect: () => false,
    isConfigured: () => null,
    install(ctx) {
      const address = addressWithToken(ctx.endpoint, ctx.token);
      ctx.log("");
      ctx.log(`  ${label}: add a custom connector by hand.`);
      steps(address).forEach((step, index) => ctx.log(`    ${index + 1}. ${step}`));
      ctx.log("    Keep this address private: it contains your token.");
      if (!ctx.dryRun && ctx.openSettings) ctx.openUrl(settingsUrl);
      return { status: "manual", detail: settingsUrl };
    },
    uninstall(ctx) {
      ctx.log(`  ${label}: remove the AkOOre connector at ${settingsUrl}`);
      return { status: "manual", detail: settingsUrl };
    },
  };
}

const claudeWeb = webClient({
  id: "claude",
  label: "claude.ai / Claude Desktop",
  settingsUrl: "https://claude.ai/customize/connectors",
  steps: (address) => [
    "Open Settings > Connectors > Add custom connector (opening it now).",
    "Name: AkOOre",
    `Address: ${address}`,
    "Leave authentication empty, then add it. Claude Desktop uses the same connectors.",
  ],
});

const chatgpt = webClient({
  id: "chatgpt",
  label: "ChatGPT",
  settingsUrl: "https://chatgpt.com/#settings/Connectors",
  steps: (address) => [
    "Open Settings > Apps & Connectors > Advanced settings and turn on Developer mode (opening it now).",
    "Create a connector named AkOOre.",
    `Address: ${address}`,
    "Authentication: No authentication.",
  ],
});

export const ASSISTANT_CLIENTS = [claudeCode, geminiCli, codexCli, cursor, vscode, claudeWeb, chatgpt];

export function clientById(id) {
  return ASSISTANT_CLIENTS.find((client) => client.id === id) || null;
}
