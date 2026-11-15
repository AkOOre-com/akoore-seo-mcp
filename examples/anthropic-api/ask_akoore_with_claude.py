"""Ask Claude a question about your website, with AkOOre connected as an MCP server.

The Messages API calls AkOOre's MCP service itself (the MCP connector): your code sends
one request and gets Claude's answer, the tool calls happen on Anthropic's side.

    pip install anthropic
    export ANTHROPIC_API_KEY=...        # or `ant auth login`
    export AKOORE_MCP_TOKEN=...
    python ask_akoore_with_claude.py "On example.com, what are my three quickest wins?"
"""

import os
import sys

import anthropic

QUESTION = " ".join(sys.argv[1:]) or "On example.com, what should I fix first, and why?"

client = anthropic.Anthropic()

response = client.beta.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    betas=[
        "mcp-client-2025-11-20",
        # If the model declines a request, the API retries it on a fallback model.
        "server-side-fallback-2026-07-01",
    ],
    fallbacks="default",
    mcp_servers=[
        {
            "type": "url",
            "url": "https://akoore.com/mcp/",
            "name": "akoore",
            "authorization_token": os.environ["AKOORE_MCP_TOKEN"],
        }
    ],
    tools=[{"type": "mcp_toolset", "mcp_server_name": "akoore"}],
    messages=[{"role": "user", "content": QUESTION}],
)

if response.stop_reason == "refusal":
    sys.exit("The request was declined.")

for block in response.content:
    if block.type == "mcp_tool_use":
        print(f"[AkOOre tool: {block.name}]", file=sys.stderr)
    elif block.type == "text":
        print(block.text)
