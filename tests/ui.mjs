import { chromium } from "playwright-core";
import axe from "axe-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test, after } from "node:test";

const origin = "http://localhost:4173";
const browser = await chromium.launch({ channel: process.env.NP_BROWSER || "chrome" });
after(() => browser.close());
const assets = new Set(["index.html", "NguyenParis.html", "templates/index.html", "static/markdown.js", "static/np-core.js", "static/server-chat.js", "static/nguyenparis.css", "static/nguyenparis.js"]);
const types = { html: "text/html", css: "text/css", js: "text/javascript" };
const cors = { "access-control-allow-origin": origin, "access-control-allow-methods": "GET, POST, OPTIONS, DELETE", "access-control-allow-headers": "Content-Type, X-Custom-Key, X-Group" };
const json = (data, status = 200) => ({ json: data, status });
const sse = (...events) => ({ contentType: "text/event-stream", body: events.map(e => "data:" + (typeof e === "string" ? e : JSON.stringify(e))).join("\r\n\r\n") });
const answer = text => sse({ choices: [{ delta: { content: text } }] }, { usage: { prompt_tokens: 10, completion_tokens: 5 } }, "[DONE]");
const gemini = text => json({ candidates: [{ content: { parts: [{ text }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 2 } });
const deferred = () => {
    let resolve;
    const promise = new Promise(r => { resolve = r; });
    return { promise, resolve };
};

async function fixture(t, { width = 1366, height = 768, file = "index.html", handler, seed, touch = false } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: "reduce", serviceWorkers: "block" });
    context.setDefaultTimeout(4500);
    const requests = [], errors = [];
    context.on("weberror", event => errors.push(event.error().message));
    context.on("console", msg => {
        if (msg.type() === "error" && /security policy|uncaught|syntaxerror/i.test(msg.text())) errors.push(msg.text().slice(0, 200));
    });
    await context.route("**/*", async route => {
        const req = route.request();
        const url = new URL(req.url());
        const path = url.pathname.slice(1);
        if (url.origin === origin && assets.has(path)) {
            return route.fulfill({ body: readFileSync(path), contentType: `${types[path.split(".").pop()]}; charset=utf-8` });
        }
        if (url.origin === origin && path === "favicon.ico") return route.fulfill({ status: 204 });
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        requests.push(req);
        if (!handler) return route.abort();
        const response = await handler(req, requests.length);
        if (!response) return route.abort();
        return route.fulfill({ headers: cors, ...response });
    });
    async function openTab(init) {
        const page = await context.newPage();
        if (init) await page.addInitScript(init);
        await page.goto(`${origin}/${file}`);
        return page;
    }
    t.after(async () => {
        await context.close();
        assert.deepEqual(errors, []);
    });
    return { page: await openTab(seed), requests, openTab };
}

async function send(page, text) {
    await page.fill("#msg-input", text);
    await page.click("#send-btn");
}

async function done(page) {
    await page.waitForSelector("#stop-btn", { state: "hidden" });
    assert.equal(await page.locator("#msg-input").isEditable(), true);
}

async function accessible(page) {
    if (!await page.evaluate(() => !!window.axe)) await page.evaluate(axe.source);
    const violations = await page.evaluate(async () => (await window.axe.run()).violations.map(v => [v.id, v.nodes.map(n => n.target)]));
    assert.deepEqual(violations, []);
}

async function checkLayout(page) {
    const issues = await page.evaluate(() => {
        const selectors = ["#send-btn", "#msg-input", "#theme-toggle-btn", "#model-pill-btn", "#quota-pill", ".header-brand", ".error-card", ".error-action-btn", "#model-popover"];
        const problems = [];
        for (const el of document.querySelectorAll(selectors.join(","))) {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            if (r.x < -1 || r.right > innerWidth + 1 || (el.closest(".input-shell") && (r.y < -1 || r.bottom > innerHeight + 1))) problems.push(el.className);
        }
        if (document.documentElement.scrollWidth > innerWidth) problems.push("overflow");
        return problems;
    });
    assert.deepEqual(issues, []);
}

for (const [width, height] of [[1440, 900], [1024, 640], [820, 600], [390, 844], [375, 667], [320, 540], [667, 320]]) {
    test(`Giao diện ${width} × ${height}`, async t => {
        const { page, requests } = await fixture(t, { width, height });
        assert.equal(await page.title(), "NguyenParis");
        await checkLayout(page);
        await page.click("#model-pill-btn");
        await checkLayout(page);
        await page.click('[data-p="codecraft"]');
        await page.fill("#model-search", "claude");
        assert.ok(await page.locator("#mp-list .mp-item").count());
        await page.locator("#mp-list .mp-item").first().click();
        assert.match(await page.locator("#model-pill-label").innerText(), /claude/);
        await page.click("#model-pill-btn");
        await page.click(".mp-effort-trigger");
        await page.locator("#mp-effort-list .mp-item").nth(1).click();
        assert.equal(await page.inputValue("#effort"), "instant");
        await page.click("#theme-toggle-btn");
        assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
        if (width <= 820) {
            await page.click("#mobile-menu-btn");
            assert.equal(await page.locator("#main-area").evaluate(el => el.inert), true);
            await page.keyboard.press("Escape");
            assert.equal(await page.locator("#sidebar").evaluate(el => el.inert), true);
            await page.fill("#msg-input", "Dòng 1");
            await page.locator("#msg-input").press("Enter");
            assert.equal(await page.inputValue("#msg-input"), "Dòng 1\n");
        } else {
            await page.keyboard.press("Control+b");
            await page.click("#sidebar-expand-btn");
        }
        assert.equal(requests.length, 0);
    });
}

for (const file of ["index.html", "NguyenParis.html"]) {
    test(`${file} · tải đúng thư viện, lưu lịch sử, thống kê, Markdown và khôi phục`, async t => {
        const { page, requests } = await fixture(t, { file, handler: () => gemini("**Xin chào**\n\n```js\nconst total = 3;\n```\n\n[Trang chủ](https://example.org)") });
        assert.equal(requests.length, 0);
        await page.fill("#api-key", "local-test-only");
        await send(page, "Chào bạn");
        await done(page);
        assert.equal(requests.length, 1);
        assert.equal(requests[0].postDataJSON().contents.length, 1);
        assert.equal(requests[0].headers()["x-custom-key"], "local-test-only");
        assert.equal(await page.locator(".assistant .content strong").innerText(), "Xin chào");
        assert.equal(await page.locator(".code-copy-btn").count(), 1);
        assert.equal(await page.getAttribute(".assistant .content a", "rel"), "noopener noreferrer nofollow");
        assert.equal(await page.locator("#sess-tok").textContent(), "5");
        assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes("local-test-only")), false);
        await page.reload();
        assert.equal(await page.inputValue("#api-key"), "");
        assert.equal(await page.locator(".assistant .content strong").innerText(), "Xin chào");
        await send(page, "Câu tiếp theo");
        await done(page);
        assert.equal(requests[1].postDataJSON().contents.length, 3);
        await page.click("#new-chat");
        await page.locator(".conv-title").first().click();
        assert.equal(await page.locator(".msg-row").count(), 4);
        page.once("dialog", dialog => dialog.accept());
        await page.click(".del-btn");
        assert.equal(await page.locator(".msg-row").count(), 0);
    });
}

test("403: một yêu cầu, giữ nháp và chuyển dịch vụ theo thao tác người dùng", async t => {
    const { page, requests } = await fixture(t, { width: 390, height: 760, handler: (_, i) => i === 1 ? json({ error: { code: "client_not_allowed", message: "private diagnostic" } }, 403) : gemini("OK") });
    await page.click("#model-pill-btn");
    await page.click('[data-p="xingchi"]');
    const firstModel = page.locator("#mp-list .mp-item").first();
    assert.match(await firstModel.innerText(), /gpt-6\.1-sol/);
    assert.equal(await firstModel.getAttribute("aria-pressed"), "true");
    await page.locator("#mp-list .mp-item").filter({ hasText: "gpt-6.3-astra" }).click();
    await send(page, "Tin cần gửi");
    await done(page);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].headers()["x-client-mode"], undefined);
    assert.equal(await page.inputValue("#msg-input"), "Tin cần gửi");
    assert.equal(await page.textContent("#status"), "Lỗi 403");
    assert.match(await page.getAttribute("#model-pill-btn", "aria-label"), /403/);
    assert.match(await page.innerText(".error-title"), /403/);
    assert.match(await page.innerText(".error-card"), /client_not_allowed/);
    assert.match(await page.innerText(".error-card"), /xingchiapi.*gpt-6\.3-astra/);
    assert.match(await page.innerText(".error-card"), /GPT公益.*Worker/);
    assert.match(await page.innerText(".error-card"), /Không gửi X-Group/);
    assert.doesNotMatch(await page.innerText(".error-card"), /private diagnostic/);
    await checkLayout(page);
    await accessible(page);
    await page.locator(".error-card").getByRole("button", { name: "Cấu hình API" }).click();
    assert.equal(await page.locator("#sidebar").evaluate(el => el.inert), false);
    assert.match(await page.innerText("#group-key-hint"), /gpt-6\.1-sol/);
    await page.click("#group-key-hint button");
    assert.equal(await page.inputValue("#model"), "gpt-6.1-sol");
    assert.doesNotMatch(await page.getAttribute("#model-pill-btn", "aria-label"), /403/);
    assert.equal(await page.inputValue("#msg-input"), "Tin cần gửi");
    assert.match(await page.innerText(".error-card"), /gpt-6\.3-astra/);
    await page.keyboard.press("Escape");
    await page.locator(".error-card").getByRole("button", { name: "Chọn mô hình" }).click();
    assert.equal(await page.isVisible("#model-popover"), true);
    assert.equal(await page.innerText(".mp-badge.blocked"), "403");
    await accessible(page);
    await page.keyboard.press("Escape");
    assert.equal(requests.length, 1);
    await page.getByText("Chuyển sang Gemini", { exact: true }).click();
    assert.equal(requests.length, 1);
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests.length, 2);
    assert.equal(requests[1].postDataJSON().contents.length, 1);
    assert.equal(await page.locator(".msg-row").count(), 2);
});

test("403: sửa lựa chọn đã lưu rồi chủ động gửi lại cùng tệp ở 320px", async t => {
    const { page, requests } = await fixture(t, {
        width: 320, height: 540, touch: true, file: "NguyenParis.html",
        seed: () => {
            localStorage.csp_provider_v3 = "xingchi";
            localStorage.csp_models_v3 = JSON.stringify({ xingchi: "gpt-6.3-astra" });
            localStorage.np_worker = "local";
        },
        handler: (_, i) => i === 1 ? json({ error: { code: "client_not_allowed" } }, 403) : json({ output_text: "Đã nhận" })
    });
    await page.setInputFiles("#file-input", { name: "nhap.txt", mimeType: "text/plain", buffer: Buffer.from("Tệp ban đầu") });
    await send(page, "Giữ tin này");
    await done(page);
    assert.equal(requests[0].url(), `${origin}/api/xingchi/responses`);
    assert.equal(requests[0].postDataJSON().model, "gpt-6.3-astra");
    assert.match(await page.innerText(".error-card"), /máy chủ \/api/);
    await checkLayout(page);
    await page.locator(".error-card").getByRole("button", { name: "Chọn mô hình" }).click();
    const firstModel = page.locator("#mp-list .mp-item").first();
    assert.match(await firstModel.innerText(), /Mặc định nhóm/);
    assert.equal(await page.locator("#mp-list").evaluate(el => el.scrollTop), 0);
    await firstModel.click();
    assert.equal(requests.length, 1);
    assert.equal(await page.inputValue("#msg-input"), "Giữ tin này");
    assert.equal(await page.locator(".pending-file-chip").count(), 1);
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests.length, 2);
    assert.equal(requests[1].postDataJSON().model, "gpt-6.1-sol");
    assert.deepEqual(requests[1].postDataJSON().input, requests[0].postDataJSON().input);
    assert.equal(await page.locator(".error-card, .pending-file-chip").count(), 0);
    assert.equal(await page.innerText(".assistant .content"), "Đã nhận");
});

for (const file of ["index.html", "NguyenParis.html"]) {
    test(`${file} · xingchiapi ưu tiên mô hình mặc định của nhóm khi chưa chọn mô hình`, async t => {
        const { page, requests } = await fixture(t, { file, handler: () => json({ output_text: "Đã nhận" }) });
        await page.selectOption("#provider", "xingchi");
        assert.equal(await page.textContent("#group-active-name"), "GPT公益");
        assert.equal(await page.inputValue("#model"), "gpt-6.1-sol");
        await page.click("#group-trigger");
        await page.click(".group-row.active");
        assert.equal(await page.inputValue("#model"), "gpt-6.1-sol");
        assert.equal(requests.length, 0);
        await send(page, "Tin đầu tiên");
        await done(page);
        assert.equal(requests[0].postDataJSON().model, "gpt-6.1-sol");
        await page.selectOption("#model", "gpt-6.2-sol");
        await page.reload();
        assert.equal(await page.inputValue("#model"), "gpt-6.2-sol");
        assert.equal(requests.length, 1);
    });
}

test("Nhóm tùy chỉnh: khôi phục mô hình và tôn trọng danh sách máy chủ sau khi tải lại", async t => {
    const { page, requests } = await fixture(t, {
        seed: () => {
            localStorage.csp_groups_v1 = JSON.stringify([{ id: "custom", name: "Nhóm A", model: "custom-model" }]);
            localStorage.csp_provider_v3 = "xingchi";
        },
        handler: (_, i) => json({ data: i === 1 ? ["gpt-6.3-astra", "custom-model"] : ["model-listed"] })
    });
    assert.equal(await page.inputValue("#model"), "custom-model");
    await page.selectOption("#model", "gpt-6.2-sol");
    await page.click("#btn-refresh-models");
    await page.waitForSelector("#btn-refresh-models:enabled");
    assert.equal(await page.inputValue("#model"), "custom-model");
    await page.click("#btn-refresh-models");
    await page.waitForSelector("#btn-refresh-models:enabled");
    assert.equal(await page.inputValue("#model"), "model-listed");
    assert.equal(await page.locator("#model option").count(), 1);
    assert.match(await page.innerText("#group-key-hint"), /không có trong danh sách/);
    await page.click("#group-trigger");
    await page.click(".group-row.active");
    assert.equal(await page.inputValue("#model"), "model-listed");
    assert.equal(await page.locator("#model option").count(), 1);
    assert.deepEqual(requests.map(req => req.method()), ["GET", "GET"]);
});

test("403: xác định nguồn khóa của lượt gửi, giữ kín khóa và giữ bản nháp", async t => {
    const { page, requests } = await fixture(t, { handler: () => json({ error: { code: "client_not_allowed", message: "private diagnostic" } }, 403) });
    await page.selectOption("#provider", "xingchi");
    await page.fill("#api-key", "fixture-provider");
    await page.click("#manage-groups");
    await page.fill("#gf-name", "Nhóm kiểm tra");
    await page.fill("#gf-key", "fixture-group");
    await page.fill("#gf-model", "custom-model");
    await page.click("#save-group");
    await page.check("#send-x-group");
    await page.click("#close-group");
    assert.match(await page.innerText("#group-key-hint"), /ưu tiên hơn khóa xingchiapi/);
    assert.match(await page.getAttribute("#api-key", "placeholder"), /khóa của nhóm/);
    await send(page, "Tin bị từ chối");
    await done(page);
    assert.equal(requests[0].headers()["x-custom-key"], "fixture-group");
    assert.equal(requests[0].headers()["x-group"], encodeURIComponent("Nhóm kiểm tra"));
    assert.match(await page.innerText(".error-card"), /Nhóm kiểm tra.*khóa riêng của nhóm/i);
    assert.match(await page.innerText(".error-card"), /Đã gửi X-Group/);
    assert.doesNotMatch(await page.innerText(".error-card"), /fixture-|private diagnostic/);
    await page.click("#group-trigger");
    await page.locator(".group-row").first().click();
    assert.match(await page.innerText(".error-card"), /Nhóm kiểm tra.*khóa riêng của nhóm/i);
    assert.match(await page.innerText("#group-key-hint"), /Dùng khóa riêng của xingchiapi/);
    assert.equal(requests.length, 1);
    assert.equal(await page.inputValue("#msg-input"), "Tin bị từ chối");
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests[1].headers()["x-custom-key"], "fixture-provider");
    assert.match(await page.innerText(".error-card"), /GPT公益.*khóa riêng của xingchiapi/i);
    assert.doesNotMatch(await page.innerText(".error-card"), /fixture-|private diagnostic/);
    await page.selectOption("#model", "gpt-6.2-sol");
    assert.match(await page.innerText("#group-key-hint"), /gpt-6\.1-sol.*403/);
    assert.equal(await page.locator("#group-key-hint button").count(), 0);
    await page.fill("#api-key", "fixture-replacement");
    assert.equal(await page.locator("#group-key-hint button").count(), 1);
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes("fixture-")), false);
    assert.equal(requests.length, 2);
});

test("CodeCraft: chỉ bỏ stream_options khi máy chủ báo không hỗ trợ", async t => {
    const { page, requests } = await fixture(t, { handler: (_, i) => {
        if (i === 1) return json({ error: { code: "invalid_request_error" } }, 400);
        if (i === 2) return json({ error: { code: "unsupported_parameter", param: "stream_options" } }, 400);
        return answer("Xong");
    } });
    await page.selectOption("#provider", "codecraft");
    await send(page, "Nội dung");
    await done(page);
    assert.equal(requests.length, 1);
    assert.match(await page.innerText(".error-title"), /400/);
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests.length, 3);
    assert.ok(requests[1].postDataJSON().stream_options);
    assert.equal(requests[2].postDataJSON().stream_options, undefined);
    assert.equal(await page.innerText(".assistant .content"), "Xong");
    await page.click("#quota-pill");
    for (const tab of ["month", "quarter", "detail", "week"]) {
        await page.click(`[data-tab="${tab}"]`);
        assert.equal(await page.getAttribute(`[data-tab="${tab}"]`, "aria-pressed"), "true");
        assert.match(await page.innerText(".stats-table tbody tr:first-child"), tab === "detail" ? /10\s+5/ : /15/);
    }
});

test("Không tự gửi lại khi gặp 402, 403, 1042, HTML hoặc lỗi mạng", async t => {
    const replies = [
        json({ error: { code: "billing" } }, 402),
        json({ response: { error: { code: "client_not_allowed" } } }, 502),
        { status: 502, body: "Error 1042" },
        { contentType: "text/html", body: "<p>Đang bảo trì</p>" },
        null
    ];
    const { page, requests } = await fixture(t, { handler: (_, i) => replies[i - 1] });
    await page.click(".advanced summary");
    await page.check("#auto-fallback");
    for (const [idx, title] of [/402/, /403.*client_not_allowed/, /1042/, /không hợp lệ/, /CORS/].entries()) {
        await send(page, `Lần ${idx}`);
        await done(page);
        assert.match(await page.innerText(".error-card"), title);
        assert.equal(requests.length, idx + 1);
        assert.equal(await page.inputValue("#msg-input"), `Lần ${idx}`);
    }
});

test("Gemini: tuyến thứ hai khi 404, dùng cùng mô hình", async t => {
    const { page, requests } = await fixture(t, { handler: (_, i) => i === 1 ? { status: 404, body: "Not found" } : gemini("Hoàn thành") });
    await send(page, "Câu hỏi");
    await done(page);
    assert.equal(requests.length, 2);
    assert.match(requests[0].url(), /gemini-studio/);
    assert.match(requests[1].url(), /publishers\/google/);
    assert.equal(await page.innerText(".assistant .content"), "Hoàn thành");
});

test("Gửi liên tiếp, dừng và đổi hội thoại khi đang tải", async t => {
    const first = deferred(), second = deferred();
    const { page, requests } = await fixture(t, { handler: (_, i) => i === 1 ? first.promise : i === 2 ? second.promise : gemini("Mới") });
    await send(page, "Bản nháp");
    await page.locator("#msg-input").press("Enter");
    assert.equal(requests.length, 1);
    await page.click("#stop-btn");
    await done(page);
    assert.equal(await page.inputValue("#msg-input"), "Bản nháp");
    first.resolve(gemini("Đã hủy"));
    await page.click("#send-btn");
    await page.waitForSelector(".thinking-inline");
    await page.click("#new-chat");
    second.resolve(gemini("Không được lưu"));
    await send(page, "Câu hỏi mới");
    await done(page);
    assert.equal(await page.innerText(".assistant .content"), "Mới");
    assert.equal(await page.locator(".thinking-inline").count(), 0);
    assert.equal(await page.locator(".msg-row").count(), 2);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 1);
});

test("Quota: không nhận số dư cũ khi đổi nhà cung cấp", async t => {
    const delayed = deferred();
    const { page } = await fixture(t, { handler: (_, i) => i === 1 ? delayed.promise : json({ ok: true, remaining: 2, granted: 10, used: 8 }) });
    await page.selectOption("#provider", "codecraft");
    await page.click("#quota-pill");
    await page.click("#btn-balance");
    await page.selectOption("#provider", "gemini");
    delayed.resolve(json({ ok: true, remaining: 99 }));
    assert.match(await page.innerText("#balance-box"), /Google/);
    await page.selectOption("#provider", "xingchi");
    await page.click("#btn-balance");
    await page.waitForSelector("#balance-box progress");
    assert.equal(await page.locator("progress").evaluate(el => el.value), 20);
    assert.equal(await page.locator("#quota-label").textContent(), "$2");
    assert.match(await page.getAttribute("#quota-pill", "aria-label"), /\$2/);
    assert.match(await page.innerText(".balance-card"), /20%/);
    await accessible(page);
    await page.fill("#api-key", "changed-key");
    assert.equal(await page.locator("#quota-label").textContent(), "Hạn mức");
});

test("Danh sách mô hình, group và tùy chọn được lưu riêng với khóa", async t => {
    const { page, requests } = await fixture(t, { handler: (_, i) => i === 1 ? json({ data: [{ id: "sample-model" }, { id: "model không hợp lệ" }] }) : answer("OK") });
    await page.selectOption("#provider", "xingchi");
    assert.equal(await page.locator("#btn-check-live").isVisible(), false);
    await page.click("#btn-refresh-models");
    await page.waitForFunction(() => document.getElementById("model").value === "sample-model");
    assert.equal(await page.locator("#model option").count(), 1);
    await page.click("#group-trigger");
    await accessible(page);
    await page.keyboard.press("Escape");
    await page.click("#manage-groups");
    await page.fill("#gf-name", "Nhóm dùng thử");
    await page.fill("#gf-model", "test-model");
    await page.fill("#gf-key", "private-group-test");
    await page.fill("#gf-rate", "-1");
    await page.click("#save-group");
    assert.match(await page.innerText("#group-alert"), /Hệ số/);
    await page.fill("#gf-rate", "0.5");
    await page.click("#save-group");
    await page.check("#send-x-group");
    await page.click("#close-group");
    assert.equal(await page.inputValue("#model"), "test-model");
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes("private-group-test")), false);
    await send(page, "Kiểm tra");
    await done(page);
    assert.equal(requests[1].headers()["x-custom-key"], "private-group-test");
    assert.equal(requests[1].headers()["x-group"], encodeURIComponent("Nhóm dùng thử"));
    assert.equal(requests.length, 2);
});

test("Tệp văn bản, ảnh, lỗi ảnh và giới hạn tệp", async t => {
    const { page, requests } = await fixture(t, { handler: () => gemini("Đã đọc tệp") });
    const text = { name: "sample.txt", mimeType: "text/plain", buffer: Buffer.from("Xin chào") };
    await page.setInputFiles("#file-input", Array(7).fill(text));
    assert.match(await page.innerText("#composer-note"), /6 tệp/);
    await page.setInputFiles("#file-input", { name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("zzz") });
    await page.click("#send-btn");
    await done(page);
    assert.match(await page.innerText("#composer-note"), /đọc được tệp/);
    await page.click(".pending-file-chip button");
    const image = await page.locator(".brand-sparkle").first().screenshot();
    await page.setInputFiles("#file-input", [text, { name: "sample.png", mimeType: "image/png", buffer: image }]);
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests.length, 1);
    const parts = requests[0].postDataJSON().contents[0].parts;
    assert.match(parts[0].text, /Xin chào/);
    assert.equal(parts[1].inline_data.mime_type, "image/jpeg");
    assert.equal(await page.locator(".preview").count(), 1);
});

test("Dữ liệu cũ không hợp lệ, mất quyền lưu và khóa cũ", async t => {
    const { page } = await fixture(t, { seed: () => {
        localStorage.csp_stats_v3 = '{"total_cost":"unknown", "daily":null}';
        localStorage.csp_convs_v3 = "{";
        localStorage.csp_groups_v1 = '[{"id":"one","name":"Nhóm 1","apiKey":"old-key"}]';
        localStorage.csp_provider_v3 = "missing";
        localStorage.csp_keys_v4 = '{"gemini":"old-key"}';
    }, handler: () => gemini("Đã nhận") });
    assert.equal(await page.inputValue("#provider"), "gemini");
    assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes("old-key")), false);
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }; });
    await send(page, "Tin nhắn");
    await done(page);
    assert.equal(await page.innerText(".assistant .content"), "Đã nhận");
    assert.match(await page.innerText("#composer-note"), /Chưa lưu/);
});

test("Flask: lịch sử, xóa, thống kê, SSE và lỗi phản hồi", async t => {
    const { page } = await fixture(t, { file: "templates/index.html", handler: req => {
        const path = new URL(req.url()).pathname;
        if (path === "/api/stats") return json({ total_tokens: 8, total_cost: "1.25", total_messages: 2, remaining: 1 });
        if (path === "/api/conversations") return json([{ id: "c1", title: "<b>Tiêu đề</b>" }]);
        if (req.method() === "DELETE") return { status: 204 };
        if (path === "/api/conversations/c1") return json({ messages: [{ role: "user", display_text: "Tin cũ" }] });
        if (req.postData()?.includes("Không thành công")) return { status: 402, body: "payment" };
        return sse({ type: "content", delta: "**Kết quả**" }, { type: "done", meta: "1 giây" });
    } });
    await page.waitForSelector(".conv-title");
    assert.equal(await page.innerText(".conv-title"), "<b>Tiêu đề</b>");
    await page.click(".conv-title");
    await page.waitForSelector(".user-bubble");
    assert.equal(await page.innerText(".user-bubble"), "Tin cũ");
    assert.match(await page.innerText("#stats-box"), /1\.2500/);
    await send(page, "Tin mới");
    await done(page);
    assert.equal(await page.innerText(".assistant .content strong"), "Kết quả");
    await send(page, "Không thành công");
    await done(page);
    assert.match(await page.innerText(".error-title"), /402/);
    assert.equal(await page.inputValue("#msg-input"), "Không thành công");
    page.once("dialog", d => d.accept());
    await page.click(".del-btn");
    await page.waitForSelector(".welcome-view");
});

for (const width of [390, 1280]) {
    test(`Kiểm tra khả năng truy cập ${width}px`, async t => {
        const { page } = await fixture(t, { width });
        await accessible(page);
        await page.click("#theme-toggle-btn");
        await page.click("#model-pill-btn");
        await accessible(page);
    });
}

for (const file of ["index.html", "NguyenParis.html", "templates/index.html"]) {
    test(`${file} · khôi phục bản nháp và tệp chưa gửi khi đổi hội thoại`, async t => {
        const { page, requests } = await fixture(t, { file, handler: req => json(req.url().endsWith("/stats") ? { total_messages: 1 } : []) });
        if (file === "templates/index.html") await page.waitForSelector(".empty-list");
        const sample = { name: "nhap.txt", mimeType: "text/plain", buffer: Buffer.from("văn bản nháp") };
        await page.fill("#msg-input", "Bản nháp chưa gửi");
        await page.setInputFiles("#file-input", sample);
        await page.click("#new-chat");
        assert.equal(await page.inputValue("#msg-input"), "");
        assert.equal(await page.locator(".pending-file-chip").count(), 0);
        assert.match(await page.innerText(".conv-title"), /^Nháp · /);
        assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes("Bản nháp chưa gửi")), false);
        await page.click(".conv-title");
        assert.equal(await page.inputValue("#msg-input"), "Bản nháp chưa gửi");
        assert.match(await page.innerText(".pending-file-chip"), /nhap\.txt/);
        page.once("dialog", dialog => dialog.accept());
        await page.click(".del-btn");
        await page.waitForSelector(".empty-list");
        assert.equal(await page.locator(".conv-title").count(), 0);
        assert.equal(await page.inputValue("#msg-input"), "");
        assert.equal(requests.filter(req => req.method() !== "GET").length, 0);
    });
}

test("Hạn mức bằng 0, không giới hạn và dữ liệu chưa có", async t => {
    const balances = [{ remaining: 0, granted: 40 }, { unlimited: true, used: 8 }, { ok: true }];
    const { page } = await fixture(t, { handler: () => json(balances.shift()) });
    await page.selectOption("#provider", "codecraft");
    await page.click("#quota-pill");
    await page.click("#btn-balance");
    await page.waitForSelector(".balance-card.low");
    assert.equal(await page.innerText(".balance-amount"), "$0");
    assert.equal(await page.locator("#quota-pill.low").count(), 1);
    assert.equal(await page.locator("progress").evaluate(el => el.value), 0);
    await page.click("#btn-balance");
    await page.getByText("Không giới hạn", { exact: true }).first().waitFor();
    assert.equal(await page.textContent("#quota-label"), "∞");
    assert.match(await page.getAttribute("#quota-pill", "aria-label"), /Không giới hạn/);
    assert.equal(await page.locator("progress").count(), 0);
    assert.equal(await page.locator("#quota-pill.low").count(), 0);
    await page.click("#btn-balance");
    await page.waitForSelector("#balance-box.warning");
    assert.match(await page.innerText("#balance-box"), /Chưa có/);
    assert.equal(await page.innerText("#quota-label"), "Hạn mức");
});

test("API thiếu số token không hiển thị chi phí bằng 0 cho câu trả lời", async t => {
    const { page } = await fixture(t, { handler: () => json({ output_text: "Xong" }) });
    await send(page, "Chi phí");
    await done(page);
    await page.click("#quota-pill");
    assert.equal(await page.innerText("#sess-cost"), "—");
    assert.equal(await page.innerText("#sess-tok"), "—");
    assert.equal(await page.isVisible("#usage-note"), true);
    assert.match(await page.innerText("#alltime-box"), /Chưa rõ chi phí/);
    await page.click('[data-tab="detail"]');
    assert.equal(await page.innerText(".stats-table tbody td:last-child"), "—");
    await page.click("#new-chat");
    assert.equal(await page.isVisible("#usage-note"), false);
    await page.reload();
    await page.click("#quota-pill");
    assert.match(await page.innerText("#alltime-box"), /Chưa rõ chi phí/);
});

test("Hai tab cùng gửi ở hai hội thoại: giữ đủ tin và thống kê", async t => {
    const ready = deferred();
    const { page, openTab, requests } = await fixture(t, { handler: async (req, i) => {
        if (i === 2) ready.resolve();
        await ready.promise;
        return gemini(req.postDataJSON().contents[0].parts[0].text);
    } });
    const other = await openTab();
    await Promise.all([send(page, "Tin tab một"), send(other, "Tin tab hai")]);
    await Promise.all([done(page), done(other)]);
    for (const tab of [page, other]) {
        await tab.waitForFunction(() => document.querySelectorAll(".conv-title").length === 2);
        assert.deepEqual((await tab.locator(".conv-title").allTextContents()).sort(), ["Tin tab hai", "Tin tab một"]);
        assert.equal(await tab.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 2);
        assert.equal(await tab.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_tokens), 10);
        assert.equal(await tab.textContent("#sess-tok"), "5");
    }
    assert.equal(requests.length, 2);
});

test("Hai tab gửi cùng hội thoại: tách hai câu trả lời có ngữ cảnh khác nhau", async t => {
    const pending = deferred();
    const { page, openTab, requests } = await fixture(t, { handler: (_, i) => i === 2 ? pending.promise : gemini(`Kết quả ${i}`) });
    await send(page, "Mở đầu");
    await done(page);
    const other = await openTab();
    const started = page.waitForRequest(req => req.method() === "POST");
    await send(page, "Câu A");
    await started;
    await send(other, "Câu B");
    await done(other);
    pending.resolve(gemini("Kết quả A"));
    await done(page);
    assert.match(await page.innerText("#composer-note"), /hai bản/);
    assert.equal(await page.locator(".assistant .content").last().innerText(), "Kết quả A");
    const history = await page.evaluate(() => Object.values(JSON.parse(localStorage.csp_convs_v3)).map(c => c.messages.map(m => m.display_text)));
    assert.deepEqual(history.sort((a, b) => a[2].localeCompare(b[2])), [
        ["Mở đầu", "Kết quả 1", "Câu A", "Kết quả A"],
        ["Mở đầu", "Kết quả 1", "Câu B", "Kết quả 3"]
    ]);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 3);
    assert.equal(requests.length, 3);
});

test("Xóa hội thoại từ tab khác ngắt lượt gửi cũ, giữ nháp và không tạo lại lịch sử đã xóa", async t => {
    const pending = deferred();
    const { page, openTab, requests } = await fixture(t, { handler: (_, i) => i === 2 ? pending.promise : gemini("Xong") });
    await send(page, "Mở đầu");
    await done(page);
    const other = await openTab();
    const started = page.waitForRequest(req => req.method() === "POST");
    await send(page, "Giữ lại bản nháp");
    await started;
    other.once("dialog", dialog => dialog.accept());
    await other.click(".del-btn");
    await done(page);
    pending.resolve(gemini("Cũ"));
    assert.equal(await page.inputValue("#msg-input"), "Giữ lại bản nháp");
    assert.equal(await page.locator(".msg-row").count(), 0);
    assert.match(await page.innerText("#composer-note"), /xóa ở tab khác/);
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests[2].postDataJSON().contents.length, 1);
    assert.equal(await page.evaluate(() => Object.keys(JSON.parse(localStorage.csp_convs_v3)).length), 1);
});

test("Tạm hết dung lượng: không bỏ mất lượt trước khi lưu được trở lại", async t => {
    const { page } = await fixture(t, { handler: () => gemini("OK") });
    await page.evaluate(() => {
        window.initialSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
    });
    await send(page, "Tạm thời");
    await done(page);
    assert.match(await page.innerText("#composer-note"), /Chưa lưu/);
    await page.evaluate(() => { Storage.prototype.setItem = window.initialSetItem; });
    await page.click("#new-chat");
    await send(page, "Lưu sau");
    await done(page);
    await page.reload();
    assert.equal(await page.locator(".conv-title").count(), 2);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_tokens), 10);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 2);
});

test("Thiếu Web Locks hoặc bị chặn truy cập bộ nhớ vẫn gửi và mở lại được trong tab", async t => {
    const { page } = await fixture(t, { seed: () => {
        Object.defineProperty(navigator, "locks", { value: undefined });
        Object.defineProperty(window, "localStorage", { get() { throw new DOMException("disabled", "SecurityError"); } });
    }, handler: () => gemini("Vẫn hiển thị") });
    await send(page, "Hỏi thử");
    await done(page);
    assert.match(await page.innerText("#composer-note"), /Chưa lưu/);
    await page.click("#new-chat");
    await page.click(".conv-title");
    assert.equal(await page.innerText(".assistant .content"), "Vẫn hiển thị");
    await page.click("#quota-pill");
    assert.match(await page.innerText("#alltime-box"), /5 token · 1 tin/);
});

test("Nháp gửi thành công không còn trong danh sách nháp và tệp không bị thêm lại", async t => {
    const { page, requests } = await fixture(t, { handler: () => gemini("Hoàn thành") });
    await page.fill("#msg-input", "Gửi sau");
    await page.setInputFiles("#file-input", { name: "nhap.txt", mimeType: "text/plain", buffer: Buffer.from("Đính kèm") });
    await page.click("#new-chat");
    await page.click(".conv-title");
    await page.click("#send-btn");
    await done(page);
    assert.equal(await page.innerText(".conv-title"), "Gửi sau");
    assert.equal(await page.locator(".pending-file-chip").count(), 0);
    assert.equal(await page.inputValue("#msg-input"), "");
    await page.click("#new-chat");
    await page.click(".conv-title");
    await send(page, "Tiếp");
    await done(page);
    assert.match(requests[1].postDataJSON().contents[0].parts[0].text, /Đính kèm/);
    assert.deepEqual(requests[1].postDataJSON().contents[2].parts, [{ text: "Tiếp" }]);
});

test("Đổi khóa hoặc nhà cung cấp khi đang gửi dừng cả yêu cầu lẫn lần thử dự phòng", async t => {
    const pending = [deferred(), deferred()];
    const { page, requests } = await fixture(t, { handler: (_, i) => pending[i - 1]?.promise || gemini("Mới") });
    await page.click(".advanced summary");
    await page.check("#auto-fallback");
    for (const [i, slot] of pending.entries()) {
        const started = page.waitForRequest(req => req.method() === "POST");
        await send(page, "Chưa xong");
        await started;
        assert.equal(await page.isDisabled("#btn-check-live"), true);
        if (i === 0) await page.fill("#api-key", "fixture-two");
        else await page.selectOption("#provider", "codecraft");
        await done(page);
        slot.resolve(json({ error: "overloaded" }, 503));
        assert.equal(await page.inputValue("#msg-input"), "Chưa xong");
        assert.match(await page.innerText("#composer-note"), /đổi cấu hình/);
        assert.equal(await page.isEnabled("#btn-check-live"), true);
    }
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests.length, 3);
    assert.equal(requests[2].headers()["x-custom-key"], undefined);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 1);
});

test("Chặn gửi song song với kiểm tra AI; hạch toán riêng lượt kiểm tra", async t => {
    const pending = deferred();
    const { page, requests } = await fixture(t, { handler: (_, i) => i === 1 ? pending.promise : gemini("Đã gửi") });
    await page.fill("#msg-input", "Nháp");
    page.once("dialog", dialog => dialog.accept());
    const started = page.waitForRequest(req => req.method() === "POST");
    await page.click("#btn-check-live");
    await started;
    assert.equal(await page.isDisabled("#send-btn"), true);
    assert.equal(await page.isDisabled("#btn-refresh-models"), true);
    await page.press("#msg-input", "Enter");
    assert.match(await page.innerText("#composer-note"), /kiểm tra mô hình/);
    pending.resolve(gemini("OK"));
    await page.waitForSelector("#send-btn:enabled");
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 0);
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests.length, 2);
    assert.equal(await page.textContent("#sess-tok"), "10");
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 1);
});

for (const width of [320, 390, 820, 1024]) {
    test(`Số dư trên thanh tiêu đề ở ${width}px`, async t => {
        const { page } = await fixture(t, { width, height: 700, touch: width <= 820, handler: () => json({ remaining: 6.5, granted: 100 }) });
        await page.click("#model-pill-btn");
        await page.click('[data-p="codecraft"]');
        await page.locator(".mp-item").first().click();
        await page.click("#quota-pill");
        await page.click("#btn-balance");
        await page.waitForSelector(".balance-card.low");
        assert.match(await page.innerText(".balance-card"), /6,5%/);
        if (width <= 820) await page.keyboard.press("Escape");
        assert.equal(await page.isVisible("#quota-label"), true);
        assert.equal(await page.innerText("#quota-label"), "$6,5");
        assert.match(await page.getAttribute("#quota-pill", "aria-label"), /Sắp hết hạn mức/);
        if (width >= 375) assert.equal(await page.locator("#status").evaluate(el => el.clientWidth < el.scrollWidth), false);
        await checkLayout(page);
        await accessible(page);
    });
}

test("Chỉ thử mô hình dự phòng sau khi bật và khi chưa nhận được nội dung", async t => {
    const { page, requests } = await fixture(t, { handler: (_, i) => i < 3 ? json({ error: { code: "overloaded" } }, 503) : i === 3 ? gemini("Đã thử") : sse({ type: "content", delta: "Dở dang" }, { type: "error", text: "HTTP 503" }) });
    await send(page, "Kiểm tra quá tải");
    await done(page);
    assert.equal(requests.length, 1);
    await page.click(".advanced summary");
    await page.check("#auto-fallback");
    await page.click("#send-btn");
    await done(page);
    assert.equal(requests.length, 3);
    assert.ok(requests.every(req => req.url().includes("/gemini-studio/")));
    assert.notEqual(requests[1].url(), requests[2].url());
    assert.equal(await page.innerText(".assistant .content"), "Đã thử");
    await send(page, "Câu tiếp");
    await done(page);
    assert.equal(requests.length, 4);
    assert.equal(await page.locator(".assistant .content").last().innerText(), "Dở dang");
    assert.equal(await page.inputValue("#msg-input"), "Câu tiếp");
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.csp_stats_v3).total_messages), 1);
});

test("Kết quả danh sách cũ bị loại khi người dùng đổi cấu hình", async t => {
    const old = deferred();
    const { page, requests } = await fixture(t, { handler: (_, i) => i === 1 ? old.promise : json({ data: [{ id: "model-current" }] }) });
    const sent = page.waitForRequest(req => req.url().endsWith("/models"));
    await page.click("#btn-refresh-models");
    await sent;
    await page.selectOption("#provider", "codecraft");
    await page.click("#btn-refresh-models");
    await page.waitForFunction(() => document.getElementById("model").value === "model-current");
    old.resolve(json({ models: [{ name: "models/gemini-old" }] }));
    assert.equal(requests.length, 2);
    assert.equal(await page.inputValue("#model"), "model-current");
    assert.match(await page.innerText("#conn-log"), /CodeCraft/);
    assert.equal(await page.isEnabled("#btn-refresh-models"), true);
});

test("Lọc định dạng Markdown ngoài danh sách, hỗ trợ hiển thị văn bản khi thiếu thư viện", async t => {
    const { page, requests } = await fixture(t, { handler: () => gemini('**Văn bản** <button>Bấm</button> ![minh họa](https://example.org/sample.png) [Tài liệu](https://example.org/guide)') });
    await send(page, "Định dạng");
    await done(page);
    assert.equal(requests.length, 1);
    assert.equal(await page.locator(".assistant .content :is(button,img)").count(), 0);
    assert.equal(await page.innerText(".assistant .content strong"), "Văn bản");
    assert.equal(await page.getAttribute(".assistant .content a", "target"), "_blank");
    await page.evaluate(() => { window.DOMPurify = undefined; });
    await send(page, "Văn bản");
    await done(page);
    assert.equal(await page.locator(".assistant .content.plain").count(), 1);
    assert.match(await page.innerText(".assistant .content.plain"), /\*\*Văn bản\*\*/);
});

test("Lịch sử dài chỉ dựng 40 tin gần nhất và giữ đúng thứ tự khi mở rộng", async t => {
    const { page } = await fixture(t, { seed: () => {
        const conversations = Object.fromEntries(Array.from({ length: 35 }, (_, i) => [`c${i}`, { title: `Hội thoại ${i}`, updated: 50 - i, messages: [] }]));
        conversations.c0.messages = Array.from({ length: 90 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", display_text: `Tin ${i}` }));
        localStorage.csp_convs_v3 = JSON.stringify(conversations);
    } });
    assert.equal(await page.locator(".msg-row").count(), 40);
    assert.equal(await page.locator(".conv-title").count(), 30);
    await page.click(".earlier");
    assert.equal(await page.locator(".msg-row").count(), 80);
    await page.click(".earlier");
    assert.equal(await page.locator(".msg-row").count(), 90);
    assert.equal(await page.locator(".msg-row .content").first().innerText(), "Tin 0");
    assert.equal(await page.locator(".msg-row .content").last().innerText(), "Tin 89");
    await page.click("#conv-list .link-btn");
    assert.equal(await page.locator(".conv-title").count(), 35);
});

test("Đổi sang /api cùng tên miền xóa khóa riêng và giữ tách biệt giữa các nhà cung cấp", async t => {
    const { page, requests } = await fixture(t, { handler: () => gemini("OK") });
    await page.fill("#api-key", "fixture-only");
    await page.selectOption("#provider", "codecraft");
    assert.equal(await page.inputValue("#api-key"), "");
    await page.selectOption("#provider", "gemini");
    assert.equal(await page.inputValue("#api-key"), "fixture-only");
    await page.click(".advanced summary");
    await page.selectOption("#worker-url", "local");
    assert.equal(await page.inputValue("#api-key"), "");
    await send(page, "Nội bộ");
    await done(page);
    assert.equal(requests.length, 1);
    assert.equal(new URL(requests[0].url()).origin, origin);
    assert.ok(new URL(requests[0].url()).pathname.startsWith("/api/"));
    assert.equal(requests[0].headers()["x-custom-key"], undefined);
});

test("Flask: kết quả mở hội thoại chậm không ghi đè tin nhắn đã chọn", async t => {
    const delayed = deferred();
    const { page } = await fixture(t, { file: "templates/index.html", handler: req => {
        const path = new URL(req.url()).pathname;
        if (path.endsWith("stats")) return json({});
        if (path.endsWith("conversations")) return json([{ id: "old", title: "Cũ" }, { id: "new", title: "Mới" }]);
        if (path.endsWith("old")) return delayed.promise;
        return json({ messages: [{ role: "assistant", display_text: "Đúng hội thoại" }] });
    } });
    const sent = page.waitForRequest(req => req.url().endsWith("/old"));
    await page.getByText("Cũ", { exact: true }).click();
    await sent;
    await page.getByText("Mới", { exact: true }).click();
    await page.waitForSelector(".assistant-body");
    delayed.resolve(json({ messages: [{ role: "assistant", display_text: "Sai hội thoại" }] }));
    await accessible(page);
    assert.equal(await page.innerText(".assistant .content"), "Đúng hội thoại");
    assert.equal(await page.isEditable("#msg-input"), true);
});

test("Flask: gửi multipart gồm cài đặt và các tệp đã chọn", async t => {
    const { page, requests } = await fixture(t, { file: "templates/index.html", handler: req => {
        if (req.url().endsWith("/chat")) return sse({ type: "content", delta: "Đã nhận" }, { type: "done" });
        return json(req.url().endsWith("/stats") ? {} : []);
    } });
    await page.setInputFiles("#file-input", [
        { name: "first.txt", mimeType: "text/plain", buffer: Buffer.from("Một") },
        { name: "second.txt", mimeType: "text/plain", buffer: Buffer.from("Hai") }
    ]);
    await page.selectOption("#effort", "medium");
    await send(page, "Tổng hợp");
    await done(page);
    const request = requests.find(req => req.method() === "POST");
    const type = request.headers()["content-type"];
    assert.match(type, /^multipart\/form-data; boundary=/);
    const data = await new Response(request.postDataBuffer(), { headers: { "content-type": type } }).formData();
    assert.equal(data.get("message"), "Tổng hợp");
    assert.ok(data.get("conv_id"));
    assert.equal(data.get("mode"), "responses");
    assert.equal(data.get("api_key"), "");
    assert.equal(data.get("effort"), "medium");
    assert.equal(data.get("auto_fallback"), "false");
    assert.deepEqual(data.getAll("files").map(f => f.name), ["first.txt", "second.txt"]);
    assert.equal(await page.locator(".pending-file-chip").count(), 0);
});

test("Flask: hủy khi đổi khóa và giữ tệp cùng bản nháp cho đến khi gửi thành công", async t => {
    const delayed = deferred();
    let sent = 0;
    const { page } = await fixture(t, { file: "templates/index.html", handler: req => {
        if (req.url().endsWith("/chat")) {
            sent++;
            if (sent === 1) return delayed.promise;
            return sse({ type: "content", delta: "Mới" }, { type: "done" });
        }
        return json(req.url().endsWith("/stats") ? {} : []);
    } });
    const started = page.waitForRequest(req => req.method() === "POST");
    await page.setInputFiles("#file-input", { name: "du-lieu.txt", mimeType: "text/plain", buffer: Buffer.from("Văn bản") });
    await send(page, "Xin chào");
    await started;
    await page.fill("#api-key", "local-fixture");
    await done(page);
    delayed.resolve(sse({ type: "content", delta: "Cũ" }, { type: "done" }));
    assert.match(await page.innerText("#composer-note"), /đổi khóa/);
    assert.equal(await page.inputValue("#msg-input"), "Xin chào");
    assert.equal(await page.locator(".pending-file-chip").count(), 1);
    await page.click("#send-btn");
    await done(page);
    assert.equal(await page.innerText(".assistant .content"), "Mới");
    assert.equal(await page.locator(".pending-file-chip").count(), 0);
    assert.equal(sent, 2);
});

test("Responses: đúng đầu vào, nội dung và chi phí sau hai lượt", async t => {
    const { page, requests } = await fixture(t, { handler: () => sse(
        { type: "response.reasoning_summary_text.delta", delta: "Tóm tắt" },
        { type: "response.output_text.delta", delta: "Xong" },
        { type: "response.output_text.done", text: "Xong" },
        { type: "response.completed", response: { output_text: "Xong", usage: { input_tokens: 10, output_tokens: 2, input_tokens_details: { cached_tokens: 4 } } } }
    ) });
    await page.selectOption("#provider", "xingchi");
    await page.selectOption("#model", "gpt-6.3-astra");
    await send(page, "Đầu tiên");
    await done(page);
    assert.match(requests[0].url(), /\/xingchi\/responses$/);
    assert.equal(await page.innerText(".assistant .content"), "Xong");
    assert.match(await page.textContent(".reasoning"), /Tóm tắt/);
    assert.equal(await page.locator(".reasoning").evaluate(el => el.open), false);
    assert.equal(await page.textContent("#sess-tok"), "12");
    assert.equal(await page.textContent("#sess-cost"), "$0.000197");
    await send(page, "Lượt hai");
    await done(page);
    const payload = requests[1].postDataJSON();
    assert.equal(payload.store, false);
    assert.deepEqual(payload.input.map(item => item.content[0].type), ["input_text", "output_text", "input_text"]);
    assert.equal(payload.input[1].content[0].text, "Xong");
    assert.equal(await page.textContent("#sess-tok"), "24");
});

for (const file of ["index.html", "templates/index.html"]) {
    test(`${file} · màn hình cảm ứng khi bàn phím ảo thu hẹp vùng hiển thị`, async t => {
        const { page } = await fixture(t, { file, width: 360, height: 800, touch: true, handler: req => json(req.url().endsWith("stats") ? {} : []) });
        await page.fill("#msg-input", "Nội dung nhiều dòng\n".repeat(20));
        await page.evaluate(() => {
            Object.defineProperty(window.visualViewport, "height", { value: 278, configurable: true });
            window.visualViewport.dispatchEvent(new Event("resize"));
        });
        await page.waitForSelector("html.compact");
        const send = await page.locator("#send-btn").boundingBox();
        assert.ok(send.y + send.height <= 278);
        assert.equal(await page.locator("#msg-input").evaluate(el => getComputedStyle(el).overflowY), "auto");
        await checkLayout(page);
    });
}
