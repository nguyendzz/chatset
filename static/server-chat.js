"use strict";

const { $, asText, button, node, ApiError, request, renderMarkdown } = NP;
const mobile = matchMedia("(max-width: 820px)");
const input = $("msg-input");
const chat = $("chat-inner");
const box = $("chat-box");
const jobs = new Map();
const drafts = new Map();
let currentId = makeId(), files = [], followEnd = true, localChat = true;
let conversations = [], visibleHistory = 30;

function makeId() {
    return crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
}

function validId(id) {
    return /^[\w-]{1,128}$/.test(id);
}

function status(message, state = "") {
    $("header-dot").className = `status-dot ${state}`;
    $("status").textContent = message;
}

function showAlert(message = "") {
    $("composer-note").textContent = message;
    $("composer-note").hidden = !message;
}

function start(name) {
    jobs.get(name)?.abort();
    const ctrl = new AbortController();
    jobs.set(name, ctrl);
    return ctrl;
}

function cancel(name) {
    jobs.get(name)?.abort();
    jobs.delete(name);
}

function updateComposer() {
    const sending = jobs.has("send");
    const blocked = sending || jobs.has("open") || jobs.has("delete");
    $("send-btn").hidden = sending;
    $("send-btn").disabled = blocked || (!input.value.trim() && !files.length);
    $("stop-btn").hidden = !sending;
    $("attach-btn").disabled = blocked;
    $("file-input").disabled = blocked;
    for (const btn of $("pending-files").querySelectorAll("button")) btn.disabled = blocked;
    input.readOnly = blocked;
    NP.fitInput(input);
    $("model-name").textContent = $("model").value;
    chat.setAttribute("aria-busy", String(blocked));
}

function listFiles() {
    const chips = files.map((file, index) => {
        const chip = node("span", "pending-file-chip");
        const remove = button("×", "", () => {
            if (jobs.has("send")) return;
            files.splice(index, 1);
            listFiles();
        });
        remove.setAttribute("aria-label", `Bỏ tệp ${file.name}`);
        chip.append(node("span", "", file.name), remove);
        return chip;
    });
    $("pending-files").replaceChildren(...chips);
    updateComposer();
}

function showSidebar(open) {
    const overlay = open && mobile.matches;
    const wasOpen = $("sidebar").classList.contains("open");
    $("sidebar").classList.toggle("open", overlay);
    $("sidebar-backdrop").classList.toggle("open", overlay);
    $("sidebar").inert = !open;
    $("main-area").inert = overlay;
    $("mobile-menu-btn").setAttribute("aria-expanded", String(overlay));
    document.body.classList.toggle("sidebar-collapsed", !open && !mobile.matches);
    if (overlay) $("sidebar-collapse-btn").focus({ preventScroll: true });
    else if (wasOpen && mobile.matches) $("mobile-menu-btn").focus({ preventScroll: true });
}

function scrollEnd() {
    if (followEnd) box.scrollTop = box.scrollHeight;
}

function showMessages(messages) {
    NP.renderHistory(messages.filter(m => m?.role === "user" || m?.role === "assistant"), bubble);
    followEnd = true;
    scrollEnd();
}

function addCopy(body, text) {
    const copy = button("Sao chép", "copy-btn", () => NP.copyText(text, copy));
    body.append(copy);
}

function bubble(item) {
    const row = node("div", `msg-row ${item.role}`);
    const body = node("div", item.role === "user" ? "user-bubble" : "assistant-body");
    if (asText(item.reasoning_text)) {
        const details = node("details", "reasoning");
        const reason = node("div");
        renderMarkdown(reason, item.reasoning_text);
        details.append(node("summary", "", "Tóm tắt suy luận"), reason);
        body.append(details);
    }
    const content = node("div", "content");
    const text = asText(item.display_text) || asText(item.content);
    renderMarkdown(content, text);
    body.append(content);
    if (item.role === "assistant") {
        body.append(node("div", "meta", asText(item.meta)));
        if (text) addCopy(body, text);
    }
    row.append(body);
    return row;
}

function renderList() {
    NP.renderConversations(conversations, {
        drafts, currentId, open: openConversation, remove: deleteConversation, limit: visibleHistory,
        more() {
            visibleHistory += 30;
            renderList();
        }
    });
}

async function loadConversations() {
    const ctrl = start("list");
    const list = $("conv-list");
    list.setAttribute("aria-busy", "true");
    if (!conversations.length && !drafts.size) list.textContent = "Đang tải…";
    try {
        const data = await request("/api/conversations", { signal: ctrl.signal });
        if (ctrl.signal.aborted) return;
        if (!Array.isArray(data)) throw new ApiError("Danh sách hội thoại không hợp lệ.");
        conversations = data.map(item => ({ id: String(item?.id ?? ""), title: asText(item?.title) })).filter(item => validId(item.id));
        for (const { id } of conversations) {
            if (drafts.has(id)) drafts.get(id).local = false;
            if (currentId === id) localChat = false;
        }
        renderList();
    } catch (err) {
        if (!ctrl.signal.aborted) {
            renderList();
            list.querySelector(".empty-list")?.remove();
            list.append(node("div", "caption warning", NP.describe(err)), button("Thử lại", "link-btn", loadConversations));
        }
    } finally {
        if (jobs.get("list") === ctrl) {
            jobs.delete("list");
            list.removeAttribute("aria-busy");
        }
    }
}

async function loadStats() {
    const ctrl = start("stats");
    const stats = $("stats-box"), balance = $("balance-box");
    stats.textContent = "Đang tải…";
    balance.replaceChildren();
    $("refresh-btn").disabled = true;
    try {
        const data = await request("/api/stats", { signal: ctrl.signal });
        if (ctrl.signal.aborted) return;
        if (!NP.isRecord(data)) throw new ApiError("Thống kê không hợp lệ.");
        const format = raw => NP.number(raw)?.toLocaleString("vi-VN") ?? "—";
        const cost = NP.number(data.total_cost);
        stats.replaceChildren(node("div", "", `Token: ${format(data.total_tokens)}`), node("div", "", `Số tin: ${format(data.total_messages)}`), node("div", "", `Chi phí: ${NP.formatCost(cost)}`));
        try {
            NP.showBalance(balance, NP.readBalance(NP.isRecord(data.balance) ? data.balance : data));
        } catch {
            balance.textContent = "Máy chủ chưa cung cấp số dư.";
        }
    } catch (err) {
        if (!ctrl.signal.aborted) stats.textContent = NP.describe(err);
    } finally {
        if (jobs.get("stats") === ctrl) {
            jobs.delete("stats");
            $("refresh-btn").disabled = false;
        }
    }
}

function resetView(id, messages, local = false, discard = false) {
    if (!discard) {
        NP.rememberDraft(drafts, currentId, input.value, files);
        if (drafts.has(currentId)) drafts.get(currentId).local = localChat;
    }
    currentId = id;
    localChat = local;
    const draft = drafts.get(id);
    files = draft ? [...draft.files] : [];
    input.value = draft?.text || "";
    showAlert(draft ? "Đã khôi phục bản nháp trong tab này." : "");
    listFiles();
    showMessages(messages);
    if (mobile.matches) showSidebar(false);
    status("Sẵn sàng");
    renderList();
}

async function openConversation(id) {
    if (jobs.has("delete")) return;
    cancel("open");
    if (id === currentId) {
        if (mobile.matches) showSidebar(false);
        if (!jobs.has("send")) status("Sẵn sàng");
        return updateComposer();
    }
    cancel("send");
    if (!id || drafts.get(id)?.local) return resetView(id || makeId(), [], true);
    const ctrl = start("open");
    status("Đang tải…", "warn");
    updateComposer();
    try {
        const data = await request(`/api/conversations/${encodeURIComponent(id)}`, { signal: ctrl.signal });
        if (ctrl.signal.aborted) return;
        if (!Array.isArray(data.messages)) throw new ApiError("Hội thoại không hợp lệ.");
        resetView(id, data.messages);
    } catch (err) {
        if (!ctrl.signal.aborted) {
            showAlert(NP.describe(err));
            status("Lỗi tải tin", "err");
        }
    } finally {
        if (jobs.get("open") === ctrl) {
            jobs.delete("open");
            updateComposer();
        }
    }
}

async function deleteConversation(id) {
    const local = drafts.get(id)?.local;
    if (jobs.has("delete") || jobs.has("send") || jobs.has("open") || !confirm(local ? "Xóa bản nháp này?" : "Xóa cuộc trò chuyện này trên máy chủ?")) return;
    const ctrl = start("delete");
    updateComposer();
    try {
        if (!local) await request(`/api/conversations/${encodeURIComponent(id)}`, { method: "DELETE", mode: "empty", signal: ctrl.signal });
        if (ctrl.signal.aborted) return;
        drafts.delete(id);
        conversations = conversations.filter(item => item.id !== id);
        if (currentId === id) resetView(makeId(), [], true, true);
        else renderList();
        if (!local) {
            loadConversations();
            loadStats();
        }
    } catch (err) {
        if (!ctrl.signal.aborted) showAlert(NP.describe(err));
    } finally {
        jobs.delete("delete");
        updateComposer();
    }
}

async function sendMessage() {
    if (jobs.has("send") || jobs.has("open") || jobs.has("delete")) return;
    const text = input.value.trim();
    if (!text && !files.length) return;
    if (input.value.length > input.maxLength) return showAlert("Tin nhắn vượt quá 100.000 ký tự. Hãy chia nhỏ nội dung.");
    const key = $("api-key").value.trim();
    if (!NP.validKey(key) || (key && !isSecureContext)) return showAlert("Kiểm tra khóa API và dùng kết nối HTTPS.");
    if (!$("multiplier").checkValidity() || !NP.validModel($("model").value)) return showAlert("Kiểm tra mô hình và hệ số giá từ 0,01 đến 10.");
    const data = new FormData();
    data.set("conv_id", currentId);
    data.set("message", text);
    data.set("api_key", key);
    data.set("base_url", $("base-url").value);
    for (const field of ["mode", "model", "effort", "multiplier"]) data.set(field, $(field).value);
    data.set("auto_fallback", "false");
    for (const file of files) data.append("files", file);
    const ctrl = start("send");
    status("Đang xử lý…", "warn");
    updateComposer();
    showAlert();
    chat.querySelector(".welcome-view")?.remove();
    chat.querySelectorAll(".failed").forEach(row => row.remove());
    $("main-area").classList.remove("is-empty");
    const user = bubble({ role: "user", display_text: text });
    if (files.length) user.firstElementChild.prepend(node("p", "caption", `Đã đính kèm: ${files.map(file => file.name).join(", ")}`));
    const ai = bubble({ role: "assistant" });
    const body = ai.firstElementChild;
    const content = ai.querySelector(".content");
    const loading = node("div", "caption", "Đang chờ phản hồi…");
    content.before(loading);
    chat.append(user, ai);
    followEnd = true;
    scrollEnd();
    const view = NP.streamView(content, scrollEnd);
    try {
        const result = await request("/api/chat", {
            method: "POST", body: data, signal: ctrl.signal, mode: "chat",
            onPiece(kind, piece) {
                if (ctrl.signal.aborted) return;
                if (kind === "notice") loading.textContent = piece;
                else {
                    if (kind === "content") loading.remove();
                    view.append(kind, piece);
                }
            }
        });
        if (ctrl.signal.aborted) throw NP.cancelled();
        view.finish(result);
        ai.querySelector(".meta").textContent = result.meta;
        addCopy(body, result.text);
        localChat = false;
        drafts.delete(currentId);
        input.value = "";
        files = [];
        listFiles();
        status("Hoàn tất");
        loadConversations();
        loadStats();
    } catch (err) {
        if (jobs.get("send") !== ctrl) {
            view.cancel();
            user.remove();
            ai.remove();
            if (!chat.childElementCount) showMessages([]);
            return;
        }
        view.finish();
        user.classList.add("failed");
        ai.classList.add("failed");
        if (content.textContent) addCopy(body, content.textContent);
        body.append(NP.errorCard(err));
        status(ctrl.signal.aborted ? "Đã dừng" : "Lỗi gửi tin", ctrl.signal.aborted ? "idle" : "err");
    } finally {
        loading.remove();
        if (jobs.get("send") === ctrl) {
            jobs.delete("send");
            updateComposer();
            scrollEnd();
        }
    }
}

$("sidebar-collapse-btn").onclick = $("sidebar-backdrop").onclick = () => showSidebar(false);
$("sidebar-expand-btn").onclick = $("mobile-menu-btn").onclick = () => showSidebar(true);
$("new-chat").onclick = () => openConversation();
$("send-btn").onclick = sendMessage;
$("stop-btn").onclick = () => jobs.get("send")?.abort();
$("attach-btn").onclick = () => $("file-input").click();
$("refresh-btn").onclick = () => {
    loadStats();
    loadConversations();
};
$("model").onchange = updateComposer;
$("api-key").addEventListener("input", () => {
    if (!jobs.has("send")) return;
    jobs.get("send").abort();
    showAlert("Đã dừng khi đổi khóa API. Hãy kiểm tra bản nháp trước khi gửi lại.");
});
$("file-input").onchange = e => {
    try {
        const next = [...files, ...e.target.files];
        NP.validateFiles(next, true);
        files = next;
        showAlert();
        listFiles();
    } catch (err) {
        showAlert(NP.describe(err));
    } finally {
        e.target.value = "";
    }
};
input.oninput = updateComposer;
input.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229 || (mobile.matches && !e.ctrlKey && !e.metaKey)) return;
    e.preventDefault();
    if (!e.repeat) sendMessage();
});
box.addEventListener("scroll", () => { followEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80; }, { passive: true });
document.addEventListener("keydown", e => { if (e.key === "Escape" && mobile.matches) showSidebar(false); });
mobile.addEventListener("change", () => showSidebar(!mobile.matches));
window.addEventListener("pagehide", () => { for (const ctrl of jobs.values()) ctrl.abort(); });
window.addEventListener("pageshow", e => {
    if (e.persisted) {
        loadConversations();
        loadStats();
    }
});
NP.observeViewport(() => {
    NP.fitInput(input);
    scrollEnd();
});
showSidebar(!mobile.matches);
showMessages([]);
updateComposer();
loadConversations();
loadStats();
