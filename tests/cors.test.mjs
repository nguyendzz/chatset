import assert from "node:assert/strict";
import { test } from "node:test";
import { withNguyenParisCors } from "../worker/cors.mjs";

const origin = "https://nguyenparis.id.vn";
const path = "https://example.org/api";
const options = (headers = {}) => new Request(path, {
    method: "OPTIONS",
    headers: { Origin: origin, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "Content-Type, X-Custom-Key, X-Group", ...headers }
});

test("OPTIONS đúng origin không gọi API", async () => {
    let calls = 0;
    const worker = withNguyenParisCors(() => { calls++; });
    const result = await worker(options());
    assert.equal(result.status, 204);
    assert.equal(result.headers.get("Access-Control-Allow-Origin"), origin);
    assert.match(result.headers.get("Vary"), /Origin/);
    assert.match(result.headers.get("Access-Control-Allow-Headers"), /X-Group/);
    assert.equal(calls, 0);
});

test("Giới hạn origin, phương thức và header của trình duyệt", async () => {
    const worker = withNguyenParisCors(() => new Response("ok"));
    for (const overrides of [{ Origin: "null" }, { Origin: "https://example.net" }, { "Access-Control-Request-Method": "DELETE" }, { "Access-Control-Request-Headers": "X-Unknown" }]) {
        const result = await worker(options(overrides));
        assert.equal(result.status, 403);
        assert.equal(result.headers.has("Access-Control-Allow-Origin"), false);
    }
    assert.throws(() => withNguyenParisCors(() => {}, ["*"]));
    assert.throws(() => withNguyenParisCors(() => {}, ["http://example.com"]));
});

test("HTTP 403 được giữ nguyên và trình duyệt đọc được lỗi", async () => {
    const request = new Request(path, { headers: { Origin: origin } });
    const handler = withNguyenParisCors(req => {
        assert.equal(req, request);
        return Response.json({ error: { code: "client_not_allowed" } }, { status: 403, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Credentials": "true" } });
    });
    const response = await handler(request);
    assert.equal(response.status, 403);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
    assert.equal(response.headers.has("Access-Control-Allow-Credentials"), false);
    assert.match(response.headers.get("Cache-Control"), /no-store/);
    assert.equal((await response.json()).error.code, "client_not_allowed");
});

test("Streaming đi qua middleware mà không bị đọc trước", async () => {
    const source = new ReadableStream({ start(ctrl) { ctrl.enqueue(new TextEncoder().encode("data: [DONE]\n\n")); ctrl.close(); } });
    const handler = withNguyenParisCors(() => new Response(source, { headers: { "Content-Type": "text/event-stream" } }));
    const result = await handler(new Request(path));
    assert.equal(result.body, source);
    assert.equal(result.headers.has("Access-Control-Allow-Origin"), false);
    assert.equal(await result.text(), "data: [DONE]\n\n");
});

test("Lỗi 1042 ném ra trong Worker được chuẩn hóa và ẩn chi tiết nội bộ", async () => {
    const worker = withNguyenParisCors(() => { throw new Error("Error 1042: private route"); });
    const result = await worker(new Request(path, { headers: { Origin: origin } }));
    assert.equal(result.status, 502);
    assert.equal(result.headers.get("Access-Control-Allow-Origin"), origin);
    assert.deepEqual(await result.json(), { error: { code: 1042 } });
});

test("Worker giữ mã lỗi quyền và thanh toán khi handler ném ngoại lệ", async () => {
    for (const [details, expected, code] of [[{ status: 402 }, 402, "request_rejected"], [{ code: "client_not_allowed" }, 403, "client_not_allowed"], [{}, 502, "worker_error"]]) {
        const handler = withNguyenParisCors(() => { throw Object.assign(new Error("private detail"), details); });
        const result = await handler(new Request(path, { headers: { Origin: origin } }));
        assert.equal(result.status, expected);
        assert.equal(result.headers.get("Access-Control-Allow-Origin"), origin);
        assert.deepEqual(await result.json(), { error: { code } });
    }
});
