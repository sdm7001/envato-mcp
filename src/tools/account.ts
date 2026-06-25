import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { EnvatoClient } from "../client.js";
import { runTool } from "./util.js";

export function registerAccountTools(
  server: McpServer,
  client: EnvatoClient,
): void {
  server.registerTool(
    "envato_account",
    {
      title: "My Envato account details",
      description:
        "Get the authenticated user's account details (name, balance, " +
        "country, sales, and more).",
      inputSchema: {},
    },
    async () =>
      runTool(() => client.get("/v1/market/private/user/account.json")),
  );

  server.registerTool(
    "envato_my_username",
    {
      title: "My Envato username",
      description: "Get the username of the authenticated user.",
      inputSchema: {},
    },
    async () =>
      runTool(() => client.get("/v1/market/private/user/username.json")),
  );

  server.registerTool(
    "envato_my_email",
    {
      title: "My Envato email",
      description: "Get the email address of the authenticated user.",
      inputSchema: {},
    },
    async () =>
      runTool(() => client.get("/v1/market/private/user/email.json")),
  );
}
