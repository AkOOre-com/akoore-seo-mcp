# Google Gemini (Gemini API)

The `google-genai` SDK takes an open MCP client session as a tool. The example opens one to
AkOOre with the official `mcp` Python package, then lets Gemini call AkOOre's tools while it
answers.

[ask_akoore_with_gemini.py](ask_akoore_with_gemini.py) — `pip install google-genai mcp`, then
set `GEMINI_API_KEY` and `AKOORE_MCP_TOKEN`. `GEMINI_MODEL` picks the model.

Unlike the Anthropic and OpenAI examples, the MCP calls here leave from your own machine, so
your token never passes through the model provider.

Reference: the function calling / MCP page of the [Gemini API documentation](https://ai.google.dev/gemini-api/docs).
