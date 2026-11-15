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
