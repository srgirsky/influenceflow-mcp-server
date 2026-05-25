/**
 * Talent pool tools for the InfluenceFlow MCP server.
 *
 * Tools:
 *   - list_talent_pools: List saved creator talent pools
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

interface TalentPool {
  id: string;
  name: string;
  description?: string;
  creator_count: number;
  search_criteria?: Record<string, unknown>;
  created_at: string;
  links: {
    self: string;
    creators: string;
  };
}

export function registerTalentPoolTools(
  server: McpServer,
  client: InfluenceFlowClient
): void {
  server.registerTool(
    "list_talent_pools",
    {
      description:
        "List your saved creator talent pools. Talent pools are curated lists of creators you can organize and reuse across campaigns.",
      inputSchema: {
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
        const queryParams = buildPaginationParams(
          params.page,
          params.per_page
        );

        const response = await client.get<PaginatedResponse<TalentPool>>(
          "/talent-pools/",
          queryParams
        );

        return {
          content: [
            {
              type: "text" as const,
              text: formatPaginatedResponse(response, "talent pools"),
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
