# AI integration

> Copy examples from the gallery or let your coding assistant look up components and themes with csp-ui MCP.

## Copy from the gallery

Copy a runnable TSX example from its toolbar. Use Copy for AI at the top of a page for the complete Markdown, including props, guidance and accessibility notes. Use Copy MCP URI to share a reference with an assistant that can read MCP resources. Pages are available in Chinese and English.

## Configure MCP

Check out Nacre UI locally and use Node.js 22.18 or later. Add this server to a client that supports stdio. Start it in the Nacre UI repository root or use an absolute path to the script.

```json
{
  "mcpServers": {
    "csp-ui": {
      "command": "node",
      "args": [
        "--no-warnings",
        "scripts/ui-mcp.ts"
      ]
    }
  }
}
```

Reload the client and verify that csp-ui lists five tools. It reads local files and needs no credentials.

## Request only what you need

- Read get_rules for interaction and styling conventions. Use list_components to browse groups or search_components to find relevant pages.

- For mobile UI, pass {"device":"touch","locale":"en"} to get_rules and {"device":"touch"} to get_tokens. The English guide is also available at nacre://docs/en/mobile.

- Call get_component with a component name or page key. Set part to api for props or guidance for do’s, don’ts and accessibility. Set format to json for structured data.

- These get_component arguments fetch just the horizontal field example. The examples array in the component JSON lists the available function names.

```json
{
  "name": "Field",
  "example": "FieldHorizontal",
  "locale": "en"
}
```

- Use get_tokens with theme set to amber and query set to control-h. Set preset to compact to inspect its sizing.

## Resources and offline files

Read nacre://rules, nacre://catalog, nacre://index/en and nacre://tokens/amber. Use nacre://docs/en/field for Markdown, nacre://components/en/field for JSON and nacre://examples/en/field/FieldHorizontal for one example.

Without MCP, follow the links in docs/llms.en.txt or docs/llms.txt. For offline use, see docs/llms-full.en.txt and docs/llms-full.txt.
