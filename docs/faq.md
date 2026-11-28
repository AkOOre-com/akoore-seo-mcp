# FAQ

### Does it cost anything?

Connecting is free. Each answer an assistant gets from AkOOre counts as one request on your
AkOOre account, like a question asked to AkBot on akoore.com. Your AI assistant's own
subscription or API usage is billed by its provider.

### The assistant says it has no AkOOre tools.

- Check the connector is turned on in that conversation (claude.ai, ChatGPT: the tools menu).
- Restart the assistant after the installer ran; most read their configuration at start-up.
- Run the [check in getting-started.md](getting-started.md#check-that-it-works). A `401`
  means the token no longer works: MCP access was turned off, or turned on again (which
  issues a new token).

### It answers about the wrong website, or refuses my website.

Name the domain in the question ("on example.com, …"). A website token opens one site only;
the error message names the site it opens.

### Some tools are missing.

A tool appears only when there is something behind it. The Google Ads tools need a linked
Google Ads account; `google_platform` reports which Google sources are connected and why the
others are not.

### What are the AkOOre skills?

Short guides the server publishes next to its tools (the MCP Skills extension,
`io.modelcontextprotocol/skills`): for each SEO or GEO job, which tools to call, in which
order, and how to read what comes back. They are the guides AkOOre's own assistant works
from. Your assistant sees their names and descriptions when it connects and reads one only
when a question needs it.

- **Which assistants?** Those that support skills over MCP. In Claude and Claude Code this is
  a beta: on by default on the Pro, Max and Ultra plans, and on a Team plan once an admin
  turns it on. Claude Code needs version 2.1.331 or later. Other assistants keep working
  with the tools alone.
- **Which skills do I get?** Only those whose tools your token can call, so a skill about
  Google Ads appears once a Google Ads account is linked.
- **Approval.** Your assistant may ask you to allow a skill the first time it loads one, and
  again when AkOOre updates it.
- **By hand.** A developer reads them with `skills/list` and `resources/read`
  (`skill://akoore/<name>/SKILL.md`).

### What are the `akoore://` addresses?

MCP resource templates: addresses for a website's reports, report sections, stored tables
and ToDo list, which you attach to a conversation yourself instead of waiting for the
assistant to call a tool.

- `akoore://{website}/report/{report}` and `akoore://{website}/report/{report}/{section}`
- `akoore://{website}/table/{table}`
- `akoore://{website}/todo`

Reading one is the same as calling the matching tool (`get_report`, `get_website_data`,
`get_action_todos`): same data, same access (a website token reads its own website, an
account token the websites of the account), and it counts as one assistant request. To
filter or sort a table, or to read the next rows, ask for the tool instead. The two reports
that are one row of a list (`fight`, `content_brief`) have no address.

A developer lists them with `resources/templates/list`, reads one with `resources/read`, and
gets the website, report and table names from `completion/complete`. Whether and how an
assistant shows them depends on the assistant; all of them keep working with the tools alone.

### Can the assistant change my website or my ads?

Your ads: no — campaign changes are made in the AkBot chat on akoore.com, where each one is
previewed and confirmed. Your websites: with an account token, the assistant can add or remove
websites of your account (`manage_websites`), after showing you a preview and only when you
agree. Everything else reads.

### I manage many websites.

Use an account token (Your settings > "Connect your AI assistant"): one connection for all
the websites of your account, the `website` argument choosing the site.

### Does the Gemini app support it?

The consumer Gemini app does not take custom MCP servers at the time of writing. Gemini CLI
and the Gemini API do — see [clients.md](clients.md#gemini-cli) and
[examples/gemini-api](../examples/gemini-api).

### Where is the server's source code?

The AkOOre service is not open source. This repository holds what you need to connect to it:
documentation, examples and the installer, under the MIT license.
