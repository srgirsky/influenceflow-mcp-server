/**
 * Campaign tools for the InfluenceFlow MCP server.
 *
 * Tools:
 *   - list_campaigns: List campaigns with optional status filtering
 *   - get_campaign: Get detailed campaign information by ID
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

interface Campaign {
  id: string;
  title: string;
  campaign_type: string;
  status: string;
  campaign_objective?: string;
  brand_name: string;
  budget: {
    total?: number;
    per_creator_min?: number;
    per_creator_max?: number;
    currency: string;
  };
  timeline: {
    start_date?: string;
    end_date?: string;
    application_deadline?: string;
    content_deadline?: string;
  };
  stats: {
    applications_count: number;
    active_collaborations: number;
    completed_collaborations: number;
  };
  links: {
    self: string;
    applications: string;
    offers: string;
    analytics: string;
  };
  created_at: string;
}

export function registerCampaignTools(
  server: McpServer,
  client: InfluenceFlowClient
): void {
  // ── list_campaigns ─────────────────────────────────────────────────────
  server.registerTool(
    "list_campaigns",
    {
      description:
        "List your campaigns with optional status filtering. Returns campaign details including budget, timeline, and collaboration stats.",
      inputSchema: {
        status: z
          .enum(["draft", "active", "paused", "completed"])
          .optional()
          .describe("Filter campaigns by status"),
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

        if (params.status) {
          queryParams.status = params.status;
        }

        const response = await client.get<PaginatedResponse<Campaign>>(
          "/campaigns/",
          queryParams
        );

        return {
          content: [
            {
              type: "text" as const,
              text: formatPaginatedResponse(response, "campaigns"),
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

  // ── get_campaign ───────────────────────────────────────────────────────
  server.registerTool(
    "get_campaign",
    {
      description:
        "Get detailed campaign information including budget, timeline, stats, and linked resources.",
      inputSchema: {
        campaign_id: z
          .string()
          .describe("Campaign ID"),
      },
    },
    async ({ campaign_id }) => {
      try {
        const campaign = await client.get<Campaign>(
          `/campaigns/${campaign_id}/`
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(campaign, null, 2),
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
