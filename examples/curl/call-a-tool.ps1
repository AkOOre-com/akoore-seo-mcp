# Call one AkOOre tool.
# Usage: $env:AKOORE_MCP_TOKEN = "<token>"
#        ./call-a-tool.ps1 -Website example.com -Tool get_quick_wins -Arguments '{"area":"seo"}'
param(
  [Parameter(Mandatory = $true)] [string] $Website,
  [Parameter(Mandatory = $true)] [string] $Tool,
  [string] $Arguments = "{}"
)
if (-not $env:AKOORE_MCP_TOKEN) { throw "Set AKOORE_MCP_TOKEN to your AkOOre MCP token." }
$endpoint = if ($env:AKOORE_MCP_ENDPOINT) { $env:AKOORE_MCP_ENDPOINT } else { "https://akoore.com/mcp/" }

$toolArguments = $Arguments | ConvertFrom-Json
$toolArguments | Add-Member -NotePropertyName website -NotePropertyValue $Website -Force

$body = @{
  jsonrpc = "2.0"; id = 1; method = "tools/call"
  params  = @{ name = $Tool; arguments = $toolArguments }
} | ConvertTo-Json -Depth 20

$answer = Invoke-RestMethod -Method Post -Uri $endpoint `
  -Headers @{ Authorization = "Bearer $($env:AKOORE_MCP_TOKEN)" } `
  -ContentType "application/json" -Body $body

if ($answer.error) { throw "$($answer.error.code): $($answer.error.message)" }
$answer.result.content[0].text
