# AkOOre SEO MCP

Connect your AI assistant — Claude, ChatGPT, Gemini, Codex, Cursor, VS Code — to your
[AkOOre](https://akoore.com) websites, and ask about them in plain words wherever you
already work:

> *Which of my pages lost the most Google clicks this month, and why?*
> *What should I fix first on example.com?*
> *Who outranks me on my best-selling product, and what do they do that I do not?*

AkOOre speaks the [Model Context Protocol](https://modelcontextprotocol.io) (MCP). This
repository holds the **documentation**, **usage examples** and a small **installer** that
adds AkOOre to the assistants on your computer. The AkOOre service itself runs at
`https://akoore.com/mcp/`; nothing here needs to be hosted by you.

## 1. Get your token

1. Sign in to [akoore.com](https://akoore.com) and open your website.
2. Open **Access** → card **"MCP access"** → **Turn MCP access on**.
3. Copy the token. It opens that one website, read-only. Treat it like a password.

See [docs/getting-started.md](docs/getting-started.md) for the details (one token per
website, rotating a token, several websites).

## 2. Install

With [Node.js](https://nodejs.org) 18 or newer:

```bash
npx github:AkOOre-com/akoore-seo-mcp
```

The installer checks your token, finds the assistants installed on this computer, and adds
AkOOre to the ones you pick. It never touches your other MCP servers and keeps a backup of
every file it changes. Run it again with `uninstall` to remove AkOOre.

| Assistant | What the installer does |
|---|---|
| Claude Code | Runs `claude mcp add` for you (user scope) |
| Gemini CLI | Adds AkOOre to `~/.gemini/settings.json` |
| OpenAI Codex CLI | Adds AkOOre to `~/.codex/config.toml` |
| Cursor | Adds AkOOre to `~/.cursor/mcp.json` |
| VS Code | Adds AkOOre to your user `mcp.json` |
| claude.ai / Claude Desktop | Gives you the connector address and opens the connector settings |
| ChatGPT | Gives you the connector address and opens the settings |

Prefer to do it by hand? Every assistant has its own page in
[docs/clients.md](docs/clients.md).

## 3. Ask

Every AkOOre tool takes a `website` argument, so name your site in the question:

> *On example.com, what are my three quickest wins this week?*

More questions to try: [examples/prompts.md](examples/prompts.md).

## What your assistant can read

Your reports and their history, every section and recommendation; your pages, keywords,
competitors and links; your connected Google data (Search Console, Analytics, Google Ads);
and every table AkOOre stores for your website. The full list:
[docs/tools.md](docs/tools.md).

## Build with it

Call AkOOre from your own code through the model APIs:

| | |
|---|---|
| Raw JSON-RPC (curl, PowerShell) | [examples/curl](examples/curl) |
| Anthropic Messages API | [examples/anthropic-api](examples/anthropic-api) |
| OpenAI Responses API | [examples/openai-api](examples/openai-api) |
| Google Gemini API | [examples/gemini-api](examples/gemini-api) |

## Security

Read [docs/security.md](docs/security.md). In short: a token opens one website (or, for an
account token, the websites of one account), it is read-only, and turning MCP access off —
or on again — replaces it at once.

## Help

[docs/faq.md](docs/faq.md) · contact@akoore.com ·
[issues](https://github.com/AkOOre-com/akoore-seo-mcp/issues)

## License

MIT — see [LICENSE](LICENSE). This license covers this repository (documentation, examples,
installer). The AkOOre service is governed by the terms at akoore.com.
