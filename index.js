#!/usr/bin/env node

/**
 * Defuddle MCP Server
 *
 * An MCP (Model Context Protocol) server that extracts clean article content
 * from web pages. Uses the defuddle.md API to remove ads, sidebars, and other
 * clutter, returning content in Markdown format.
 *
 * @see https://modelcontextprotocol.io/
 */

const readline = require('readline');

/**
 * Create readline interface to read MCP requests from stdin.
 * terminal: false enables stream mode for data processing instead of interactive terminal.
 */
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

/**
 * Handle each line of input (one JSON-RPC request).
 * MCP protocol is based on JSON-RPC 2.0, with one complete JSON object per line.
 */
rl.on('line', async (line) => {
  try {
    // Parse JSON-RPC request
    const request = JSON.parse(line.trim());

    // ==================== Handle initialize Request ====================
    // Client sends initialize first after connection to negotiate protocol version and capabilities
    if (request.method === 'initialize') {
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        result: {
          // MCP protocol version
          protocolVersion: '2026-03-14',
          // Server capabilities declaration
          capabilities: {
            tools: {
              // listChanged: true indicates support for tools/listChanged notifications
              listChanged: false
            }
          },
          // Server information
          serverInfo: {
            name: 'defuddle-mcp',
            version: '1.0.0'
          }
        }
      };
      console.log(JSON.stringify(response));
    }
    // ==================== Handle tools/list Request ====================
    // Client queries the list of tools provided by the server
    else if (request.method === 'tools/list') {
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        result: {
          tools: [
            {
              // Tool name
              name: 'defuddle',
              // Tool description
              description: 'Extract clean article content from a web page, removing clutter like ads and sidebars.',
              // Input parameter schema (JSON Schema)
              inputSchema: {
                type: 'object',
                properties: {
                  url: {
                    type: 'string',
                    description: 'The URL of the web page to extract content from.',
                  },
                },
                // Required parameters
                required: ['url'],
              },
            },
          ],
        },
      };
      console.log(JSON.stringify(response));
    }
    // ==================== Handle tools/call Request ====================
    // Client invokes a specified tool
    else if (request.method === 'tools/call') {
      const { name, arguments: args } = request.params;
      
      if (name === 'defuddle') {
        try {
          // Call defuddle.md API to extract clean content
          const response = await fetch(`https://defuddle.md/${encodeURIComponent(args.url)}`);
          if (!response.ok) {
            throw new Error(`Failed to fetch content: ${response.status} ${response.statusText}`);
          }
          // API returns Markdown format
          const markdown = await response.text();
          
          // Build success response
          const result = {
            jsonrpc: '2.0',
            id: request.id,
            result: {
              content: [
                {
                  type: 'text',
                  text: markdown,
                },
              ],
            },
          };
          console.log(JSON.stringify(result));
        } catch (error) {
          // Build error response (isError: true indicates tool execution failure)
          const result = {
            jsonrpc: '2.0',
            id: request.id,
            result: {
              content: [
                {
                  type: 'text',
                  text: `Error extracting content: ${error.message}`,
                },
              ],
              isError: true,
            },
          };
          console.log(JSON.stringify(result));
        }
      } else {
        // Tool not found, return method not found error
        const result = {
          jsonrpc: '2.0',
          id: request.id,
          error: {
            code: -32601,  // JSON-RPC 2.0 standard error code: Method not found
            message: 'Method not found',
          },
        };
        console.log(JSON.stringify(result));
      }
    }
    // ==================== Unknown Method ====================
    else {
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32601,
          message: 'Method not found',
        },
      };
      console.log(JSON.stringify(response));
    }
  } catch (error) {
    // ==================== JSON Parse Error ====================
    // JSON-RPC 2.0 error code -32700 indicates Parse error
    const response = {
      jsonrpc: '2.0',
      id: null,  // Cannot get request ID when parsing fails
      error: {
        code: -32700,
        message: 'Parse error',
      },
    };
    console.log(JSON.stringify(response));
  }
});

// Server startup message output to stderr to avoid interfering with stdout JSON-RPC communication
console.error('Defuddle MCP server running on stdio');