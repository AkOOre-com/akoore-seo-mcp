#!/usr/bin/env sh
# Call one AkOOre tool.
# Usage: AKOORE_MCP_TOKEN=<token> ./call-a-tool.sh <website> <tool> ['<json arguments>']
# Example: ./call-a-tool.sh example.com get_quick_wins '{"area":"seo"}'
set -eu
: "${AKOORE_MCP_TOKEN:?Set AKOORE_MCP_TOKEN to your AkOOre MCP token}"
ENDPOINT="${AKOORE_MCP_ENDPOINT:-https://akoore.com/mcp/}"
WEBSITE="${1:?First argument: the website domain, e.g. example.com}"
TOOL="${2:?Second argument: the tool name, e.g. get_quick_wins}"
ARGUMENTS="${3:-}"

# Add the required "website" argument to the tool's own arguments (a JSON object).
if [ -z "$ARGUMENTS" ] || [ "$ARGUMENTS" = "{}" ]; then
  ALL_ARGUMENTS='{"website":"'"$WEBSITE"'"}'
else
  ALL_ARGUMENTS='{"website":"'"$WEBSITE"'",'"${ARGUMENTS#?}"
fi

curl -sS -X POST "$ENDPOINT" \
  -H "Authorization: Bearer $AKOORE_MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"$TOOL\",\"arguments\":$ALL_ARGUMENTS}}"
echo
