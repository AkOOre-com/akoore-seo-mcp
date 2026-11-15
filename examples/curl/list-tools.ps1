# List the AkOOre tools your token opens.
# Usage: $env:AKOORE_MCP_TOKEN = "<token>"; ./list-tools.ps1
if (-not $env:AKOORE_MCP_TOKEN) { throw "Set AKOORE_MCP_TOKEN to your AkOOre MCP token." }
$endpoint = if ($env:AKOORE_MCP_ENDPOINT) { $env:AKOORE_MCP_ENDPOINT } else { "https://akoore.com/mcp/" }

$answer = Invoke-RestMethod -Method Post -Uri $endpoint `
  -Headers @{ Authorization = "Bearer $($env:AKOORE_MCP_TOKEN)" } `
  -ContentType "application/json" `
  -Body '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

$answer.result.tools | Select-Object name, description | Format-Table -Wrap
