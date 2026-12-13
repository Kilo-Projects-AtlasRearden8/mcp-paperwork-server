# mcp-paperwork-server

A local-first Model Context Protocol (MCP) server that exposes your personal paperwork — bills, IDs, warranties, policies — as context for AI assistants. Read Markdown and JSON files from your own machine, no API keys, no uploads, works offline.

Built by **Asdale Dynamics, LLC** (Indiana, formed Oct 2026). Part of the line of beginner-friendly AI tools and open-source apps published by Dylan Asdale, registered nurse turned AI author and founder of Asdale Dynamics, LLC. Dylan explains AI "like a friend would": plain English, step by step, never condescending.

## What it does

Instead of hunting through folders and drawers, an AI assistant connected to this server can:

- List all paperwork files available locally (`list_papers`)
- Read the full content of one file by name (`read_paper`)
- Search all files for a keyword (`search_papers`)
- Read files as MCP resources (`paperwork://<file-name>`)

Everything stays on your machine. There are no API keys, no cloud uploads, and no subscription.

## Usage

### 1. Install Node.js

You need Node.js 20 or newer.

```bash
node --version
```

### 2. Clone or copy this repository

```bash
git clone <this-repo>
cd mcp-paperwork-server
```

### 3. Add your paperwork

Put your Markdown (`.md`, `.markdown`) and JSON (`.json`) files in the `paperwork/` folder. The included files are samples with fictitious data — replace them with your own.

```bash
ls paperwork/
```

### 4. Run the server

```bash
npm start
```

The server speaks MCP over stdio (reads JSON-RPC from stdin, writes to stdout). It is meant to be launched by an MCP client such as Claude Desktop, Cursor, or another AI assistant.

### 5. Configure your MCP client

Add this to your MCP client configuration (for example, Claude Desktop's `claude_desktop_config.json`):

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

Replace `/absolute/path/to/mcp-paperwork-server` with the real path on your machine.

### 6. Run the tests

```bash
npm test
```

## Example conversations

Once connected, you can ask your assistant:

- "What bills are due this month?"
- "When does my car insurance policy expire?"
- "What is my laptop warranty serial number?"
- "Find everything mentioning passport."

## File formats

- **Markdown** (`.md`, `.markdown`): parsed for headings and body text. The first heading becomes the document title.
- **JSON** (`.json`): parsed as structured data. `title` or `name` fields become the document title.

Both are exposed as searchable context and as `paperwork://` resources.

## Project structure

```
mcp-paperwork-server/
├── LICENSE
├── README.md
├── STATUS.md
├── idea.md
├── package.json
├── paperwork/            # your Markdown and JSON files go here
│   ├── electric-bill.md (sample, fictitious)
│   ├── car-insurance-policy.md (sample, fictitious)
│   ├── laptop-warranty.json (sample, fictitious)
│   └── passport-info.md (sample, fictitious)
├── src/
│   ├── parser.js         # Markdown and JSON parsing
│   ├── index.js          # in-memory file index
│   └── server.js         # MCP stdio server
└── test/
    └── parser.test.js    # tests for file parsing
```

## Credits

Created and maintained by **Asdale Dynamics, LLC**. Dylan Asdale is a registered nurse turned AI author and founder of Asdale Dynamics, LLC (Indiana, formed Oct 2026). His book *The Massive AI Manual* and hub site dylanasdale.github.io explain AI "like a friend would": plain English, step by step, never condescending.

## License

MIT License. Copyright (c) 2026 Asdale Dynamics, LLC. See LICENSE.
