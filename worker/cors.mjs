const methods = new Set(["GET", "POST"]);
const headers = new Set(["accept", "content-type", "x-custom-key", "x-group"]);

function allowOrigin(value) {
    const url = new URL(value);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (value !== url.origin || !(url.protocol === "https:" || (local && url.protocol === "http:"))) {
        throw new TypeError("Cần một origin HTTPS chính xác hoặc địa chỉ phát triển cục bộ.");
    }
    return value;
}

function failure(status, code) {
    return Response.json({ error: { code } }, { status });
}

function prepare(response, origin, preflight) {
    const result = new Response(response.body, { status: response.status, statusText: response.statusText, headers: response.headers });
    for (const key of [...result.headers.keys()]) {
        if (key.toLowerCase().startsWith("access-control-")) result.headers.delete(key);
    }
    result.headers.set("Cache-Control", "private, no-store");
    result.headers.set("X-Content-Type-Options", "nosniff");
    result.headers.append("Vary", "Origin");
    if (origin) result.headers.set("Access-Control-Allow-Origin", origin);
    if (preflight) {
        result.headers.append("Vary", "Access-Control-Request-Method, Access-Control-Request-Headers");
        if (origin && response.ok) {
            result.headers.set("Access-Control-Allow-Methods", "GET, POST");
            result.headers.set("Access-Control-Allow-Headers", "Accept, Content-Type, X-Custom-Key, X-Group");
            result.headers.set("Access-Control-Max-Age", "600");
        }
    }
    return result;
}

export function withNguyenParisCors(handler, origins = ["https://nguyenparis.id.vn"]) {
    if (typeof handler !== "function") throw new TypeError("Thiếu hàm xử lý API của Worker.");
    const allowed = new Set(origins.map(allowOrigin));
    return async (request, env, ctx) => {
        const origin = request.headers.get("Origin");
        const preflight = request.method === "OPTIONS";
        if (origin !== null && !allowed.has(origin)) return prepare(failure(403, "origin_not_allowed"), null, preflight);
        if (preflight) {
            const method = request.headers.get("Access-Control-Request-Method");
            const requested = (request.headers.get("Access-Control-Request-Headers") || "").toLowerCase().split(",").map(name => name.trim()).filter(Boolean);
            if (!origin || !methods.has(method) || !requested.every(name => headers.has(name))) {
                return prepare(failure(403, "preflight_rejected"), null, true);
            }
            return prepare(new Response(null, { status: 204 }), origin, true);
        }
        if (!methods.has(request.method)) return prepare(failure(405, "method_not_allowed"), origin, false);
        try {
            const response = await handler(request, env, ctx);
            if (!(response instanceof Response)) return prepare(failure(502, "invalid_response"), origin, false);
            return prepare(response, origin, false);
        } catch (error) {
            const routing = Number(error?.code) === 1042 || /\berror(?:\s+code)?\s*:?\s*1042\b/i.test(error?.message || "");
            if (routing) return prepare(failure(502, 1042), origin, false);
            if (error?.code === "client_not_allowed") return prepare(failure(403, "client_not_allowed"), origin, false);
            const status = Number(error?.status);
            if (Number.isInteger(status) && status >= 400 && status < 500) return prepare(failure(status, "request_rejected"), origin, false);
            return prepare(failure(502, "worker_error"), origin, false);
        }
    };
}
