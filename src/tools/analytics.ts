/**
 * Analytics tools for the InfluenceFlow MCP server.
 *
 * Tools:
 *   - get_analytics_summary: Get performance analytics across all campaigns
 *   - get_campaign_analytics: Get detailed analytics for a specific campaign
 */

import { z } from "zod";
import { type McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { type InfluenceFlowClient } from "../client.js";
import { formatGenericError } from "../utils/error-handler.js";

interface AnalyticsSummary {
  period: {
    start?: string;
    end?: string;
  };
  campaigns: {
    total: number;
    active: number;
    completed: number;
    draft: number;
  };
  spend: {
    total: number;
    currency: string;
  };
  performance: {
    total_impressions: number;
    total_engagement: number;
    total_clicks: number;
    total_conversions: number;
    total_revenue: number;
  };
}

export function registerAnalyticsTools(
  server: McpServer,
  client: InfluenceFlowClient
): void {
  // ── get_analytics_summary ──────────────────────────────────────────────
  server.registerTool(
    "get_analytics_summary",
    {
      description:
        "Get performance analytics summary across all campaigns for a date range. Includes campaign counts, total spend, impressions, engagement, clicks, conversions, and revenue.",
      inputSchema: {
        start_date: z
          .string()
          .optional()
          .describe("Start date for the analytics period (ISO 8601 format, e.g. '2025-01-01')"),
        end_date: z
          .string()
          .optional()
          .describe("End date for the analytics period (ISO 8601 format, e.g. '2025-12-31')"),
      },
    },
    async (params) => {
      try {
        const queryParams: Record<string, string | undefined> = {};

        if (params.start_date) {
          queryParams.start_date = params.start_date;
        }
        if (params.end_date) {
          queryParams.end_date = params.end_date;
        }

        const summary = await client.get<AnalyticsSummary>(
          "/analytics/summary/",
          queryParams
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(summary, null, 2),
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

  // ── get_campaign_analytics ─────────────────────────────────────────────
  server.registerTool(
    "get_campaign_analytics",
    {
      description:
        "Get detailed analytics for a specific campaign, including impressions, engagement, clicks, conversions, and revenue for the specified date range.",
      inputSchema: {
        campaign_id: z
          .string()
          .describe("Campaign ID"),
        start_date: z
          .string()
          .optional()
          .describe("Start date for the analytics period (ISO 8601 format)"),
        end_date: z
          .string()
          .optional()
          .describe("End date for the analytics period (ISO 8601 format)"),
      },
    },
    async ({ campaign_id, start_date, end_date }) => {
      try {
        const queryParams: Record<string, string | undefined> = {};

        if (start_date) {
          queryParams.start_date = start_date;
        }
        if (end_date) {
          queryParams.end_date = end_date;
        }

        const analytics = await client.get<Record<string, unknown>>(
          `/analytics/campaigns/${campaign_id}/`,
          queryParams
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(analytics, null, 2),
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
