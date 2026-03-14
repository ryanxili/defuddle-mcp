# defuddle-mcp

[![npm version](https://img.shields.io/npm/v/defuddle-mcp.svg)](https://www.npmjs.com/package/defuddle-mcp)
[![npm downloads](https://img.shields.io/npm/dm/defuddle-mcp.svg)](https://www.npmjs.com/package/defuddle-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server that extracts clean article content from web pages, removing clutter like ads, sidebars, and navigation elements.

## Features

- 🧹 **Clean Content Extraction** - Removes ads, sidebars, and other distractions
- 📝 **Markdown Output** - Returns content in clean Markdown format with frontmatter
- 🚀 **Zero Dependencies** - Built with Node.js built-ins only
- ⚡ **Fast & Lightweight** - Minimal overhead, quick startup

## Requirements

- Node.js >= 18 (for built-in `fetch` support)

## Installation

### Install from npm

```bash
npm install -g defuddle-mcp
```

### Install from source

```bash
git clone https://github.com/defuddle/defuddle-mcp.git
cd defuddle-mcp
npm install -g .
```

## Usage

### As a Global CLI Tool

```bash
defuddle-mcp
```

### With MCP Host (e.g., Claude Desktop)

Add to your MCP configuration:

```json
{
  "mcpServers": {
    "defuddle": {
      "command": "npx",
      "args": ["-y", "defuddle-mcp"]
    }
  }
}
```

Or with global install:

```json
{
  "mcpServers": {
    "defuddle": {
      "command": "defuddle-mcp"
    }
  }
}
```

### Programmatically

```bash
node index.js
```

The server runs on stdio and communicates via JSON-RPC 2.0.

## Tool: defuddle

Extract clean article content from a web page.

| Property | Type | Description |
|----------|------|-------------|
| `url` | string | The URL of the web page to extract content from (required) |

### Example Request

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "defuddle",
    "arguments": {
      "url": "https://example.com/article"
    }
  }
}
```

### Example Response

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "---\ntitle: Example Article\nsource: https://example.com/article\nlanguage: en\nword_count: 1234\n---\n\n# Article Content\n\n..."
      }
    ]
  }
}
```

## Testing

Run the test suite:

```bash
npm test
```

This tests:
- `initialize` - Protocol handshake
- `tools/list` - Tool discovery
- `tools/call` - Tool execution

## API Reference

### Methods

| Method | Description |
|--------|-------------|
| `initialize` | Initialize the MCP session |
| `tools/list` | List available tools |
| `tools/call` | Call a specific tool |

### Error Codes

| Code | Message | Description |
|------|---------|-------------|
| -32700 | Parse error | Invalid JSON received |
| -32601 | Method not found | Requested method does not exist |

## License

MIT © [Defuddle](https://github.com/defuddle)

## Related

- [Model Context Protocol](https://modelcontextprotocol.io/) - MCP specification
- [defuddle.md](https://defuddle.md/) - Content extraction API used by this server
