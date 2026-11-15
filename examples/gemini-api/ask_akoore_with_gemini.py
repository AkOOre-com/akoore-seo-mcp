"""Ask Gemini a question about your website, with AkOOre connected through an MCP session.

The Gemini SDK accepts an open MCP client session as a tool: it lists AkOOre's tools and
calls them while the model answers (automatic function calling).

    pip install google-genai mcp
    export GEMINI_API_KEY=...
    export AKOORE_MCP_TOKEN=...
    python ask_akoore_with_gemini.py "On example.com, what are my three quickest wins?"

Set GEMINI_MODEL to choose the model.
"""

import asyncio
import os
import sys

from google import genai
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

QUESTION = " ".join(sys.argv[1:]) or "On example.com, what should I fix first, and why?"
AKOORE_HEADERS = {"Authorization": f"Bearer {os.environ['AKOORE_MCP_TOKEN']}"}


async def main():
    client = genai.Client()
    async with streamablehttp_client("https://akoore.com/mcp/", headers=AKOORE_HEADERS) as (
        read_stream,
        write_stream,
        _,
    ):
        async with ClientSession(read_stream, write_stream) as session:
            await session.initialize()
            response = await client.aio.models.generate_content(
                model=os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"),
                contents=QUESTION,
                config=genai.types.GenerateContentConfig(tools=[session]),
            )
            print(response.text)


asyncio.run(main())
