import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { InstallerError } from "../src/akoore_endpoint_and_token.js";
import {
  jsonWithServer,
  jsonWithoutServer,
  parseJsonConfig,
  readTextFile,
  tomlHasServer,
  tomlWithServer,
  tomlWithoutServer,
  writeFileWithBackup,
} from "../src/config_file_reading_and_writing.js";

const SETTINGS = { url: "https://akoore.com/mcp/", token: "0123456789abcdef0123456789abcdef" };

function temporaryDirectory() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "akoore-seo-mcp-test-"));
}

// ---------- JSON ----------

test("JSON: AkOOre is added next to the other servers and keys, never over them", () => {
  const before = { theme: "dark", mcpServers: { github: { url: "https://example.org/mcp" } } };
  const after = jsonWithServer(before, "mcpServers", "akoore", { url: "u" });
  assert.deepEqual(after, {
    theme: "dark",
    mcpServers: { github: { url: "https://example.org/mcp" }, akoore: { url: "u" } },
  });
  assert.deepEqual(before.mcpServers, { github: { url: "https://example.org/mcp" } }, "input not mutated");
});

test("JSON: adding twice keeps one entry, the newest", () => {
  const once = jsonWithServer({}, "servers", "akoore", { url: "old" });
  const twice = jsonWithServer(once, "servers", "akoore", { url: "new" });
  assert.deepEqual(twice, { servers: { akoore: { url: "new" } } });
});

test("JSON: removing takes AkOOre only, and says when it was not there", () => {
  const data = { mcpServers: { akoore: {}, other: {} } };
  assert.deepEqual(jsonWithoutServer(data, "mcpServers", "akoore"), { data: { mcpServers: { other: {} } }, removed: true });
  assert.equal(jsonWithoutServer({ mcpServers: { other: {} } }, "mcpServers", "akoore").removed, false);
  assert.equal(jsonWithoutServer({}, "mcpServers", "akoore").removed, false);
});

test("JSON: files with comments or odd shapes are left untouched", () => {
  assert.throws(() => parseJsonConfig('{ // comment\n "servers": {} }', "mcp.json"), InstallerError);
  assert.throws(() => parseJsonConfig("[1, 2]", "mcp.json"), InstallerError);
  assert.throws(() => jsonWithServer({ mcpServers: [] }, "mcpServers", "akoore", {}), InstallerError);
  assert.deepEqual(parseJsonConfig(null, "missing.json"), {});
  assert.deepEqual(parseJsonConfig("  \n", "empty.json"), {});
});

test("files: a byte-order mark is ignored, a backup is kept, new files are created", () => {
  const directory = temporaryDirectory();
  const file = path.join(directory, "nested", "settings.json");

  assert.equal(readTextFile(file), null);
  assert.equal(writeFileWithBackup(file, "{}\n").backup, null, "no backup for a new file");

  fs.writeFileSync(file, String.fromCharCode(0xfeff) + '{"a": 1}');
  assert.equal(readTextFile(file), '{"a": 1}');

  const { backup } = writeFileWithBackup(file, '{"a": 2}\n');
  assert.ok(backup && fs.existsSync(backup));
  assert.equal(fs.readFileSync(backup, "utf8").slice(1), '{"a": 1}');
  assert.equal(fs.readFileSync(file, "utf8"), '{"a": 2}\n');
});

// ---------- TOML ----------

const CODEX_CONFIG = [
  'model = "gpt-5"',
  "",
  "[mcp_servers.github]",
  'url = "https://example.org/mcp"',
  "",
  "[mcp_servers.akoore2]",
  'url = "https://example.net/mcp"',
  "",
  "[profiles.fast]",
  'model = "small"',
  "",
].join("\n");

test("TOML: AkOOre is appended and every other line is kept", () => {
  const result = tomlWithServer(CODEX_CONFIG, "akoore", SETTINGS);
  assert.ok(result.startsWith(CODEX_CONFIG.trimEnd()));
  assert.match(result, /\[mcp_servers\.akoore\]\n# Added by akoore-seo-mcp[^\n]*\nurl = "https:\/\/akoore\.com\/mcp\/"\n/);
  assert.match(result, /http_headers = \{ "Authorization" = "Bearer 0123456789abcdef0123456789abcdef" \}\n$/);
  assert.ok(tomlHasServer(result, "akoore"));
  assert.ok(tomlHasServer(result, "akoore2"), "a server with a longer name is not mistaken for it");
});

test("TOML: installing twice leaves one AkOOre table, removing restores the file", () => {
  const once = tomlWithServer(CODEX_CONFIG, "akoore", SETTINGS);
  const twice = tomlWithServer(once, "akoore", { ...SETTINGS, token: "ffffffffffffffffffffffffffffffff" });
  assert.equal(twice.match(/\[mcp_servers\.akoore\]/g).length, 1);
  assert.match(twice, /Bearer ffffffffffffffffffffffffffffffff/);
  assert.doesNotMatch(twice, /Bearer 0123/);

  const { text, removed } = tomlWithoutServer(twice, "akoore");
  assert.equal(removed, true);
  assert.equal(text.trimEnd(), CODEX_CONFIG.trimEnd());
});

test("TOML: sub-tables and quoted names are removed with the table", () => {
  const config = [
    '[mcp_servers."akoore"]',
    'url = "x"',
    "[mcp_servers.akoore.env]",
    'A = "1"',
    "[other]",
    "b = 2",
  ].join("\n");
  const { text, removed } = tomlWithoutServer(config, "akoore");
  assert.equal(removed, true);
  assert.equal(text, "[other]\nb = 2");
});

test("TOML: Windows line endings are kept", () => {
  const result = tomlWithServer(CODEX_CONFIG.replace(/\n/g, "\r\n"), "akoore", SETTINGS);
  assert.equal(result.replace(/\r\n/g, "").includes("\n"), false);
});

test("TOML: an empty or missing file gets just the AkOOre table", () => {
  assert.ok(tomlWithServer(null, "akoore", SETTINGS).startsWith("[mcp_servers.akoore]\n"));
  assert.ok(tomlWithServer("", "akoore", SETTINGS).startsWith("[mcp_servers.akoore]\n"));
});

test("TOML: forms the installer does not rewrite are refused, not duplicated", () => {
  assert.throws(() => tomlWithServer('mcp_servers.akoore.url = "x"\n', "akoore", SETTINGS), InstallerError);
  assert.throws(() => tomlWithServer('[mcp_servers]\nakoore = { url = "x" }\n', "akoore", SETTINGS), InstallerError);
});
