import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { EnvatoClient } from "../client.js";
import { runTool } from "./util.js";

export function registerAuthorTools(
  server: McpServer,
  client: EnvatoClient,
): void {
  server.registerTool(
    "envato_user_info",
    {
      title: "Envato user account details",
      description:
        "Get public account details for an Envato Market user, including " +
        "country, sales, followers and join date.",
      inputSchema: {
        username: z.string().min(1).describe("Envato Market username."),
      },
    },
    async ({ username }) =>
      runTool(() => client.get(`/v1/market/user:${username}.json`)),
  );

  server.registerTool(
    "envato_user_items_by_site",
    {
      title: "Envato user item counts by site",
      description:
        "Get the number of items a user has for sale on each Envato Market site.",
      inputSchema: {
        username: z.string().min(1).describe("Envato Market username."),
      },
    },
    async ({ username }) =>
      runTool(() =>
        client.get(`/v1/market/user-items-by-site:${username}.json`),
      ),
  );

  server.registerTool(
    "envato_user_badges",
    {
      title: "Envato user badges",
      description:
        "Get the badges earned by an Envato Market user (e.g. Elite, " +
        "Power Elite, anniversary and author level badges).",
      inputSchema: {
        username: z.string().min(1).describe("Envato Market username."),
      },
    },
    async ({ username }) =>
      runTool(() => client.get("/v3/market/user/badges", { username })),
  );

  server.registerTool(
    "envato_market_totals",
    {
      title: "Envato Market totals",
      description:
        "Get the total number of registered users and the total number of " +
        "items for sale across Envato Market.",
      inputSchema: {},
    },
    async () =>
      runTool(async () => {
        const [users, items] = await Promise.all([
          client.get("/v1/market/total-users.json"),
          client.get("/v1/market/total-items.json"),
        ]);
        return { users, items };
      }),
  );
}
