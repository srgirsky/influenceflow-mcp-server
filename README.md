# InfluenceFlow MCP Server

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server that connects AI assistants to the [InfluenceFlow](https://influenceflow.io) B2CC API. Search creators, manage campaigns, track analytics, and more — all through natural language.

## What is this?

This MCP server wraps the InfluenceFlow B2CC REST API as a set of tools that AI assistants (Claude, GPT, etc.) can call directly. Instead of manually navigating dashboards or writing API calls, you can ask your AI assistant questions like:

- "Find fitness creators in the US with over 50K followers and at least 3% engagement"
- "Show me all my active campaigns and their performance"
- "What are the analytics for my Summer Collection campaign?"
- "List all pending offers I've sent to creators"

## Quick Start

### 1. Get your API key

Generate a B2CC API key from your [InfluenceFlow dashboard](https://influenceflow.io/brand/api-settings/).

### 2. Configure your MCP client

Add the server to your MCP client configuration.

**Claude Desktop** (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "influenceflow": {
      "command": "npx",
      "args": ["-y", "@influencefloworg/mcp-server"],
      "env": {
        "INFLUENCEFLOW_API_KEY": "if_live_your_key_here"
      }
    }
  }
}
```

**Cursor** (`.cursor/mcp.json` in your project or `~/.cursor/mcp.json` globally):

```json
{
  "mcpServers": {
    "influenceflow": {
      "command": "npx",
      "args": ["-y", "@influencefloworg/mcp-server"],
      "env": {
        "INFLUENCEFLOW_API_KEY": "if_live_your_key_here"
      }
    }
  }
}
```

**VS Code** (`.vscode/mcp.json` in your project):

```json
{
  "servers": {
    "influenceflow": {
      "command": "npx",
      "args": ["-y", "@influencefloworg/mcp-server"],
      "env": {
        "INFLUENCEFLOW_API_KEY": "if_live_your_key_here"
      }
    }
  }
}
```

**Claude Code** (`~/.claude.json`):

```json
{
  "mcpServers": {
    "influenceflow": {
      "command": "npx",
      "args": ["-y", "@influencefloworg/mcp-server"],
      "env": {
        "INFLUENCEFLOW_API_KEY": "if_live_your_key_here"
      }
    }
  }
}
```

### 3. Start using it

After configuring, restart your MCP client. The InfluenceFlow tools will be available automatically.

## Available Tools

| Tool | Description |
|------|-------------|
| `search_creators` | Search for creators with 15+ filters (niche, platform, followers, engagement, location, rates, content types, and more) |
| `get_creator_profile` | Get a detailed creator profile including platforms, offerings, audience demographics, and performance history |
| `get_media_kit` | Get a creator's public media kit with comprehensive analytics and rate card |
| `list_campaigns` | List your campaigns with optional status filtering (draft, active, paused, completed) |
| `get_campaign` | Get detailed campaign information including budget, timeline, stats, and linked resources |
| `get_analytics_summary` | Get performance analytics summary across all campaigns for a date range |
| `get_campaign_analytics` | Get detailed analytics for a specific campaign |
| `list_offers` | List offers sent to creators, with optional campaign and status filtering |
| `list_collaborations` | List active creator partnerships with status and campaign filtering |
| `list_talent_pools` | List your saved creator talent pools |
| `get_discovery_status` | Get AI-powered creator discovery results for a campaign |
| `get_discovery_estimate` | Get estimated invitation volume for AI discovery on a campaign |

## Example Conversations

### Finding Creators

> **You:** Find me micro-tier beauty creators in the US who do Reels and have at least 4% engagement rate.
>
> **Assistant:** I'll search for creators matching those criteria.
> *[calls search_creators with platform="instagram", tier="micro", niche=["beauty"], location_country="US", content_types=["reel"], engagement_rate_min=0.04]*
>
> Found 23 beauty creators matching your criteria. Here are the top results:
> 1. **@glowwithsara** — 45K followers, 5.2% engagement, $300/reel
> 2. **@makeupbyjen** — 78K followers, 4.8% engagement, $450/reel
> ...

### Campaign Performance

> **You:** How are my active campaigns performing this quarter?
>
> **Assistant:** Let me check your campaign analytics.
> *[calls list_campaigns with status="active"]*
> *[calls get_analytics_summary with start_date="2026-04-01", end_date="2026-06-30"]*
>
> You have 3 active campaigns this quarter with a combined spend of $24,500:
> - **Summer Collection Launch** — 1.2M impressions, 4.1% engagement
> - **Back to School** — 890K impressions, 3.8% engagement
> - **Product Review Series** — 450K impressions, 5.2% engagement

### Managing Offers

> **You:** Show me all pending offers for my Summer Collection campaign.
>
> **Assistant:** *[calls list_offers with campaign_id="camp_xxx", status="pending"]*
>
> You have 5 pending offers for Summer Collection:
> 1. @fitnessjane — $500, sent 2 days ago
> 2. @yogawithmark — $750, sent 3 days ago
> ...

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `INFLUENCEFLOW_API_KEY` | Yes | — | Your B2CC API key (starts with `if_live_` or `if_test_`) |
| `INFLUENCEFLOW_BASE_URL` | No | `https://influenceflow.io/api/v1` | API base URL (override for staging/self-hosted) |

## Rate Limits

The InfluenceFlow API enforces rate limits to ensure fair usage:

| Endpoint Type | Limit |
|---------------|-------|
| Creator search (`search_creators`) | 20 requests/minute |
| All other endpoints | 100 requests/minute |

When a rate limit is hit, the tool returns an error with the time to wait before retrying.

## Development

```bash
# Clone and install
git clone https://github.com/srgirsky/InfluenceFlow.git
cd InfluenceFlow/influenceflow-mcp-server
npm install

# Build
npm run build

# Watch mode (rebuild on changes)
npm run dev

# Type check
npm run typecheck
```

### Local Testing

You can test the server locally by running it directly:

```bash
INFLUENCEFLOW_API_KEY=if_live_xxx node dist/index.js
```

Or point your MCP client to the local build:

```json
{
  "mcpServers": {
    "influenceflow": {
      "command": "node",
      "args": ["/path/to/influenceflow-mcp-server/dist/index.js"],
      "env": {
        "INFLUENCEFLOW_API_KEY": "if_live_your_key_here"
      }
    }
  }
}
```

## Roadmap

### Phase 1 (Current) — Read-Only Tools
All 12 tools listed above. Search, browse, and analyze your InfluenceFlow data.

### Phase 2 — Write Operations
- `create_campaign` — Create new campaigns
- `update_campaign` — Update campaign details and status
- `send_offer` — Send offers to creators
- `withdraw_offer` — Withdraw pending offers
- `approve_content` — Approve submitted content
- `request_revision` — Request revisions on content
- `create_talent_pool` — Create new talent pools
- `add_to_talent_pool` — Add creators to talent pools
- `start_discovery` — Trigger AI-powered creator discovery

### Phase 3 — Webhooks & Real-Time
- `manage_webhooks` — Create, update, and delete webhook subscriptions
- Real-time notifications for campaign events
- Streaming updates for long-running operations

## Links

- [InfluenceFlow](https://influenceflow.io) — Main platform
- [API Documentation](https://api.influenceflow.io/docs) — Full B2CC API reference
- [JavaScript SDK](https://www.npmjs.com/package/influenceflow) — Node.js/TypeScript SDK
- [MCP Specification](https://spec.modelcontextprotocol.io) — Model Context Protocol spec

## License

MIT
