import { verifyAdminSession } from "../_auth.js";

const MAX_BODY_BYTES = 256 * 1024;
const DOWNSTREAM_TIMEOUT_MS = 10000;

export async function onRequestGet(context) {
  const configured = configuration(context.env);
  if (!configured.ok) return json({ success: false, code: "INTEGRATION_NOT_CONFIGURED", error: configured.error }, 503);
  const isAdmin = await verifyAdminSession(context.request, context.env);
  const url = new URL(configured.endpoint);
  url.searchParams.set("action", "get_item_catalog");
  url.searchParams.set("include_inactive", isAdmin ? "true" : "false");
  url.searchParams.set("gateway_token", configured.token);
  url.searchParams.set("admin_mode", isAdmin ? "true" : "false");
  return forward(url, { method: "GET" });
}

export async function onRequestPost(context) {
  const configured = configuration(context.env);
  if (!configured.ok) return json({ success: false, code: "INTEGRATION_NOT_CONFIGURED", error: configured.error }, 503);
  const isAdmin = await verifyAdminSession(context.request, context.env);
  if (!isAdmin) return json({ success: false, code: "ADMIN_REQUIRED", error: "Administration mode is required." }, 403);
  const declaredLength = Number(context.request.headers.get("Content-Length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return json({ success: false, code: "PAYLOAD_TOO_LARGE", error: "Request body is too large." }, 413);
  const body = await context.request.text();
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return json({ success: false, code: "PAYLOAD_TOO_LARGE", error: "Request body is too large." }, 413);
  let payload;
  try { payload = JSON.parse(body); }
  catch { return json({ success: false, code: "INVALID_JSON", error: "Invalid JSON payload." }, 400); }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return json({ success: false, code: "INVALID_PAYLOAD", error: "Payload must be an object." }, 400);
  payload.gateway_token = configured.token;
  payload.admin_mode = true;
  return forward(configured.endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
}

function configuration(env) {
  const endpoint = String(env.PRICING_ADMIN_SCRIPT_URL || "");
  const token = String(env.ITEM_CATALOG_GATEWAY_TOKEN || "");
  return endpoint && token ? { ok: true, endpoint, token } : { ok: false, error: "Item Catalog integration is not configured." };
}

async function forward(url, options) {
  let response;
  try { response = await fetch(url, { ...options, signal: AbortSignal.timeout(DOWNSTREAM_TIMEOUT_MS) }); }
  catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return json({ success: false, code: timedOut ? "DOWNSTREAM_TIMEOUT" : "DOWNSTREAM_UNAVAILABLE", error: timedOut ? "Item Catalog API timed out." : "Item Catalog API is unavailable." }, timedOut ? 504 : 502);
  }
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); }
  catch { return json({ success: false, code: "DOWNSTREAM_INVALID_RESPONSE", error: "Item Catalog API returned invalid JSON." }, 502); }
  if (data?.conflict) return json(data, 409);
  if (!response.ok || data?.success === false) return json(data || { success: false, error: "Item Catalog API rejected the request." }, response.status >= 400 ? response.status : 400);
  return json(data);
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json;charset=utf-8", "Cache-Control": "no-store" } });
}
