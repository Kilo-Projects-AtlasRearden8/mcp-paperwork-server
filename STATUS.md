# STATUS

## What was built

`mcp-paperwork-server` — a local-first Model Context Protocol (MCP) server that exposes personal paperwork (bills, IDs, warranties, policies) as context for AI assistants. It reads Markdown (`.md`, `.markdown`) and JSON (`.json`) files from a local `paperwork/` directory and serves them over stdio as MCP tools and resources.

No API keys, no cloud uploads, no subscription, works offline. Built by Asdale Dynamics, LLC.

## Files

```
mcp-paperwork-server/
├── LICENSE                       # MIT, Copyright (c) 2026 Asdale Dynamics, LLC
├── README.md                     # usage + copy-paste commands + Asdale Dynamics credit
├── STATUS.md                     # this file
├── idea.md                       # idea validation (VERDICT: BUILD)
├── package.json                  # npm test / npm start
├── .gitignore
├── paperwork/                    # local paperwork files (samples are fictitious)
│   ├── electric-bill.md          # sample
│   ├── car-insurance-policy.md   # sample
│   ├── laptop-warranty.json      # sample
│   ├── passport-info.md          # sample
│   ├── broken.json               # test fixture: invalid JSON
│   └── notes.txt                 # test fixture: unsupported type (skipped)
├── src/
│   ├── parser.js                 # Markdown + JSON parsing, document matching
│   ├── index.js                  # in-memory file index
│   └── server.js                 # MCP stdio server (tools + resources)
└── test/
    └── parser.test.js            # tests for file parsing (node --test)
```

## How to run it

```bash
# 1. Install Node.js (v20+), then:
cd mcp-paperwork-server

# 2. Add your Markdown/JSON paperwork to the paperwork/ folder

# 3. Run the server
npm start

# 4. Run the tests
npm test
```

The server speaks MCP over stdio. Connect an MCP client (e.g. Claude Desktop) with:

```json
{
  "mcpServers": {
    "paperwork": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-paperwork-server/src/server.js"],
      "env": {
        "PAPERWORK_DIR": "/absolute/path/to/mcp-paperwork-server/paperwork"
      }
    }
  }
}
```

## Verification results

- `npm test` (node --test): 6 tests, 6 pass, 0 fail — covers Markdown parsing, JSON parsing, title extraction, path/size/mtimeMs exposure, keyword matching, unsupported file types, invalid JSON.
- End-to-end MCP conversation verified over stdio: `initialize`, `tools/list`, `list_papers`, `search_papers`, `read_paper`, `resources/list`, `resources/read` all return correct results.
- Invalid JSON (`broken.json`) and unsupported types (`notes.txt`) are skipped gracefully with a stderr notice; they do not crash the server.

## Known gaps

- The paperwork directory is indexed once at server start; `refresh()` exists but is not exposed as a tool (manual restart picks up new/changed files).
- No file watching or auto-reload.
- Search is simple case-insensitive substring matching (no regex, no field-weighted ranking).
- Markdown-to-text conversion is basic; tables and complex layouts may not convert perfectly.
- Sample files in `paperwork/` contain fictitious data; replace them with your own paperwork before real use.
- No automated client-installer; MCP client configuration must be added manually.
