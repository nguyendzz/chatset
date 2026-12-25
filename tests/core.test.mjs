import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync("static/np-core.js", "utf8");
const encoder = new TextEncoder();
const core = fetch => runInNewContext(source + "\nNP", {
    fetch, location: { protocol: "https:" }, TextDecoder, setTimeout, clearTimeout, AbortController
});
const reply = (body, status = 200) => core(async () => new Response(body, { status }));
const send = (api, options = {}) => api.request("/mock", { mode: "chat", ...options });
const asJSON = value => JSON.parse(JSON.stringify(value));

function fragmented(raw, size = 3) {
    const bytes = encoder.encode(raw);
    let offset = 0;
    return reply(new ReadableStream({
        pull(stream) {
            if (offset >= bytes.length) return stream.close();
            stream.enqueue(bytes.slice(offset, offset + size));
            offset += size;
        }
    }));
}

for (const [status, body, code] of [
    [400, "<html>Bad request</html>", "api_error"],
    [400, JSON.stringify({ error: { code: "chat_completions_disabled" } }), "chat_completions_disabled"],
    [400, JSON.stringify({ error: { code: "unsupported_parameter", param: "stream_options" } }), "unsupported_stream_options"],
    [401, "invalid key", "api_error"],
    [402, JSON.stringify({ error: { message: "balance unavailable" } }), "api_error"],
    [403, JSON.stringify({ error: { code: "client_not_allowed" } }), "client_not_allowed"],
    [403, "forbidden", "api_error"],
    [404, "", "api_error"],
    [429, "Slow down", "api_error"],
    [503, "<title>Site unavailable</title>", "api_error"],
    [502, "<h1>Cloudflare Error 1042</h1>", "1042"],
    [500, JSON.stringify({ errors: [{ code: 1042 }] }), "1042"]
]) {
    test(`HTTP ${status} ${code}`, async () => {
        await assert.rejects(send(reply(body, status)), err => err.status === status && err.code === code && !err.message.includes("<html>"));
    });
}

test("Lỗi máy chủ không bị chép nguyên văn vào giao diện", async () => {
    const api = reply(JSON.stringify({ error: { message: "private server diagnostic", code: "bad_request" } }), 400);
    await assert.rejects(send(api), err => !api.describe(err).includes("private server diagnostic"));
});

test("Chỉ thông báo client_not_allowed khi máy chủ báo đúng mã từ chối", async () => {
    for (const [status, data] of [
        [403, { error: { code: "client_not_allowed", message: "private diagnostic" } }],
        [502, { response: { error: { code: "client_not_allowed" } } }],
        [200, { code: "client_not_allowed", error: { code: "forbidden" } }],
        [200, { type: "response.failed", response: { error: { code: "client_not_allowed" } } }]
    ]) {
        const api = reply(JSON.stringify(data), status);
        await assert.rejects(send(api), err => {
            assert.equal(err.status, 403);
            assert.equal(err.code, "client_not_allowed");
            assert.match(api.describe(err), /403.*client_not_allowed/);
            assert.doesNotMatch(api.describe(err), /private diagnostic/);
            return true;
        });
    }
    const denied = reply('{"error":{"code":"permission_denied"}}', 403);
    await assert.rejects(send(denied), err => err.status === 403 && !denied.describe(err).includes("client_not_allowed"));
    const answer = await send(reply('{"output_text":"HTTP 403 · client_not_allowed"}'));
    assert.equal(answer.text, "HTTP 403 · client_not_allowed");
});

test("Lỗi mạng hoặc CORS không bị gán nhầm mã HTTP", async () => {
    const api = core(() => { throw new TypeError("Network request failed"); });
    await assert.rejects(send(api), err => err.code === "network" && !err.status && /CORS/.test(err.hint));
});

test("Timeout trước khi có header và trong lúc chờ nội dung", async () => {
    const api = core((_, opts) => new Promise((resolve, reject) => opts.signal.addEventListener("abort", () => reject(opts.signal.reason))));
    await assert.rejects(send(api, { idleMs: 20 }), { code: "timeout" });
    const idle = core((_, opts) => new Response(new ReadableStream({
        start(stream) {
            stream.enqueue(encoder.encode(": keep-alive\n\n"));
            opts.signal.addEventListener("abort", () => stream.error(opts.signal.reason));
        }
    })));
    await assert.rejects(send(idle, { idleMs: 20 }), { code: "timeout" });
});

test("Hủy chủ động trước và trong khi đang chạy", async () => {
    const ctrl = new AbortController();
    let attempts = 0;
    const api = core((_, opts) => {
        attempts++;
        return new Promise((resolve, reject) => opts.signal.addEventListener("abort", () => reject(opts.signal.reason)));
    });
    const request = send(api, { signal: ctrl.signal });
    ctrl.abort();
    await assert.rejects(request, { code: "cancelled" });
    await assert.rejects(send(api, { signal: ctrl.signal }), { code: "cancelled" });
    assert.equal(attempts, 1);
});

test("SSE: UTF-8 từng byte, CRLF, nhiều dòng, không có newline cuối", async () => {
    const api = fragmented('\ufeff: ping\r\n\r\nevent: message\r\ndata:{"choices":[\r\ndata: {"delta":{"content":"Xin chào 🌐"}}]}\r\n\r\ndata: [DONE]', 1);
    const chunks = [];
    const result = await send(api, { onPiece: (k, s) => chunks.push([k, s]) });
    assert.deepEqual(chunks, [["content", "Xin chào 🌐"]]);
    assert.equal(result.text, "Xin chào 🌐");
});

test("SSE: dừng ngay ở DONE, hủy reader và nhả khóa", async () => {
    let cancelled = false;
    const body = new ReadableStream({
        start(stream) {
            stream.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"ok"}}]}\n\ndata: [DONE]\n\ndata: {"error":"ignored"}\n\n'));
        },
        cancel() { cancelled = true; }
    });
    assert.equal((await send(reply(body))).text, "ok");
    assert.equal(cancelled, true);
    assert.equal(body.locked, false);
});

test("Gemini: tổng, cache và token tư duy", async () => {
    const data = { candidates: [{ content: { parts: [{ thought: true, text: "Gợi ý" }, { text: "Đáp án" }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 10, cachedContentTokenCount: 2, candidatesTokenCount: 20, thoughtsTokenCount: 5, totalTokenCount: 35 } };
    const result = await send(fragmented(`data: ${JSON.stringify(data)}`));
    assert.deepEqual(asJSON(result), { text: "Đáp án", reasoning: "Gợi ý", meta: "", usage: { inTok: 10, outTok: 25, totalTok: 35, cachedTok: 2 } });
});

test("Responses: không lặp lại output đã stream, đọc usage khi hoàn tất", async () => {
    const api = fragmented('data:{"type":"response.reasoning_summary_text.delta","delta":"abc"}\n\ndata:{"type":"response.output_text.delta","delta":"ok"}\n\ndata:{"type":"response.completed","response":{"output_text":"ok","usage":{"input_tokens":40,"output_tokens":3,"input_tokens_details":{"cached_tokens":8}}}}\n\n');
    const result = await send(api);
    assert.equal(result.text, "ok");
    assert.equal(result.reasoning, "abc");
    assert.deepEqual(asJSON(result.usage), { inTok: 40, outTok: 3, totalTok: 43, cachedTok: 8 });
});

test("Flask: notice, reasoning, content và done", async () => {
    const raw = [{ type: "notice" }, { type: "reasoning", delta: "Tóm tắt" }, { type: "content", delta: "xin" }, { type: "content", delta: " chào" }, { type: "done", meta: "0.3 s" }];
    const result = await send(fragmented(raw.map(obj => `data:${JSON.stringify(obj)}`).join("\n\n")));
    assert.equal(result.meta, "0.3 s");
    assert.equal(result.reasoning, "Tóm tắt");
    assert.equal(result.text, "xin chào");
});

test("JSON không stream cho ba dạng trả lời", async () => {
    for (const obj of [
        { choices: [{ message: { content: "ok" } }] },
        { output: [{ content: [{ type: "output_text", text: "ok" }] }] },
        { candidates: [{ content: { parts: [{ text: "ok" }] } }] }
    ]) assert.equal((await send(reply(JSON.stringify(obj)))).text, "ok");
});

test("HTTP 200 nhưng lỗi bên trong, trang HTML, rỗng hoặc mất kết nối", async () => {
    for (const [body, code] of [
        ["<html>Invalid response</html>", "invalid_response"],
        ["", "invalid_response"],
        ["data: [DONE]", "empty"],
        ['data: {"type":"content","delta":"một phần"}', "incomplete"],
        ['data: {"type":"content","delta":"một phần"}\n\ndata: {bad}', "invalid_response"],
        ['data: {"type":"response.failed","response":{"error":{"code":"client_not_allowed"}}}', "client_not_allowed"],
        ['{"error":{"code":1042}}', "1042"],
        ["error code: 1042", "1042"]
    ]) await assert.rejects(send(fragmented(body)), { code });
    await assert.rejects(send(reply(null, 204)), { code: "invalid_response" });
});

test("Hạn mức 0, không giới hạn, thiếu số liệu và đơn vị quota", () => {
    const api = core();
    assert.equal(api.readBalance({ remaining: "0", used: 20 }).remaining, 0);
    assert.equal(api.readBalance({ data: { total_granted: "30.2", total_used: 10 } }).remaining, 20.2);
    assert.equal(api.readBalance({ unlimited: true }).unlimited, true);
    assert.equal(api.readBalance({ remain_quota: 1000 }).unit, "đơn vị");
    assert.equal(api.readBalance({ used: 0 }).remaining, null);
    assert.throws(() => api.readBalance({ remaining: "", used: null, granted: "NaN" }), /Chưa có/);
    assert.throws(() => api.readBalance({ remaining: false }), /Chưa có/);
});

test("Chi phí nhỏ được phân biệt với giá trị 0 và số liệu còn thiếu", () => {
    const api = core();
    assert.equal(api.formatCost(null), "—");
    assert.equal(api.formatCost(0), "$0.0000");
    assert.equal(api.formatCost(0.0000111), "$0.000011");
    assert.equal(api.formatCost(0.0000001), "< $0.000001");
    assert.equal(api.formatCost(1.25), "$1.2500");
});

test("Kiểm tra mô hình, tệp và khóa khi nhập", () => {
    const api = core();
    assert.equal(api.validModel("google/gemini-2.5-flash"), true);
    assert.equal(api.validModel(""), false);
    assert.equal(api.validModel("Tên có khoảng trắng"), false);
    assert.equal(api.validKey(""), true);
    assert.equal(api.validKey(undefined), false);
    assert.equal(api.validKey("a".repeat(513)), false);
    assert.equal(api.validKey("khóa có dấu"), false);
    const file = { type: "text/plain", name: "test.txt", size: 1000 };
    assert.throws(() => api.validateFiles(Array(7).fill(file)), /6 tệp/);
    assert.throws(() => api.validateFiles([{ ...file, size: 700000 }]), /quá lớn/);
    assert.throws(() => api.validateFiles([{ type: "application/pdf", name: "a.pdf", size: 100 }]), /Định dạng/);
    assert.doesNotThrow(() => api.validateFiles([{ type: "application/pdf", name: "a.pdf", size: 100 }], true));
    assert.throws(() => api.validateFiles([{ ...file, size: -1 }]), /không hợp lệ/);
    assert.throws(() => api.validateFiles(Array(3).fill({ name: "a.png", type: "image/png", size: 6 * 1024 * 1024 })), /16 MB/);
});

test("Giữ đúng mã lỗi khi API bọc lỗi trong HTTP 200 hoặc HTML Cloudflare", async () => {
    for (const [raw, status, code] of [
        ['{"code":"payment_required","status":402}', 402, "api_error"],
        ['{"data":{"error":{"code":"client_not_allowed"}}}', 403, "client_not_allowed"],
        ['{"message":"Cloudflare Error 1042"}', 0, "1042"],
        ['{"error":{"type":"insufficient_quota","code":"billing"}}', 402, "api_error"],
        ['{"code":"unsupported_parameter","param":"stream_options"}', 400, "unsupported_stream_options"],
        ['{"code":"chat_completions_disabled"}', 400, "chat_completions_disabled"],
        ['{"code":"rate_limit_exceeded"}', 429, "api_error"],
        ["HTTP: 404 model not found", 404, "api_error"],
        ["404", 404, "api_error"],
        ['{"error":{"status":"NOT_FOUND"}}', 404, "api_error"],
        ['{"error":{"status":"RESOURCE_EXHAUSTED"}}', 429, "api_error"],
        ['{"status":1042}', 0, "1042"],
        ["<h1><span>Error</span><span>1042</span></h1>", 0, "1042"],
        ['event: error\ndata: {"message":"HTTP 402"}\n\n', 402, "api_error"],
        ['data: {"type":"error","text":"HTTP 400 chat_completions_disabled"}', 400, "chat_completions_disabled"]
    ]) await assert.rejects(send(fragmented(raw)), { status, code });
});

test("Responses: ghép nhiều phần và bổ sung phần thiếu khi có kết quả hoàn chỉnh", async () => {
    const events = [
        { type: "response.output_text.delta", output_index: 0, content_index: 0, delta: "Kết" },
        { type: "response.output_text.done", output_index: 0, content_index: 0, text: "Kết quả" },
        { type: "response.output_text.done", output_index: 0, content_index: 1, text: " từ" },
        { type: "response.output_text.done", output_index: 1, content_index: 0, text: " hai" },
        { type: "response.completed", response: { output_text: "Kết quả từ hai mục" } }
    ];
    const chunks = [];
    const result = await send(fragmented(events.map(e => `data: ${JSON.stringify(e)}\n\n`).join(""), 1), { onPiece: (_, text) => chunks.push(text) });
    assert.equal(result.text, "Kết quả từ hai mục");
    assert.equal(chunks.join(""), result.text);
});

test("SSE: chỉ một dòng kết thúc sau DONE cũng đóng kết nối đang mở", async () => {
    let closed = false;
    const body = new ReadableStream({
        start(stream) {
            stream.enqueue(encoder.encode('data: {"type":"content","delta":"Nội dung"}\ndata: [DONE]\n'));
        },
        cancel() { closed = true; }
    });
    assert.equal((await send(reply(body), { idleMs: 200 })).text, "Nội dung");
    assert.ok(closed);
    assert.equal(body.locked, false);
});

test("Phân biệt thiếu số token, tổng chưa đủ, chi tiết chưa đủ và số 0 thực", () => {
    const api = core();
    assert.equal(api.normalizeUsage({ input_tokens: -1, completion_tokens: 0.2 }), null);
    assert.equal(api.normalizeUsage({ input_tokens: Number.MAX_SAFE_INTEGER, output_tokens: 5 }), null);
    const incomplete = api.normalizeUsage({ input_tokens: 8 });
    assert.equal(incomplete.missingTotal, true);
    assert.equal(incomplete.missingBreakdown, true);
    const onlyTotal = api.normalizeUsage({ total_tokens: 10 });
    assert.equal(onlyTotal.missingTotal, undefined);
    assert.equal(onlyTotal.missingBreakdown, true);
    assert.equal(api.normalizeUsage({ input_tokens: 0, output_tokens: 0 }).missingBreakdown, undefined);
    assert.equal(api.normalizeUsage({ total_tokens: 12, input_tokens: 5, output_tokens: 5 }).missingBreakdown, true);
});

test("Lỗi quyền hoặc số dư do dịch vụ trung gian báo không bị nhầm với quá tải", async () => {
    for (const [raw, status] of [
        ['{"error":{"code":403}}', 403],
        ['{"error":{"code":"insufficient_balance"}}', 402],
        ['{"error":{"message":"upstream HTTP 401"}}', 401],
        ['{"error":{"code":"rate_limit_exceeded"}}', 429]
    ]) await assert.rejects(send(reply(raw, 502)), { status });
});

test("Responses: chỉ có output_text.done và completed vẫn hiển thị đúng một lần", async () => {
    const raw = 'data: {"type":"response.output_text.done","text":"Kết quả"}\n\ndata: {"type":"response.completed","response":{"output_text":"Kết quả"}}\n\n';
    assert.equal((await send(fragmented(raw))).text, "Kết quả");
});

test("Hủy trình đọc khi phần thân đứng yên dù nguồn không theo dõi AbortSignal", async () => {
    for (const reason of ["cancelled", "timeout"]) {
        const ctrl = new AbortController();
        let released = false;
        const body = new ReadableStream({
            start(stream) { stream.enqueue(encoder.encode('data: {"type":"content","delta":"a"}\n\n')); },
            cancel() { released = true; }
        });
        await assert.rejects(send(reply(body), {
            signal: ctrl.signal,
            idleMs: 500,
            maxMs: 35,
            onPiece() { if (reason === "cancelled") ctrl.abort(); }
        }), { code: reason });
        assert.equal(released, true);
        assert.equal(body.locked, false);
    }
});

test("Trả về 204, nội dung trống hoặc JSON khi xóa hội thoại; không coi HTML là thành công", async () => {
    for (const [raw, status] of [[null, 204], ["", 200], ["OK", 200], ['{"ok":true}', 200]]) {
        await reply(raw, status).request("/mock", { mode: "empty" });
    }
    await assert.rejects(reply("<html>Maintenance</html>").request("/mock", { mode: "empty" }), { code: "invalid_response" });
    await assert.rejects(reply('{"error":{"code":404}}').request("/mock", { mode: "empty" }), { status: 404 });
});

test("SSE tách ở mọi biên từ 1 đến 16 byte, hỗ trợ kiểu xuống dòng CR, LF và CRLF", async () => {
    const lines = ["id: 44", "retry: 3000", "event: content", 'data: {"delta":"Tôi 🌏"}', "", 'data: {"type":"content","delta":" hiểu"}', "", "data: [DONE]", ""];
    for (const newline of ["\r", "\n", "\r\n"]) {
        for (let n = 1; n <= 16; n++) {
            assert.equal((await send(fragmented(lines.join(newline), n))).text, "Tôi 🌏 hiểu");
        }
    }
});

test("Không xác nhận hoàn tất nếu đã chạm giới hạn token", async () => {
    for (const obj of [
        { candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: "đầu" }] } }] },
        { choices: [{ finish_reason: "length", delta: { content: "đầu" } }] }
    ]) {
        const pieces = [];
        await assert.rejects(send(fragmented(`data: ${JSON.stringify(obj)}\n\ndata: [DONE]`), { onPiece: (k, s) => pieces.push(s) }), { code: "incomplete" });
        assert.deepEqual(pieces, ["đầu"]);
    }
});

test("Từ chối UTF-8 sai, phản hồi quá lớn và dữ liệu số không hợp lệ", async () => {
    await assert.rejects(send(reply(Uint8Array.from([255, 254, 0]))), { code: "invalid_response" });
    await assert.rejects(send(reply(JSON.stringify({ output_text: "a".repeat(2000001) }))), { code: "too_large" });
    const api = core();
    assert.equal(api.number("0x10"), null);
    assert.equal(api.number("1.25e-4"), 0.000125);
    assert.equal(api.number("∞"), null);
    assert.equal(api.readBalance({ data: { remaining: "0" }, currency: "VND" }).unit, "VND");
});
