#!/usr/bin/env node

/**
 * InfluenceFlow MCP Server
 *
 * A Model Context Protocol server that exposes the InfluenceFlow B2CC API
 * as tools for AI assistants. Enables searching creators, managing campaigns,
 * tracking analytics, and more through natural language.
 *
 * Usage:
 *   INFLUENCEFLOW_API_KEY=if_live_xxx npx @influencefloworg/mcp-server
 *
 * Or configure in your MCP client (Claude Desktop, Cursor, VS Code, etc.):
 *   {
 *     "mcpServers": {
 *       "influenceflow": {
 *         "command": "npx",
 *         "args": ["-y", "@influencefloworg/mcp-server"],
 *         "env": { "INFLUENCEFLOW_API_KEY": "if_live_your_key_here" }
 *       }
 *     }
 *   }
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config.js";
import { InfluenceFlowClient } from "./client.js";
import { registerCreatorTools } from "./tools/creators.js";
import { registerCampaignTools } from "./tools/campaigns.js";
import { registerOfferTools } from "./tools/offers.js";
import { registerCollaborationTools } from "./tools/collaborations.js";
import { registerAnalyticsTools } from "./tools/analytics.js";
import { registerTalentPoolTools } from "./tools/talent-pools.js";
import { registerDiscoveryTools } from "./tools/discovery.js";

async function main(): Promise<void> {
  // Load and validate configuration
  const config = loadConfig();

  // Create the HTTP client for the InfluenceFlow API
  const client = new InfluenceFlowClient(config);

  // Create the MCP server
  const server = new McpServer({
    name: "influenceflow",
    version: "0.1.0",
  });

  // Register all tools
  registerCreatorTools(server, client);
  registerCampaignTools(server, client);
  registerOfferTools(server, client);
  registerCollaborationTools(server, client);
  registerAnalyticsTools(server, client);
  registerTalentPoolTools(server, client);
  registerDiscoveryTools(server, client);

  // Connect to the transport (stdio for CLI / process-spawned usage)
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`InfluenceFlow MCP Server failed to start: ${message}\n`);
  process.exit(1);
});
