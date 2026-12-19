import { agents, events, secrets, trigger } from "@adi/sdk";

if (!trigger.hasPayload()) {
  console.log("[intercom-webhook] empty payload (manual test fire) — nothing to process");
  process.exit(0);
}

const rawBytes = await trigger.rawPayload();
const headers = await trigger.headers();

const secretVar = trigger.extra("client_secret_env", "INTERCOM_CLIENT_SECRET")!;
const clientSecret = await secrets.get(secretVar);
const signature = headers["x-hub-signature"];

if (clientSecret) {
  if (!signature?.trim()) {
    console.error("[intercom-webhook] missing X-Hub-Signature header");
    process.exit(1);
  }
  if (
    !trigger.verifyHmac({
      secret: clientSecret,
      signature,
      payload: rawBytes,
      algorithm: "sha1",
      prefix: "sha1=",
    })
  ) {
    console.error("[intercom-webhook] invalid X-Hub-Signature");
    process.exit(1);
  }
} else {
  console.warn(
    `[intercom-webhook] ${secretVar} is not set — skipping X-Hub-Signature verification`,
  );
}

let payload: Record<string, any>;
try {
  payload = JSON.parse(new TextDecoder().decode(rawBytes));
} catch (err) {
  console.error(`[intercom-webhook] payload is not valid JSON: ${err}`);
  process.exit(1);
}

const rawTopic = typeof payload.topic === "string" ? payload.topic.toLowerCase() : "event";
const topic = rawTopic.replace(/[^a-z0-9._-]+/g, "_") || "event";
const item = payload.data?.item ?? {};

const itemId: string = item.id ? String(item.id) : "";
const rawBody: string =
  item.source?.body ??
  item.conversation_parts?.conversation_parts?.[0]?.body ??
  item.ticket_attributes?._default_description_ ??
  "";
const plainSnippet = rawBody
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, 240);
const title: string =
  item.title ??
  item.source?.subject ??
  item.ticket_attributes?._default_title_ ??
  plainSnippet ??
  topic;
const authorName: string =
  item.source?.author?.name ??
  item.source?.author?.email ??
  item.contacts?.contacts?.[0]?.email ??
  "";
const state: string = item.state ?? item.ticket_state ?? "";

console.log(
  `[intercom-webhook] ${topic}${itemId ? ` #${itemId}` : ""}: ${title || "(untitled)"}`,
);

const summary = {
  id: payload.id ? String(payload.id) : "",
  topic,
  ...(payload.app_id ? { app_id: String(payload.app_id) } : {}),
  ...(itemId ? { item_id: itemId } : {}),
  ...(item.type ? { item_type: String(item.type) } : {}),
  title: title || "(untitled)",
  ...(plainSnippet ? { snippet: plainSnippet } : {}),
  ...(authorName ? { author: authorName } : {}),
  ...(state ? { state } : {}),
};

if (trigger.extraBool("emit_events", true)) {
  const eventName = `intercom.${topic}`;
  try {
    await events.emit(eventName, summary);
  } catch (err) {
    console.error(`[intercom-webhook] failed to emit ${eventName}: ${err}`);
  }
}

if (topic === "ping") {
  process.exit(0);
}

const agent = trigger.extra("agent");
const eventsRaw = trigger.extra(
  "events",
  "conversation.user.created,conversation.user.replied,ticket.created",
)!;
const allowedEvents =
  eventsRaw === "*"
    ? null
    : new Set(
        eventsRaw
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      );

const category = topic.split(".")[0];
if (agent && (!allowedEvents || allowedEvents.has(topic) || allowedEvents.has(category))) {
  const lines = [
    `Intercom ${topic}${itemId ? ` (#${itemId})` : ""}: ${title || "(untitled)"}`,
    authorName ? `Customer: ${authorName}` : "",
    state ? `State: ${state}` : "",
    plainSnippet && plainSnippet !== title ? `Message: ${plainSnippet}` : "",
    "",
    "Use the intercom MCP server to inspect the full conversation or ticket thread and customer profile, then draft a helpful response or triage summary.",
  ].filter((line, idx, arr) => line !== "" || (idx > 0 && idx < arr.length - 1));

  try {
    await agents.run(agent, { message: lines.join("\n") });
  } catch (err) {
    console.error(`[intercom-webhook] failed to launch agent ${agent}: ${err}`);
    process.exit(1);
  }
}
