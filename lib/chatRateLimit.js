const { LIMITS, hashMessage, describe } = require("../chatbot/rate-limit-config.js");

const buckets = new Map();
let nowFn = () => Date.now();

function now() {
    return nowFn();
}

function getClientIp(req) {
    const forwarded = req && req.headers ? req.headers["x-forwarded-for"] : "";
    if (forwarded) {
        return String(forwarded).split(",")[0].trim() || "unknown-ip";
    }
    const realIp = req && req.headers ? req.headers["x-real-ip"] : "";
    if (realIp) return String(realIp).trim();
    const socketIp = req && req.socket ? req.socket.remoteAddress : "";
    return socketIp || "unknown-ip";
}

function emptyBucket() {
    return {
        timestamps: [],
        lastHash: "",
        lastTextAt: 0,
        inFlight: false,
    };
}

function pruneBuckets(at) {
    if (buckets.size < 200) return;
    for (const [ip, bucket] of buckets) {
        bucket.timestamps = bucket.timestamps.filter((stamp) => at - stamp < LIMITS.HOUR_WINDOW_MS);
        const idle = !bucket.inFlight && bucket.timestamps.length === 0 && at - bucket.lastTextAt > LIMITS.HOUR_WINDOW_MS;
        if (idle) buckets.delete(ip);
    }
}

function deny(code, retryAfterMs) {
    const retryAfter = Math.max(1, Math.ceil((Number(retryAfterMs) || 0) / 1000));
    return {
        allowed: false,
        code,
        retryAfter,
        error: describe(code, retryAfter * 1000),
    };
}

function enforceChatRateLimit(req, message) {
    const at = now();
    pruneBuckets(at);
    const ip = getClientIp(req);
    let bucket = buckets.get(ip);
    if (!bucket) {
        bucket = emptyBucket();
        buckets.set(ip, bucket);
    }
    bucket.timestamps = bucket.timestamps.filter((stamp) => at - stamp < LIMITS.HOUR_WINDOW_MS);

    if (bucket.inFlight) {
        return deny("inflight", 2000);
    }

    const recentHour = bucket.timestamps;
    const recentBurst = recentHour.filter((stamp) => at - stamp < LIMITS.BURST_WINDOW_MS);
    if (recentHour.length >= LIMITS.HOUR_MAX) {
        return deny("hourly", LIMITS.HOUR_WINDOW_MS - (at - recentHour[0]));
    }
    if (recentBurst.length >= LIMITS.BURST_MAX) {
        return deny("burst", LIMITS.BURST_WINDOW_MS - (at - recentBurst[0]));
    }

    const messageHash = hashMessage(message);
    if (bucket.lastHash && bucket.lastHash === messageHash && at - bucket.lastTextAt < LIMITS.DUPLICATE_WINDOW_MS) {
        return deny("duplicate", LIMITS.DUPLICATE_WINDOW_MS - (at - bucket.lastTextAt));
    }
    if (recentBurst.length > 0) {
        const elapsed = at - recentBurst[recentBurst.length - 1];
        if (elapsed < LIMITS.COOLDOWN_MS) {
            return deny("cooldown", LIMITS.COOLDOWN_MS - elapsed);
        }
    }

    bucket.inFlight = true;
    bucket.timestamps.push(at);
    bucket.lastHash = messageHash;
    bucket.lastTextAt = at;
    return { allowed: true };
}

function releaseChatRateLimit(req) {
    const bucket = buckets.get(getClientIp(req));
    if (bucket) bucket.inFlight = false;
}

function sanitizeHistory(history) {
    if (!Array.isArray(history)) return [];
    const items = [];
    for (const item of history.slice(-LIMITS.MAX_HISTORY_ITEMS)) {
        if (!item || typeof item !== "object") continue;
        const content = String(item.content || "").slice(0, LIMITS.MAX_HISTORY_ITEM_CHARS).trim();
        if (!content) continue;
        items.push({
            role: item.role === "assistant" ? "assistant" : "user",
            content,
        });
    }
    return items;
}

function prepareChatPayload(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { ok: false, status: 400, error: "Invalid JSON body" };
    }
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) {
        return { ok: false, status: 400, error: "Message is required" };
    }
    if (message.length > LIMITS.API_MESSAGE_MAX) {
        return {
            ok: false,
            status: 400,
            error: "Message is too long (max " + LIMITS.API_MESSAGE_MAX + " characters).",
        };
    }
    const sessionId = String(body.session_id || body.sessionId || "anonymous").slice(0, 80);
    return {
        ok: true,
        message,
        history: sanitizeHistory(body.history),
        sessionId,
    };
}

function readLimitedBody(req, maxBytes) {
    const limit = maxBytes || LIMITS.MAX_BODY_BYTES;
    return new Promise((resolve, reject) => {
        const declared = Number(req.headers && req.headers["content-length"]);
        if (Number.isFinite(declared) && declared > limit) {
            resolve({ tooBig: true, body: "" });
            req.resume();
            return;
        }
        let body = "";
        let tooBig = false;
        req.on("data", (chunk) => {
            if (tooBig) return;
            body += chunk;
            if (Buffer.byteLength(body) > limit) {
                tooBig = true;
                body = "";
            }
        });
        req.on("error", reject);
        req.on("end", () => {
            resolve({ tooBig, body });
        });
    });
}

function _resetForTests() {
    buckets.clear();
    nowFn = () => Date.now();
}

function _setNowForTests(fn) {
    nowFn = typeof fn === "function" ? fn : () => Date.now();
}

module.exports = {
    LIMITS,
    MAX_CHAT_BODY_BYTES: LIMITS.MAX_BODY_BYTES,
    enforceChatRateLimit,
    releaseChatRateLimit,
    prepareChatPayload,
    sanitizeHistory,
    readLimitedBody,
    getClientIp,
    _resetForTests,
    _setNowForTests,
};
