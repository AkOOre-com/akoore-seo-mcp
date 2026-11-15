import test from "node:test";
import assert from "node:assert/strict";

import { InstallerError } from "../src/akoore_endpoint_and_token.js";
import { parseArguments } from "../src/installer_command_line.js";

test("defaults: install, checked, settings pages opened", () => {
  const options = parseArguments([]);
  assert.equal(options.command, "install");
  assert.equal(options.check, true);
  assert.equal(options.open, true);
  assert.equal(options.clients, null);
});

test("commands and options, both --name value and --name=value", () => {
  const options = parseArguments(["uninstall", "--client", "codex,gemini", "--token=abc", "--dry-run", "--no-open", "-y"]);
  assert.equal(options.command, "uninstall");
  assert.deepEqual(options.clients, ["codex", "gemini"]);
  assert.equal(options.token, "abc");
  assert.equal(options.dryRun, true);
  assert.equal(options.open, false);
  assert.equal(options.yes, true);
});

test("an endpoint value may itself contain '='", () => {
  assert.equal(parseArguments(["--endpoint=https://x.test/mcp/?a=b"]).endpoint, "https://x.test/mcp/?a=b");
});

test("mistakes are named", () => {
  assert.throws(() => parseArguments(["--client", "notepad"]), InstallerError);
  assert.throws(() => parseArguments(["--token"]), InstallerError);
  assert.throws(() => parseArguments(["--token", "--yes"]), InstallerError);
  assert.throws(() => parseArguments(["--frobnicate"]), InstallerError);
});
