"""Ask an OpenAI model a question about your website, with AkOOre as a remote MCP tool.

The Responses API calls AkOOre's MCP service itself: one request, one answer.

    pip install openai
    export OPENAI_API_KEY=...
    export AKOORE_MCP_TOKEN=...
    python ask_akoore_with_openai.py "On example.com, what are my three quickest wins?"

Set OPENAI_MODEL to choose the model.
"""

import os
import sys

from openai import OpenAI

QUESTION = " ".join(sys.argv[1:]) or "On example.com, what should I fix first, and why?"

client = OpenAI()

response = client.responses.create(
    model=os.environ.get("OPENAI_MODEL", "gpt-5"),
    tools=[
        {
            "type": "mcp",
            "server_label": "akoore",
            "server_url": "https://akoore.com/mcp/",
            "headers": {"Authorization": f"Bearer {os.environ['AKOORE_MCP_TOKEN']}"},
            # Every AkOOre tool reads; nothing to approve.
            "require_approval": "never",
        }
    ],
    input=QUESTION,
)

print(response.output_text)
