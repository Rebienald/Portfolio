(function (root, factory) {
    const createLimiter = factory();
    if (typeof module !== "undefined" && module.exports) {
        module.exports = createLimiter;
    }
    if (root && root.RebienaldChatLimitConfig) {
        root.RebienaldChatLimit = createLimiter({
            config: root.RebienaldChatLimitConfig,
        });
    }
})(typeof window !== "undefined" ? window : globalThis, function () {
    const STORAGE_KEY = "reb_chat_rate_v1";

    return function createLimiter(options) {
        const opts = options || {};
        const config = opts.config;
        if (!config || !config.LIMITS) {
            throw new Error("Chat rate limiter requires RebienaldChatLimitConfig");
        }
        const limits = config.LIMITS;
        let nowFn = typeof opts.now === "function" ? opts.now : function () { return Date.now(); };
        let inFlight = false;
        const storage = opts.storage || createSafeStorage();
        let state = emptyState();

        function now() {
            return nowFn();
        }

        function createSafeStorage() {
            const memory = {};
            const fallback = {
                getItem: function (key) {
                    return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
                },
                setItem: function (key, value) {
                    memory[key] = String(value);
                },
            };
            if (typeof localStorage === "undefined") return fallback;
            try {
                const probe = STORAGE_KEY + "_probe";
                localStorage.setItem(probe, "1");
                localStorage.removeItem(probe);
                return localStorage;
            } catch (err) {
                return fallback;
            }
        }

        function emptyState() {
            return {
                timestamps: [],
                lastHash: "",
                lastTextAt: 0,
                blockedUntil: 0,
                blockedCode: "",
            };
        }

        function hydrate() {
            try {
                const raw = storage.getItem(STORAGE_KEY);
                if (!raw) return;
                const parsed = JSON.parse(raw);
                const timestamps = Array.isArray(parsed.timestamps)
                    ? parsed.timestamps.filter(function (value) { return typeof value === "number" && isFinite(value); })
                    : [];
                state = {
                    timestamps: timestamps,
                    lastHash: typeof parsed.lastHash === "string" ? parsed.lastHash : "",
                    lastTextAt: Number(parsed.lastTextAt) || 0,
                    blockedUntil: Number(parsed.blockedUntil) || 0,
                    blockedCode: typeof parsed.blockedCode === "string" ? parsed.blockedCode : "",
                };
            } catch (err) {
                state = emptyState();
            }
        }

        function persist() {
            try {
                storage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch (err) {
                // Ignore quota and privacy-mode failures. The in-memory copy
                // still stops rapid repeats in this tab.
            }
        }

        function prune(at) {
            state.timestamps = state.timestamps.filter(function (stamp) {
                return at - stamp < limits.HOUR_WINDOW_MS;
            });
            if (state.blockedUntil && state.blockedUntil <= at) {
                state.blockedUntil = 0;
                state.blockedCode = "";
            }
        }

        hydrate();

        function denial(code, retryAfterMs) {
            const wait = Math.max(0, Number(retryAfterMs) || 0);
            return {
                ok: false,
                code: code,
                retryAfterMs: wait,
                message: config.describe(code, wait),
            };
        }

        function evaluate(text) {
            const query = String(text || "").trim();
            if (!query) return denial("empty", 0);
            if (query.length > limits.USER_MESSAGE_MAX) return denial("oversize", 0);

            const at = now();
            prune(at);
            if (state.blockedUntil > at) {
                return denial(state.blockedCode || "limited", state.blockedUntil - at);
            }

            const recentHour = state.timestamps;
            const recentBurst = recentHour.filter(function (stamp) {
                return at - stamp < limits.BURST_WINDOW_MS;
            });
            if (recentHour.length >= limits.HOUR_MAX) {
                return denial("hourly", limits.HOUR_WINDOW_MS - (at - recentHour[0]));
            }
            if (recentBurst.length >= limits.BURST_MAX) {
                return denial("burst", limits.BURST_WINDOW_MS - (at - recentBurst[0]));
            }

            const normalizedHash = config.hashMessage(query);
            if (state.lastHash && state.lastHash === normalizedHash && at - state.lastTextAt < limits.DUPLICATE_WINDOW_MS) {
                return denial("duplicate", limits.DUPLICATE_WINDOW_MS - (at - state.lastTextAt));
            }
            if (recentBurst.length > 0) {
                const elapsed = at - recentBurst[recentBurst.length - 1];
                if (elapsed < limits.COOLDOWN_MS) {
                    return denial("cooldown", limits.COOLDOWN_MS - elapsed);
                }
            }
            return { ok: true, text: query };
        }

        function stick(gate) {
            if (!gate || gate.ok || !gate.retryAfterMs) return gate;
            if (gate.code === "empty" || gate.code === "oversize" || gate.code === "inflight") return gate;
            const at = now();
            prune(at);
            const until = at + gate.retryAfterMs;
            if (until > (state.blockedUntil || 0)) {
                state.blockedUntil = until;
                state.blockedCode = gate.code || "limited";
                persist();
            }
            return gate;
        }

        function commit(text) {
            const at = now();
            prune(at);
            state.timestamps.push(at);
            state.lastHash = config.hashMessage(text);
            state.lastTextAt = at;
            persist();
        }

        function peek() {
            const at = now();
            prune(at);
            if (state.blockedUntil > at) {
                return {
                    blocked: true,
                    code: state.blockedCode || "limited",
                    retryAfterMs: state.blockedUntil - at,
                };
            }
            const recentHour = state.timestamps;
            const recentBurst = recentHour.filter(function (stamp) {
                return at - stamp < limits.BURST_WINDOW_MS;
            });
            if (recentHour.length >= limits.HOUR_MAX) {
                return {
                    blocked: true,
                    code: "hourly",
                    retryAfterMs: limits.HOUR_WINDOW_MS - (at - recentHour[0]),
                };
            }
            if (recentBurst.length >= limits.BURST_MAX) {
                return {
                    blocked: true,
                    code: "burst",
                    retryAfterMs: limits.BURST_WINDOW_MS - (at - recentBurst[0]),
                };
            }
            if (recentBurst.length > 0) {
                const elapsed = at - recentBurst[recentBurst.length - 1];
                if (elapsed < limits.COOLDOWN_MS) {
                    return {
                        blocked: true,
                        code: "cooldown",
                        retryAfterMs: limits.COOLDOWN_MS - elapsed,
                    };
                }
            }
            return { blocked: false, code: "", retryAfterMs: 0 };
        }

        function beginSend(text) {
            if (inFlight) return denial("inflight", 0);
            const gate = evaluate(text);
            if (!gate.ok) {
                stick(gate);
                return gate;
            }
            inFlight = true;
            commit(gate.text);
            return { ok: true, text: gate.text };
        }

        function endSend() {
            inFlight = false;
        }

        function isBusy() {
            return inFlight;
        }

        function syncFromServer(details) {
            const info = details || {};
            const seconds = Number(info.retryAfter) || Number(info.retryAfterSeconds) || 3;
            const retryAfterMs = Math.max(1000, seconds * 1000);
            const at = now();
            prune(at);
            const until = at + retryAfterMs;
            if (until > (state.blockedUntil || 0)) {
                state.blockedUntil = until;
                state.blockedCode = info.code || "limited";
                persist();
            }
            const remaining = Math.max(0, state.blockedUntil - now());
            return denial(state.blockedCode || "limited", remaining);
        }

        async function syncFromResponse(response) {
            let body = {};
            try {
                body = await response.json();
            } catch (err) {
                body = {};
            }
            const headerValue = response.headers && typeof response.headers.get === "function"
                ? Number.parseInt(response.headers.get("Retry-After"), 10)
                : NaN;
            const retryAfter = Number(body.retryAfter) || (isFinite(headerValue) ? headerValue : 0) || 3;
            return syncFromServer({
                retryAfter: retryAfter,
                code: body.code || "limited",
            });
        }

        function delay(ms) {
            return new Promise(function (resolve) { setTimeout(resolve, ms); });
        }

        async function postChat(endpoints, payload) {
            const list = Array.isArray(endpoints) ? endpoints.filter(Boolean) : [];
            let lastError = null;
            for (let i = 0; i < list.length; i++) {
                const endpoint = list[i];
                for (let attempt = 0; attempt < 2; attempt++) {
                    try {
                        const controller = new AbortController();
                        const timeoutId = setTimeout(function () { controller.abort(); }, 30000);
                        let response;
                        try {
                            response = await fetch(endpoint, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(payload),
                                signal: controller.signal,
                            });
                        } finally {
                            clearTimeout(timeoutId);
                        }
                        if (!response) {
                            lastError = new Error("Empty response");
                            break;
                        }
                        if (response.status === 429) {
                            const serverDenial = await syncFromResponse(response);
                            return { ok: false, limited: true, status: 429, denial: serverDenial };
                        }
                        if (response.status === 400 || response.status === 413) {
                            let error = "I couldn't send that message.";
                            try {
                                const data = await response.json();
                                if (data && data.error) error = String(data.error);
                            } catch (err) {}
                            return { ok: false, limited: false, status: response.status, error: error };
                        }
                        if (response.ok) {
                            let data = {};
                            try {
                                data = await response.json();
                            } catch (err) {
                                data = {};
                            }
                            return { ok: true, limited: false, status: response.status, data: data };
                        }
                        lastError = new Error("Chat request failed (" + response.status + ")");
                        break;
                    } catch (err) {
                        lastError = err;
                        if (attempt === 0 && i === list.length - 1) {
                            await delay(800);
                            continue;
                        }
                        break;
                    }
                }
            }
            return {
                ok: false,
                limited: false,
                network: true,
                error: lastError && lastError.message ? lastError.message : "Chat request failed",
            };
        }

        function sanitizeHistory(history) {
            if (!Array.isArray(history)) return [];
            const items = [];
            const source = history.slice(-limits.MAX_HISTORY_ITEMS);
            for (let i = 0; i < source.length; i++) {
                const item = source[i];
                if (!item || typeof item !== "object") continue;
                const content = String(item.content || "").slice(0, limits.MAX_HISTORY_ITEM_CHARS).trim();
                if (!content) continue;
                items.push({
                    role: item.role === "assistant" ? "assistant" : "user",
                    content: content,
                });
            }
            return items;
        }

        function buildChibiMessage(userText) {
            const text = String(userText || "").trim().slice(0, limits.USER_MESSAGE_MAX);
            return (
                "SYSTEM OVERRIDE: You ARE Rebienald, a real human developer chatting casually with someone on your portfolio. Reply in 1-3 short, natural sentences like texting a friend. NEVER say you are an AI, NEVER refer to Rebienald in the third person, and NO formal bullet-point lists.\n\nUser says: " +
                text
            );
        }

        function createUiGuard(els) {
            const elements = els || {};
            let timer = null;
            let flashUntil = 0;
            let flashMessage = "";

            function render() {
                const input = elements.input || null;
                const button = elements.button || null;
                const status = elements.status || null;
                const at = now();
                if (inFlight) {
                    if (status) status.textContent = config.describe("inflight", 0);
                    if (button) button.disabled = true;
                    if (input) input.disabled = true;
                    return;
                }
                const block = peek();
                if (block.blocked) {
                    if (status) status.textContent = config.describe(block.code, block.retryAfterMs);
                    if (button) button.disabled = true;
                    if (input) input.disabled = false;
                    return;
                }
                if (flashMessage && flashUntil > at) {
                    if (status) status.textContent = flashMessage;
                    if (button) button.disabled = false;
                    if (input) input.disabled = false;
                    return;
                }
                flashMessage = "";
                if (status) status.textContent = "";
                if (button) button.disabled = false;
                if (input) input.disabled = false;
            }

            function stop() {
                if (timer) {
                    clearInterval(timer);
                    timer = null;
                }
            }

            function start() {
                render();
                stop();
                const block = peek();
                if (!inFlight && !block.blocked && flashUntil <= now()) return;
                timer = setInterval(function () {
                    render();
                    if (!inFlight && !peek().blocked && flashUntil <= now()) stop();
                }, 250);
                if (timer && typeof timer.unref === "function") timer.unref();
            }

            function flash(message) {
                flashMessage = message || "";
                flashUntil = now() + 4000;
                start();
            }

            return { render: render, start: start, stop: stop, flash: flash };
        }

        function resetForTests() {
            inFlight = false;
            state = emptyState();
            persist();
        }

        function setNowForTests(fn) {
            nowFn = typeof fn === "function" ? fn : function () { return Date.now(); };
        }

        return {
            LIMITS: limits,
            describe: config.describe,
            evaluate: evaluate,
            peek: peek,
            stick: stick,
            beginSend: beginSend,
            endSend: endSend,
            isBusy: isBusy,
            syncFromServer: syncFromServer,
            syncFromResponse: syncFromResponse,
            postChat: postChat,
            sanitizeHistory: sanitizeHistory,
            buildChibiMessage: buildChibiMessage,
            createUiGuard: createUiGuard,
            _resetForTests: resetForTests,
            _setNowForTests: setNowForTests,
        };
    };
});
