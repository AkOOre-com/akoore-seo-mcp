// Ask Claude a question about your website, with AkOOre connected as an MCP server.
//
//   npm install @anthropic-ai/sdk
//   export ANTHROPIC_API_KEY=...        # or `ant auth login`
//   export AKOORE_MCP_TOKEN=...
//   npx tsx ask-akoore-with-claude.ts "On example.com, what are my three quickest wins?"

import Anthropic from "@anthropic-ai/sdk";

const question =
  process.argv.slice(2).join(" ") || "On example.com, what should I fix first, and why?";

const client = new Anthropic();

const response = await client.beta.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  betas: [
    "mcp-client-2025-11-20",
    // If the model declines a request, the API retries it on a fallback model.
    "server-side-fallback-2026-07-01",
  ],
  fallbacks: "default",
  mcp_servers: [
    {
      type: "url",
      url: "https://akoore.com/mcp/",
      name: "akoore",
      authorization_token: process.env.AKOORE_MCP_TOKEN,
    },
  ],
  tools: [{ type: "mcp_toolset", mcp_server_name: "akoore" }],
  messages: [{ role: "user", content: question }],
});

if (response.stop_reason === "refusal") {
  console.error("The request was declined.");
  process.exit(1);
}

for (const block of response.content) {
  if (block.type === "mcp_tool_use") console.error(`[AkOOre tool: ${block.name}]`);
  else if (block.type === "text") console.log(block.text);
}
