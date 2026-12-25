import { after, test } from "node:test";
import { createServer } from "node:http";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { withNguyenParisCors } from "../worker/cors.mjs";

const browser = await chromium.launch({
    channel: process.env.NP_BROWSER || "chrome",
    args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"]
});
after(() => browser.close());
const files = new Set(["index.html", "NguyenParis.html", "static/np-core.js", "static/nguyenparis.js", "static/markdown.js", "static/nguyenparis.css"]);
const types = { js: "text/javascript", css: "text/css", html: "text/html" };

function asset(req, res) {
    const path = req.url.slice(1);
    if (req.method === "GET" && files.has(path)) {
        res.setHeader("Content-Type", `${types[path.split(".").pop()]}; charset=utf-8`);
        res.end(readFileSync(path));
    } else {
        res.writeHead(path === "favicon.ico" ? 204 : 404);
        res.end();
    }
}

async function serve(t, handle) {
    const errors = [];
    const server = createServer(async (req, res) => {
        try {
            await handle(req, res);
        } catch (error) {
            errors.push(error.message);
            if (!res.headersSent) res.writeHead(500);
            res.end();
        }
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => {
        server.close();
        server.closeAllConnections();
        assert.deepEqual(errors, []);
    });
    return `http://127.0.0.1:${server.address().port}`;
}

async function openPage(t, url) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.setDefaultTimeout(5000);
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", msg => { if (msg.type() === "error" && /security policy/i.test(msg.text())) errors.push(msg.text()); });
    page.on("request", req => {
        if (new URL(req.url()).hostname !== "127.0.0.1") errors.push("Unexpected external request");
    });
    t.after(async () => {
        await page.close();
        assert.deepEqual(errors, []);
    });
    await page.goto(url);
    return page;
}

test("HTTP cục bộ: hiển thị từng phần, hoàn tất Markdown và ngắt kết nối khi dừng", { timeout: 15000 }, async t => {
    const requests = [];
    let stream;
    const site = await serve(t, async (req, res) => {
        if (!req.url.startsWith("/api/")) return asset(req, res);
        const body = [];
        for await (const chunk of req) body.push(chunk);
        requests.push({ path: req.url, data: JSON.parse(Buffer.concat(body)) });
        stream = res;
        res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" });
        res.write('data: {"candidates":[{"content":{"parts":[{"text":"**Xin "}]}}]}\r\n\r\n');
    });
    const page = await openPage(t, `${site}/index.html`);
    await page.click(".advanced summary");
    await page.selectOption("#worker-url", "local");
    await page.fill("#msg-input", "Bắt đầu");
    await page.press("#msg-input", "Enter");
    await page.waitForFunction(() => document.querySelector(".assistant .content")?.textContent === "**Xin ");
    assert.equal(await page.isVisible("#stop-btn"), true);
    assert.equal(await page.isEditable("#msg-input"), false);
    assert.equal(await page.locator(".assistant strong").count(), 0);
    assert.equal(requests.length, 1);
    assert.match(requests[0].path, /^\/api\/gemini-studio\/.+streamGenerateContent\?alt=sse$/);
    assert.equal(requests[0].data.contents[0].parts[0].text, "Bắt đầu");
    stream.end('data: {"candidates":[{"content":{"parts":[{"text":"chào**"}]},"finishReason":"STOP"}],"usageMetadata":{"totalTokenCount":11}}\n\n');
    await page.waitForSelector(".assistant strong");
    assert.equal(await page.innerText(".assistant strong"), "Xin chào");
    assert.equal(await page.textContent("#sess-tok"), "11");
    await page.goto(`${site}/NguyenParis.html`);
    assert.equal(await page.innerText(".assistant strong"), "Xin chào");
    await page.fill("#msg-input", "Dừng tại đây");
    await page.click("#send-btn");
    await page.waitForFunction(() => document.querySelector(".assistant .content.plain")?.textContent === "**Xin ");
    const closed = once(stream, "close");
    await page.click("#stop-btn");
    await closed;
    assert.equal(requests.length, 2);
    assert.equal(requests[1].data.contents.length, 3);
    assert.equal(await page.inputValue("#msg-input"), "Dừng tại đây");
    assert.equal(await page.isEditable("#msg-input"), true);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 1);
});

test("CORS cục bộ: Chrome gửi preflight và nhận JSON thành công, 402, 403, 1042", { timeout: 15000 }, async t => {
    const site = await serve(t, (req, res) => {
        if (req.url !== "/") return asset(req, res);
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end('<!DOCTYPE html><html lang="vi"><title>NguyenParis</title><script src="static/np-core.js"></script></html>');
    });
    const events = [];
    const worker = withNguyenParisCors(async req => {
        const path = new URL(req.url).pathname;
        if (path === "/402") return Response.json({ error: { code: "payment_required" } }, { status: 402 });
        if (path === "/403") return Response.json({ error: { code: "client_not_allowed" } }, { status: 403 });
        if (path === "/1042") throw new Error("Error 1042");
        return Response.json({ output_text: (await req.json()).message });
    }, [site]);
    const service = await serve(t, async (req, res) => {
        const body = [];
        for await (const chunk of req) body.push(chunk);
        events.push([req.method, req.url, req.headers.origin]);
        const request = new Request(`${service}${req.url}`, { method: req.method, headers: req.headers, body: body.length ? Buffer.concat(body) : undefined });
        const result = await worker(request);
        res.writeHead(result.status, Object.fromEntries(result.headers));
        res.end(Buffer.from(await result.arrayBuffer()));
    });
    const page = await openPage(t, `${site}/`);
    const results = await page.evaluate(async url => {
        const outcomes = [];
        for (const path of ["/chat", "/402", "/403", "/1042"]) {
            try {
                const response = await NP.request(url + path, {
                    method: "POST", mode: "chat", credentials: "omit",
                    headers: { "Content-Type": "application/json", "X-Group": "demo", "X-Custom-Key": "local-fixture" },
                    body: JSON.stringify({ message: "Kết nối cục bộ" })
                });
                outcomes.push(response.text);
            } catch (err) {
                outcomes.push([err.status, err.code]);
            }
        }
        return outcomes;
    }, service);
    assert.deepEqual(results, ["Kết nối cục bộ", [402, "api_error"], [403, "client_not_allowed"], [502, "1042"]]);
    assert.ok(events.some(([method]) => method === "OPTIONS"), JSON.stringify(events));
    assert.ok(events.every(([, , origin]) => origin === site));
    assert.equal(events.filter(([method]) => method === "POST").length, 4);
});
