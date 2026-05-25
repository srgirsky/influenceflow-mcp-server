/**
 * Offer tools for the InfluenceFlow MCP server.
 *
 * Tools:
 *   - list_offers: List offers sent to creators with filtering
 */

import { z } from "zod";
import { type McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { type InfluenceFlowClient } from "../client.js";
import {
  type PaginatedResponse,
  formatPaginatedResponse,
  buildPaginationParams,
} from "../utils/pagination.js";
import { formatGenericError } from "../utils/error-handler.js";

interface Offer {
  id: string;
  creator_id: string;
  creator_name: string;
  campaign_id?: string;
  offer_type: string;
  status: string;
  total_amount?: number;
  created_at: string;
  links: {
    self: string;
    creator: string;
  };
}

export function registerOfferTools(
  server: McpServer,
  client: InfluenceFlowClient
): void {
  server.registerTool(
    "list_offers",
    {
      description:
        "List offers sent to creators, with optional campaign and status filtering. Shows offer details including creator, amount, and current status.",
      inputSchema: {
        campaign_id: z
          .string()
          .optional()
          .describe("Filter offers by campaign ID"),
        status: z
          .enum(["pending", "accepted", "rejected", "withdrawn", "expired"])
          .optional()
          .describe("Filter offers by status"),
        page: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Page number for pagination (default: 1)"),
        per_page: z
          .number()
          .int()
          .positive()
          .max(100)
          .optional()
          .describe("Results per page (default: 20, max: 100)"),
      },
    },
    async (params) => {
      try {
        const queryParams: Record<string, string | undefined> = {
          ...buildPaginationParams(params.page, params.per_page),
        };

        if (params.campaign_id) {
          queryParams.campaign_id = params.campaign_id;
        }
        if (params.status) {
          queryParams.status = params.status;
        }

        const response = await client.get<PaginatedResponse<Offer>>(
          "/offers/",
          queryParams
        );

        return {
          content: [
            {
              type: "text" as const,
              text: formatPaginatedResponse(response, "offers"),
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
