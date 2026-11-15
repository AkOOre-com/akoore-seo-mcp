# Raw JSON-RPC

AkOOre's MCP service is plain JSON-RPC 2.0 over HTTPS: one `POST`, one answer. These scripts
need nothing but `curl` (or PowerShell).

```bash
export AKOORE_MCP_TOKEN=<your token>
./list-tools.sh
./call-a-tool.sh example.com get_quick_wins '{"area":"seo"}'
```

```powershell
$env:AKOORE_MCP_TOKEN = "<your token>"
./list-tools.ps1
./call-a-tool.ps1 -Website example.com -Tool get_quick_wins -Arguments '{"area":"seo"}'
```

## The messages

| Method | Answers |
|---|---|
| `initialize` | protocol version and server name (optional: the service needs no handshake) |
| `tools/list` | every tool with its description and input schema |
| `tools/call` | `{content: [{type: "text", text}], structuredContent, isError}` |
| `ping` | `{}` |

A tool that cannot answer (nothing collected yet, no linked account) still returns HTTP 200,
with `isError: true` and a JSON message saying why. Errors in the request itself use the
JSON-RPC codes `-32700` (unreadable body), `-32601` (unknown method) and `-32602` (unknown
tool, bad or missing `website`). A missing or wrong token is HTTP `401`.
