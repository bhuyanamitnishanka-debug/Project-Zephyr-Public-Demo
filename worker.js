const DEMO_ORIGIN = "https://bhuyanamitnishanka-debug.github.io";
const ALLOWED_MODELS = new Set(["gemini-2.5-flash"]);
const MAX_BODY_BYTES = 100_000;

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function jsonResponse(body, status, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const configuredOrigin = env.ALLOWED_ORIGIN || DEMO_ORIGIN;

    if (origin !== configuredOrigin) {
      return jsonResponse({ error: { message: "Origin not allowed." } }, 403);
    }

    const headers = corsHeaders(origin);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") {
      return jsonResponse({ error: { message: "Method not allowed." } }, 405, headers);
    }
    if (!request.headers.get("Content-Type")?.toLowerCase().includes("application/json")) {
      return jsonResponse({ error: { message: "Content-Type must be application/json." } }, 415, headers);
    }

    const contentLength = Number(request.headers.get("Content-Length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: { message: "Request body is too large." } }, 413, headers);
    }

    let body;
    try {
      const rawBody = await request.text();
      if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
        return jsonResponse({ error: { message: "Request body is too large." } }, 413, headers);
      }
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: { message: "Request body must be valid JSON." } }, 400, headers);
    }

    const model = body?.model || "gemini-2.5-flash";
    if (!ALLOWED_MODELS.has(model) || !body?.payload || !Array.isArray(body.payload.contents)) {
      return jsonResponse({ error: { message: "Unsupported model or invalid payload." } }, 400, headers);
    }
    if (!env.GEMINI_API_KEY) {
      return jsonResponse({ error: { message: "Worker is missing its GEMINI_API_KEY secret." } }, 500, headers);
    }

    const endpoint = new URL(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
    );
    endpoint.searchParams.set("key", env.GEMINI_API_KEY);

    try {
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body.payload)
      });
      const responseBody = await upstream.text();
      return new Response(responseBody, {
        status: upstream.status,
        headers: { ...headers, "Content-Type": upstream.headers.get("Content-Type") || "application/json" }
      });
    } catch {
      return jsonResponse({ error: { message: "Unable to reach the Gemini API." } }, 502, headers);
    }
  }
};
