# Getting started

## The address

```
https://akoore.com/mcp/
```

Streamable HTTP, JSON responses (MCP revision 2025-06-18). One `POST` carries one JSON-RPC
message; there is no session to open and no streaming channel to keep alive. A `GET` on the
address answers `405` with a short description of the service — that is expected.

## Your token

Every request carries a token:

```
Authorization: Bearer <your token>
```

### A website token — one website

1. Sign in to [akoore.com](https://akoore.com) and open the website.
2. Open **Access**, find the card **"MCP access"**, click **Turn MCP access on**.
3. Copy the token shown in step 1 of the card.

Rules worth knowing:

- **One token per website.** You can give an agency the token of one site without opening
  the others.
- **Turning access on always issues a new token**, so the same button rotates a token you
  think has leaked. The old one stops working at once.
- **Turning access off** cuts every assistant using the token immediately.
- Only the **owner** of the website can issue a token. People invited to the website see
  whether access is on, not the token.

### An account token — all your websites

An account token opens every website your account can open — your own and the ones you were
invited to — with one connection instead of one per site. It also lets the assistant list,
add and remove your websites (`manage_websites`).

1. Sign in to [akoore.com](https://akoore.com) and open **Your settings** (the account menu,
   top right).
2. In the card **"Connect your AI assistant"**, click **Turn it on and get a token**.
3. Copy the token. It starts with `akoore_account_`.

**Issue a new token** replaces it (the old one stops working at once); **Turn it off** cuts
every assistant using it.

## The `website` argument

Every tool takes a required `website` argument — the domain the question is about, for
example `"example.com"`. Spelling is forgiving (`https://www.Example.com/pricing` is
understood as `example.com`); identity is strict: a website token answers only for its own
site, and says which one if you ask about another.

You never type this argument yourself. Name the site in your question and the assistant
fills it in:

> *On example.com, which pages should I improve first?*

## The token inside the address

Some assistants (claude.ai, ChatGPT) let you add a connector by address only, with no field
for a header. For those, put the token in the address:

```
https://akoore.com/mcp/<your token>/
```

and choose **no authentication**. The address is then as secret as the token itself: do not
paste it in a shared document or a screenshot.

## Check that it works

```bash
curl -s -X POST https://akoore.com/mcp/ \
  -H "Authorization: Bearer <your token>" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

A list of tools means the token works. `401` means the token is wrong, or MCP access was
turned off (or on again, which replaced it).

## Next

- Add AkOOre to your assistant: run the [installer](../README.md#2-install), or follow
  [clients.md](clients.md).
- See what you can ask: [tools.md](tools.md), [../examples/prompts.md](../examples/prompts.md).
- Teach your assistant the method: [seo-playbooks.md](seo-playbooks.md).
