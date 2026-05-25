/**
 * Collaboration tools for the InfluenceFlow MCP server.
 *
 * Tools:
 *   - list_collaborations: List active creator partnerships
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

interface Collaboration {
  id: string;
  campaign_id: string;
  campaign_name: string;
  creator: {
    id?: string;
    name: string;
  };
  status: string;
  agreed_rate?: number;
  progress: {
    percentage: number;
    current_stage: string;
  };
  created_at: string;
  links: {
    self: string;
    campaign: string;
    content: string;
    milestones: string;
  };
}

export function registerCollaborationTools(
  server: McpServer,
  client: InfluenceFlowClient
): void {
  server.registerTool(
    "list_collaborations",
    {
      description:
        "List active creator partnerships with status and campaign filtering. Shows collaboration progress, creator details, and agreed rates.",
      inputSchema: {
        campaign_id: z
          .string()
          .optional()
          .describe("Filter collaborations by campaign ID"),
        status: z
          .enum(["active", "completed", "paused"])
          .optional()
          .describe("Filter collaborations by status"),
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

        const response = await client.get<PaginatedResponse<Collaboration>>(
          "/collaborations/",
          queryParams
        );

        return {
          content: [
            {
              type: "text" as const,
              text: formatPaginatedResponse(response, "collaborations"),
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
