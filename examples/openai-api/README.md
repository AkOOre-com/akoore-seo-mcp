# OpenAI (Responses API)

The Responses API accepts a **remote MCP server** as a tool: OpenAI's servers list AkOOre's
tools and call them while the model answers.

[ask_akoore_with_openai.py](ask_akoore_with_openai.py) — `pip install openai`, then set
`OPENAI_API_KEY` and `AKOORE_MCP_TOKEN`. `OPENAI_MODEL` picks the model.

`require_approval: "never"` is safe here because every AkOOre tool is read-only. Leave it at
its default if you prefer to approve each call.

Reference: the remote MCP guide of the [OpenAI platform documentation](https://platform.openai.com/docs).
