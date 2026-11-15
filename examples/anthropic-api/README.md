# Claude (Anthropic Messages API)

The Messages API's **MCP connector** lets Claude call AkOOre directly: you declare the server
in `mcp_servers`, enable its tools with an `mcp_toolset` entry, and the API runs the tool
calls for you. No MCP client code on your side.

| File | Language |
|---|---|
| [ask_akoore_with_claude.py](ask_akoore_with_claude.py) | Python (`pip install anthropic`) |
| [ask-akoore-with-claude.ts](ask-akoore-with-claude.ts) | TypeScript (`npm install @anthropic-ai/sdk`) |

Both need `ANTHROPIC_API_KEY` (or an `ant auth login` profile) and `AKOORE_MCP_TOKEN`.

The token travels as `authorization_token` and is sent by Anthropic's servers to AkOOre as
`Authorization: Bearer <token>`. The examples also enable the server-side refusal fallback,
so a declined request is retried on another model inside the same call.

Reference: the MCP connector page of the [Claude API documentation](https://platform.claude.com/docs).
