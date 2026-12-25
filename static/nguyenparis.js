"use strict";

const { $, asText, isRecord, number, formatCost, node, button, validModel, validKey, ApiError, copyText, renderMarkdown } = NP;
const DEFAULT_WORKER = "https://aigene.nguyendz290.workers.dev";

const SNOWFLAKE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="12" y1="2" x2="12" y2="22"/>
    <line x1="3.34" y1="7" x2="20.66" y2="17"/>
    <line x1="20.66" y1="7" x2="3.34" y2="17"/>
    <polyline points="9.2 4.8 12 7.2 14.8 4.8"/>
    <polyline points="9.2 19.2 12 16.8 14.8 19.2"/>
    <polyline points="4.3 10.6 7.8 9.6 7.1 5.9"/>
    <polyline points="19.7 13.4 16.2 14.4 16.9 18.1"/>
    <polyline points="16.9 5.9 16.2 9.6 19.7 10.6"/>
    <polyline points="7.1 18.1 7.8 14.4 4.3 13.4"/>
</svg>`;

const CHECK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

const PROVIDERS = {
    xingchi: {
        name: "xingchiapi (OpenAI-compat)",
        short: "xingchiapi",
        defaultModels: [
            "gpt-6.3-astra",
            "gpt-6.2-astra",
            "gpt-6.2-sol",
            "gpt-6.1-terra",
            "gpt-6.1-sol",
            "gpt-6-astra",
            "gpt-6-sol",
            "gpt-6-luna",
            "gpt-6",
            "gpt-5.6-sol",
            "gpt-5.6-terra",
            "gpt-5.6-luna",
            "gpt-5.6",
            "gpt-5.5",
            "gpt-5.4",
            "gpt-5.4-mini",
            "gpt-5.3-codex-spark",
            "codex-mini-latest",
            "gpt-5.2"
        ]
    },
    codecraft: {
        name: "CodeCraft API (OpenAI-compat)",
        short: "CodeCraft",
        defaultModels: [
            "gemini-3.7-flash",
            "gemini-3.6-flash",
            "gemini-3.1-pro",
            "gpt-5.6-sol",
            "gpt-5.6-terra",
            "gpt-5.6-luna",
            "gpt-5.5-pro",
            "gpt-5.5",
            "claude-opus-5.5",
            "claude-opus-5",
            "claude-sonnet-5",
            "claude-fable-5.1",
            "claude-fable-5",
            "claude-opus-4.8",
            "claude-opus-4.7",
            "claude-opus-4.6",
            "deepseek-v4-pro-max",
            "deepseek-v4-pro-0813",
            "deepseek-v4-flash-0731",
            "grok-4.6",
            "grok-4.5",
            "kimi-k3",
            "kimi-k2.6",
            "qwen3.8-max",
            "qwen3.7-max",
            "qwen3.8-27b",
            "glm-5.3",
            "glm-5.2",
            "seed-2.1-pro",
            "seed-2.1-turbo",
            "claude-mythos-preview",
            "muse-spark-1.1",
            "gemma-2-2b"
        ]
    },
    gemini: {
        name: "Gemini (Google AI Studio)",
        short: "Gemini",
        defaultModels: [
            "gemini-3.5-flash-lite",
            "gemini-3.5-flash",
            "gemini-3.6-flash",
            "gemini-3.7-flash",
            "gemini-3.8-flash",
            "gemini-2.5-flash",
            "gemini-2.5-flash-lite",
            "gemini-2.5-pro",
            "gemini-3-flash-preview",
            "gemini-3.1-pro-preview",
            "gemini-3.1-flash-lite",
            "gemini-4-helium",
            "gemini-4-neon",
            "gemini-4-carbon",
            "gemini-4-hydrogen",
            "gemini-4-argon",
            "gemini-flash-latest",
            "gemini-flash-lite-latest",
            "gemini-pro-latest"
        ]
    }
};

const MODEL_DETAILS = {
    "gpt-6.3-astra": { name: "GPT-6.3 Astra", desc: "Cao cấp nhất — suy luận & tác vụ phức tạp", tag: "Mới nhất", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-6.2-astra": { name: "GPT-6.2 Astra", desc: "Flagship suy luận sâu thế hệ 6.2", tag: "Mạnh", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-6.2-sol": { name: "GPT-6.2 Sol", desc: "Cân bằng tốc độ & độ chính xác 6.2", tag: "Mới", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-6.1-terra": { name: "GPT-6.1 Terra", desc: "Tối ưu tác vụ dài & tổng hợp tài liệu", tag: "", ctx: 1050000, out: 128000, variants: ["none", "low", "medium", "high", "xhigh", "max"] },
    "gpt-6.1-sol": { name: "GPT-6.1 Sol", desc: "Trợ giúp hằng ngày, phản hồi nhanh", tag: "Phổ biến", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-6-astra": { name: "GPT-6 Astra", desc: "Phân tích & giải quyết bài toán khó", tag: "Mạnh", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-6-sol": { name: "GPT-6 Sol", desc: "Đa năng, ổn định cho hội thoại", tag: "", ctx: 1050000, out: 128000, variants: ["none", "low", "medium", "high", "xhigh", "max"] },
    "gpt-6-luna": { name: "GPT-6 Luna", desc: "Nhanh, nhẹ & tiết kiệm chi phí", tag: "Nhanh", ctx: 1050000, out: 128000, variants: ["none", "low", "medium", "high", "xhigh", "max"] },
    "gpt-6": { name: "GPT-6 (Astra)", desc: "Bản GPT-6 Astra gốc", tag: "", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-5.6-sol": { name: "GPT-5.6 Sol", desc: "Đa năng, tốc độ ổn định", tag: "", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-5.6-terra": { name: "GPT-5.6 Terra", desc: "Chuyên viết lách & phân tích dài", tag: "", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-5.6-luna": { name: "GPT-5.6 Luna", desc: "Siêu nhẹ cho hỏi đáp nhanh", tag: "Nhanh", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-5.6": { name: "GPT-5.6 (Sol)", desc: "Bản GPT-5.6 Sol gốc", tag: "", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh", "max"] },
    "gpt-5.5": { name: "GPT-5.5", desc: "Ổn định, hỗ trợ đa tác vụ", tag: "", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh"] },
    "gpt-5.5-pro": { name: "GPT-5.5 Pro", desc: "Suy luận nâng cao dòng 5.5", tag: "Mạnh" },
    "gpt-5.4": { name: "GPT-5.4", desc: "Cân bằng, ổn định", tag: "", ctx: 1050000, out: 128000, variants: ["low", "medium", "high", "xhigh"] },
    "gpt-5.4-mini": { name: "GPT-5.4 Mini", desc: "Nhẹ & phản hồi tức thì", tag: "Nhanh", ctx: 400000, out: 128000, variants: ["low", "medium", "high", "xhigh"] },
    "gpt-5.3-codex-spark": { name: "GPT-5.3 Codex Spark", desc: "Tối ưu lập trình tốc độ cao", tag: "Code", ctx: 128000, out: 32000, variants: ["low", "medium", "high", "xhigh"] },
    "codex-mini-latest": { name: "Codex Mini", desc: "Nhỏ gọn, chuyên tác vụ lập trình nhanh", tag: "Code", ctx: 200000, out: 100000, variants: ["low", "medium", "high"] },
    "codex-auto-review": { name: "Codex Auto Review", desc: "Chuyên rà soát & sửa lỗi mã nguồn", tag: "Code" },
    "gpt-5.2": { name: "GPT-5.2", desc: "Bản ổn định thế hệ 5.2", tag: "", ctx: 400000, out: 128000, variants: ["low", "medium", "high", "xhigh"] }
};

const DEFAULT_GROUPS = [
    { id: "grp_gpt", name: "GPT公益", rate: 1, color: "green", icon: "◎", model: "gpt-6.1-sol", apiKey: "" },
    { id: "grp_astra", name: "Astra-专属余额", rate: 1, color: "green", icon: "✦", model: "gpt-6.3-astra", apiKey: "" },
    { id: "grp_kiro", name: "kiro o5.5临时分组随时拉闸", rate: 1, color: "amber", icon: "✳", model: "claude-opus-5-5", apiKey: "" }
];

const THINKING_LEVELS = {
    auto: { label: "Tự động", effort: "auto", desc: "Thích ứng với nhu cầu của bạn — hỏi thường nhanh, bài khó suy luận sâu." },
    instant: { label: "Tức thì", effort: "low", desc: "Phản hồi siêu nhanh, ít suy nghĩ ngầm nhất." },
    fast: { label: "Nhanh", effort: "low", desc: "Tốc độ cao, tiết kiệm token cho hội thoại thường." },
    medium: { label: "Trung bình", effort: "medium", desc: "Cân đối giữa tốc độ phản hồi và độ sâu logic." },
    high: { label: "Cao", effort: "high", desc: "Suy luận nhiều bước, phù hợp cho lập trình và toán." },
    xhigh: { label: "Rất cao", effort: "xhigh", desc: "Phân tích chuyên sâu cho các bài toán khó." },
    max: { label: "Tối đa", effort: "max", desc: "Mức tư duy cao nhất, có thể chậm và tốn thêm token." }
};

const MODEL_PRICING = {
    "gpt-6.3-astra": { input: 12.00, cached: 1.20, output: 60.00 },
    "gpt-6.2-astra": { input: 11.00, cached: 1.10, output: 55.00 },
    "gpt-6-astra": { input: 10.00, cached: 1.00, output: 50.00 },
    "gpt-6.2-sol": { input: 2.50, cached: 0.12, output: 12.00 },
    "gpt-6.1-sol": { input: 2.00, cached: 0.10, output: 10.00 },
    "gpt-6.1-terra": { input: 3.00, cached: 0.15, output: 15.00 },
    "gpt-5.6": { input: 1.50, cached: 0.10, output: 6.00 },
    "gemini": { input: 0.15, cached: 0.04, output: 0.60 },
    "default": { input: 1.00, cached: 0.10, output: 3.00 }
};

const mobileScreen = matchMedia("(max-width: 820px)");
const input = $("msg-input");
const chatBox = $("chat-box");
const chatInner = $("chat-inner");
const names = Object.keys(PROVIDERS);
const groupIcons = { green: "◎", amber: "✳", blue: "✦", purple: "◈" };
const savedKeys = Object.create(null);
const savedModels = Object.create(null);
const providerModels = Object.create(null);
const providerModelMeta = Object.create(null);
const modelStatusMap = Object.create(null);
const operations = new Map();
const drafts = new Map();
const unsavedChats = new Map();
let convs = Object.create(null), stats = emptyStats(), unsavedUsage = emptyStats();
let groups = [], activeGroupId, userAvatarData = "", currentId, activeJob = null;
let currentTab = "week", sessionCost = 0, sessionTokens = 0, selectedFiles = [];
let missingCost = false, missingTokens = false;
let avatarController, followEnd = true, failedRows = [], visibleHistory = 30;
let settingsVersion = 0, currentProvider = "";

function storageWarning(message) {
    $("storage-status").textContent = message;
    $("storage-status").classList.add("warning");
}

function load(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        storageWarning("Trình duyệt đang chặn lưu dữ liệu. Lịch sử mới chỉ tồn tại trong tab này.");
        return undefined;
    }
}

function loadJson(key) {
    const raw = load(key);
    if (raw === undefined) return;
    try {
        return JSON.parse(raw);
    } catch {
        storageWarning("Một phần dữ liệu cũ không đọc được. Hãy sao lưu lịch sử trình duyệt trước khi tiếp tục.");
    }
}

function store(key, value) {
    try {
        if (value == null) localStorage.removeItem(key);
        else localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
        return true;
    } catch {
        storageWarning("Không lưu được thay đổi. Kiểm tra dung lượng và quyền lưu dữ liệu của trình duyệt.");
        return false;
    }
}

function newId() {
    return crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
}

function dayKey(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function validImage(url) {
    return typeof url === "string" && url.length < 6000000 && /^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(url);
}

async function withHistoryLock(update) {
    let started = false;
    try {
        if (navigator.locks) return await navigator.locks.request("nguyenparis.history", () => {
            started = true;
            return update();
        });
    } catch (err) {
        if (started) throw err;
    }
    return update();
}

function readChats() {
    const raw = loadJson("csp_convs_v3");
    if (raw === undefined || (raw !== null && !isRecord(raw))) return null;
    const next = Object.create(null);
    for (const [id, conv] of Object.entries(raw || {})) {
        if (!/^[a-z0-9_-]{1,100}$/i.test(id) || !Array.isArray(conv?.messages)) continue;
        if (conv.revision && conv.revision === convs[id]?.revision) {
            next[id] = convs[id];
            continue;
        }
        const messages = conv.messages.filter(m => m?.role === "user" || m?.role === "assistant").map(m => ({
            role: m.role,
            display_text: asText(m.display_text) || asText(m.full_text),
            full_text: asText(m.full_text) || asText(m.display_text),
            reasoning_text: asText(m.reasoning_text),
            meta: asText(m.meta).slice(0, 500),
            image_urls: Array.isArray(m.image_urls) ? m.image_urls.filter(validImage).slice(0, 6) : [],
            attached_names: Array.isArray(m.attached_names) ? m.attached_names.map(asText).slice(0, 20) : []
        }));
        const updated = number(conv.updated) ?? 0;
        const revision = asText(conv.revision).slice(0, 100) || `${updated}:${messages.length}`;
        next[id] = { id, messages, title: asText(conv.title).slice(0, 120), updated, revision };
    }
    for (const [id, previousRevision] of unsavedChats) {
        if (next[id]?.revision !== previousRevision) {
            storageWarning("Một hội thoại chưa lưu đã thay đổi ở tab khác. Hãy sao chép tin mới trước khi tải lại trang.");
            return null;
        }
        if (convs[id]) next[id] = convs[id];
        else delete next[id];
    }
    return next;
}

function saveChats(latest, id, previousRevision) {
    if (latest && store("csp_convs_v3", latest)) unsavedChats.clear();
    else {
        if (!unsavedChats.has(id)) unsavedChats.set(id, previousRevision);
        showNote("Chưa lưu được lịch sử trên thiết bị. Hãy sao chép nội dung quan trọng trước khi đóng tab.");
    }
}

function emptyStats() {
    return { total_tokens: 0, total_cost: 0, total_messages: 0, daily: Object.create(null) };
}

function addUsage(summary, date, entry) {
    const daily = summary.daily[date] ??= { tokens: 0, messages: 0, input_tokens: 0, output_tokens: 0, cost: 0 };
    for (const key of ["tokens", "messages", "input_tokens", "output_tokens", "cost"]) daily[key] += entry[key];
    summary.total_tokens += entry.tokens;
    summary.total_cost += entry.cost;
    summary.total_messages += entry.messages;
    if (entry.missing_cost) daily.missing_cost = summary.missing_cost = true;
    if (entry.missing_tokens) daily.missing_tokens = summary.missing_tokens = true;
}

function readStats() {
    const previous = loadJson("csp_stats_v3");
    if (previous === undefined || (previous !== null && !isRecord(previous))) return null;
    const next = emptyStats();
    for (const k of ["total_tokens", "total_messages", "total_cost"]) next[k] = Math.max(0, number(previous?.[k]) ?? 0);
    for (const k of ["missing_cost", "missing_tokens"]) next[k] = previous?.[k] === true;
    if (isRecord(previous?.daily)) {
        for (const [date, record] of Object.entries(previous.daily)) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRecord(record)) continue;
            const daily = Object.fromEntries(["tokens", "cost", "messages", "input_tokens", "output_tokens"].map(k => [k, Math.max(0, number(record[k]) ?? 0)]));
            if (record.missing_cost === true) daily.missing_cost = true;
            if (record.missing_tokens === true) daily.missing_tokens = true;
            next.daily[date] = daily;
        }
    }
    for (const [date, entry] of Object.entries(unsavedUsage.daily)) addUsage(next, date, entry);
    return next;
}

function restoreHistory() {
    convs = readChats() || convs;
    stats = readStats() || stats;
    currentId = sortedConvs()[0]?.id ?? newId();
    const avatar = load("csp_avatar_v3");
    if (validImage(avatar)) userAvatarData = avatar;
}

function releaseDeletedChat(latest) {
    const draft = activeJob?.draft || { text: input.value, files: selectedFiles };
    drafts.delete(currentId);
    convs = latest;
    openChat(newId(), true);
    input.value = draft.text;
    selectedFiles = draft.files;
    renderFiles();
    showNote("Hội thoại đã được xóa ở tab khác. Nội dung chưa gửi được giữ lại tại đây.");
}

function refreshChats(latest, review = false) {
    if (!latest) return;
    if (convs[currentId] && !latest[currentId]) return releaseDeletedChat(latest);
    const changed = convs[currentId]?.revision !== latest[currentId]?.revision;
    if (changed && convs[currentId] && (activeJob || (!review && (input.value.trim() || selectedFiles.length || failedRows.length)))) {
        latest[currentId] = convs[currentId];
        convs = latest;
        renderSidebar();
        if (!activeJob) showNote("Hội thoại đã thay đổi ở tab khác. Nếu tiếp tục gửi, tin mới sẽ được lưu thành bản riêng.");
        return;
    }
    convs = latest;
    if (changed) {
        renderMessages();
        showNote("Hội thoại vừa được cập nhật ở tab khác.");
    }
    renderSidebar();
}

function syncHistory({ key }) {
    if (key === "csp_stats_v3" || key === null) {
        stats = readStats() || stats;
        renderStats();
    }
    if (key === "csp_convs_v3" || key === null) refreshChats(readChats());
}

function persistGroups() {
    store("csp_groups_v1", groups.map(({ id, name, color, rate, model, icon }) => ({ id, name, color, rate, model, icon })));
    store("csp_active_group_v1", activeGroupId);
}

function restoreSettings() {
    const models = loadJson("csp_models_v3");
    for (const p of names) {
        if (validModel(models?.[p])) savedModels[p] = models[p];
    }
    const old = loadJson("csp_groups_v1");
    const ids = new Set();
    if (Array.isArray(old)) {
        for (const item of old) {
            if (!asText(item?.name).trim() || !/^[a-z0-9_-]{1,100}$/i.test(asText(item.id)) || ids.has(item.id)) continue;
            const color = Object.hasOwn(groupIcons, item.color) ? item.color : "green";
            const rate = number(item.rate);
            groups.push({ id: item.id, name: item.name.trim().slice(0, 80), color, icon: groupIcons[color], rate: rate >= 0.01 && rate <= 10 ? rate : 1, model: validModel(item.model) ? item.model : "", apiKey: "" });
            ids.add(item.id);
        }
    }
    if (!groups.length) groups = DEFAULT_GROUPS.map(g => ({ ...g }));
    activeGroupId = load("csp_active_group_v1");
    if (!groups.some(g => g.id === activeGroupId)) activeGroupId = groups[0].id;
    for (const p of names) setModelList(p);
    if (load("csp_keys_v4") != null || (Array.isArray(old) && old.some(g => g?.apiKey))) {
        store("csp_keys_v4", null);
        store("csp_groups_v1", null);
        persistGroups();
        showNote("Khóa API chỉ dùng trong tab này. Hãy nhập lại khóa riêng hoặc khóa nhóm trước khi dùng.");
    }
    const provider = load("csp_provider_v3");
    $("provider").value = names.includes(provider) ? provider : "gemini";
    const effort = load("csp_effort_v1");
    $("effort").value = Object.hasOwn(THINKING_LEVELS, effort) ? effort : "auto";
    const rate = number(load("csp_mult_v1"));
    $("multiplier").value = rate >= 0.01 && rate <= 10 ? rate : 1;
    $("auto-fallback").checked = load("np_same_provider_fallback") === "1";
    $("send-x-group").checked = load("csp_send_xgroup_v1") === "1";
    $("worker-url").value = load("np_worker") === "local" ? "local" : "aigene";
    applyTheme(load("csp_theme_v1"));
    document.body.classList.toggle("sidebar-collapsed", load("csp_sidebar_collapsed_v1") === "1");
}

function savePrefs() {
    store("csp_effort_v1", $("effort").value);
    if ($("multiplier").checkValidity()) store("csp_mult_v1", $("multiplier").value);
    store("np_same_provider_fallback", $("auto-fallback").checked ? "1" : "0");
    store("csp_send_xgroup_v1", $("send-x-group").checked ? "1" : "0");
}

function formatTokenLimit(n) {
    if (!n) return "";
    if (n >= 1000000) return `${Number((n / 1000000).toFixed(2))}M`;
    if (n >= 1000) return `${Math.round(n / 1000)}K`;
    return String(n);
}
function clampEffortForModel(model, effort) {
    const vars = Object.hasOwn(MODEL_DETAILS, model) && MODEL_DETAILS[model].variants;
    if (!Array.isArray(vars) || !vars.length || vars.includes(effort)) return effort;
    const order = ["none", "low", "medium", "high", "xhigh", "max"];
    const targetIdx = order.indexOf(effort);
    if (targetIdx < 0) return vars.includes("medium") ? "medium" : vars[0];
    for (let i = targetIdx; i >= 0; i--) {
        if (vars.includes(order[i])) return order[i];
    }
    return vars[0];
}

function getModelDisplayName(p, m) {
    const meta = providerModelMeta[p]?.[m];
    if (meta?.display_name) return meta.display_name;
    const d = Object.hasOwn(MODEL_DETAILS, m) && MODEL_DETAILS[m];
    if (d?.name) return d.name;
    return m;
}
function getModelHint(m, p = "") {
    const d = Object.hasOwn(MODEL_DETAILS, m) && MODEL_DETAILS[m];
    if (d) {
        const lim = (d.ctx || d.out)
            ? ` (${[d.ctx ? `${formatTokenLimit(d.ctx)} ctx` : "", d.out ? `${formatTokenLimit(d.out)} out` : ""].filter(Boolean).join(" · ")})`
            : "";
        return { title: d.name, sub: `${d.desc}${lim}`, tag: d.tag || "" };
    }
    const id = m.toLowerCase();
    const metaName = p && providerModelMeta[p]?.[m]?.display_name;
    if (id.includes("flash-lite")) return { title: metaName || m, sub: "Trợ giúp hằng ngày, siêu nhanh", tag: "Nhanh" };
    if (id.includes("flash")) return { title: metaName || m, sub: "Nhanh & thông minh", tag: "Mới" };
    if (id.includes("helium") || id.includes("neon") || id.includes("carbon") || id.includes("hydrogen") || id.includes("argon")) return { title: metaName || m, sub: "Dòng Gemini 4 thế hệ mới", tag: "Mới" };
    if (id.includes("pro") || id.includes("astra")) return { title: metaName || m, sub: "Phân tích sâu & tác vụ phức tạp", tag: "Mạnh" };
    if (id.includes("opus") || id.includes("fable") || id.includes("mythos")) return { title: metaName || m, sub: "Suy luận & viết lách chuyên sâu", tag: "" };
    if (id.includes("sonnet")) return { title: metaName || m, sub: "Cân bằng & lập trình", tag: "" };
    if (id.includes("sol") || id.includes("gpt-6")) return { title: metaName || m, sub: "Trợ giúp hằng ngày", tag: "Mới" };
    if (id.includes("terra")) return { title: metaName || m, sub: "Xử lý ngữ cảnh dài & tài liệu", tag: "" };
    if (id.includes("luna")) return { title: metaName || m, sub: "Nhẹ & tiết kiệm chi phí", tag: "Nhanh" };
    if (id.includes("codex") || id.includes("deepseek") || id.includes("qwen")) return { title: metaName || m, sub: "Lập trình & logic", tag: "Code" };
    if (id.includes("grok") || id.includes("kimi") || id.includes("glm") || id.includes("seed")) return { title: metaName || m, sub: "Đa năng & suy luận", tag: "" };
    return { title: metaName || m, sub: "", tag: "" };
}

function buildSnowflakeClusterHtml() {
    return `<div class="snowflake-cluster" aria-hidden="true">
        <span class="snow-item snow-1">${SNOWFLAKE_SVG}</span>
        <span class="snow-item snow-2">${SNOWFLAKE_SVG}</span>
        <span class="snow-item snow-3">${SNOWFLAKE_SVG}</span>
    </div>`;
}

function applyTheme(theme) {
    const t = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#0c1019" : "#f8fafd";
    store("csp_theme_v1", t);
    const icon = document.getElementById("theme-icon");
    if (t === "dark") {
        icon.innerHTML = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;
    } else {
        icon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
    }
}
function toggleTheme() {
    const root = document.documentElement;
    const cur = root.getAttribute("data-theme") || "light";
    root.classList.add("theme-switching");
    applyTheme(cur === "dark" ? "light" : "dark");
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}

function setStatus(text, type = "ok") {
    $("status").textContent = text;
    $("status-pill").title = `${text} · Mở cài đặt kết nối`;
    ["header-dot", "api-dot"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.className = "status-dot" + (type === "err" ? " err" : type === "warn" ? " warn" : type === "idle" ? " idle" : "");
    });
}

function updateGroupUi() {
    const g = getActiveGroup();
    const p = document.getElementById("provider").value;
    const isX = p === "xingchi";
    document.getElementById("group-section").classList.toggle("is-hidden", !isX);
    document.getElementById("header-group-chip").classList.toggle("is-hidden", !isX);
    const qgp = document.getElementById("quick-group-pill");
    if (qgp) qgp.classList.toggle("is-hidden", !isX);
    if (!g) return;
    const tag = document.getElementById("group-active-tag");
    tag.className = `group-pill-tag ${g.color || "green"}`;
    document.getElementById("group-active-icon").textContent = g.icon || "✦";
    document.getElementById("group-active-name").textContent = g.name;
    document.getElementById("group-active-rate").textContent = `${g.rate}x`;
    document.getElementById("hg-icon").textContent = g.icon || "✦";
    document.getElementById("hg-name").textContent = g.name;
}

function renderGroupPopover() {
    const query = $("group-search").value.toLowerCase().trim();
    const fragment = document.createDocumentFragment();
    for (const group of groups) {
        if (query && !`${group.name} ${group.model}`.toLowerCase().includes(query)) continue;
        const active = group.id === activeGroupId;
        const row = button("", `group-row${active ? " active" : ""}`, () => {
            selectGroup(group.id);
            $("group-trigger").focus({ preventScroll: true });
        });
        row.setAttribute("aria-pressed", String(active));
        const main = node("span", "group-row-main");
        main.append(node("span", "", group.icon), node("span", `group-row-name ${group.color}`, group.name));
        const meta = node("span", "group-row-meta");
        if (group.apiKey) meta.append(node("span", "group-rate-mini", "Khóa riêng"));
        meta.append(node("span", `group-rate-badge ${group.color}`, `${group.rate}×`));
        if (active) {
            const check = node("span", "group-check");
            check.innerHTML = CHECK_SVG;
            meta.append(check);
        }
        row.append(main, meta);
        fragment.append(row);
    }
    if (!fragment.childElementCount) fragment.append(node("p", "empty-list", "Không tìm thấy nhóm phù hợp."));
    $("group-items").replaceChildren(fragment);
}

function renderModalGroupList() {
    const fragment = document.createDocumentFragment();
    for (const group of groups) {
        const row = node("div", "mg-item");
        const info = node("div", "mg-item-info");
        const title = node("div", "mg-item-title", `${group.icon} ${group.name}`);
        const active = group.id === activeGroupId;
        if (active) title.append(node("span", "mg-selected", " (Đang chọn)"));
        const key = group.apiKey ? "Có khóa riêng" : "Dùng khóa chung hoặc Worker";
        info.append(title, node("div", "mg-item-sub", `Hệ số: ${group.rate}× · Mô hình: ${group.model || "—"} · ${key}`));
        const actions = node("div", "mg-actions");
        if (!active) actions.append(button("Chọn", "mg-mini-btn", () => {
            selectGroup(group.id);
            renderModalGroupList();
        }));
        actions.append(button("Sửa", "mg-mini-btn", () => loadGroupIntoForm(group.id)));
        if (groups.length > 1) actions.append(button("Xóa", "mg-mini-btn del", () => deleteGroup(group.id)));
        row.append(info, actions);
        fragment.append(row);
    }
    $("modal-group-list").replaceChildren(fragment);
}

function loadGroupIntoForm(id) {
    const g = groups.find(x => x.id === id);
    if (!g) return;
    $("gf-heading").textContent = `Sửa nhóm: ${g.name}`;
    document.getElementById("gf-id").value = g.id;
    document.getElementById("gf-name").value = g.name;
    document.getElementById("gf-rate").value = g.rate;
    document.getElementById("gf-color").value = g.color || "green";
    document.getElementById("gf-model").value = g.model || "";
    document.getElementById("gf-key").value = g.apiKey || "";
    $("group-alert").textContent = "";
    $("gf-name").focus();
}
function resetGroupForm() {
    $("group-alert").textContent = "";
    $("group-alert").classList.remove("warning");
    $("gf-heading").textContent = "Thêm nhóm mới";
    document.getElementById("gf-id").value = "";
    document.getElementById("gf-name").value = "";
    document.getElementById("gf-rate").value = "1";
    document.getElementById("gf-color").value = "green";
    document.getElementById("gf-model").value = "";
    document.getElementById("gf-key").value = "";
}

function popover(kind, open) {
    const trigger = $(kind === "model" ? "model-pill-btn" : "group-trigger");
    trigger.classList.toggle("open", open);
    trigger.setAttribute("aria-expanded", String(open));
    $(`${kind}-popover`).classList.toggle("open", open);
}

function closeAllPopovers() {
    popover("group", false);
    popover("model", false);
}

function positionModelPicker() {
    const picker = $("model-popover");
    if (!picker.classList.contains("open")) return;
    const box = $("model-pill-btn").getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = (viewport?.offsetTop || 0) + 10;
    const bottom = top + (viewport?.height || innerHeight) - 20;
    const above = box.top - top - 8;
    const below = bottom - box.bottom - 8;
    const compact = Math.max(above, below) < 240;
    picker.style.setProperty("--picker-height", `${compact ? bottom - top : Math.max(above, below)}px`);
    picker.style.left = `${Math.max(10, Math.min(box.right - picker.offsetWidth + 6, innerWidth - picker.offsetWidth - 10))}px`;
    picker.style.top = `${compact ? top : above > below ? box.top - picker.offsetHeight - 8 : box.bottom + 8}px`;
}

function toggleModelPopover() {
    const open = !$("model-popover").classList.contains("open");
    closeAllPopovers();
    if (open) {
        $("model-search").value = "";
        popover("model", true);
        showEffortSubmenu(false);
        renderModelPopover();
        if (!mobileScreen.matches) $("model-search").focus({ preventScroll: true });
    }
}

function toggleGroupPopover() {
    const open = !$("group-popover").classList.contains("open");
    closeAllPopovers();
    if (open) {
        $("group-search").value = "";
        renderGroupPopover();
        popover("group", true);
        $("group-popover").scrollIntoView({ block: "nearest" });
        if (!mobileScreen.matches) $("group-search").focus({ preventScroll: true });
    }
}

function updateModelPill() {
    const p = document.getElementById("provider").value;
    const m = document.getElementById("model").value || "Model";
    const st = modelStatusMap[`${p}:${m}`];
    const label = st?.blocked ? `${m} · Lần gửi trước bị từ chối (403)` : m;
    document.getElementById("model-pill-label").textContent = m;
    $("model-pill-btn").setAttribute("aria-label", `Chọn mô hình: ${label}`);
    $("model-pill-btn").title = label;
    const dot = document.getElementById("pill-status-dot");
    dot.className = "status-dot " + (st ? (st.ok ? "" : st.blocked ? "warn" : "err") : "idle");
    updateGroupKeyHint();
}

function switchProviderFromPopover(p) {
    $("model-search").value = "";
    document.getElementById("provider").value = p;
    onProviderChange();
}
function showEffortSubmenu(show) {
    $("mp-main-view").hidden = show;
    $("mp-effort-view").hidden = !show;
    if (show) renderEffortPopover();
    positionModelPicker();
}

function pickerItem(title, subtitle, selected, select, blocked = false) {
    const item = button("", `mp-item${selected ? " active" : ""}`, () => {
        select();
        closeAllPopovers();
        $("model-pill-btn").focus({ preventScroll: true });
    });
    item.setAttribute("aria-pressed", String(selected));
    const check = node("span", "mp-check");
    if (selected) check.innerHTML = CHECK_SVG;
    else if (blocked) check.textContent = "🔒";
    const info = node("span", "mp-info");
    info.append(node("span", "mp-title", title));
    if (subtitle) info.append(node("span", "mp-sub", subtitle));
    item.append(check, info);
    return item;
}

function renderModelPopover() {
    const p = $("provider").value;
    const cur = $("model").value;
    const groupModel = p === "xingchi" && getActiveGroup().model;
    document.querySelectorAll(".mp-prov-tab").forEach(b => {
        b.classList.toggle("active", b.dataset.p === p);
        b.setAttribute("aria-pressed", String(b.dataset.p === p));
    });
    const query = $("model-search").value.trim().toLowerCase();
    const fragment = document.createDocumentFragment();
    for (const m of providerModels[p]) {
        if (query && !`${m} ${getModelDisplayName(p, m)}`.toLowerCase().includes(query)) continue;
        const st = modelStatusMap[`${p}:${m}`];
        const hint = getModelHint(m, p);
        const sub = [hint.title !== m && m, hint.sub].filter(Boolean).join(" · ");
        const item = pickerItem(hint.title, sub, m === cur, () => pickModelFromUi(p, m), st?.blocked);
        if (st?.ok) item.append(node("span", "mp-badge live", `${st.seconds}s`));
        else if (st?.blocked) item.append(node("span", "mp-badge blocked", "403"));
        else if (m === groupModel) item.append(node("span", "mp-badge", "Mặc định nhóm"));
        else if (hint.tag) item.append(node("span", "mp-badge", hint.tag));
        fragment.append(item);
    }
    if (!fragment.childElementCount) fragment.append(node("p", "empty-list", "Không tìm thấy mô hình."));
    $("mp-list").replaceChildren(fragment);
    $("mp-list").scrollTop = 0;
    updateEffortUi();
    positionModelPicker();
}
function renderEffortPopover() {
    const current = $("effort").value;
    const items = Object.entries(THINKING_LEVELS).map(([key, level]) => pickerItem(level.label, level.desc, key === current, () => {
        $("effort").value = key;
        onEffortChange();
    }));
    $("mp-effort-list").replaceChildren(...items);
}
function onEffortChange() {
    savePrefs();
    updateEffortUi();
}
function updateEffortUi() {
    const key = document.getElementById("effort").value;
    const cfg = THINKING_LEVELS[key] || THINKING_LEVELS.auto;
    document.getElementById("effort-desc").textContent = $("provider").value === "xingchi" ? cfg.desc : "Mức đã chọn áp dụng cho xingchiapi. Dịch vụ hiện tại tự điều chỉnh theo mô hình.";
    document.getElementById("mp-effort-cur").textContent = cfg.label;
}

function switchTab(tab, btn) {
    currentTab = tab;
    document.querySelectorAll(".tab-btn").forEach(b => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
    });
    renderStatsTab();
}

function reported(value, incomplete, format = n => n.toLocaleString("vi-VN")) {
    if (!incomplete) return format(value);
    return value ? `${format(value)}*` : "—";
}

function renderStatsTab() {
    const detail = currentTab === "detail";
    const period = currentTab === "week" ? 7 : currentTab === "month" ? 30 : 90;
    const title = detail ? "Chi tiết theo ngày" : `${period} ngày qua`;
    const columns = detail ? ["Ngày", "Tin", "Vào", "Ra", "Chi phí"] : ["Ngày", "Tin", "Token", "Chi phí"];
    const wrap = node("div", "table-wrap");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", title);
    const table = node("table", "stats-table");
    wrap.append(table);
    table.createTHead().insertRow().append(...columns.map(label => node("th", "", label)));
    const body = table.createTBody();
    const addRow = values => body.insertRow().append(...values.map(value => node("td", "", value)));
    const format = n => n.toLocaleString("vi-VN");
    const fragment = document.createDocumentFragment();
    fragment.append(node("h2", "", title));
    if (detail) {
        const keys = Object.keys(stats.daily).sort().reverse();
        for (const date of keys) {
            const v = stats.daily[date];
            addRow([date.split("-").reverse().join("/"), format(v.messages), reported(v.input_tokens, v.missing_cost), reported(v.output_tokens, v.missing_cost), reported(v.cost, v.missing_cost, formatCost)]);
        }
        if (!keys.length) {
            const empty = body.insertRow().insertCell();
            empty.colSpan = columns.length;
            empty.textContent = "Chưa có dữ liệu";
        }
    } else {
        const date = new Date();
        const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
        let sumTok = 0, sumCost = 0, sumMsg = 0;
        let partialTokens = false, partialCost = false;
        for (let i = 0; i < period; i++) {
            const key = dayKey(date);
            const v = stats.daily[key] || { tokens: 0, cost: 0, messages: 0 };
            sumTok += v.tokens;
            sumCost += v.cost;
            sumMsg += v.messages;
            partialTokens ||= v.missing_tokens;
            partialCost ||= v.missing_cost;
            if (i < 7 || v.tokens || v.messages) {
                const label = `${key.slice(8)}/${key.slice(5, 7)} (${days[date.getDay()]})`;
                addRow([label, format(v.messages), reported(v.tokens, v.missing_tokens), reported(v.cost, v.missing_cost, formatCost)]);
            }
            date.setDate(date.getDate() - 1);
        }
        fragment.append(node("div", "", `${reported(sumTok, partialTokens)} token · ${costLabel(sumCost, partialCost)} · ${format(sumMsg)} tin`));
    }
    fragment.append(wrap);
    $("tab-content").replaceChildren(fragment);
}

function decorateCodeBlocks(container) {
    container.querySelectorAll("pre").forEach(pre => {
        if (pre.parentElement.classList.contains("code-block-wrapper")) return;
        const wrap = node("div", "code-block-wrapper");
        const copy = button("Sao chép", "code-copy-btn", () => copyText(pre.textContent, copy));
        pre.before(wrap);
        wrap.append(pre, copy);
    });
}
function addCopyButtons(row, text) {
    const c = row.querySelector(".copy-btn-container");
    if (!c) return;
    const copyAll = button("Sao chép văn bản", "copy-btn", () => copyText(text, copyAll));
    c.replaceChildren(copyAll);
    const blocks = row.querySelectorAll(".content pre code");
    Array.from(blocks).slice(0, 8).forEach((code, i) => {
        const copy = button(`Mã #${i + 1}`, "copy-btn", () => copyText(code.textContent, copy));
        c.append(copy);
    });
}

function resolveEffort(key, text, hasFiles) {
    const eff = (THINKING_LEVELS[key] || THINKING_LEVELS.auto).effort;
    if (eff !== "auto") return eff;
    if (hasFiles || text.length > 300 || /code|python|javascript|lập trình|sửa lỗi|debug|thuật toán|toán|api|sql|ielts|essay/i.test(text)) return "high";
    return text.length < 60 ? "low" : "medium";
}

function getActiveGroup() {
    return groups.find(g => g.id === activeGroupId) ?? groups[0];
}

function getAccess(p) {
    const group = p === "xingchi" ? getActiveGroup() : null;
    const local = $("worker-url").value === "local";
    const key = group?.apiKey || $("api-key").value.trim();
    let source = local ? "cấu hình máy chủ /api" : "cấu hình Worker";
    if (group?.apiKey) source = "khóa riêng của nhóm";
    else if (key) source = `khóa riêng của ${PROVIDERS[p].short}`;
    return { group, local, key, source };
}

function updateGroupKeyHint() {
    const { group, local, source } = getAccess($("provider").value);
    const field = $("api-key");
    const hint = $("group-key-hint");
    field.placeholder = group?.apiKey ? "Đang dùng khóa của nhóm" : local ? "Để trống để dùng cấu hình /api" : "Để trống để dùng khóa Worker";
    if (!group) {
        field.removeAttribute("aria-describedby");
        hint.replaceChildren();
        return;
    }
    field.setAttribute("aria-describedby", "group-key-hint");
    hint.textContent = group.apiKey && field.value.trim() ? "Khóa riêng của nhóm được ưu tiên hơn khóa xingchiapi bên dưới." : `Dùng ${source}.`;
    const { model } = group;
    if (!model) return;
    if (!providerModels.xingchi.includes(model)) {
        hint.append(` Mô hình mặc định ${model} không có trong danh sách vừa tải.`);
    } else if (modelStatusMap[`xingchi:${model}`]?.blocked) {
        hint.append(` Lần gửi trước đến ${model} bị từ chối (403).`);
    } else if (model === $("model").value) {
        hint.append(` Mặc định: ${model}.`);
    } else {
        hint.append(" ", button(`Chọn mặc định: ${model}`, "link-btn", () => {
            pickModelFromUi("xingchi", model);
            $("model").focus({ preventScroll: true });
        }));
    }
}

function selectGroup(id, edited = false) {
    const group = groups.find(g => g.id === id);
    if (!group) return;
    $("multiplier").value = group.rate;
    savePrefs();
    closeAllPopovers();
    if (!edited && activeGroupId === id) {
        if (group.model) pickModelFromUi("xingchi", group.model);
        return;
    }
    activeGroupId = id;
    persistGroups();
    if (group.model) savedModels.xingchi = group.model;
    store("csp_models_v3", savedModels);
    invalidateSettings();
    updateGroupUi();
    if (!activeJob) setStatus("Đã chọn nhóm");
}

function openGroupModal() {
    closeAllPopovers();
    renderModalGroupList();
    resetGroupForm();
    $("group-modal").showModal();
    document.querySelector(".modal-card").scrollTop = 0;
}

function saveGroupForm() {
    const id = $("gf-id").value || `grp_${newId()}`;
    const name = $("gf-name").value.trim();
    const rate = $("gf-rate").valueAsNumber;
    const color = $("gf-color").value;
    const model = $("gf-model").value.trim();
    const apiKey = $("gf-key").value.trim();
    const fail = (field, message) => {
        $("group-alert").classList.add("warning");
        $("group-alert").textContent = message;
        $(field).focus();
    };
    if (!name || /[\u0000-\u001f\u007f]/u.test(name) || name.length > 80 || (name.isWellFormed && !name.isWellFormed())) return fail("gf-name", "Tên nhóm phải có từ 1 đến 80 ký tự hợp lệ.");
    if (groups.some(g => g.id !== id && g.name.toLowerCase() === name.toLowerCase())) return fail("gf-name", "Tên nhóm đã được sử dụng.");
    if (!$("gf-rate").checkValidity()) return fail("gf-rate", "Hệ số từ 0,01 đến 10, tối đa hai chữ số thập phân.");
    if (model && !validModel(model)) return fail("gf-model", "Tên mô hình không hợp lệ.");
    if (!validKey(apiKey)) return fail("gf-key", "Khóa không được chứa khoảng trắng hoặc ký tự ngoài ASCII.");
    if (!Object.hasOwn(groupIcons, color)) return fail("gf-color", "Chọn màu nhãn.");
    const group = { id, name, rate, color, model, apiKey, icon: groupIcons[color] };
    const index = groups.findIndex(g => g.id === id);
    if (index === -1) groups.push(group);
    else groups[index] = group;
    if (index === -1 || activeGroupId === id) selectGroup(id, true);
    else persistGroups();
    renderModalGroupList();
    resetGroupForm();
    $("group-alert").textContent = "Đã lưu nhóm.";
}

function deleteGroup(id) {
    if (groups.length <= 1 || !confirm("Xóa nhóm này khỏi thiết bị?")) return;
    groups = groups.filter(g => g.id !== id);
    if (activeGroupId === id) selectGroup(groups[0].id);
    else persistGroups();
    resetGroupForm();
    renderModalGroupList();
}

function getSettings() {
    const p = $("provider").value;
    const model = $("model").value;
    if (!names.includes(p) || !validModel(model)) throw new ApiError("Hãy chọn mô hình hợp lệ.");
    const { group, local, key, source } = getAccess(p);
    if (local && !/^https?:$/.test(location.protocol)) throw new ApiError("Cần mở trang qua HTTP hoặc HTTPS để dùng /api.");
    if (!validKey(key)) throw new ApiError("Khóa API không hợp lệ", "Khóa không được chứa khoảng trắng hoặc ký tự ngoài ASCII.");
    if (key && !isSecureContext) throw new ApiError("Cần HTTPS để gửi khóa API riêng.");
    const headers = { Accept: "application/json, text/event-stream" };
    if (key) headers["X-Custom-Key"] = key;
    if (group && $("send-x-group").checked) {
        try {
            headers["X-Group"] = encodeURIComponent(group.name);
        } catch {
            throw new ApiError("Tên nhóm chứa ký tự không hợp lệ.");
        }
    }
    const access = group ? `Nhóm ${group.name} · ${source} · ${headers["X-Group"] ? "Đã gửi" : "Không gửi"} X-Group` : `Dùng ${source}`;
    return { p, model, base: local ? "/api" : DEFAULT_WORKER, headers, access };
}

function cancelOperation(type) {
    operations.get(type)?.abort();
    operations.delete(type);
}

function updateActions() {
    const checking = operations.has("check");
    const listing = operations.has("models");
    $("btn-refresh-models").disabled = listing || checking;
    $("btn-check-live").disabled = listing || checking || !!activeJob;
    $("send-btn").disabled = checking || !!activeJob || !(input.value.trim() || selectedFiles.length);
}

function cancelSettingsRequests() {
    for (const type of ["models", "balance", "check"]) cancelOperation(type);
    for (const [id, label] of [["btn-balance", "Kiểm tra số dư"], ["btn-refresh-models", "Tải danh sách"], ["btn-check-live", "Kiểm tra AI"]]) {
        $(id).textContent = label;
        $(id).disabled = false;
        $(id).removeAttribute("aria-busy");
    }
    updateActions();
    $("conn-log").textContent = "";
}

async function runOperation(type, btn, label, box, run) {
    if (operations.has(type)) return;
    const ctrl = new AbortController();
    operations.set(type, ctrl);
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Đang tải…";
    btn.setAttribute("aria-busy", "true");
    updateActions();
    box.textContent = label;
    box.classList.remove("warning");
    try {
        const commit = await run(getSettings(), ctrl.signal);
        if (!ctrl.signal.aborted) await commit();
    } catch (err) {
        if (!ctrl.signal.aborted) {
            box.textContent = NP.describe(err);
            box.classList.add("warning");
        }
    } finally {
        if (operations.get(type) === ctrl) {
            operations.delete(type);
            btn.textContent = original;
            btn.disabled = false;
            btn.removeAttribute("aria-busy");
            updateActions();
        }
    }
}

function cancelChatForSettings() {
    if (!activeJob || activeJob.ctrl.signal.aborted) return;
    activeJob.reconfigured = true;
    activeJob.ctrl.abort();
}

function invalidateSettings() {
    cancelChatForSettings();
    settingsVersion++;
    cancelSettingsRequests();
    for (const p of names) setModelList(p);
    for (const k of Object.keys(modelStatusMap)) delete modelStatusMap[k];
    resetBalance();
    populateModelSelect();
}

function setModelList(p, found, meta = Object.create(null)) {
    const defaults = PROVIDERS[p].defaultModels;
    const groupModel = p === "xingchi" && getActiveGroup().model;
    const list = new Set();
    if (groupModel && (!found || found.has(groupModel))) list.add(groupModel);
    if (!found && savedModels[p] && !defaults.includes(savedModels[p])) list.add(savedModels[p]);
    for (const model of defaults) if (!found || found.has(model)) list.add(model);
    if (found) {
        for (const model of found) list.add(model);
    }
    providerModels[p] = [...list];
    providerModelMeta[p] = meta;
}

function populateModelSelect() {
    const p = $("provider").value;
    const list = providerModels[p];
    const current = list.includes(savedModels[p]) ? savedModels[p] : list[0];
    const options = list.map(id => new Option(getModelDisplayName(p, id), id));
    $("model").replaceChildren(...options);
    $("model").value = current;
    savedModels[p] = current;
    updateModelPill();
    if ($("model-popover").classList.contains("open")) renderModelPopover();
}

function pickModelFromUi(p, model) {
    if (p !== $("provider").value || !providerModels[p].includes(model)) return;
    $("model").value = model;
    savedModels[p] = model;
    store("csp_models_v3", savedModels);
    if (operations.has("check")) {
        cancelOperation("check");
        $("btn-check-live").textContent = "Kiểm tra AI";
        $("btn-check-live").disabled = false;
        $("btn-check-live").removeAttribute("aria-busy");
        updateActions();
    }
    $("conn-log").textContent = "";
    updateModelPill();
    if (!activeJob) setStatus("Sẵn sàng");
}

function onProviderChange() {
    const p = $("provider").value;
    if (activeJob && activeJob.provider !== p) cancelChatForSettings();
    if (currentProvider && currentProvider !== p && convs[currentId]?.messages.length) {
        showNote(`Lần gửi tiếp theo sẽ kèm lịch sử và tệp của hội thoại này đến ${PROVIDERS[p].short}.`);
    }
    currentProvider = p;
    cancelSettingsRequests();
    store("csp_provider_v3", p);
    $("api-key").value = savedKeys[p] || "";
    $("btn-check-live").hidden = p === "xingchi";
    $("auto-fallback").closest("label").hidden = p === "xingchi";
    $("model-actions").classList.toggle("single", p === "xingchi");
    $("conn-log").classList.remove("warning");
    if (p === "xingchi") $("conn-log").textContent = "Không gửi yêu cầu thử đến xingchiapi.";
    resetBalance();
    updateGroupUi();
    updateEffortUi();
    populateModelSelect();
    if (!activeJob) setStatus("Sẵn sàng");
}

function modelPaths(provider) {
    return provider === "gemini" ? ["/gemini-studio/v1beta/models", "/gemini/v1/publishers/google/models"] : [`/${provider}/models`];
}

function callApi(config, path, options = {}) {
    const headers = { ...config.headers };
    if (options.body) headers["Content-Type"] = "application/json";
    return NP.request(config.base + path, { ...options, headers, credentials: config.base === "/api" ? "same-origin" : "omit" });
}

async function refreshModels() {
    if (operations.has("check")) return;
    const box = $("conn-log");
    await runOperation("models", $("btn-refresh-models"), "Đang tải danh sách mô hình…", box, async (cfg, signal) => {
        const { p } = cfg;
        const paths = modelPaths(p);
        let data;
        try {
            data = await callApi(cfg, paths[0], { signal });
        } catch (err) {
            if (!paths[1] || err.status !== 404 || err.code !== "api_error") throw err;
            data = await callApi(cfg, paths[1], { signal });
        }
        const items = data.models ?? data.data ?? data;
        const meta = Object.create(null);
        const found = new Set();
        if (Array.isArray(items)) {
            for (const item of items) {
                const id = asText(item?.id ?? item?.name ?? item).replace(/^.*models\//, "");
                if (!validModel(id) || /image|embed|whisper|tts|transcribe|lyria|banana|\baqa\b/i.test(id)) continue;
                if (p === "gemini" && (!/gemini/i.test(id) || (Array.isArray(item?.supportedGenerationMethods) && !item.supportedGenerationMethods.includes("generateContent")))) continue;
                found.add(id);
                meta[id] = { display_name: asText(item?.displayName ?? item?.display_name).slice(0, 120) };
                if (found.size >= 500) break;
            }
        }
        if (!found.size) throw new ApiError("Không có mô hình trò chuyện hợp lệ", "Đang giữ danh sách hiện tại.");
        return () => {
            setModelList(p, found, meta);
            populateModelSelect();
            store("csp_models_v3", savedModels);
            box.textContent = `Đã tải ${found.size} mô hình từ ${PROVIDERS[p].short}.`;
        };
    });
}

function setQuotaLabel(amount) {
    const warning = $("balance-box").querySelector(".low strong")?.textContent;
    const label = [amount, warning, "Hạn mức và thống kê"].filter(Boolean).join(" · ");
    const unlimited = amount === "Không giới hạn";
    $("quota-label").textContent = unlimited ? "∞" : amount || "Hạn mức";
    $("quota-pill").setAttribute("aria-label", label);
    $("quota-pill").title = label;
    $("quota-pill").classList.toggle("has-amount", !!amount && (unlimited || amount.length <= 10));
    $("quota-pill").classList.toggle("low", !!amount && !!warning);
}

function resetBalance() {
    const gemini = $("provider").value === "gemini";
    const box = $("balance-box");
    box.className = "caption";
    box.replaceChildren();
    setQuotaLabel();
    $("btn-balance").hidden = gemini;
    if (gemini) {
        const link = node("a", "", "Xem hạn mức Google AI Studio");
        link.href = "https://aistudio.google.com/usage";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        box.append(node("p", "", "Hạn mức Gemini do Google quản lý."), link);
    } else box.textContent = `Chưa kiểm tra số dư ${PROVIDERS[$("provider").value].short}.`;
}

function checkBalance() {
    if ($("provider").value === "gemini") return resetBalance();
    $("balance-box").replaceChildren();
    setQuotaLabel();
    return runOperation("balance", $("btn-balance"), "Đang kiểm tra số dư…", $("balance-box"), async (cfg, signal) => {
        const data = await callApi(cfg, `/${cfg.p}-balance`, { signal });
        const result = NP.readBalance(data);
        return () => {
            setQuotaLabel(NP.showBalance($("balance-box"), result));
        };
    });
}

function buildRequest(cfg, messages, effort) {
    const { p, model } = cfg;
    if (p === "gemini") {
        const contents = messages.map(m => {
            const parts = [{ text: m.full_text }];
            for (const image of m.image_urls || []) {
                const [prefix, data] = image.split(",");
                parts.push({ inline_data: { mime_type: prefix.slice(5, -7), data } });
            }
            return { role: m.role === "assistant" ? "model" : "user", parts };
        });
        const paths = modelPaths(p).map(root => `${root}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`);
        return { paths, payload: { contents } };
    }
    if (p === "codecraft") {
        const formatted = messages.map(m => ({
            role: m.role,
            content: m.image_urls?.length ? [{ type: "text", text: m.full_text }, ...m.image_urls.map(url => ({ type: "image_url", image_url: { url } }))] : m.full_text
        }));
        return { paths: ["/codecraft/chat/completions"], payload: { model, messages: formatted, stream: true, stream_options: { include_usage: true } } };
    }
    const input = messages.map(m => ({
        role: m.role,
        content: [{ type: m.role === "assistant" ? "output_text" : "input_text", text: m.full_text }, ...(m.image_urls || []).map(url => ({ type: "input_image", image_url: url }))]
    }));
    return { paths: ["/xingchi/responses"], payload: {
        model, input, store: false, stream: true,
        instructions: "Respond clearly in the user's language.",
        reasoning: { effort: clampEffortForModel(model, effort), summary: "auto" }
    } };
}

async function sendRequest(cfg, messages, effort, signal, onPiece, check = false) {
    const { paths, payload } = buildRequest(cfg, messages, effort);
    let partial = false;
    const send = path => {
        const body = JSON.stringify(payload);
        if (new Blob([body]).size > 12000000) throw new ApiError("Hội thoại quá lớn", "Giảm dung lượng tệp hoặc bắt đầu cuộc trò chuyện mới.");
        return callApi(cfg, path, {
            method: "POST", mode: "chat", body, signal,
            idleMs: check ? 15000 : 60000, maxMs: check ? 20000 : 300000,
            onPiece(kind, value) {
                if (kind !== "notice") partial = true;
                onPiece(kind, value);
            }
        });
    };
    try {
        return await send(paths[0]);
    } catch (err) {
        if (partial || signal.aborted || check) throw err;
        if (paths[1] && err.status === 404 && err.code === "api_error") return send(paths[1]);
        if (payload.stream_options && err.code === "unsupported_stream_options") {
            delete payload.stream_options;
            return send(paths[0]);
        }
        throw err;
    }
}

async function checkSelectedModel() {
    if (activeJob || operations.has("models") || $("provider").value === "xingchi") return;
    if (!confirm("Gửi một tin thử đến mô hình đang chọn? Nhà cung cấp có thể tính phí.")) return;
    const log = $("conn-log");
    await runOperation("check", $("btn-check-live"), "Đang kiểm tra mô hình…", log, async (cfg, signal) => {
        if (!$("multiplier").checkValidity()) throw new ApiError("Hệ số giá phải nằm trong khoảng 0,01 đến 10.");
        const multiplier = $("multiplier").valueAsNumber;
        const start = performance.now();
        const result = await sendRequest(cfg, [{ role: "user", full_text: "Reply OK." }], "low", signal, () => {}, true);
        const seconds = ((performance.now() - start) / 1000).toFixed(2);
        return () => withHistoryLock(() => {
            if (signal.aborted) return;
            modelStatusMap[`${cfg.p}:${cfg.model}`] = { ok: true, seconds };
            updateModelPill();
            log.textContent = `Đã nhận phản hồi từ ${cfg.model} sau ${seconds} giây.`;
            if (result.usage) {
                recordUsage(result.usage, cfg.model, multiplier, false);
                renderStats();
            }
        });
    });
}

function showNote(text = "") {
    $("composer-note").textContent = text;
    $("composer-note").hidden = !text;
}

function resizeInput() {
    NP.fitInput(input);
    updateActions();
}

function renderFiles() {
    $("file-count").textContent = selectedFiles.length || "";
    $("file-count").classList.toggle("show", !!selectedFiles.length);
    const wrap = $("pending-files");
    wrap.replaceChildren();
    selectedFiles.forEach((file, index) => {
        const chip = node("span", "pending-file-chip");
        const remove = button("×", "", () => {
            if (activeJob) return;
            selectedFiles.splice(index, 1);
            renderFiles();
            showNote();
        });
        remove.setAttribute("aria-label", `Bỏ tệp ${file.name}`);
        remove.disabled = !!activeJob;
        chip.append(node("span", "", file.name), remove);
        wrap.append(chip);
    });
    resizeInput();
}

function onFilesSelected() {
    const picker = $("file-input");
    try {
        if (activeJob) return;
        const files = [...selectedFiles, ...picker.files];
        NP.validateFiles(files);
        selectedFiles = files;
        renderFiles();
        showNote();
    } catch (err) {
        showNote(NP.describe(err));
    } finally {
        picker.value = "";
    }
}

function readFile(file, signal, avatar = false) {
    if (signal.aborted) return Promise.reject(NP.cancelled());
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        const image = new Image();
        let objectURL;
        const end = (err, value) => {
            clearTimeout(timer);
            signal.removeEventListener("abort", abort);
            reader.onload = reader.onerror = image.onload = image.onerror = null;
            if (reader.readyState === FileReader.LOADING) reader.abort();
            if (objectURL) URL.revokeObjectURL(objectURL);
            if (err) reject(err);
            else resolve(value);
        };
        const abort = () => end(NP.cancelled());
        const fail = () => end(new ApiError("Không đọc được tệp", "Dùng ảnh hợp lệ hoặc văn bản mã hóa UTF-8."));
        const timer = setTimeout(() => end(new ApiError("Hết thời gian đọc tệp.")), 20000);
        signal.addEventListener("abort", abort, { once: true });
        try {
            if (!NP.imageTypes.includes(file.type)) {
                if (avatar) return fail();
                reader.onerror = fail;
                reader.onload = () => {
                    try {
                        const text = new TextDecoder("utf-8", { fatal: true }).decode(reader.result);
                        if (text.includes("\0")) return fail();
                        end(null, `Tệp: ${file.name}\n${text}`);
                    } catch { fail(); }
                };
                reader.readAsArrayBuffer(file);
                return;
            }
            image.onerror = fail;
            image.onload = () => {
                try {
                    const w = image.naturalWidth, h = image.naturalHeight;
                    if (!w || !h || w * h > 36000000) return end(new ApiError("Ảnh quá lớn hoặc không hợp lệ", "Dùng ảnh có độ phân giải tối đa 36 megapixel."));
                    const canvas = document.createElement("canvas");
                    const ratio = Math.min(1, 1280 / Math.max(w, h));
                    const side = Math.min(w, h);
                    canvas.width = avatar ? 180 : Math.max(1, Math.round(w * ratio));
                    canvas.height = avatar ? 180 : Math.max(1, Math.round(h * ratio));
                    const ctx = canvas.getContext("2d");
                    ctx.fillStyle = "#fff";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    if (avatar) ctx.drawImage(image, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 180, 180);
                    else ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                    const url = canvas.toDataURL("image/jpeg", 0.85);
                    canvas.width = canvas.height = 0;
                    if (!validImage(url)) return fail();
                    end(null, url);
                } catch { fail(); }
            };
            objectURL = URL.createObjectURL(file);
            image.src = objectURL;
        } catch { fail(); }
    });
}

function renderAvatar(row) {
    row.querySelector(".user-avatar")?.remove();
    if (!userAvatarData) return;
    const avatar = node("div", "user-avatar");
    const image = node("img");
    image.alt = "Bạn";
    image.src = userAvatarData;
    avatar.append(image);
    row.append(avatar);
}

async function changeAvatar(clear = false) {
    const file = $("avatar-input").files[0];
    $("avatar-input").value = "";
    if (!clear && !file) return;
    avatarController?.abort();
    const ctrl = new AbortController();
    avatarController = ctrl;
    try {
        if (!clear) NP.validateFiles([file]);
        const next = clear ? "" : await readFile(file, ctrl.signal, true);
        if (ctrl.signal.aborted) return;
        userAvatarData = next;
        store("csp_avatar_v3", next || null);
        chatInner.querySelectorAll(".msg-row.user").forEach(renderAvatar);
    } catch (err) {
        if (!ctrl.signal.aborted) showNote(NP.describe(err));
    } finally {
        if (avatarController === ctrl) avatarController = null;
    }
}

function recordUsage(usage, model, multiplier, countMessage = true) {
    const { inTok, outTok, cachedTok, totalTok } = usage || { inTok: 0, outTok: 0, cachedTok: 0, totalTok: 0 };
    let rate = MODEL_PRICING.default;
    if (Object.hasOwn(MODEL_PRICING, model)) rate = MODEL_PRICING[model];
    else if (model.includes("gemini")) rate = MODEL_PRICING.gemini;
    else if (model.includes("astra")) rate = MODEL_PRICING["gpt-6-astra"];
    else if (model.includes("gpt-5.6")) rate = MODEL_PRICING["gpt-5.6"];
    const unknownCost = !usage || !!usage.missingBreakdown;
    const unknownTokens = !usage || !!usage.missingTotal;
    const cost = unknownCost ? 0 : ((inTok - cachedTok) * rate.input + cachedTok * rate.cached + outTok * rate.output) * multiplier / 1e6;
    const date = dayKey(new Date());
    const entry = {
        tokens: totalTok, messages: countMessage ? 1 : 0, input_tokens: inTok, output_tokens: outTok, cost,
        missing_cost: unknownCost, missing_tokens: unknownTokens
    };
    const latest = readStats();
    if (latest) stats = latest;
    addUsage(stats, date, entry);
    if (latest && store("csp_stats_v3", stats)) unsavedUsage = emptyStats();
    else addUsage(unsavedUsage, date, entry);
    sessionCost += cost;
    sessionTokens += totalTok;
    missingCost ||= unknownCost;
    missingTokens ||= unknownTokens;
    if (!usage) return "API chưa báo số token";
    if (unknownCost) return `${unknownTokens ? "Ít nhất " : ""}${totalTok.toLocaleString("vi-VN")} token · Chưa đủ dữ liệu tính phí`;
    return `Vào: ${inTok.toLocaleString("vi-VN")} · Ra: ${outTok.toLocaleString("vi-VN")} · ≈ ${formatCost(cost, 6)}`;
}

function costLabel(cost, incomplete) {
    return incomplete && !cost ? "Chưa rõ chi phí" : `≈ ${reported(cost, incomplete, formatCost)}`;
}

function renderStats() {
    $("sess-cost").textContent = reported(sessionCost, missingCost, value => formatCost(value, 6));
    $("sess-tok").textContent = reported(sessionTokens, missingTokens);
    $("usage-note").hidden = !missingCost;
    const total = $("alltime-box");
    total.replaceChildren(node("h2", "", "Tổng cộng trên thiết bị"), node("div", "", `${reported(stats.total_tokens, stats.missing_tokens)} token · ${stats.total_messages} tin`), node("strong", "", costLabel(stats.total_cost, stats.missing_cost)));
    if (stats.missing_cost) total.append(node("div", "caption", "— Chưa có số liệu. Dấu * chỉ phần API đã báo."));
    if ($("stats-panel").open) renderStatsTab();
}

function sortedConvs() {
    return Object.values(convs).sort((a, b) => b.updated - a.updated);
}

function renderSidebar() {
    $("conv-count").textContent = NP.renderConversations(sortedConvs(), {
        drafts, currentId, open: openChat, remove: deleteChat, limit: visibleHistory,
        more() {
            visibleHistory += 30;
            renderSidebar();
        }
    });
    $("reset-chat").hidden = !convs[currentId]?.messages.length && !failedRows.length && !drafts.has(currentId);
    renderStats();
}

function scrollToEnd(force = false) {
    if (force) followEnd = true;
    if (followEnd) chatBox.scrollTop = chatBox.scrollHeight;
}

function createBubble(message) {
    const isUser = message.role === "user";
    const row = node("div", `msg-row ${isUser ? "user" : "assistant"}`);
    const body = node("div", isUser ? "user-bubble" : "assistant-body");
    row.append(body);
    if (isUser) {
        if (message.attached_names?.length) body.append(node("p", "caption", `Đã đính kèm: ${message.attached_names.join(", ")}`));
        for (const url of message.image_urls || []) {
            const img = node("img", "preview");
            img.alt = "Ảnh đính kèm";
            img.loading = "lazy";
            img.addEventListener("load", () => scrollToEnd(), { once: true });
            img.src = url;
            body.append(img);
        }
        renderAvatar(row);
    } else if (message.reasoning_text) {
        const details = node("details", "reasoning");
        const reason = node("div");
        renderMarkdown(reason, message.reasoning_text);
        details.append(node("summary", "", "Tóm tắt suy luận"), reason);
        body.append(details);
    }
    const content = node("div", "content");
    body.append(content);
    if (message.display_text) renderMarkdown(content, message.display_text);
    if (!isUser) {
        body.append(node("div", "copy-btn-container"), node("div", "meta", message.meta));
        if (message.display_text) addCopyButtons(row, message.display_text);
    }
    decorateCodeBlocks(row);
    return row;
}

function renderMessages() {
    failedRows = [];
    NP.renderHistory(convs[currentId]?.messages ?? [], createBubble);
    scrollToEnd(true);
}

function busy(value) {
    $("send-btn").hidden = value;
    $("stop-btn").hidden = !value;
    $("file-input").disabled = value;
    $("attach-btn").disabled = value;
    input.readOnly = value;
    chatInner.setAttribute("aria-busy", String(value));
    renderFiles();
}

function leaveChat(discard) {
    const draft = activeJob?.draft || { text: input.value, files: selectedFiles };
    if (activeJob) {
        activeJob.ctrl.abort();
        activeJob = null;
    }
    if (!discard) NP.rememberDraft(drafts, currentId, draft.text, draft.files);
}

function openChat(id = newId(), discard = false) {
    if (id === currentId) {
        toggleMobileSidebar(false);
        return;
    }
    leaveChat(discard);
    currentId = id;
    const draft = drafts.get(id);
    input.value = draft?.text || "";
    selectedFiles = draft ? [...draft.files] : [];
    sessionCost = sessionTokens = 0;
    missingCost = missingTokens = false;
    showNote(draft ? "Đã khôi phục bản nháp trong tab này." : "");
    setStatus("Sẵn sàng");
    closeAllPopovers();
    toggleMobileSidebar(false);
    renderMessages();
    renderSidebar();
    busy(false);
    if (!mobileScreen.matches) input.focus();
}

async function deleteChat(id) {
    const revision = convs[id]?.revision;
    if (!confirm(convs[id] ? "Xóa cuộc trò chuyện và bản nháp này khỏi thiết bị?" : "Xóa bản nháp này?")) return;
    await withHistoryLock(() => {
        const latest = readChats();
        if (latest?.[id] && latest[id].revision !== revision) {
            refreshChats(latest, true);
            showNote("Hội thoại đã thay đổi ở tab khác. Kiểm tra tin mới trước khi xóa.");
            return;
        }
        drafts.delete(id);
        delete convs[id];
        if (id === currentId) openChat(newId(), true);
        if (revision) {
            if (latest) delete latest[id];
            saveChats(latest, id, revision);
            if (latest) return refreshChats(latest);
        }
        renderSidebar();
    });
}

function addErrorActions(err, parent, { p: provider, model, access }) {
    const card = NP.errorCard(err);
    const actions = node("div", "error-actions");
    if (err.status === 403) {
        card.append(node("div", "error-context", `${PROVIDERS[provider].short} · ${model}`), node("div", "error-context", access));
    }
    if (err.status === 402 || err.status === 429) actions.append(button("Xem hạn mức", "error-action-btn", () => openPanel("stats-panel")));
    if ([400, 403, 404].includes(err.status)) actions.append(button("Chọn mô hình", "error-action-btn", toggleModelPopover));
    actions.append(button("Cấu hình API", "error-action-btn", () => openPanel("api-settings")));
    for (const p of ["gemini", "codecraft"]) {
        if (p === provider) continue;
        actions.append(button(`Chuyển sang ${PROVIDERS[p].short}`, "error-action-btn", () => {
            switchProviderFromPopover(p);
            showNote(`Đã chọn ${PROVIDERS[p].short}. Lần gửi tiếp theo sẽ kèm lịch sử và tệp của cuộc trò chuyện này.`);
            input.focus();
        }));
    }
    card.append(actions);
    parent.append(card);
}

async function sendMessage() {
    if (activeJob) return;
    if (operations.has("check")) return showNote("Đang kiểm tra mô hình. Hãy chờ kiểm tra xong trước khi gửi tin.");
    const files = [...selectedFiles];
    const draft = input.value;
    if (!draft.trim() && !files.length) return;
    if (draft.length > input.maxLength) return showNote("Tin nhắn vượt quá 100.000 ký tự. Hãy chia nhỏ nội dung.");
    const text = draft.trim() || "Hãy phân tích và tóm tắt nội dung các tệp đính kèm này.";
    const ctrl = new AbortController();
    const id = currentId;
    const original = convs[id];
    const job = { ctrl, settingsVersion, provider: $("provider").value };
    activeJob = job;
    const isCurrent = () => activeJob === job;
    let view, aiRow, userRow, thinking, timer, cfg, finished = false, partial = false;
    closeAllPopovers();
    showNote();
    busy(true);
    try {
        cfg = getSettings();
        const multiplier = $("multiplier").valueAsNumber;
        if (!Number.isFinite(multiplier) || !$("multiplier").checkValidity()) throw new ApiError("Hệ số giá phải nằm trong khoảng 0,01 đến 10.");
        const effort = resolveEffort($("effort").value, text, files.length > 0);
        const alternative = $("auto-fallback").checked && cfg.p !== "xingchi" && providerModels[cfg.p].find(m => m !== cfg.model && !modelStatusMap[`${cfg.p}:${m}`]?.blocked);
        const started = performance.now();
        const seconds = () => ((performance.now() - started) / 1000).toFixed(1);
        const docs = [], images = [];
        NP.validateFiles(files);
        if (files.length) setStatus("Đang đọc tệp…", "warn");
        for (const file of files) {
            const data = await readFile(file, ctrl.signal);
            if (!isCurrent() || ctrl.signal.aborted) throw NP.cancelled();
            if (NP.imageTypes.includes(file.type)) images.push(data);
            else docs.push(data);
        }
        const user = { role: "user", display_text: text, full_text: [text, ...docs].join("\n\n"), image_urls: images, attached_names: files.map(f => f.name) };
        const messages = [...(original?.messages || []), user];
        input.value = "";
        selectedFiles = [];
        renderFiles();
        job.draft = { text: draft, files };
        failedRows.forEach(row => row.remove());
        failedRows = [];
        chatInner.querySelector(".welcome-view")?.remove();
        $("main-area").classList.remove("is-empty");
        userRow = createBubble(user);
        aiRow = createBubble({ role: "assistant" });
        const body = aiRow.querySelector(".assistant-body");
        const content = aiRow.querySelector(".content");
        thinking = node("div", "thinking-inline");
        thinking.innerHTML = buildSnowflakeClusterHtml();
        const status = node("div", "thinking-meta-txt");
        const sub = node("span", "thinking-sub");
        status.append(node("span", "thinking-phase", "Đang suy nghĩ…"), sub);
        thinking.append(status);
        content.before(thinking);
        chatInner.append(userRow, aiRow);
        setStatus("Đang xử lý…", "warn");
        const update = () => { sub.textContent = `${cfg.model} · ${seconds()} giây`; };
        update();
        timer = setInterval(update, 500);
        scrollToEnd(true);
        view = NP.streamView(content, () => { if (isCurrent()) scrollToEnd(); });
        const onPiece = (kind, piece) => {
            if (!isCurrent() || ctrl.signal.aborted) throw NP.cancelled();
            if (kind === "notice") return;
            partial = true;
            if (kind === "content" && thinking.isConnected) {
                clearInterval(timer);
                thinking.remove();
                setStatus("Đang trả lời…", "warn");
            }
            view.append(kind, piece);
        };
        let result;
        try {
            result = await sendRequest(cfg, messages, effort, ctrl.signal, onPiece);
        } catch (err) {
            if (partial || !alternative || !$("auto-fallback").checked || ctrl.signal.aborted || ![502, 503].includes(err.status) || err.code !== "api_error") throw err;
            cfg = { ...cfg, model: alternative };
            thinking.before(node("div", "notice-box", `Dịch vụ tạm quá tải. Đang thử ${alternative} cùng nhà cung cấp.`));
            update();
            result = await sendRequest(cfg, messages, effort, ctrl.signal, onPiece);
        }
        if (!isCurrent() || ctrl.signal.aborted) throw NP.cancelled();
        view.finish(result);
        decorateCodeBlocks(aiRow);
        addCopyButtons(aiRow, result.text);
        await withHistoryLock(() => {
            if (!isCurrent() || ctrl.signal.aborted) throw NP.cancelled();
            const latest = readChats();
            if (latest && original && !latest[id]) return releaseDeletedChat(latest);
            const metrics = recordUsage(result.usage, cfg.model, multiplier);
            const meta = `${cfg.model} · ${seconds()} giây · ${metrics}`;
            aiRow.querySelector(".meta").textContent = meta;
            const answer = { role: "assistant", full_text: result.text, display_text: result.text, reasoning_text: result.reasoning, meta };
            let title = original?.title || text.slice(0, 52);
            if (latest?.[id] && latest[id].revision !== original?.revision) {
                currentId = newId();
                title = `Bản riêng · ${title}`.slice(0, 120);
                showNote("Tab khác vừa cập nhật hội thoại này. Đã tách thành hai bản để giữ cả hai câu trả lời.");
            }
            if (latest) convs = latest;
            convs[currentId] = { id: currentId, title, updated: Date.now(), revision: newId(), messages: [...messages, answer] };
            drafts.delete(id);
            finished = true;
            saveChats(latest, currentId, currentId === id ? original?.revision : undefined);
        });
        if (!isCurrent()) return;
        if (job.settingsVersion === settingsVersion) {
            modelStatusMap[`${cfg.p}:${cfg.model}`] = { ok: true, seconds: seconds() };
            updateModelPill();
        }
        renderSidebar();
        setStatus("Hoàn tất");
    } catch (err) {
        if (!isCurrent()) {
            view?.cancel();
            return;
        }
        view?.finish();
        if (finished) {
            showNote("Đã nhận phản hồi nhưng chưa cập nhật được lịch sử.");
            return;
        }
        input.value = draft;
        selectedFiles = files;
        const stopped = ctrl.signal.aborted;
        if (job.reconfigured) showNote("Đã dừng khi đổi cấu hình API. Kiểm tra dịch vụ và bản nháp trước khi gửi lại.");
        if (aiRow) {
            failedRows = [userRow, aiRow];
            const received = aiRow.querySelector(".content").textContent;
            if (received) addCopyButtons(aiRow, received);
            if (stopped) aiRow.querySelector(".meta").textContent = "Đã dừng. Bản nháp đã được khôi phục.";
            else addErrorActions(err, aiRow.querySelector(".assistant-body"), cfg);
            $("reset-chat").hidden = false;
        } else if (!stopped) showNote(NP.describe(err));
        if (cfg && !stopped && err.status === 403 && job.settingsVersion === settingsVersion) {
            modelStatusMap[`${cfg.p}:${cfg.model}`] = { blocked: true };
            updateModelPill();
        }
        if (stopped) setStatus("Đã dừng", "idle");
        else setStatus(err.status === 403 ? "Lỗi 403" : "Chưa gửi xong", "err");
    } finally {
        clearInterval(timer);
        thinking?.remove();
        if (isCurrent()) {
            activeJob = null;
            busy(false);
            scrollToEnd();
        }
    }
}

function toggleMobileSidebar(show) {
    const sidebar = $("sidebar");
    const open = mobileScreen.matches && show;
    const wasOpen = sidebar.classList.contains("open");
    sidebar.classList.toggle("open", open);
    sidebar.inert = mobileScreen.matches ? !open : document.body.classList.contains("sidebar-collapsed");
    $("sidebar-backdrop").classList.toggle("open", open);
    $("main-area").inert = open;
    $("mobile-menu-btn").setAttribute("aria-expanded", String(open));
    if (open) $("sidebar-collapse-btn").focus({ preventScroll: true });
    else if (wasOpen && mobileScreen.matches) $("mobile-menu-btn").focus({ preventScroll: true });
}

function toggleSidebar() {
    closeAllPopovers();
    if (mobileScreen.matches) return toggleMobileSidebar(!$("sidebar").classList.contains("open"));
    const collapsed = document.body.classList.toggle("sidebar-collapsed");
    $("sidebar").inert = collapsed;
    store("csp_sidebar_collapsed_v1", collapsed ? "1" : "0");
    $(collapsed ? "sidebar-expand-btn" : "sidebar-collapse-btn").focus({ preventScroll: true });
}

function openPanel(id) {
    closeAllPopovers();
    if (mobileScreen.matches) toggleMobileSidebar(true);
    else if (document.body.classList.contains("sidebar-collapsed")) toggleSidebar();
    const panel = $(id);
    panel.open = true;
    panel.querySelector("summary").focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start" });
}

function bindEvents() {
    const click = (id, fn) => $(id).addEventListener("click", fn);
    click("theme-toggle-btn", toggleTheme);
    for (const id of ["sidebar-collapse-btn", "sidebar-expand-btn", "mobile-menu-btn"]) click(id, toggleSidebar);
    click("sidebar-backdrop", () => toggleMobileSidebar(false));
    click("new-chat", () => openChat());
    click("reset-chat", () => deleteChat(currentId));
    click("manage-groups", openGroupModal);
    click("quick-group-pill", openGroupModal);
    click("header-group-chip", openGroupModal);
    click("group-trigger", toggleGroupPopover);
    click("close-group", () => $("group-modal").close());
    click("save-group", saveGroupForm);
    click("reset-group", resetGroupForm);
    $("group-modal").addEventListener("close", resetGroupForm);
    $("group-modal").addEventListener("click", e => { if (e.target === $("group-modal")) e.target.close(); });
    document.querySelector(".group-manage-btn").addEventListener("click", openGroupModal);
    $("group-search").addEventListener("input", renderGroupPopover);
    $("send-x-group").addEventListener("change", () => {
        savePrefs();
        invalidateSettings();
    });
    click("quota-pill", () => openPanel("stats-panel"));
    click("status-pill", () => openPanel("api-settings"));
    click("btn-balance", checkBalance);
    click("btn-refresh-models", refreshModels);
    click("btn-check-live", checkSelectedModel);
    $("provider").addEventListener("change", onProviderChange);
    $("model").addEventListener("change", () => pickModelFromUi($("provider").value, $("model").value));
    $("effort").addEventListener("change", onEffortChange);
    $("multiplier").addEventListener("change", savePrefs);
    $("auto-fallback").addEventListener("change", savePrefs);
    $("api-key").addEventListener("input", () => {
        savedKeys[$("provider").value] = $("api-key").value.trim();
        invalidateSettings();
    });
    $("worker-url").addEventListener("change", () => {
        store("np_worker", $("worker-url").value);
        for (const p of names) delete savedKeys[p];
        for (const group of groups) group.apiKey = "";
        $("api-key").value = "";
        invalidateSettings();
        $("conn-log").textContent = "Đã đổi Worker và xóa khóa riêng khỏi tab.";
    });
    $("stats-panel").addEventListener("toggle", () => { if ($("stats-panel").open) renderStatsTab(); });
    document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => switchTab(b.dataset.tab, b)));
    $("avatar-input").addEventListener("change", () => changeAvatar());
    click("clear-avatar", () => changeAvatar(true));
    click("model-pill-btn", toggleModelPopover);
    $("model-search").addEventListener("input", renderModelPopover);
    document.querySelectorAll(".mp-prov-tab").forEach(b => b.addEventListener("click", () => switchProviderFromPopover(b.dataset.p)));
    document.querySelector(".mp-effort-trigger").addEventListener("click", () => showEffortSubmenu(true));
    document.querySelector(".mp-back-btn").addEventListener("click", () => showEffortSubmenu(false));
    document.querySelectorAll("[data-prompt]").forEach(b => b.addEventListener("click", () => {
        if (activeJob) return;
        input.value = (b.dataset.prompt + input.value).slice(0, input.maxLength);
        resizeInput();
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
    }));
    click("attach-btn", () => $("file-input").click());
    $("file-input").addEventListener("change", onFilesSelected);
    click("send-btn", sendMessage);
    click("stop-btn", () => activeJob?.ctrl.abort());
    input.addEventListener("input", () => {
        showNote();
        resizeInput();
    });
    input.addEventListener("keydown", e => {
        if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
        if (mobileScreen.matches && !e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        if (!e.repeat && !activeJob) sendMessage();
    });
    document.addEventListener("pointerdown", e => {
        if (!e.target.closest("#group-wrap")) popover("group", false);
        if (!e.target.closest("#model-picker-anchor")) popover("model", false);
    });
    document.addEventListener("keydown", e => {
        if ($("group-modal").open || e.isComposing) return;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
            e.preventDefault();
            toggleSidebar();
        } else if (e.key === "Escape") {
            if ($("model-popover").classList.contains("open")) $("model-pill-btn").focus();
            else if ($("group-popover").classList.contains("open")) $("group-trigger").focus();
            else toggleMobileSidebar(false);
            closeAllPopovers();
        }
    });
    chatBox.addEventListener("scroll", () => {
        followEnd = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 80;
    }, { passive: true });
    mobileScreen.addEventListener("change", () => {
        toggleMobileSidebar(false);
        closeAllPopovers();
    });
    NP.observeViewport(() => {
        resizeInput();
        positionModelPicker();
        scrollToEnd();
    });
    window.visualViewport?.addEventListener("scroll", positionModelPicker, { passive: true });
    window.addEventListener("storage", syncHistory);
    window.addEventListener("pagehide", () => {
        cancelSettingsRequests();
        activeJob?.ctrl.abort();
        avatarController?.abort();
    });
    window.addEventListener("pageshow", event => {
        if (event.persisted) {
            resetBalance();
            syncHistory({ key: null });
        }
    });
}

restoreHistory();
restoreSettings();
bindEvents();
toggleMobileSidebar(false);
onProviderChange();
renderMessages();
renderSidebar();
resizeInput();
