// Reading and rewriting the assistants' configuration files without losing anything:
// JSON files keep every other key, TOML files keep every other line, and every file
// that existed is copied aside before it is replaced.

import fs from "node:fs";
import path from "node:path";

import { InstallerError } from "./akoore_endpoint_and_token.js";

// ---------- files ----------

export function readTextFile(file) {
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, "utf8");
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

export function backupFileName(file, now = new Date()) {
  return `${file}.akoore-backup-${now.toISOString().replace(/[:.]/g, "-")}`;
}

/** Write `text` to `file`; an existing file is first copied to a dated backup. */
export function writeFileWithBackup(file, text) {
  let backup = null;
  if (fs.existsSync(file)) {
    backup = backupFileName(file);
    fs.copyFileSync(file, backup);
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }
  // The mode applies only when the file is created: readable by its owner only.
  fs.writeFileSync(file, text, { encoding: "utf8", mode: 0o600 });
  return { backup };
}

// ---------- JSON (Gemini CLI, Cursor, VS Code) ----------

export function parseJsonConfig(text, file) {
  if (text === null || !text.trim()) return {};
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new InstallerError(
      `${file} is not plain JSON (it may contain comments), so it was left untouched. Add AkOOre by hand: see docs/clients.md.`
    );
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new InstallerError(`${file} does not hold a JSON object, so it was left untouched.`);
  }
  return data;
}

function serverContainer(data, containerKey, file) {
  const container = data[containerKey];
  if (container === undefined) return {};
  if (!container || typeof container !== "object" || Array.isArray(container)) {
    throw new InstallerError(`"${containerKey}" in ${file} is not an object, so the file was left untouched.`);
  }
  return container;
}

export function jsonWithServer(data, containerKey, name, entry, file = "the configuration file") {
  return { ...data, [containerKey]: { ...serverContainer(data, containerKey, file), [name]: entry } };
}

export function jsonWithoutServer(data, containerKey, name, file = "the configuration file") {
  const container = serverContainer(data, containerKey, file);
  if (!Object.prototype.hasOwnProperty.call(container, name)) return { data, removed: false };
  const { [name]: _removed, ...rest } = container;
  return { data: { ...data, [containerKey]: rest }, removed: true };
}

export function serializeJson(data) {
  return `${JSON.stringify(data, null, 2)}\n`;
}

// ---------- TOML (OpenAI Codex CLI) ----------

const TABLE_HEADER = /^\s*\[\[?\s*([^\]]+?)\s*\]\]?\s*(?:#.*)?$/;

function tableKey(line) {
  const match = line.match(TABLE_HEADER);
  if (!match) return null;
  return match[1]
    .split(".")
    .map((part) => part.trim().replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1"))
    .join(".");
}

function tomlString(text) {
  return `"${String(text).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function lineEnding(text) {
  return text.includes("\r\n") ? "\r\n" : "\n";
}

/** The text without the [mcp_servers.<name>] table (and its sub-tables). */
export function tomlWithoutServer(text, name) {
  const source = text || "";
  const eol = lineEnding(source);
  const own = `mcp_servers.${name}`;
  const kept = [];
  let inOwnTable = false;
  let currentTable = "";
  let removed = false;

  for (const line of source.split(/\r?\n/)) {
    const key = tableKey(line);
    if (key !== null) {
      currentTable = key;
      inOwnTable = key === own || key.startsWith(`${own}.`);
    }
    if (inOwnTable) {
      removed = true;
      continue;
    }
    // Forms this tool does not rewrite: refuse rather than leave two definitions.
    const dottedKey = new RegExp(`^\\s*mcp_servers\\s*\\.\\s*["']?${name}["']?\\s*[.=]`);
    const keyInServersTable = new RegExp(`^\\s*["']?${name}["']?\\s*[.=]`);
    if ((currentTable === "" && dottedKey.test(line)) || (currentTable === "mcp_servers" && keyInServersTable.test(line))) {
      throw new InstallerError(
        `The Codex configuration defines "${name}" in a form this installer does not rewrite. Edit it by hand: see docs/clients.md.`
      );
    }
    kept.push(line);
  }
  return { text: kept.join(eol), removed };
}

export function tomlWithServer(text, name, { url, token }) {
  const source = text || "";
  const eol = lineEnding(source);
  const { text: rest } = tomlWithoutServer(source, name);
  const block = [
    `[mcp_servers.${name}]`,
    "# Added by akoore-seo-mcp - https://github.com/AkOOre-com/akoore-seo-mcp",
    `url = ${tomlString(url)}`,
    `http_headers = { "Authorization" = ${tomlString(`Bearer ${token}`)} }`,
  ].join(eol);
  const body = rest.trimEnd();
  return `${body ? `${body}${eol}${eol}` : ""}${block}${eol}`;
}

export function tomlHasServer(text, name) {
  return tomlWithoutServer(text || "", name).removed;
}
