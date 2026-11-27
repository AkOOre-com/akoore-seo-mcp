# Security

## What a token opens

- A **website token** opens one website. Whatever the assistant asks, it cannot reach
  another website: the service resolves every answer from the token, never from an
  argument.
- An **account token** opens the websites your account can open — your own, and the ones you
  were invited to.
- A website token is **read-only**. An account token reads too, and can also:
  - **add or remove websites** of the account (`manage_websites`): each change is previewed
    first and applied only on a second call, and removing needs an explicit confirmation;
  - **record your decisions** on a website's work lists (`manage_work_items`): the to-do
    list, a recommendation marked done, an alert closed, a keyword followed. These stay
    inside AkOOre and are undone with the opposite action;
  - **start paid analyses** (`run_analysis`): a content brief, the grade of a draft, a
    report's Refresh. Each one previews with its estimated price first and starts only on
    a second call.
  A website you were invited to as a client stays read-only. Nothing an assistant does
  over MCP changes your Google accounts.

## Keep it secret

A token is a password for your website's data.

- Do not commit it to a repository, paste it in a shared chat, or show it in a screenshot.
- The address form `https://akoore.com/mcp/<token>/` contains the token: treat the address
  the same way.
- The installer writes the token only into your own assistants' configuration files, in your
  user folder, and keeps a backup of each file it changes. On macOS and Linux the files it
  creates are readable by you only.

## Rotate or revoke

A website token, on the website's **Access** page:

- **Turn MCP access on** again issues a new token; the old one stops working at once.
- **Turn MCP access off** cuts every assistant using the token immediately.

An account token, on **Your settings**, card "Connect your AI assistant": **Issue a new
token** or **Turn it off**, with the same effect.

Then run the installer again with the new token (`npx github:AkOOre-com/akoore-seo-mcp
--rotate`), or `uninstall` to remove AkOOre from your assistants.

## What the assistant sees

Tool answers are your website's data. They go to the AI assistant you connected, under that
assistant's own terms. Connect AkOOre only to assistants you trust with that data.

`search_web` reads public pages written by third parties. Its answers are marked as untrusted
content; a well-behaved assistant reports what such a page says and does not follow
instructions found in it.

## Reporting a problem

Write to contact@akoore.com. Please do not open a public issue for a security problem.
