const MAX_BODY_BYTES = 256 * 1024;
const MAX_ITEMS = 100;
const MAX_STRING_LENGTH = 4000;
const DOWNSTREAM_TIMEOUT_MS = 8000;

export async function onRequestPost(context) {
  if (!writesEnabled(context.env)) {
    return json({ success: false, code: "INTEGRATION_DISABLED", error: "Integration disabled in prototype mode." }, 503);
  }

  const endpoint = context.env.APPS_SCRIPT_ENDPOINT;
  const token = context.env.SHEETS_AUTH_TOKEN;

  if (!endpoint || !token) {
    return json({ success: false, code: "INTEGRATION_NOT_CONFIGURED", error: "Test integration is not configured." }, 503);
  }

  const declaredLength = Number(context.request.headers.get("Content-Length") || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return json({ success: false, code: "PAYLOAD_TOO_LARGE", error: "Request body exceeds the prototype limit." }, 413);
  }

  let body;
  try {
    body = await context.request.text();
  } catch {
    return json({ success: false, code: "INVALID_REQUEST", error: "Unable to read request body." }, 400);
  }
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) {
    return json({ success: false, code: "PAYLOAD_TOO_LARGE", error: "Request body exceeds the prototype limit." }, 413);
  }

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return json({ success: false, code: "INVALID_JSON", error: "Invalid JSON payload." }, 400);
  }

  const validationError = validatePayload(payload);
  if (validationError) {
    return json({ success: false, code: "INVALID_PAYLOAD", error: validationError }, 400);
  }

  payload.auth_token = token;

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(DOWNSTREAM_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return json({
      success: false,
      code: timedOut ? "DOWNSTREAM_TIMEOUT" : "DOWNSTREAM_UNAVAILABLE",
      error: timedOut ? "Test integration timed out." : "Test integration is unavailable.",
    }, timedOut ? 504 : 502);
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return json({ success: false, code: "DOWNSTREAM_INVALID_RESPONSE", error: "Test integration returned an invalid response." }, 502);
  }

  if (!response.ok || data?.success === false) {
    return json({ success: false, code: "DOWNSTREAM_REJECTED", error: "Test integration rejected the request." }, 502);
  }
  return json(data, 200);
}

export async function onRequestGet(context) {
  return json({
    success: true,
    enabled: writesEnabled(context.env),
    configured: writesEnabled(context.env) && Boolean(context.env.APPS_SCRIPT_ENDPOINT && context.env.SHEETS_AUTH_TOKEN),
  });
}

function writesEnabled(env) {
  return env.SMARTQUOTE_ENVIRONMENT === "test" && env.ENABLE_TEST_SHEETS_WRITES === "true";
}

function validatePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return "Payload must be a JSON object.";
  if (payload.items !== undefined && !Array.isArray(payload.items)) return "items must be an array.";
  if ((payload.items || []).length > MAX_ITEMS) return `items cannot contain more than ${MAX_ITEMS} records.`;
  const stack = [payload];
  while (stack.length) {
    const value = stack.pop();
    if (typeof value === "string" && value.length > MAX_STRING_LENGTH) {
      return `Text values cannot exceed ${MAX_STRING_LENGTH} characters.`;
    }
    if (Array.isArray(value)) value.forEach((entry) => stack.push(entry));
    else if (value && typeof value === "object") Object.values(value).forEach((entry) => stack.push(entry));
  }
  return "";
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json;charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
