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

Two kinds, both on [akoore.com](https://akoore.com):

- **All your websites**: **Your settings** → card **"Connect your AI assistant"** → **Turn it
  on**. The assistant can also add and remove your websites (after a preview).
- **One website, read-only**: open the website → **Access** → card **"MCP access"** → **Turn
  MCP access on**. Good for handing one site to an agency.

Treat a token like a password.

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

To make your assistant work like an SEO consultant with AkOOre, paste the instructions block of
[docs/seo-playbooks.md](docs/seo-playbooks.md) into its standing instructions; the same page
lists, for each SEO job, which tools to call and in which order.

## What your assistant can read

Your reports and their history, every section and recommendation; your pages, keywords,
competitors and links; your connected Google data (Search Console, Analytics, Google Ads);
and every table AkOOre stores for your website. With an account token it can also list, add
and remove your websites. The full list: [docs/tools.md](docs/tools.md).

## Skills

AkOOre also sends your assistant its **skills**: about fifty short guides, one per SEO or GEO
job (diagnose a page, analyse a competitor, decide what to do next...), each telling it which
tools to call and how to read the answer. An assistant that supports skills over MCP receives
them with the connection and loads one only when your question needs it. Nothing to install,
and they stay up to date. In Claude Code (2.1.331 or later) you can also call one yourself:
`/akoore:prioritize-next-actions`. Details: [docs/faq.md](docs/faq.md#what-are-the-akoore-skills).

For an assistant without skills support, [docs/seo-playbooks.md](docs/seo-playbooks.md) does
the same job by hand.

## Attach a report yourself

Besides the tools your assistant calls on its own, AkOOre publishes addresses you can attach
to a conversation yourself, in an assistant that supports MCP resources (an @-mention in
Claude Code, for instance):

| Address | What it holds |
|---|---|
| `akoore://example.com/report/seo` | a report's overview |
| `akoore://example.com/report/seo/visibility` | one section of a report |
| `akoore://example.com/table/ranked_keywords` | the first rows of a stored table |
| `akoore://example.com/todo` | your ToDo list |

Your assistant suggests your websites and the report and table names as you type. Each one
answers exactly as the matching tool does. Details: [docs/faq.md](docs/faq.md#what-are-the-akoore-addresses).

## Build with it

Call AkOOre from your own code through the model APIs:

| | |
|---|---|
| Raw JSON-RPC (curl, PowerShell) | [examples/curl](examples/curl) |
| Anthropic Messages API | [examples/anthropic-api](examples/anthropic-api) |
| OpenAI Responses API | [examples/openai-api](examples/openai-api) |
| Google Gemini API | [examples/gemini-api](examples/gemini-api) |

## Security

Read [docs/security.md](docs/security.md). In short: a website token opens one website,
read-only; an account token opens the websites of one account, can add or remove them,
record your decisions on their work lists and start paid analyses, the priced ones always
after a preview. Issuing a new token or turning access off cuts the old one at once.

## Help

[docs/faq.md](docs/faq.md) · contact@akoore.com ·
[issues](https://github.com/AkOOre-com/akoore-seo-mcp/issues)

## License

MIT — see [LICENSE](LICENSE). This license covers this repository (documentation, examples,
installer). The AkOOre service is governed by the terms at akoore.com.
