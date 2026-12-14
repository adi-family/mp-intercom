# Intercom MCP

Connect ADI agents and assistants to [Intercom](https://developers.intercom.com/docs/guides/mcp) through Intercom's official remote Model Context Protocol (MCP) server. Search customer conversations, inspect contacts and companies, and synthesize support insights.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `intercom` | Intercom's official Streamable HTTP MCP server (`https://mcp.intercom.com/mcp`) |

## What it does

- **Conversations & tickets** — Search, read, and summarize customer support conversations.
- **Contacts & companies** — Look up customer profiles, segments, and history.
- **Support insights** — Spot recurring bugs, feature requests, and customer pain points.

## Install it

```sh
adi-mono marketplace install adi/intercom
```

This registers the `intercom` MCP server definition (`https://mcp.intercom.com/mcp`, Streamable HTTP transport) in your ADI MCP store.

Attach it to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp intercom
```

Verify the server definition:

```sh
adi-mono mcp show intercom
```

## Authentication

- **Transport**: Streamable HTTP (`https://mcp.intercom.com/mcp`, or `https://mcp.eu.intercom.com/mcp` for EU-hosted workspaces)
- **Auth**: OAuth 2.1 — sign in with your Intercom account and authorize your workspace.

## Verify

Once connected and authenticated, try asking your agent:

> "Summarize the top customer issues reported in Intercom this week."

## Links

- Official MCP documentation: https://developers.intercom.com/docs/guides/mcp
