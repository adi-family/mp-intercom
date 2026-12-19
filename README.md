# Intercom

Connect ADI agents and assistants to [Intercom](https://developers.intercom.com/docs/guides/mcp) through Intercom's official remote Model Context Protocol (MCP) server, and react automatically to customer conversation and ticket webhooks. Search customer conversations, inspect contacts and companies, and synthesize support insights.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `intercom` | Intercom's official Streamable HTTP MCP server (`https://mcp.intercom.com/mcp`) |
| trigger | `intercom-webhook` | Webhook trigger (`POST /api/hooks/intercom-webhook`) that verifies `X-Hub-Signature` (HMAC-SHA1), emits `intercom.<topic>` ADI events, and optionally launches a triage agent |

## What it does

- **Conversations & tickets** — Search, read, and summarize customer support conversations.
- **Contacts & companies** — Look up customer profiles, segments, and history.
- **Support insights** — Spot recurring bugs, feature requests, and customer pain points.
- **Webhook automation** — Receive Intercom webhooks (`conversation.user.created`, `conversation.user.replied`, `ticket.created`, etc.), verify `X-Hub-Signature` (HMAC-SHA1), emit `intercom.<topic>` platform events, and optionally launch a support triage agent.

## Install it

```sh
adi-mono marketplace install adi/intercom
```

This registers:

1. The `intercom` MCP server definition (`https://mcp.intercom.com/mcp`, Streamable HTTP transport) in your ADI MCP store.
2. The `intercom-webhook` webhook trigger (installed **disabled** by default).

Attach the MCP server to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp intercom
```

Verify both elements:

```sh
adi-mono mcp show intercom
adi-mono triggers show intercom-webhook
```

## Configure the webhook trigger

1. **Register on ADI Relay and enable the trigger**:

```sh
adi-mono triggers save intercom-webhook --enabled true \
  --extra relay=public-eu \
  --extra agent=<your-agent>
```

2. **Configure your Intercom webhook** — In the Intercom Developer Hub (**Your App → Configure → Webhooks**), paste your relay URL, subscribe to the topics you want (`conversation.user.created`, `conversation.user.replied`, `ticket.created`, etc.), and copy your app's **Client Secret** from **Basic Information**.

3. **Store the Client Secret in ADI** so `intercom-webhook` verifies `X-Hub-Signature` (`sha1=...`):

```sh
adi-mono secrets set INTERCOM_CLIENT_SECRET "<your-intercom-client-secret>"
```

### Trigger settings (`[extra]`)

| key | default | description |
| --- | --- | --- |
| `client_secret_env` | `INTERCOM_CLIENT_SECRET` | Name of the ADI secret holding your Intercom app Client Secret. |
| `agent` | `""` | Optional ADI agent id to launch when a matching webhook arrives. |
| `events` | `conversation.user.created,conversation.user.replied,ticket.created` | Comma-separated Intercom webhook topics or prefixes (`conversation`, `ticket`) that launch `agent` (`*` matches all). |
| `emit_events` | `true` | Emit `intercom.<topic>` events onto the ADI event bus. |

## Authentication (MCP)

- **Transport**: Streamable HTTP (`https://mcp.intercom.com/mcp`, or `https://mcp.eu.intercom.com/mcp` for EU-hosted workspaces)
- **Auth**: OAuth 2.1 — sign in with your Intercom account and authorize your workspace.

## Verify

Once connected and authenticated, try asking your agent:

> "Summarize the top customer issues reported in Intercom this week."

## Links

- Official MCP documentation: https://developers.intercom.com/docs/guides/mcp
- Intercom Webhooks documentation: https://developers.intercom.com/docs/webhooks
