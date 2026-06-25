import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { EnvatoClient } from "../client.js";
import { runTool } from "./util.js";

const SITE_DESCRIPTION =
  "Envato Market site domain, e.g. themeforest.net, codecanyon.net, " +
  "graphicriver.net, videohive.net, audiojungle.net, photodune.net, " +
  "3docean.net, elements.envato.com.";

export function registerCatalogTools(
  server: McpServer,
  client: EnvatoClient,
): void {
  server.registerTool(
    "envato_search_items",
    {
      title: "Search Envato catalog items",
      description:
        "Search the Envato Market catalog for items matching a search term. " +
        "Optionally restrict to a single site and paginate the results.",
      inputSchema: {
        term: z.string().min(1).describe("Free-text search term."),
        site: z
          .string()
          .optional()
          .describe(`Optional ${SITE_DESCRIPTION}`),
        page: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("Page number (1-based)."),
        page_size: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe("Results per page (1-100)."),
      },
    },
    async ({ term, site, page, page_size }) =>
      runTool(() =>
        client.get("/v1/discovery/search/search/item", {
          term,
          site,
          page,
          page_size,
        }),
      ),
  );

  server.registerTool(
    "envato_popular_items",
    {
      title: "Popular Envato items",
      description:
        "List the most popular items for a given Envato Market site " +
        "(weekly and monthly top sellers, plus featured items).",
      inputSchema: {
        site: z
          .string()
          .describe(
            "Site short name without TLD, e.g. themeforest, codecanyon, " +
              "graphicriver, videohive, audiojungle, photodune, 3docean.",
          ),
      },
    },
    async ({ site }) =>
      runTool(() => client.get(`/v1/market/popular:${site}.json`)),
  );

  server.registerTool(
    "envato_categories",
    {
      title: "Envato site categories",
      description: "List all categories available on a given Envato Market site.",
      inputSchema: {
        site: z
          .string()
          .describe(
            "Site short name without TLD, e.g. themeforest, codecanyon, " +
              "graphicriver, videohive, audiojungle, photodune, 3docean.",
          ),
      },
    },
    async ({ site }) =>
      runTool(() => client.get(`/v1/market/categories:${site}.json`)),
  );
}
