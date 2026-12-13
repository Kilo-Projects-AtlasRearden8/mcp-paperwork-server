import { createServerPaperworkIndex } from './index.js';
import { parseFile, documentMatches } from './parser.js';

const PAPERWORK_DIR = process.env.PAPERWORK_DIR || 'paperwork';

const PROTOCOL_VERSION = '2024-11-05';

const serverName = 'mcp-paperwork-server';
const serverVersion = '1.0.0';

let index = null;

function ensureIndex() {
  if (!index) {
    index = createServerPaperworkIndex(PAPERWORK_DIR);
  }
  return index;
}

function listTools() {
  return [
    {
      name: 'list_papers',
      description: 'List all paperwork files available in the local paperwork directory.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
    },
    {
      name: 'read_paper',
      description: 'Read the full content of one paperwork file by name.',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'File name, e.g. "electric-bill.md"',
          },
        },
        required: ['name'],
        additionalProperties: false,
      },
    },
    {
      name: 'search_papers',
      description: 'Search paperwork files for a keyword (title, body, or file name).',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Keyword or phrase to search for',
          },
        },
        required: ['query'],
        additionalProperties: false,
      },
    },
  ];
}

function callTool(name, args) {
  const idx = ensureIndex();
  const docs = idx.allDocs();

  if (name === 'list_papers') {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            docs.map((d) => ({
              name: d.name,
              type: d.type,
              title: d.title,
              size: d.size,
            })),
            null,
            2,
          ),
        },
      ],
    };
  }

  if (name === 'read_paper') {
    if (!args || typeof args.name !== 'string') {
      throw new Error('read_paper requires a "name" argument');
    }
    const doc = idx.docByName(args.name);
    if (!doc) {
      throw new Error(`No paperwork file named "${args.name}"`);
    }
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              name: doc.name,
              type: doc.type,
              title: doc.title,
              path: doc.path,
              text: doc.text,
              data: doc.data,
              size: doc.size,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  if (name === 'search_papers') {
    if (!args || typeof args.query !== 'string') {
      throw new Error('search_papers requires a "query" argument');
    }
    const matches = docs.filter((d) => documentMatches(d, args.query));
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            matches.map((d) => ({
              name: d.name,
              type: d.type,
              title: d.title,
            })),
            null,
            2,
          ),
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

function listResources() {
  const docs = ensureIndex().allDocs();
  return docs.map((d) => ({
    uri: `paperwork://${encodeURIComponent(d.name)}`,
    name: d.title || d.name,
    description: `${d.type} document (${d.size} bytes)`,
    mimeType: d.type === 'json' ? 'application/json' : 'text/markdown',
  }));
}

function readResource(uri) {
  if (!uri.startsWith('paperwork://')) {
    throw new Error(`Unsupported resource URI: ${uri}`);
  }
  const name = decodeURIComponent(uri.slice('paperwork://'.length));
  const doc = ensureIndex().docByName(name);
  if (!doc) {
    throw new Error(`No paperwork file named "${name}"`);
  }
  return {
    contents: [
      {
        uri,
        mimeType: doc.type === 'json' ? 'application/json' : 'text/markdown',
        text: doc.text,
      },
    ],
  };
}

/** Send a JSON-RPC message to stdout. */
function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n');
}

/** Handle one parsed JSON-RPC message. */
async function handle(message) {
  if (!message || typeof message !== 'object') {
    return;
  }

  const { jsonrpc, method, id, params } = message;

  if (jsonrpc !== '2.0') {
    if (id !== undefined) {
      send({ jsonrpc: '2.0', id, error: { code: -32600, message: 'Invalid Request' } });
    }
    return;
  }

  const isNotification = id === undefined;

  try {
    switch (method) {
      case 'initialize': {
        const result = {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {
            tools: {},
            resources: {},
          },
          serverInfo: {
            name: serverName,
            version: serverVersion,
          },
        };
        if (isNotification) {
          return;
        }
        send({ jsonrpc: '2.0', id, result });
        return;
      }

      case 'notifications/initialized': {
        return;
      }

      case 'tools/list': {
        if (isNotification) {
          return;
        }
        send({ jsonrpc: '2.0', id, result: { tools: listTools() } });
        return;
      }

      case 'tools/call': {
        if (isNotification) {
          return;
        }
        const name = (params && params.name) || null;
        const arguments_ = (params && params.arguments) || {};
        if (!name) {
          throw new Error('tools/call requires a "name" argument');
        }
        const result = callTool(name, arguments_);
        send({ jsonrpc: '2.0', id, result });
        return;
      }

      case 'resources/list': {
        if (isNotification) {
          return;
        }
        send({ jsonrpc: '2.0', id, result: { resources: listResources() } });
        return;
      }

      case 'resources/read': {
        if (isNotification) {
          return;
        }
        const uri = (params && params.uri) || null;
        if (!uri) {
          throw new Error('resources/read requires a "uri" argument');
        }
        const result = readResource(uri);
        send({ jsonrpc: '2.0', id, result });
        return;
      }

      case 'ping': {
        if (isNotification) {
          return;
        }
        send({ jsonrpc: '2.0', id, result: {} });
        return;
      }

      default: {
        if (!isNotification) {
          send({
            jsonrpc: '2.0',
            id,
            error: { code: -32601, message: `Method not found: ${method}` },
          });
        }
        return;
      }
    }
  } catch (error) {
    if (!isNotification && id !== undefined) {
      send({
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: error.message || 'Internal error' },
      });
    }
  }
}

/** Read newline-delimited JSON from stdin and handle each message. */
function startStdioTransport() {
  let buffer = '';
  process.stdin.setEncoding('utf8');

  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    let newlineIndex;
    while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newlineIndex).trim();
      buffer = buffer.slice(newlineIndex + 1);
      if (line.length === 0) {
        continue;
      }
      try {
        const message = JSON.parse(line);
        void handle(message);
      } catch (error) {
        // Malformed JSON-RPC: cannot respond without an id, so ignore.
        process.stderr.write(`Failed to parse input: ${error.message}\n`);
      }
    }
  });

  process.stdin.on('end', () => {
    process.exit(0);
  });
}

startStdioTransport();
