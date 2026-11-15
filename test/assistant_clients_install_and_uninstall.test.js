import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { assistantConfigFilePaths } from "../src/assistant_config_file_paths.js";
import { ASSISTANT_CLIENTS, clientById } from "../src/assistant_clients_install_and_uninstall.js";

const TOKEN = "0123456789abcdef0123456789abcdef";

function context(overrides = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "akoore-seo-mcp-home-"));
  const commands = [];
  const lines = [];
  const opened = [];
  return {
    home,
    commands,
    lines,
    opened,
    endpoint: "https://akoore.com/mcp/",
    token: TOKEN,
    paths: {
      gemini: path.join(home, ".gemini", "settings.json"),
      codex: path.join(home, ".codex", "config.toml"),
      cursor: path.join(home, ".cursor", "mcp.json"),
      vscode: path.join(home, "Code", "User", "mcp.json"),
    },
    dryRun: false,
    openSettings: true,
    log: (line) => lines.push(line),
    openUrl: (url) => opened.push(url),
    runCommand: (command, args) => {
      commands.push([command, ...args]);
      return { ok: true, status: 0 };
    },
    commandExists: () => false,
    ...overrides,
  };
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

test("every assistant has an id, a label and both actions", () => {
  const ids = ASSISTANT_CLIENTS.map((client) => client.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const client of ASSISTANT_CLIENTS) {
    assert.ok(client.label && ["file", "command", "web"].includes(client.kind), client.id);
    assert.equal(typeof client.install, "function");
    assert.equal(typeof client.uninstall, "function");
  }
});

test("Gemini CLI: httpUrl and the header, other servers kept, then removed", () => {
  const ctx = context();
  fs.mkdirSync(path.dirname(ctx.paths.gemini), { recursive: true });
  fs.writeFileSync(ctx.paths.gemini, JSON.stringify({ theme: "x", mcpServers: { other: { command: "o" } } }));

  assert.equal(clientById("gemini").install(ctx).status, "added");
  assert.deepEqual(readJson(ctx.paths.gemini), {
    theme: "x",
    mcpServers: {
      other: { command: "o" },
      akoore: { httpUrl: "https://akoore.com/mcp/", headers: { Authorization: `Bearer ${TOKEN}` } },
    },
  });
  assert.equal(clientById("gemini").isConfigured(ctx), true);

  assert.equal(clientById("gemini").uninstall(ctx).status, "removed");
  assert.deepEqual(readJson(ctx.paths.gemini), { theme: "x", mcpServers: { other: { command: "o" } } });
  assert.equal(clientById("gemini").uninstall(ctx).status, "unchanged");
});

test("Cursor and VS Code: their own shapes", () => {
  const ctx = context();
  clientById("cursor").install(ctx);
  clientById("vscode").install(ctx);
  assert.deepEqual(readJson(ctx.paths.cursor).mcpServers.akoore, {
    url: "https://akoore.com/mcp/",
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  assert.deepEqual(readJson(ctx.paths.vscode).servers.akoore, {
    type: "http",
    url: "https://akoore.com/mcp/",
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
});

test("Codex CLI: a TOML table, installed then removed", () => {
  const ctx = context();
  fs.mkdirSync(path.dirname(ctx.paths.codex), { recursive: true });
  fs.writeFileSync(ctx.paths.codex, 'model = "gpt-5"\n');

  clientById("codex").install(ctx);
  const written = fs.readFileSync(ctx.paths.codex, "utf8");
  assert.match(written, /^model = "gpt-5"\n\n\[mcp_servers\.akoore\]\n/);
  assert.match(written, /Bearer 0123456789abcdef0123456789abcdef/);

  clientById("codex").uninstall(ctx);
  assert.equal(fs.readFileSync(ctx.paths.codex, "utf8"), 'model = "gpt-5"\n');
});

test("a dry run writes nothing", () => {
  const ctx = context({ dryRun: true });
  for (const id of ["gemini", "codex", "cursor", "vscode"]) {
    assert.equal(clientById(id).install(ctx).status, "added", id);
  }
  assert.deepEqual(fs.readdirSync(ctx.home), []);
});

test("Claude Code: replaces an older entry, then adds with the header at user scope", () => {
  const ctx = context();
  assert.equal(clientById("claude-code").install(ctx).status, "added");
  assert.deepEqual(ctx.commands, [
    ["claude", "mcp", "remove", "akoore", "--scope", "user"],
    [
      "claude", "mcp", "add", "--transport", "http", "--scope", "user", "akoore", "https://akoore.com/mcp/",
      "--header", `Authorization: Bearer ${TOKEN}`,
    ],
  ]);
});

test("Claude Code: a dry run prints the command without the token", () => {
  const ctx = context({ dryRun: true });
  const result = clientById("claude-code").install(ctx);
  assert.equal(ctx.commands.length, 0);
  assert.doesNotMatch(result.detail, new RegExp(TOKEN));
  assert.match(result.detail, /Bearer <token>/);
});

test("web assistants: the address with the token is shown and the settings page opened", () => {
  for (const id of ["claude", "chatgpt"]) {
    const ctx = context();
    assert.equal(clientById(id).install(ctx).status, "manual");
    assert.ok(ctx.lines.some((line) => line.includes(`https://akoore.com/mcp/${TOKEN}/`)), id);
    assert.equal(ctx.opened.length, 1);
    assert.doesNotMatch(ctx.opened[0], new RegExp(TOKEN), "the opened page never carries the token");
  }
  const quiet = context({ openSettings: false });
  clientById("claude").install(quiet);
  assert.equal(quiet.opened.length, 0);
});

test("configuration paths per system", () => {
  const windows = assistantConfigFilePaths({
    platform: "win32",
    home: "C:\\Users\\ann",
    env: { APPDATA: "C:\\Users\\ann\\AppData\\Roaming" },
  });
  assert.equal(windows.gemini, "C:\\Users\\ann\\.gemini\\settings.json");
  assert.equal(windows.codex, "C:\\Users\\ann\\.codex\\config.toml");
  assert.equal(windows.vscode, "C:\\Users\\ann\\AppData\\Roaming\\Code\\User\\mcp.json");

  const mac = assistantConfigFilePaths({ platform: "darwin", home: "/Users/ann", env: {} });
  assert.equal(mac.vscode, "/Users/ann/Library/Application Support/Code/User/mcp.json");
  assert.equal(mac.cursor, "/Users/ann/.cursor/mcp.json");

  const linux = assistantConfigFilePaths({ platform: "linux", home: "/home/ann", env: { CODEX_HOME: "/opt/codex" } });
  assert.equal(linux.vscode, "/home/ann/.config/Code/User/mcp.json");
  assert.equal(linux.codex, "/opt/codex/config.toml");
});
