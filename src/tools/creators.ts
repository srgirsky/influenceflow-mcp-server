/**
 * Creator tools for the InfluenceFlow MCP server.
 *
 * Tools:
 *   - search_creators: Search for creators with 15+ filters
 *   - get_creator_profile: Get detailed creator profile by ID
 *   - get_media_kit: Get a creator's public media kit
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

interface Creator {
  id: string;
  name: string;
  handle?: string;
  platform?: string;
  niche: string[];
  tier: string;
  followers: number;
  engagement_rate?: number;
  avg_likes?: number;
  avg_comments?: number;
  avg_views?: number;
  location?: { city?: string; country?: string };
  rates: {
    currency: string;
    post?: number;
    reel?: number;
    story?: number;
    tiktok?: number;
    youtube?: number;
  };
  availability: {
    next_available?: string;
    response_time_hours: number;
  };
  audience?: {
    age_breakdown?: Record<string, number>;
    gender_breakdown?: Record<string, number>;
    top_countries?: string[];
    authenticity_score?: number;
  };
  performance_history: {
    campaigns_completed: number;
    avg_delivery_days: number;
    brand_rating?: number;
  };
  links: {
    profile: string;
    media_kit: string;
  };
}

export function registerCreatorTools(
  server: McpServer,
  client: InfluenceFlowClient
): void {
  // ── search_creators ────────────────────────────────────────────────────
  server.registerTool(
    "search_creators",
    {
      description:
        "Search for creators matching specified criteria. Supports 15+ filters including niche, platform, follower range, engagement rate, location, and content types. Results are paginated (default 20 per page). Rate limit: 20 requests/minute.",
      inputSchema: {
        q: z
          .string()
          .optional()
          .describe(
            "Full-text search query matching creator name, handle, or bio"
          ),
        niche: z
          .array(z.string())
          .optional()
          .describe(
            'Filter by niche categories (e.g. ["fitness", "beauty", "tech"])'
          ),
        platform: z
          .enum(["instagram", "tiktok", "youtube"])
          .optional()
          .describe("Filter by primary platform"),
        tier: z
          .enum(["nano", "micro", "mid", "macro", "mega"])
          .optional()
          .describe(
            "Filter by creator tier: nano (<10K), micro (10K-100K), mid (100K-500K), macro (500K-1M), mega (1M+)"
          ),
        location_country: z
          .string()
          .optional()
          .describe("Filter by country (ISO 3166-1 alpha-2 code, e.g. 'US')"),
        location_city: z
          .string()
          .optional()
          .describe("Filter by city name"),
        followers_min: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Minimum follower count"),
        followers_max: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Maximum follower count"),
        engagement_rate_min: z
          .number()
          .positive()
          .optional()
          .describe(
            "Minimum engagement rate as a decimal (e.g. 0.03 for 3%)"
          ),
        avg_views_min: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Minimum average views per post"),
        max_rate_per_post: z
          .number()
          .positive()
          .optional()
          .describe("Maximum rate per post in cents (e.g. 50000 for $500)"),
        content_types: z
          .array(
            z.enum(["reel", "story", "post", "tiktok", "youtube", "ugc"])
          )
          .optional()
          .describe("Filter by content types the creator offers"),
        has_media_kit: z
          .boolean()
          .optional()
          .describe("Only return creators who have a published media kit"),
        sort: z
          .enum(["relevance", "engagement_rate", "followers"])
          .optional()
          .describe("Sort results by this field (default: relevance)"),
        order: z
          .enum(["asc", "desc"])
          .optional()
          .describe("Sort order (default: desc)"),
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
        const queryParams: Record<
          string,
          string | number | boolean | string[] | undefined
        > = {
          ...buildPaginationParams(params.page, params.per_page),
        };

        if (params.q) queryParams.q = params.q;
        if (params.niche) queryParams.niche = params.niche;
        if (params.platform) queryParams.platform = params.platform;
        if (params.tier) queryParams.tier = params.tier;
        if (params.location_country)
          queryParams.location_country = params.location_country;
        if (params.location_city)
          queryParams.location_city = params.location_city;
        if (params.followers_min !== undefined)
          queryParams.followers_min = params.followers_min;
        if (params.followers_max !== undefined)
          queryParams.followers_max = params.followers_max;
        if (params.engagement_rate_min !== undefined)
          queryParams.engagement_rate_min = params.engagement_rate_min;
        if (params.avg_views_min !== undefined)
          queryParams.avg_views_min = params.avg_views_min;
        if (params.max_rate_per_post !== undefined)
          queryParams.max_rate_per_post = params.max_rate_per_post;
        if (params.content_types) queryParams.content_types = params.content_types;
        if (params.has_media_kit !== undefined)
          queryParams.has_media_kit = params.has_media_kit;
        if (params.sort) queryParams.sort = params.sort;
        if (params.order) queryParams.order = params.order;

        const response = await client.get<PaginatedResponse<Creator>>(
          "/creators/",
          queryParams
        );

        return {
          content: [
            {
              type: "text" as const,
              text: formatPaginatedResponse(response, "creators"),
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

  // ── get_creator_profile ────────────────────────────────────────────────
  server.registerTool(
    "get_creator_profile",
    {
      description:
        "Get detailed creator profile including platforms, offerings, audience demographics, and performance history.",
      inputSchema: {
        creator_id: z
          .string()
          .describe("Creator ID (format: crt_xxx)"),
      },
    },
    async ({ creator_id }) => {
      try {
        const creator = await client.get<Creator>(
          `/creators/${creator_id}/`
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(creator, null, 2),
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

  // ── get_media_kit ──────────────────────────────────────────────────────
  server.registerTool(
    "get_media_kit",
    {
      description:
        "Get a creator's public media kit with comprehensive analytics and rate card.",
      inputSchema: {
        creator_id: z
          .string()
          .describe("Creator ID (format: crt_xxx)"),
      },
    },
    async ({ creator_id }) => {
      try {
        const mediaKit = await client.get<Record<string, unknown>>(
          `/creators/${creator_id}/media-kit/`
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(mediaKit, null, 2),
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
