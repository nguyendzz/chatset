const NP = (() => {
    "use strict";

    const $ = id => document.getElementById(id);
    const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
    const asText = value => typeof value === "string" ? value : "";
    const validKey = key => typeof key === "string" && /^[\x21-\x7e]{0,512}$/.test(key);
    const validModel = id => typeof id === "string" && id.length <= 160 &&
        /^[a-z0-9][a-z0-9._:+@-]*(?:\/[a-z0-9][a-z0-9._:+@-]*){0,2}$/i.test(id);

    function number(value) {
        if (typeof value !== "number" && (typeof value !== "string" || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim()))) return null;
        const parsed = Number(value);
        return Number.isFinite(parsed) && Math.abs(parsed) <= Number.MAX_SAFE_INTEGER ? parsed : null;
    }

    function formatCost(value, digits = 4) {
        if (value == null || !Number.isFinite(value)) return "—";
        if (value > 0 && value < 0.000001) return "< $0.000001";
        return `$${value.toFixed(value > 0 && value < 0.001 ? 6 : digits)}`;
    }

    function node(tag, className = "", text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text != null) el.textContent = text;
        return el;
    }

    function button(label, className, handle) {
        const el = node("button", className, label);
        el.type = "button";
        el.addEventListener("click", handle);
        return el;
    }

    function rememberDraft(drafts, id, text, files) {
        drafts.delete(id);
        if (text.trim() || files.length) drafts.set(id, { text, files: [...files] });
    }

    function renderConversations(items, { drafts, currentId, open, remove, limit, more }) {
        const draftItems = Array.from(drafts, ([id, draft]) => ({ id, title: draft.text.trim() || draft.files[0]?.name })).reverse();
        const rows = new Map([...draftItems, ...items].map(item => [item.id, item]));
        const fragment = document.createDocumentFragment();
        for (const { id, title } of rows.values()) {
            if (fragment.childElementCount >= limit) {
                fragment.append(button("Xem thêm", "link-btn", more));
                break;
            }
            const row = node("div", `conv-item${id === currentId ? " active" : ""}`);
            const label = (drafts.has(id) ? "Nháp · " : "") + (asText(title).slice(0, 120) || "Cuộc trò chuyện");
            const pick = button(label, "conv-title", () => open(id));
            pick.title = label;
            if (id === currentId) pick.setAttribute("aria-current", "true");
            const del = button("×", "del-btn", () => remove(id));
            del.setAttribute("aria-label", `Xóa ${label}`);
            row.append(pick, del);
            fragment.append(row);
        }
        if (!rows.size) fragment.append(node("div", "empty-list", "Chưa có cuộc trò chuyện"));
        $("conv-list").replaceChildren(fragment);
        return rows.size;
    }

    function renderHistory(messages, bubble) {
        const box = $("chat-box"), chat = $("chat-inner");
        chat.replaceChildren();
        $("main-area").classList.toggle("is-empty", !messages.length);
        if (!messages.length) {
            const welcome = node("div", "welcome-view");
            const mark = document.querySelector(".sidebar-brand .brand-sparkle")?.cloneNode(true);
            if (mark) {
                mark.querySelector("defs")?.remove();
                mark.classList.add("welcome-mark");
                welcome.append(mark);
            }
            welcome.append(node("h2", "", "Hôm nay tôi có thể giúp gì?"));
            chat.append(welcome);
            return;
        }
        let end = messages.length;
        function showEarlier() {
            const offset = box.scrollHeight - box.scrollTop;
            const start = Math.max(0, end - 40);
            const fragment = document.createDocumentFragment();
            const earlier = chat.querySelector(".earlier");
            if (start) fragment.append(button("Xem tin nhắn trước", "link-btn earlier", showEarlier));
            for (let i = start; i < end; i++) fragment.append(bubble(messages[i]));
            earlier?.remove();
            chat.prepend(fragment);
            if (earlier) box.scrollTop = box.scrollHeight - offset;
            end = start;
        }
        showEarlier();
    }

    function fitInput(input) {
        const viewport = window.visualViewport;
        const height = viewport?.scale === 1 ? viewport.height : innerHeight;
        input.style.height = "auto";
        input.style.height = `${Math.min(140, Math.max(40, height * .25), input.scrollHeight)}px`;
        input.style.overflowY = input.scrollHeight > input.clientHeight ? "auto" : "hidden";
        $("input-shell").classList.toggle("multiline", input.clientHeight > 44 || input.value.includes("\n"));
    }

    function observeViewport(update) {
        let frame = 0;
        function resize() {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const viewport = window.visualViewport;
                const height = viewport?.scale === 1 ? viewport.height : innerHeight;
                const root = document.documentElement;
                root.style.setProperty("--view-height", `${height}px`);
                root.classList.toggle("short", height <= 565);
                root.classList.toggle("compact", height <= 390);
                update();
            });
        }
        window.addEventListener("resize", resize);
        window.visualViewport?.addEventListener("resize", resize);
        resize();
    }

    function renderMarkdown(el, value) {
        const text = asText(value);
        el.replaceChildren();
        el.classList.remove("plain");
        if (text && text.length <= 200000 && window.marked?.parse && window.DOMPurify?.isSupported) {
            try {
                const fragment = window.DOMPurify.sanitize(window.marked.parse(text, { async: false, breaks: true }), {
                    RETURN_DOM_FRAGMENT: true,
                    ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "del", "s", "sub", "sup", "hr", "blockquote", "ol", "ul", "li", "pre", "code", "kbd", "a", "h1", "h2", "h3", "h4", "h5", "h6", "table", "tr", "thead", "tbody", "th", "td"],
                    ALLOWED_ATTR: ["href", "title", "start"],
                    ALLOWED_URI_REGEXP: /^(?:https?:\/\/|mailto:)/i,
                    ALLOW_DATA_ATTR: false,
                    ALLOW_ARIA_ATTR: false
                });
                for (const link of fragment.querySelectorAll("a[href]")) {
                    link.target = "_blank";
                    link.rel = "noopener noreferrer nofollow";
                }
                if (fragment.textContent.trim()) {
                    el.append(fragment);
                    return;
                }
            } catch {}
        }
        el.classList.add("plain");
        el.textContent = text;
    }

    const copyTimers = new WeakMap();
    async function copyText(text, btn) {
        const label = btn.dataset.label || btn.textContent;
        btn.dataset.label = label;
        try {
            await navigator.clipboard.writeText(text);
            btn.classList.add("copied");
            btn.textContent = "Đã sao chép";
        } catch {
            btn.classList.remove("copied");
            btn.textContent = "Hãy chọn và sao chép thủ công";
        }
        clearTimeout(copyTimers.get(btn));
        copyTimers.set(btn, setTimeout(() => {
            btn.textContent = label;
            btn.classList.remove("copied");
            copyTimers.delete(btn);
        }, 2000));
    }

    class ApiError extends Error {
        constructor(title, hint = "", status = 0, code = "") {
            super(title);
            this.name = "ApiError";
            this.hint = hint;
            this.status = status;
            this.code = code;
        }
    }

    const invalidResponse = () => new ApiError("Phản hồi API không hợp lệ", "Máy chủ trả về dữ liệu trống hoặc sai định dạng. Kiểm tra đường dẫn và cấu hình Worker.", 0, "invalid_response");
    const cancelled = () => new ApiError("Đã dừng", "", 0, "cancelled");
    const tooLarge = () => new ApiError("Phản hồi quá lớn", "Hãy rút ngắn câu hỏi hoặc yêu cầu chia nhỏ câu trả lời.", 0, "too_large");
    const timeout = () => new ApiError("Hết thời gian chờ", "Kết nối đã dừng. Hãy kiểm tra mạng và thử lại khi dịch vụ sẵn sàng.", 0, "timeout");

    function apiError(http, data) {
        const error = data?.error ?? data?.errors?.[0] ?? data?.data?.error ?? data?.response?.error ?? data;
        const rawCode = error?.code ?? data?.code ?? error?.type;
        const code = typeof rawCode === "number" ? String(rawCode) : asText(rawCode).toLowerCase();
        const detail = [code, data?.code, error?.type, error?.param, error?.status, error?.message, data?.message, data?.text, error].map(asText).filter(Boolean).join(" ").slice(0, 32000).replace(/<[^<>]{1,512}>/g, " ");
        const codes = [code, data?.code, error?.status, data?.status, error, data, detail.match(/\bHTTP\s*:?\s*([45]\d\d)\b/i)?.[1]].map(number);
        const reported = codes.find(n => [401, 402, 403, 429].includes(n)) ?? codes.find(n => Number.isInteger(n) && n >= 400 && n < 600);
        let status = http >= 400 ? http : reported || 0;
        if (codes.includes(1042) || /\b(?:error(?:\s+code)?|code|cloudflare)\s*[:#-]?\s*1042\b|^\s*1042\s*$/i.test(detail)) {
            return new ApiError("Cloudflare 1042 · Không gọi được Worker đích", "Quản trị viên cần kiểm tra tuyến gọi giữa các Worker và cấu hình Service Binding.", status, "1042");
        }
        if (/\bclient_not_allowed\b/i.test(detail)) {
            return new ApiError("HTTP 403 · client_not_allowed", "Máy chủ từ chối ứng dụng này. Hãy kiểm tra quyền truy cập với quản trị viên Worker hoặc nhà cung cấp.", 403, "client_not_allowed");
        }
        if (!status || status >= 500) {
            if ([401, 402, 403, 429].includes(reported)) status = reported;
            else if (/insufficient_quota|insufficient_balance|payment_required/i.test(detail)) status = 402;
            else if (/rate_limit|resource_exhausted/i.test(detail)) status = 429;
            else if (/invalid_api_key|unauthenticated/i.test(detail)) status = 401;
            else if (/permission_denied/i.test(detail)) status = 403;
        }
        if (!status && /invalid_argument|invalid_request|chat_completions_disabled|unsupported_parameter|unknown_parameter/i.test(detail)) status = 400;
        if (!status && /model_not_found|\bnot_found\b/i.test(detail)) status = 404;
        const titles = {
            400: ["Yêu cầu không hợp lệ", "Kiểm tra mô hình, định dạng tệp và độ dài hội thoại."],
            401: ["Khóa API không hợp lệ hoặc đã hết hạn", "Kiểm tra khóa riêng, khóa của nhóm hoặc cấu hình Worker."],
            402: ["Không đủ số dư hoặc hạn mức", "Kiểm tra số dư và gói thanh toán với nhà cung cấp trước khi gửi lại."],
            403: ["Quyền truy cập bị từ chối", "Kiểm tra quyền sử dụng mô hình với nhà cung cấp."],
            404: ["Không tìm thấy mô hình hoặc đường dẫn API", "Tải lại danh sách mô hình và kiểm tra cấu hình định tuyến của Worker."],
            408: ["Hết thời gian chờ ở máy chủ", "Kiểm tra kết nối rồi thử lại."],
            413: ["Yêu cầu quá lớn", "Giảm dung lượng tệp hoặc bắt đầu cuộc trò chuyện mới."],
            429: ["Đã đạt giới hạn yêu cầu", "Chờ một lúc và kiểm tra hạn mức trước khi gửi lại."],
            503: ["Dịch vụ đang quá tải", "Vui lòng thử lại sau."],
            504: ["Máy chủ phản hồi quá chậm", "Vui lòng thử lại sau."]
        };
        if (status === 400 && /chat_completions_disabled/i.test(detail)) {
            return new ApiError("API trò chuyện đã bị tắt (HTTP 400)", "Chọn mô hình hoặc nhà cung cấp hỗ trợ API này.", status, "chat_completions_disabled");
        }
        const unsupported = status === 400 && /\bstream_options\b/i.test(detail) && /unsupported|unknown|not supported|unrecognized|not allowed|unexpected|extra_forbidden/i.test(detail);
        const [title, hint] = titles[status] || [status >= 500 ? "Dịch vụ tạm thời gặp lỗi" : "API từ chối yêu cầu", "Kiểm tra cấu hình và trạng thái dịch vụ."];
        return new ApiError(title + (status ? ` (HTTP ${status})` : ""), hint, status, unsupported ? "unsupported_stream_options" : "api_error");
    }

    function parseJson(raw, status = 200) {
        let data;
        try {
            data = JSON.parse(raw);
        } catch {
            const issue = apiError(status, raw);
            if (status >= 400 || issue.code !== "api_error" || issue.status) throw issue;
            throw invalidResponse();
        }
        const reported = [data?.code, data?.status, data].some(v => {
            const n = number(v);
            return n === 1042 || (Number.isInteger(n) && n >= 400 && n < 600);
        });
        if (status >= 400 || reported || data?.error || data?.errors?.length || data?.data?.error || data?.response?.error || data?.ok === false || data?.success === false || data?.type === "error" || data?.status === "failed") {
            throw apiError(status, data);
        }
        if (typeof data?.code === "string" || (data?.message && !data.type && !data.choices && !data.candidates && !data.output && !data.output_text)) {
            const issue = apiError(status, data);
            if (issue.code !== "api_error" || issue.status) throw issue;
        }
        if (!isRecord(data) && !Array.isArray(data)) throw invalidResponse();
        return data;
    }

    function tokenCount(raw) {
        const n = number(raw);
        return Number.isSafeInteger(n) && n >= 0 ? n : null;
    }

    function normalizeUsage(raw) {
        if (!isRecord(raw)) return null;
        const input = tokenCount(raw.promptTokenCount ?? raw.input_tokens ?? raw.prompt_tokens);
        const output = tokenCount(raw.candidatesTokenCount ?? raw.output_tokens ?? raw.completion_tokens);
        const total = tokenCount(raw.totalTokenCount ?? raw.total_tokens);
        if ([input, output, total].every(n => n === null)) return null;
        const inTok = input ?? 0;
        const outTok = (output ?? 0) + (tokenCount(raw.thoughtsTokenCount) ?? 0);
        const cached = tokenCount(raw.cachedContentTokenCount ?? raw.input_tokens_details?.cached_tokens ?? raw.prompt_tokens_details?.cached_tokens);
        const totalTok = Math.max(inTok + outTok, total ?? 0);
        if (!Number.isSafeInteger(totalTok)) return null;
        const usage = { inTok, outTok, cachedTok: Math.min(inTok, cached ?? 0), totalTok };
        if (input === null || output === null || totalTok > inTok + outTok) usage.missingBreakdown = true;
        if (usage.missingBreakdown && total === null) usage.missingTotal = true;
        return usage;
    }

    function readBalance(raw) {
        const info = isRecord(raw?.data) ? raw.data : raw;
        if (!isRecord(info) || info.ok === false || info.error) throw apiError(200, info);
        const unlimited = info.unlimited === true || info.unlimited_quota === true;
        const used = number(info.used ?? info.total_used ?? info.used_quota);
        const granted = number(info.granted ?? info.total_granted ?? info.limit ?? info.total_quota);
        let remaining = number(info.remaining ?? info.total_available ?? info.balance ?? info.remain_quota ?? info.remaining_quota);
        if (remaining == null && granted != null && used != null) remaining = granted - used;
        if (!unlimited && remaining == null && used == null && granted == null) {
            throw new ApiError("Chưa có thông tin số dư", "Nhà cung cấp chưa trả về hạn mức cho tài khoản này.");
        }
        const quotaUnits = ["used_quota", "total_quota", "remain_quota", "remaining_quota"].some(k => k in info);
        const unit = asText(info.currency || info.unit || raw.currency || raw.unit).trim().slice(0, 16) || (quotaUnits ? "đơn vị" : "USD");
        return { unlimited, used, granted, remaining, unit: unit.toUpperCase() === "USD" ? "USD" : unit };
    }

    function showBalance(box, info) {
        const format = n => {
            const val = n !== 0 && Math.abs(n) < 0.000001 ? n.toLocaleString("vi-VN", { maximumSignificantDigits: 3 }) : n.toLocaleString("vi-VN", { maximumFractionDigits: 6 });
            return info.unit === "USD" ? `$${val}` : `${val} ${info.unit}`;
        };
        const amount = info.unlimited ? "Không giới hạn" : info.remaining == null ? "Chưa rõ" : format(info.remaining);
        const card = node("div", "balance-card");
        const label = node("div", "balance-label", "Hạn mức còn lại");
        card.append(label, node("div", "balance-amount", amount));
        if (!info.unlimited && info.remaining != null && info.remaining <= 0) card.classList.add("low");
        if (!info.unlimited && info.granted > 0 && info.remaining != null) {
            const meter = node("progress");
            meter.max = 100;
            meter.value = Math.max(0, Math.min(100, info.remaining / info.granted * 100));
            meter.setAttribute("aria-label", "Phần trăm hạn mức còn lại");
            const percent = meter.value > 0 && meter.value < 0.1 ? "< 0,1%" : `${meter.value.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;
            label.textContent += ` · ${percent}`;
            meter.setAttribute("aria-valuetext", percent);
            if (meter.value <= 15) card.classList.add("low");
            card.append(meter);
        }
        if (card.classList.contains("low")) card.append(node("strong", "balance-label", info.remaining <= 0 ? "Đã hết hạn mức" : "Sắp hết hạn mức"));
        if (info.used != null) card.append(node("div", "balance-label", `Đã dùng: ${format(info.used)}`));
        if (info.granted != null && !info.unlimited) card.append(node("div", "balance-label", `Tổng hạn mức: ${format(info.granted)}`));
        card.append(node("div", "balance-label", `Cập nhật lúc ${new Date().toLocaleTimeString("vi-VN")}`));
        box.replaceChildren(card);
        return amount;
    }

    function chatDecoder(onPiece) {
        let text = "", reasoning = "", meta = "", usage = null, terminal = false;
        const responseParts = new Map();
        let lineBuffer = "", eventLines = [], eventSize = 0, eventType = "", stopped = false, endedWithCR = false;
        let truncated = false;
        const add = (kind, value) => {
            const piece = asText(value);
            if (!piece) return;
            if (text.length + reasoning.length + piece.length > 2000000) throw tooLarge();
            if (kind === "content") text += piece;
            else reasoning += piece;
            onPiece(kind, piece);
        };
        const dispatch = (obj, stream) => {
            if (!isRecord(obj)) throw invalidResponse();
            const type = obj.type || eventType;
            const response = obj.response || obj;
            if (obj.error || response.error || eventType === "error" || type === "error" || type === "response.failed" || response.status === "failed") {
                throw apiError(200, response);
            }
            if (type === "response.incomplete" || response.status === "incomplete") {
                throw new ApiError("Phản hồi chưa hoàn tất", "Hãy rút ngắn yêu cầu hoặc chia thành nhiều phần.", 0, "incomplete");
            }
            const candidate = obj.candidates?.[0];
            const choice = obj.choices?.[0];
            if (obj.promptFeedback?.blockReason || ["SAFETY", "BLOCKLIST", "PROHIBITED_CONTENT", "RECITATION"].includes(candidate?.finishReason) || choice?.finish_reason === "content_filter") {
                throw new ApiError("Nhà cung cấp đã dừng phản hồi", "Hãy kiểm tra nội dung yêu cầu và tệp đính kèm.");
            }
            if (choice?.finish_reason === "length" || candidate?.finishReason === "MAX_TOKENS") truncated = true;
            const currentUsage = normalizeUsage(response.usage ?? obj.usage ?? obj.usageMetadata);
            if (currentUsage) usage = currentUsage;
            if (candidate?.finishReason || choice?.finish_reason || type === "done" || type === "response.completed" || !stream) terminal = true;
            if (type === "done") meta = asText(obj.meta).slice(0, 500);
            if (type === "notice") onPiece("notice", "Đang xử lý yêu cầu…");
            if (type === "content") add("content", obj.delta?.text ?? obj.delta);
            if (type === "response.output_text.delta" || type === "response.content_part.delta" || type === "response.output_text.done") {
                const key = `${tokenCount(obj.output_index) ?? 0}:${tokenCount(obj.content_index) ?? 0}`;
                const before = responseParts.get(key) || "";
                const finished = type === "response.output_text.done";
                const value = asText(finished ? obj.text : obj.delta?.text ?? obj.delta);
                const piece = finished ? value.startsWith(before) ? value.slice(before.length) : "" : value;
                if (piece) {
                    add("content", piece);
                    responseParts.set(key, before + piece);
                }
            }
            if (["reasoning", "response.reasoning_summary_text.delta", "response.reasoning_text.delta"].includes(type)) add("reasoning", obj.delta);
            if (Array.isArray(candidate?.content?.parts)) {
                for (const part of candidate.content.parts) add(part?.thought ? "reasoning" : "content", part?.text);
            }
            const message = choice?.delta ?? choice?.message;
            if (message) {
                add("reasoning", message.reasoning_content ?? message.reasoning);
                if (Array.isArray(message.content)) {
                    for (const part of message.content) add("content", part?.text);
                } else add("content", message.content);
            }
            if ((!stream && !text) || type === "response.completed") {
                let completed = asText(response.output_text);
                if (!completed && Array.isArray(response.output)) {
                    for (const output of response.output) {
                        if (!Array.isArray(output?.content)) continue;
                        for (const part of output.content) if (part?.type === "output_text") completed += asText(part.text);
                    }
                }
                if (!completed && !stream) completed = asText(obj.content ?? obj.answer ?? obj.display_text);
                if (completed.startsWith(text)) add("content", completed.slice(text.length));
            }
            if (type === "done" || type === "response.completed") stopped = true;
        };
        function flush() {
            if (eventLines.length) {
                const payload = eventLines.join("\n").trim();
                if (payload === "[DONE]") terminal = stopped = true;
                else if (payload) dispatch(parseJson(payload), true);
            }
            eventLines = [];
            eventType = "";
            eventSize = 0;
        }
        function line(value) {
            if (!value.trim()) return flush();
            if (value.startsWith(":")) return;
            if (value.startsWith("event:")) eventType = value.slice(6).trim();
            else if (value.startsWith("data:")) {
                const next = value.slice(5).replace(/^ /, "");
                if (eventLines.length && /}\s*$/.test(eventLines.at(-1)) && /^\s*(?:\{|\[DONE\])/.test(next)) flush();
                if (stopped) return;
                eventSize += next.length + 1;
                if (eventSize > 3000000) throw tooLarge();
                eventLines.push(next);
                if (next.trim() === "[DONE]") flush();
            } else if (!/^(?:id|retry):/.test(value)) {
                const issue = apiError(200, value);
                if (issue.code !== "api_error") throw issue;
                throw invalidResponse();
            }
        }
        function push(chunk, end = false) {
            if (chunk) {
                let start = endedWithCR && chunk.startsWith("\n") ? 1 : 0;
                endedWithCR = chunk.endsWith("\r");
                const newline = /\r\n?|\n/g;
                newline.lastIndex = start;
                let match;
                while ((match = newline.exec(chunk))) {
                    if (lineBuffer.length + match.index - start > 3000000) throw tooLarge();
                    line(lineBuffer + chunk.slice(start, match.index));
                    if (stopped) return true;
                    lineBuffer = "";
                    start = newline.lastIndex;
                }
                lineBuffer += chunk.slice(start);
                if (lineBuffer.length > 3000000) throw tooLarge();
            }
            if (end && !stopped) {
                if (lineBuffer) line(lineBuffer.trimEnd());
                flush();
            }
            return stopped;
        }
        function finish() {
            if (truncated) throw new ApiError("Phản hồi đạt giới hạn token", "Bạn có thể sao chép phần đã nhận hoặc yêu cầu trả lời ngắn hơn.", 0, "incomplete");
            if (!text.trim()) throw new ApiError("Không nhận được nội dung trả lời", "Kiểm tra mô hình và cấu hình phản hồi của Worker.", 0, "empty");
            if (!terminal) throw new ApiError("Phản hồi bị ngắt giữa chừng", "Phần đã nhận được giữ lại để bạn sao chép.", 0, "incomplete");
            return { text, reasoning, meta, usage };
        }
        return { push, dispatch, finish };
    }

    async function readResponse(response, mode, onPiece, touch, signal) {
        const status = response.status;
        if (response.ok && mode === "empty" && !response.body) return;
        if (!response.body) throw response.ok ? invalidResponse() : apiError(status, "");
        const reader = response.body.getReader();
        const stopReading = () => reader.cancel().catch(() => {});
        signal.addEventListener("abort", stopReading, { once: true });
        const decoder = new TextDecoder("utf-8", { fatal: response.ok });
        const chat = mode === "chat" && response.ok ? chatDecoder(onPiece) : null;
        let format = "", buffer = "", received = 0, done = false;
        const limit = !response.ok ? 32768 : chat ? 24000000 : 8000000;
        try {
            while (!done) {
                const part = await reader.read();
                done = part.done;
                touch();
                const bytes = part.value ?? new Uint8Array();
                const take = Math.min(limit - received, bytes.length);
                if (take < bytes.length && response.ok) throw tooLarge();
                received += take;
                try {
                    buffer += decoder.decode(bytes.subarray(0, take), { stream: !done });
                } catch {
                    throw invalidResponse();
                }
                if (!response.ok && received >= limit) break;
                if (chat && !format) {
                    const start = buffer.trimStart();
                    if (/^(?:data:|event:|:|id:|retry:)/.test(start)) {
                        format = "sse";
                        buffer = start;
                    } else if (/^[\[{]/.test(start)) format = "json";
                    else if (start.length > 16384) parseJson(start);
                }
                if (format === "sse") {
                    const stopped = chat.push(buffer, done);
                    buffer = "";
                    if (stopped) break;
                }
            }
            if (format !== "sse") {
                if (response.ok && mode === "empty" && /^(?:ok)?$/i.test(buffer.trim())) return;
                const data = parseJson(buffer, status);
                if (!chat) return data;
                for (const obj of Array.isArray(data) ? data : [data]) chat.dispatch(obj, false);
            }
            return chat.finish();
        } finally {
            signal.removeEventListener("abort", stopReading);
            if (!done && !signal.aborted) stopReading();
            reader.releaseLock();
        }
    }

    async function request(url, { signal, mode = "json", idleMs = mode === "chat" ? 60000 : 15000, maxMs = mode === "chat" ? 300000 : 30000, onPiece = () => {}, ...options } = {}) {
        if (signal?.aborted) throw cancelled();
        const ctrl = new AbortController();
        let idleTimer, timedOut = false;
        const stop = () => ctrl.abort();
        const expire = () => {
            timedOut = true;
            stop();
        };
        const touch = () => {
            if (ctrl.signal.aborted) throw timedOut ? timeout() : cancelled();
            clearTimeout(idleTimer);
            idleTimer = setTimeout(expire, idleMs);
        };
        signal?.addEventListener("abort", stop, { once: true });
        const deadline = setTimeout(expire, maxMs);
        try {
            touch();
            const response = await fetch(url, { ...options, signal: ctrl.signal, redirect: "error", cache: "no-store", referrerPolicy: "no-referrer" });
            touch();
            const result = await readResponse(response, mode, onPiece, touch, ctrl.signal);
            if (ctrl.signal.aborted) throw timedOut ? timeout() : cancelled();
            return result;
        } catch (err) {
            if (signal?.aborted) throw cancelled();
            if (timedOut) throw timeout();
            if (err instanceof ApiError) throw err;
            if (err?.name !== "TypeError" && err?.name !== "NetworkError") throw invalidResponse();
            const hint = location.protocol === "file:" ? "Hãy mở trang qua máy chủ HTTP hoặc HTTPS được Worker cho phép." : "Kiểm tra mạng, URL Worker và danh sách nguồn CORS được phép. Trình duyệt không cho biết chính xác nguyên nhân.";
            throw new ApiError("Không kết nối được API", hint, 0, "network");
        } finally {
            clearTimeout(idleTimer);
            clearTimeout(deadline);
            signal?.removeEventListener("abort", stop);
        }
    }

    function describe(err) {
        return err instanceof ApiError ? [err.message, err.hint].filter(Boolean).join(". ") : "Đã xảy ra lỗi khi xử lý dữ liệu. Hãy thử lại.";
    }

    function errorCard(err) {
        const card = node("div", "error-card");
        card.setAttribute("role", "alert");
        card.append(node("div", "error-title", err instanceof ApiError ? err.message : "Không thể hoàn tất yêu cầu"));
        if (err instanceof ApiError && err.hint) card.append(node("div", "error-hint", err.hint));
        return card;
    }

    const imageTypes = ["image/png", "image/jpeg", "image/webp"];
    function validateFiles(files, documents = false) {
        if (files.length > 6) throw new ApiError("Chỉ đính kèm tối đa 6 tệp mỗi lần.");
        let total = 0;
        for (const file of files) {
            if (!file?.name || typeof file.type !== "string" || !Number.isSafeInteger(file.size) || file.size < 0) throw new ApiError("Thông tin tệp không hợp lệ.");
            const text = file.type.startsWith("text/") || /\.(txt|md|csv|tsv|json|jsonl|yml|yaml|css|js|jsx|mjs|ts|tsx|py|html?|xml|sql|log|c|cpp|h|hpp|go|java|php|rb|rs|cs|swift|kt|vue|svelte|sh|toml|ini)$/i.test(file.name);
            const documentFile = documents && /\.(pdf|docx)$/i.test(file.name);
            if (!text && !imageTypes.includes(file.type) && !documentFile) throw new ApiError("Định dạng tệp chưa được hỗ trợ", `Chọn ảnh JPG, PNG, WebP${documents ? ", PDF, DOCX" : ""} hoặc tệp văn bản UTF-8.`);
            if (!file.size || file.size > (text ? 512 * 1024 : 8 * 1024 * 1024)) throw new ApiError("Tệp trống hoặc quá lớn", "Giới hạn 512 KB cho văn bản và 8 MB cho mỗi tệp khác.");
            total += file.size;
        }
        if (total > 16 * 1024 * 1024) throw new ApiError("Tổng dung lượng tệp vượt quá 16 MB.");
    }

    function streamView(content, parent) {
        let frame = 0, text = "", reasoning = "", details, reasonBody;
        const flush = () => {
            frame = 0;
            if (text) {
                content.classList.add("plain");
                content.append(document.createTextNode(text));
                text = "";
            }
            if (reasoning) {
                if (!details) {
                    details = node("details", "reasoning");
                    details.open = true;
                    reasonBody = node("div", "plain");
                    details.append(node("summary", "", "Đang suy luận…"), reasonBody);
                    content.before(details);
                }
                reasonBody.append(document.createTextNode(reasoning));
                reasoning = "";
            }
            parent();
        };
        function append(kind, piece) {
            if (kind === "content") text += piece;
            if (kind === "reasoning") reasoning += piece;
            if (!frame) frame = requestAnimationFrame(flush);
        }
        function finish(result) {
            cancelAnimationFrame(frame);
            if (text || reasoning) flush();
            if (details) {
                details.firstElementChild.textContent = "Tóm tắt suy luận";
                details.open = false;
                if (result) renderMarkdown(reasonBody, result.reasoning);
            }
            if (result) renderMarkdown(content, result.text);
        }
        return { append, finish, cancel: () => cancelAnimationFrame(frame) };
    }

    return {
        $, asText, isRecord, number, formatCost, validModel, validKey, node, button, renderMarkdown, copyText,
        rememberDraft, renderConversations, renderHistory, fitInput, observeViewport,
        ApiError, cancelled, request, describe, errorCard, normalizeUsage, readBalance, showBalance,
        validateFiles, imageTypes, streamView
    };
})();
