// Where each assistant keeps its user-level MCP configuration.

import os from "node:os";
import path from "node:path";

export function assistantConfigFilePaths({ platform = process.platform, env = process.env, home = os.homedir() } = {}) {
  const p = platform === "win32" ? path.win32 : path.posix;

  let vscodeUserDirectory;
  if (platform === "win32") {
    vscodeUserDirectory = p.join(env.APPDATA || p.join(home, "AppData", "Roaming"), "Code", "User");
  } else if (platform === "darwin") {
    vscodeUserDirectory = p.join(home, "Library", "Application Support", "Code", "User");
  } else {
    vscodeUserDirectory = p.join(env.XDG_CONFIG_HOME || p.join(home, ".config"), "Code", "User");
  }

  return {
    gemini: p.join(home, ".gemini", "settings.json"),
    codex: p.join(env.CODEX_HOME || p.join(home, ".codex"), "config.toml"),
    cursor: p.join(home, ".cursor", "mcp.json"),
    vscode: p.join(vscodeUserDirectory, "mcp.json"),
  };
}
