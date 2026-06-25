#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { EnvatoClient } from "./client.js";
import { registerCatalogTools } from "./tools/catalog.js";
import { registerAuthorTools } from "./tools/author.js";
import { registerBuyerTools } from "./tools/buyer.js";
import { registerAccountTools } from "./tools/account.js";

const PACKAGE_VERSION = "0.1.0";

async function main(): Promise<void> {
  const token = process.env.ENVATO_TOKEN;
  const client = new EnvatoClient(token);

  const server = new McpServer({
    name: "envato-mcp",
    version: PACKAGE_VERSION,
  });

  registerCatalogTools(server, client);
  registerAuthorTools(server, client);
  registerBuyerTools(server, client);
  registerAccountTools(server, client);

  if (!client.hasToken) {
    // Surface a hint on stderr (stdout is reserved for the MCP protocol).
    process.stderr.write(
      "[envato-mcp] Warning: ENVATO_TOKEN is not set. Tools will return an " +
        "error until you provide a token. Create one at " +
        "https://build.envato.com/create-token/\n",
    );
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  const message = err instanceof Error ? err.stack ?? err.message : String(err);
  process.stderr.write(`[envato-mcp] Fatal error: ${message}\n`);
  process.exit(1);
});
