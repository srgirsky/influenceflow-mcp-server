/**
 * Discovery tools for the InfluenceFlow MCP server.
 *
 * Tools:
 *   - get_discovery_status: Get AI-powered creator discovery results for a campaign
 *   - get_discovery_estimate: Get estimated invitation volume for AI discovery
 */

import { z } from "zod";
import { type McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { type InfluenceFlowClient } from "../client.js";
import { formatGenericError } from "../utils/error-handler.js";

export function registerDiscoveryTools(
  server: McpServer,
  client: InfluenceFlowClient
): void {
  // ── get_discovery_status ───────────────────────────────────────────────
  server.registerTool(
    "get_discovery_status",
    {
      description:
        "Get AI-powered creator discovery results for a campaign. Shows discovered creators, match scores, and discovery status. Discovery uses AI to find the best creators for your campaign based on its requirements.",
      inputSchema: {
        campaign_id: z
          .string()
          .describe("Campaign ID to get discovery results for"),
      },
    },
    async ({ campaign_id }) => {
      try {
        const discovery = await client.get<Record<string, unknown>>(
          `/campaigns/${campaign_id}/discovery/`
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(discovery, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: formatGenericError(error) }],
          isError: true,
        };
      }
    }
  );

  // ── get_discovery_estimate ─────────────────────────────────────────────
  server.registerTool(
    "get_discovery_estimate",
    {
      description:
        "Get estimated invitation volume for AI discovery on a campaign. Returns the estimated number of matching creators and potential reach before running discovery.",
      inputSchema: {
        campaign_id: z
          .string()
          .describe("Campaign ID to get discovery estimate for"),
      },
    },
    async ({ campaign_id }) => {
      try {
        const estimate = await client.get<Record<string, unknown>>(
          `/campaigns/${campaign_id}/discovery/estimate`
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(estimate, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: formatGenericError(error) }],
          isError: true,
        };
      }
    }
  );
}
