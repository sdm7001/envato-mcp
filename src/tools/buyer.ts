import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { EnvatoClient } from "../client.js";
import { runTool } from "./util.js";

export function registerBuyerTools(
  server: McpServer,
  client: EnvatoClient,
): void {
  server.registerTool(
    "envato_list_purchases",
    {
      title: "List my Envato purchases",
      description:
        "List the purchases made by the authenticated buyer. Requires a token " +
        "with the 'Download your purchased items' and purchase-history " +
        "permissions.",
      inputSchema: {
        filter_by: z
          .enum(["wordpress-themes", "wordpress-plugins"])
          .optional()
          .describe(
            "Optionally restrict purchases to a category, e.g. " +
              "'wordpress-themes' or 'wordpress-plugins'.",
          ),
        page: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("Page number (1-based)."),
      },
    },
    async ({ filter_by, page }) =>
      runTool(() =>
        client.get("/v3/market/buyer/list-purchases", { filter_by, page }),
      ),
  );

  server.registerTool(
    "envato_download_link",
    {
      title: "Get download link for a purchased item",
      description:
        "Get a time-limited download URL for an item the authenticated buyer " +
        "has purchased. Requires a token with download permission.",
      inputSchema: {
        item_id: z
          .number()
          .int()
          .min(1)
          .describe("Numeric ID of the purchased item to download."),
      },
    },
    async ({ item_id }) =>
      runTool(() => client.get("/v3/market/buyer/download", { item_id })),
  );

  server.registerTool(
    "envato_verify_purchase",
    {
      title: "Verify an Envato purchase code",
      description:
        "Verify a purchase/sale by its purchase code and return the sale " +
        "details. Used by authors to validate buyer purchase codes.",
      inputSchema: {
        code: z
          .string()
          .min(1)
          .describe("The purchase code (sale code) to verify."),
      },
    },
    async ({ code }) =>
      runTool(() => client.get("/v3/market/author/sale", { code })),
  );
}
