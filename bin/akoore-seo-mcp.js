#!/usr/bin/env node
// akoore-seo-mcp - add AkOOre to the AI assistants on this computer, or take it out.

import { runInstallerCommandLine } from "../src/installer_command_line.js";

runInstallerCommandLine(process.argv.slice(2)).then(
  (exitCode) => process.exit(exitCode),
  (error) => {
    console.error(`\nError: ${error.message}`);
    process.exit(1);
  }
);
