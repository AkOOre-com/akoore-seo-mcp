#!/usr/bin/env sh
# List the AkOOre tools your token opens.
# Usage: AKOORE_MCP_TOKEN=<token> ./list-tools.sh
set -eu
: "${AKOORE_MCP_TOKEN:?Set AKOORE_MCP_TOKEN to your AkOOre MCP token}"
ENDPOINT="${AKOORE_MCP_ENDPOINT:-https://akoore.com/mcp/}"

curl -sS -X POST "$ENDPOINT" \
  -H "Authorization: Bearer $AKOORE_MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
echo
