// The installer's command line: parse the arguments, ask what is missing, run the clients.

import fs from "node:fs";
import readline from "node:readline";

import {
  DEFAULT_ENDPOINT,
  InstallerError,
  checkToken,
  normalizeEndpoint,
  parseTokenInput,
} from "./akoore_endpoint_and_token.js";
import { assistantConfigFilePaths } from "./assistant_config_file_paths.js";
import {
  ASSISTANT_CLIENTS,
  clientById,
  commandExists,
  openUrl,
  runCommand,
} from "./assistant_clients_install_and_uninstall.js";

const VERSION = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;

const HELP = `akoore-seo-mcp ${VERSION} - connect your AI assistants to AkOOre

Usage:
  npx github:AkOOre-com/akoore-seo-mcp [command] [options]

Commands:
  install      Add AkOOre to your assistants (default)
  rotate       Same as install: replace the token after you issued a new one
  uninstall    Take AkOOre out of your assistants
  list         Show the assistants found on this computer

Options:
  --token <token>     Your AkOOre MCP token (or set AKOORE_MCP_TOKEN; asked otherwise)
  --client <ids>      Comma-separated: ${ASSISTANT_CLIENTS.map((c) => c.id).join(", ")}
  --yes               Do not ask: use every assistant found on this computer
  --dry-run           Show what would change, change nothing
  --no-check          Do not check the token with AkOOre first
  --no-open           Do not open settings pages in the browser
  --endpoint <url>    Another address (default ${DEFAULT_ENDPOINT})
  -h, --help          This help
  -v, --version       The version

Your token: open your website on akoore.com > Access > card "MCP access".
Docs: https://github.com/AkOOre-com/akoore-seo-mcp
`;

export function parseArguments(argv) {
  const options = {
    command: "install",
    token: null,
    clients: null,
    yes: false,
    dryRun: false,
    check: true,
    open: true,
    endpoint: DEFAULT_ENDPOINT,
    help: false,
    version: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const raw = argv[index];
    const [name, inline] = raw.startsWith("--") && raw.includes("=") ? raw.split(/=(.*)/s) : [raw, undefined];
    const take = () => {
      if (inline !== undefined) return inline;
      const value = argv[index + 1];
      if (value === undefined || value.startsWith("--")) throw new InstallerError(`${name} needs a value.`);
      index += 1;
      return value;
    };
    switch (name) {
      case "install":
      case "rotate":
      case "uninstall":
      case "list":
        options.command = name;
        break;
      case "--token":
        options.token = take();
        break;
      case "--client":
      case "--clients":
        options.clients = take().split(",").map((id) => id.trim()).filter(Boolean);
        break;
      case "--endpoint":
        options.endpoint = take();
        break;
      case "--yes":
      case "-y":
        options.yes = true;
        break;
      case "--dry-run":
        options.dryRun = true;
        break;
      case "--no-check":
        options.check = false;
        break;
      case "--no-open":
        options.open = false;
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      case "--version":
      case "-v":
        options.version = true;
        break;
      default:
        throw new InstallerError(`Unknown argument: ${raw}. Run with --help.`);
    }
  }
  if (options.clients) {
    const unknown = options.clients.filter((id) => !clientById(id));
    if (unknown.length) {
      throw new InstallerError(
        `Unknown assistant: ${unknown.join(", ")}. Known: ${ASSISTANT_CLIENTS.map((c) => c.id).join(", ")}.`
      );
    }
  }
  return options;
}

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // Echo nothing while the token is typed or pasted.
      rl._writeToOutput = (text) => {
        if (text.includes(question)) rl.output.write(question);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const interactive = () => Boolean(process.stdin.isTTY && process.stdout.isTTY);

async function obtainToken(options) {
  const given = options.token || process.env.AKOORE_MCP_TOKEN;
  if (given) return parseTokenInput(given);
  if (!interactive()) {
    throw new InstallerError("No token. Pass --token <token> or set AKOORE_MCP_TOKEN.");
  }
  console.log('Your token is on akoore.com: open your website > Access > card "MCP access".');
  return parseTokenInput(await ask("Paste your AkOOre MCP token (hidden): ", { hidden: true }));
}

async function chooseClients(options, context, { forUninstall = false } = {}) {
  if (options.clients) return options.clients.map(clientById);

  const found = ASSISTANT_CLIENTS.filter((client) => client.kind !== "web" && client.detect(context));
  if (options.yes || !interactive()) {
    if (!found.length) {
      throw new InstallerError("No assistant found on this computer. Name one with --client.");
    }
    return found;
  }

  console.log("");
  console.log(forUninstall ? "Take AkOOre out of which assistants?" : "Add AkOOre to which assistants?");
  ASSISTANT_CLIENTS.forEach((client, index) => {
    const mark = client.kind === "web" ? "web, set up by hand" : found.includes(client) ? "found" : "not found";
    console.log(`  ${index + 1}. ${client.label.padEnd(28)} (${mark})`);
  });
  const defaultIndexes = found.map((client) => ASSISTANT_CLIENTS.indexOf(client) + 1);
  const hint = defaultIndexes.length ? `Enter = ${defaultIndexes.join(",")}` : "e.g. 1,3";
  const answer = (await ask(`Numbers, comma-separated (${hint}): `)).trim();
  const indexes = answer ? answer.split(/[\s,]+/).map(Number) : defaultIndexes;
  const chosen = indexes.map((n) => ASSISTANT_CLIENTS[n - 1]).filter(Boolean);
  if (!chosen.length) throw new InstallerError("No assistant chosen.");
  return [...new Set(chosen)];
}

const STATUS_MARK = { added: "+", removed: "-", unchanged: "=", manual: ">", failed: "!" };

function runClients(clients, action, context) {
  const results = [];
  for (const client of clients) {
    let result;
    try {
      result = client[action](context);
    } catch (error) {
      result = { status: "failed", detail: error.message };
    }
    results.push({ client, ...result });
  }
  console.log("");
  for (const { client, status, detail } of results) {
    console.log(`  ${STATUS_MARK[status] || "?"} ${client.label}: ${status}${detail ? ` - ${detail}` : ""}`);
  }
  return results;
}

export async function runInstallerCommandLine(argv, overrides = {}) {
  const options = parseArguments(argv);
  if (options.help) {
    console.log(HELP);
    return 0;
  }
  if (options.version) {
    console.log(VERSION);
    return 0;
  }

  const context = {
    endpoint: normalizeEndpoint(options.endpoint),
    token: null,
    paths: assistantConfigFilePaths(),
    dryRun: options.dryRun,
    openSettings: options.open,
    log: (line) => console.log(line),
    openUrl,
    runCommand,
    commandExists,
    ...overrides,
  };

  if (options.command === "list") {
    console.log("");
    for (const client of ASSISTANT_CLIENTS.filter((c) => c.kind !== "web")) {
      const found = client.detect(context);
      let configured = "";
      if (found) {
        try {
          configured = client.isConfigured(context) ? ", AkOOre added" : ", AkOOre not added";
        } catch {
          configured = ", configuration unreadable";
        }
      }
      console.log(`  ${client.label.padEnd(20)} ${found ? "found" : "not found"}${configured}  ${client.target(context)}`);
    }
    return 0;
  }

  if (options.command === "uninstall") {
    const clients = await chooseClients(options, context, { forUninstall: true });
    const results = runClients(clients, "uninstall", context);
    console.log("\nTo cut access everywhere at once, turn MCP access off on your website's Access page.");
    return results.some((r) => r.status === "failed") ? 1 : 0;
  }

  // install / rotate
  context.token = await obtainToken(options);
  if (options.check) {
    const check = await checkToken({ endpoint: context.endpoint, token: context.token, version: VERSION });
    console.log(check.ok ? `OK: ${check.message}` : `${check.fatal ? "Refused" : "Warning"}: ${check.message}`);
    if (check.fatal) return 1;
  }
  const clients = await chooseClients(options, context);
  const results = runClients(clients, "install", context);
  if (options.dryRun) console.log("\nDry run: nothing was changed.");
  else if (results.some((r) => r.status === "added")) {
    console.log("\nRestart your assistants, then ask: \"On <your website>, what should I fix first?\"");
  }
  return results.some((r) => r.status === "failed") ? 1 : 0;
}
