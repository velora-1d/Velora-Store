# Velora Store MCP

Project-specific MCP server for AI agents. It exposes Velora product context and creates Meta campaigns for products with campaigns paused by default.

Run locally:

```sh
uv --directory mcp run server.py
```

The server reads Meta credentials from the environment or the existing local Velora Ads MCP env file. No credentials are stored in this directory.
