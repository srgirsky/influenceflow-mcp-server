/**
 * Configuration for the InfluenceFlow MCP server.
 *
 * Reads required settings from environment variables.
 */

export interface Config {
  apiKey: string;
  baseUrl: string;
}

/**
 * Parse and validate configuration from environment variables.
 *
 * Required:
 *   INFLUENCEFLOW_API_KEY — Your InfluenceFlow B2CC API key (e.g. if_live_xxx)
 *
 * Optional:
 *   INFLUENCEFLOW_BASE_URL — API base URL (default: https://influenceflow.io/api/v1)
 */
export function loadConfig(): Config {
  const apiKey = process.env.INFLUENCEFLOW_API_KEY;

  if (!apiKey) {
    throw new Error(
      "INFLUENCEFLOW_API_KEY environment variable is required.\n" +
        "Get your API key from https://influenceflow.io/brand/api-settings/\n" +
        "Then set it in your MCP server configuration:\n\n" +
        '  "env": { "INFLUENCEFLOW_API_KEY": "if_live_your_key_here" }'
    );
  }

  const baseUrl = (
    process.env.INFLUENCEFLOW_BASE_URL || "https://influenceflow.io/api/v1"
  ).replace(/\/+$/, "");

  return { apiKey, baseUrl };
}
