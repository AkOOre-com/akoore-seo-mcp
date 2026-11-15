# Connect your assistant

The [installer](../README.md#2-install) does all of this for you. This page is for doing it
by hand, or for checking what the installer wrote.

In every example, replace `<TOKEN>` with your token ([getting-started.md](getting-started.md)).
The server is always named `akoore`.

Assistants change their settings screens often. If a step below no longer matches what you
see, the address and the header are what matter — please
[open an issue](https://github.com/AkOOre-com/akoore-seo-mcp/issues) so we can update it.

- [Claude Code](#claude-code)
- [claude.ai and Claude Desktop](#claudeai-and-claude-desktop)
- [ChatGPT](#chatgpt)
- [OpenAI Codex CLI](#openai-codex-cli)
- [Gemini CLI](#gemini-cli)
- [Cursor](#cursor)
- [VS Code](#vs-code)
- [Any other MCP client](#any-other-mcp-client)

---

## Claude Code

```bash
claude mcp add --transport http --scope user akoore https://akoore.com/mcp/ --header "Authorization: Bearer <TOKEN>"
```

`--scope user` makes AkOOre available in every project. Check it with `/mcp` inside Claude
Code. Remove it with:

```bash
claude mcp remove akoore --scope user
```

## claude.ai and Claude Desktop

Both use the connectors of your Claude account, so adding AkOOre once covers both.

1. Open **Settings → Connectors** ([claude.ai/customize/connectors](https://claude.ai/customize/connectors)).
2. **Add custom connector**.
3. Name: `AkOOre`. Address: `https://akoore.com/mcp/<TOKEN>/` (the token inside the address,
   because this screen has no header field). Leave authentication empty.
4. In a conversation, turn the AkOOre connector on from the tools menu.

On Team and Enterprise plans an owner may need to allow custom connectors first.

## ChatGPT

Custom MCP connectors are available where your plan offers ChatGPT's **developer mode**.

1. **Settings → Apps & Connectors → Advanced settings** → turn on **Developer mode**.
2. Back in **Apps & Connectors**, **Create** a connector.
3. Name: `AkOOre`. Address: `https://akoore.com/mcp/<TOKEN>/`. Authentication: **No
   authentication**.
4. In a conversation, pick AkOOre from the tools menu.

## OpenAI Codex CLI

Add to `~/.codex/config.toml` (or `%USERPROFILE%\.codex\config.toml` on Windows):

```toml
[mcp_servers.akoore]
url = "https://akoore.com/mcp/"
http_headers = { "Authorization" = "Bearer <TOKEN>" }
```

To keep the token out of the file, use an environment variable instead of `http_headers`:

```toml
[mcp_servers.akoore]
url = "https://akoore.com/mcp/"
bearer_token_env_var = "AKOORE_MCP_TOKEN"
```

## Gemini CLI

```bash
gemini mcp add --scope user --transport http --header "Authorization: Bearer <TOKEN>" akoore https://akoore.com/mcp/
```

Or add to `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "akoore": {
      "httpUrl": "https://akoore.com/mcp/",
      "headers": { "Authorization": "Bearer <TOKEN>" }
    }
  }
}
```

Note `httpUrl`, not `url`: in Gemini CLI `url` means the older SSE transport.

## Cursor

Add to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "akoore": {
      "url": "https://akoore.com/mcp/",
      "headers": { "Authorization": "Bearer <TOKEN>" }
    }
  }
}
```

Cursor also reads `"Bearer ${env:AKOORE_MCP_TOKEN}"` from an environment variable.

## VS Code

Run **MCP: Open User Configuration** from the command palette and add:

```json
{
  "inputs": [
    { "type": "promptString", "id": "akoore-token", "description": "AkOOre MCP token", "password": true }
  ],
  "servers": {
    "akoore": {
      "type": "http",
      "url": "https://akoore.com/mcp/",
      "headers": { "Authorization": "Bearer ${input:akoore-token}" }
    }
  }
}
```

VS Code asks for the token the first time the server starts and stores it securely. (The
installer writes the token directly instead, so nothing is asked.)

## Any other MCP client

| Setting | Value |
|---|---|
| Transport | Streamable HTTP (sometimes called "HTTP") |
| Address | `https://akoore.com/mcp/` |
| Header | `Authorization: Bearer <TOKEN>` |
| No header field? | Address `https://akoore.com/mcp/<TOKEN>/`, no authentication |

Or paste this paragraph to your assistant and let it configure itself:

> Add an MCP server named "akoore". Transport: streamable HTTP. URL:
> https://akoore.com/mcp/. Header: `Authorization: Bearer <TOKEN>`. Every tool of this
> server takes a required "website" argument: the domain my question is about.
