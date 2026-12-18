(function (root, factory) {
    const api = factory();
    if (typeof module !== "undefined" && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.RebienaldChatLimitConfig = api;
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    // Keep these in sync with normal conversation pace:
    // a reply usually takes longer than the cooldown, while bursts and the
    // hourly cap stop button-mashing and scripted clients.
    const LIMITS = {
        COOLDOWN_MS: 3000,
        BURST_MAX: 8,
        BURST_WINDOW_MS: 60 * 1000,
        HOUR_MAX: 40,
        HOUR_WINDOW_MS: 60 * 60 * 1000,
        DUPLICATE_WINDOW_MS: 15 * 1000,
        USER_MESSAGE_MAX: 300,
        // Chibi wraps the user text in a short persona prompt (~290 chars).
        // 800 fits that wrapper plus a 300-character question, and rejects
        // oversized direct API payloads instead of silently truncating them.
        API_MESSAGE_MAX: 800,
        MAX_HISTORY_ITEMS: 10,
        MAX_HISTORY_ITEM_CHARS: 500,
        MAX_BODY_BYTES: 16 * 1024,
    };

    function normalizeMessage(text) {
        return String(text || "")
            .replace(/\s+/g, " ")
            .trim()
            .toLowerCase();
    }

    function hashMessage(text) {
        const normalized = normalizeMessage(text);
        let hash = 2166136261;
        for (let i = 0; i < normalized.length; i++) {
            hash ^= normalized.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(16);
    }

    function formatWait(ms) {
        const sec = Math.max(1, Math.ceil((Number(ms) || 0) / 1000));
        if (sec < 60) return sec + " second" + (sec === 1 ? "" : "s");
        const min = Math.max(1, Math.ceil(sec / 60));
        if (min < 60) return min + " minute" + (min === 1 ? "" : "s");
        const hours = Math.max(1, Math.ceil(min / 60));
        return hours + " hour" + (hours === 1 ? "" : "s");
    }

    function describe(code, retryAfterMs) {
        const wait = formatWait(retryAfterMs || 0);
        switch (code) {
            case "inflight":
                return "Still thinking about your last message. One moment.";
            case "cooldown":
                return "Give me a moment — you can send another message in " + wait + ".";
            case "duplicate":
                return "You just sent that. You can send another message in " + wait + ".";
            case "burst":
                return "You're sending messages a bit fast. Try again in " + wait + ".";
            case "hourly":
                return "You've reached the chat limit for this hour. Try again in " + wait + ".";
            case "oversize":
                return "That message is too long. Please keep it under 300 characters.";
            case "empty":
                return "Type a message first.";
            default:
                return "Please wait " + wait + " before sending another message.";
        }
    }

    return {
        LIMITS: LIMITS,
        normalizeMessage: normalizeMessage,
        hashMessage: hashMessage,
        formatWait: formatWait,
        describe: describe,
    };
});
