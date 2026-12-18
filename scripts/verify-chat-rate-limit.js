#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { EventEmitter } = require("events");

const root = path.join(__dirname, "..");
const config = require(path.join(root, "chatbot/rate-limit-config.js"));
const createLimiter = require(path.join(root, "chatbot/rate-limit.js"));
const serverLimit = require(path.join(root, "lib/chatRateLimit.js"));

const LIMITS = config.LIMITS;
let passed = 0;

function test(name, fn) {
    return Promise.resolve()
        .then(fn)
        .then(() => {
            passed += 1;
            console.log("  ok  " + name);
        })
        .catch((err) => {
            console.error("  FAIL " + name);
            console.error(err && err.stack ? err.stack : err);
            process.exitCode = 1;
        });
}

function memoryStorage(initial) {
    const data = { value: initial || null };
    return {
        getItem() {
            return data.value;
        },
        setItem(_key, value) {
            data.value = String(value);
        },
        dump() {
            return data.value;
        },
    };
}

function clientLimiter(storage, clock) {
    const time = clock || { now: 1_000_000 };
    const limiter = createLimiter({
        config,
        storage: storage || memoryStorage(),
        now: () => time.now,
    });
    return { limiter, time };
}

function mockRes() {
    return {
        statusCode: 200,
        headers: {},
        body: null,
        setHeader(name, value) {
            this.headers[String(name).toLowerCase()] = value;
        },
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.body = data;
            return this;
        },
        end() {
            return this;
        },
    };
}

function mockReq(message, extras) {
    const extra = extras || {};
    return {
        method: "POST",
        headers: Object.assign({ "x-forwarded-for": extra.ip || "203.0.113.10" }, extra.headers || {}),
        socket: { remoteAddress: extra.ip || "203.0.113.10" },
        body: extra.rawBody !== undefined ? extra.rawBody : Object.assign({ message: message }, extra.body || {}),
    };
}

async function main() {
    console.log("Client rate limiter");
    const storage = memoryStorage();
    const { limiter, time } = clientLimiter(storage);

    await test("rejects empty and oversized messages before they count", () => {
        assert.strictEqual(limiter.beginSend("   ").code, "empty");
        assert.strictEqual(limiter.beginSend("x".repeat(301)).code, "oversize");
        assert.strictEqual(limiter.peek().blocked, false);
    });

    await test("locks a second send while the first is in flight", () => {
        const started = limiter.beginSend("hello");
        assert.strictEqual(started.ok, true);
        const second = limiter.beginSend("another question");
        assert.strictEqual(second.code, "inflight");
        assert.strictEqual(limiter.isBusy(), true);
        limiter.endSend();
        assert.strictEqual(limiter.isBusy(), false);
    });

    await test("enforces a short cooldown and then allows a new message", () => {
        const cooled = limiter.beginSend("second thought");
        assert.strictEqual(cooled.code, "cooldown");
        assert.ok(cooled.retryAfterMs > 0 && cooled.retryAfterMs <= LIMITS.COOLDOWN_MS);
        assert.match(cooled.message, /another message in/);
        time.now += LIMITS.COOLDOWN_MS;
        const again = limiter.beginSend("second thought ok");
        assert.strictEqual(again.ok, true);
        limiter.endSend();
    });

    await test("blocks the same message during the duplicate window", () => {
        time.now += LIMITS.COOLDOWN_MS;
        const dup = limiter.beginSend("second thought ok");
        assert.strictEqual(dup.code, "duplicate");
        time.now += LIMITS.DUPLICATE_WINDOW_MS;
        const different = limiter.beginSend("a different question");
        assert.strictEqual(different.ok, true);
        limiter.endSend();
    });

    await test("shows a live countdown on the composer", () => {
        time.now += LIMITS.COOLDOWN_MS;
        const input = { disabled: false };
        const button = { disabled: false };
        const status = { textContent: "" };
        const guard = limiter.createUiGuard({ input, button, status });
        limiter.beginSend("while thinking");
        guard.start();
        assert.strictEqual(input.disabled, true);
        assert.strictEqual(button.disabled, true);
        assert.match(status.textContent, /Still thinking/);
        limiter.endSend();
        guard.start();
        assert.strictEqual(input.disabled, false);
        assert.strictEqual(button.disabled, true);
        assert.match(status.textContent, /3 seconds/);
        time.now += 2000;
        guard.render();
        assert.match(status.textContent, /1 second/);
        time.now += 1000;
        guard.render();
        assert.strictEqual(button.disabled, false);
        assert.strictEqual(status.textContent, "");
        guard.stop();
    });

    await test("caps the per-minute burst", () => {
        limiter._resetForTests();
        time.now = 5_000_000;
        limiter._setNowForTests(() => time.now);
        for (let i = 0; i < LIMITS.BURST_MAX; i++) {
            const result = limiter.beginSend("burst " + i + " " + time.now);
            assert.strictEqual(result.ok, true, "message " + i);
            limiter.endSend();
            time.now += LIMITS.COOLDOWN_MS;
        }
        const blocked = limiter.beginSend("burst overflow");
        assert.strictEqual(blocked.code, "burst");
        time.now += LIMITS.BURST_WINDOW_MS;
        const recovered = limiter.beginSend("after the minute");
        assert.strictEqual(recovered.ok, true);
        limiter.endSend();
    });

    await test("caps the hourly window", () => {
        limiter._resetForTests();
        time.now = 9_000_000;
        limiter._setNowForTests(() => time.now);
        for (let i = 0; i < LIMITS.HOUR_MAX; i++) {
            if (i > 0 && i % LIMITS.BURST_MAX === 0) time.now += LIMITS.BURST_WINDOW_MS;
            const result = limiter.beginSend("hour " + i);
            assert.strictEqual(result.ok, true, "hour message " + i + " " + result.code);
            limiter.endSend();
            time.now += LIMITS.COOLDOWN_MS;
        }
        const blocked = limiter.beginSend("over the hour");
        assert.strictEqual(blocked.code, "hourly");
        assert.match(blocked.message, /this hour/);
    });

    await test("persists limits across a new page load and survives storage failures", () => {
        const fresh = createLimiter({
            config,
            storage,
            now: () => time.now,
        });
        const persisted = fresh.beginSend("should still be limited");
        assert.strictEqual(persisted.ok, false);
        fresh.endSend();

        const broken = createLimiter({
            config,
            storage: {
                getItem() {
                    throw new Error("denied");
                },
                setItem() {
                    throw new Error("denied");
                },
            },
            now: () => time.now,
        });
        const first = broken.beginSend("private mode");
        assert.strictEqual(first.ok, true);
        const second = broken.beginSend("private mode again");
        assert.strictEqual(second.code, "inflight");
        broken.endSend();
        const third = broken.beginSend("private mode later");
        assert.strictEqual(third.code, "cooldown");
    });

    await test("stops on HTTP 429 and does not call the next endpoint", async () => {
        const seen = [];
        const originalFetch = global.fetch;
        global.fetch = async (url) => {
            seen.push(url);
            if (url === "https://first.example/api/chat") {
                return {
                    status: 429,
                    ok: false,
                    headers: { get: () => "9" },
                    json: async () => ({ error: "wait", retryAfter: 9, code: "burst" }),
                };
            }
            return {
                status: 200,
                ok: true,
                headers: { get: () => null },
                json: async () => ({ response: "should not be used" }),
            };
        };
        try {
            limiter._resetForTests();
            time.now += LIMITS.HOUR_WINDOW_MS;
            limiter._setNowForTests(() => time.now);
            const started = limiter.beginSend("need a real answer");
            assert.strictEqual(started.ok, true);
            const result = await limiter.postChat(
                ["https://first.example/api/chat", "https://www.rebienald.me/api/chat"],
                { message: "need a real answer" }
            );
            assert.strictEqual(result.limited, true);
            assert.strictEqual(result.denial.code, "burst");
            assert.deepStrictEqual(seen, ["https://first.example/api/chat"]);
            assert.match(limiter.peek().code, /burst/);
        } finally {
            limiter.endSend();
            global.fetch = originalFetch;
        }
    });

    await test("retries a dropped connection once, then tries the next endpoint", async () => {
        const seen = [];
        const originalFetch = global.fetch;
        let attempts = 0;
        global.fetch = async (url) => {
            seen.push(url);
            attempts += 1;
            if (attempts < 3) throw new Error("socket hang up");
            return {
                status: 200,
                ok: true,
                headers: { get: () => null },
                json: async () => ({ response: "recovered" }),
            };
        };
        try {
            const result = await limiter.postChat(
                ["http://127.0.0.1:9/api/chat", "http://127.0.0.1:10/api/chat"],
                { message: "hi" }
            );
            assert.strictEqual(result.ok, true);
            assert.strictEqual(result.data.response, "recovered");
            assert.deepStrictEqual(seen, [
                "http://127.0.0.1:9/api/chat",
                "http://127.0.0.1:10/api/chat",
                "http://127.0.0.1:10/api/chat",
            ]);
        } finally {
            global.fetch = originalFetch;
        }
    });

    await test("keeps the chibi persona wrapper inside the API size cap", () => {
        const message = limiter.buildChibiMessage("m".repeat(LIMITS.USER_MESSAGE_MAX));
        assert.ok(message.length <= LIMITS.API_MESSAGE_MAX);
        assert.ok(message.endsWith("m".repeat(LIMITS.USER_MESSAGE_MAX)));
        const history = limiter.sanitizeHistory(
            Array.from({ length: 12 }, (_item, index) => ({ role: "user", content: "h" + index })).concat([
                { role: "system", content: " ignore " },
                { role: "assistant", content: "x".repeat(800) },
                null,
                { content: "   " },
            ])
        );
        assert.ok(history.length <= LIMITS.MAX_HISTORY_ITEMS);
        assert.ok(history.every((item) => item.content.length <= LIMITS.MAX_HISTORY_ITEM_CHARS));
        assert.ok(history.some((item) => item.role === "assistant"));
    });

    console.log("\nServer rate limiter");
    const rag = require(path.join(root, "shared_rag.js"));
    const ai = { calls: 0, hang: false, pending: [], lastHistory: null, error: null };
    rag.getRAGContext = async () => "";
    rag.queryAI = (message, _context, history) => {
        ai.calls += 1;
        ai.lastHistory = history;
        if (ai.error) {
            const error = ai.error;
            ai.error = null;
            return Promise.reject(error);
        }
        if (ai.hang) {
            return new Promise((resolve) => ai.pending.push(resolve));
        }
        return Promise.resolve("stub reply for " + message.slice(0, 40));
    };
    rag.saveToGeneralBrain = async () => {
        throw new Error("general brain must not run in tests");
    };
    const handler = require(path.join(root, "api/chat.js"));

    function useClock(start) {
        const clock = { now: start };
        serverLimit._resetForTests();
        serverLimit._setNowForTests(() => clock.now);
        return clock;
    }

    await test("rejects empty, invalid, oversized, and huge bodies without calling the model", async () => {
        useClock(20_000_000);
        const before = ai.calls;
        const empty = mockRes();
        await handler(mockReq("   "), empty);
        assert.strictEqual(empty.statusCode, 400);

        const invalid = mockRes();
        await handler(mockReq("", { rawBody: "{not json" }), invalid);
        assert.strictEqual(invalid.statusCode, 400);

        const hugeMessage = mockRes();
        await handler(mockReq("z".repeat(LIMITS.API_MESSAGE_MAX + 1)), hugeMessage);
        assert.strictEqual(hugeMessage.statusCode, 400);
        assert.match(hugeMessage.body.error, /too long/);

        const hugeBody = mockRes();
        await handler(mockReq("", { rawBody: "x".repeat(LIMITS.MAX_BODY_BYTES + 10) }), hugeBody);
        assert.strictEqual(hugeBody.statusCode, 413);
        assert.strictEqual(ai.calls, before);
    });

    await test("allows a normal message and trims history", async () => {
        const clock = useClock(30_000_000);
        const history = Array.from({ length: 12 }, (_item, index) => ({
            role: index % 2 ? "assistant" : "user",
            content: (index === 0 ? "y".repeat(900) : "item " + index),
        }));
        const res = mockRes();
        await handler(mockReq("What is BatteryLimit?", { body: { history }, ip: "203.0.113.20" }), res);
        assert.strictEqual(res.statusCode, 200);
        assert.strictEqual(res.body.status, "success");
        assert.strictEqual(ai.calls, 1);
        assert.strictEqual(ai.lastHistory.length, LIMITS.MAX_HISTORY_ITEMS);
        assert.ok(ai.lastHistory[0].content.length <= LIMITS.MAX_HISTORY_ITEM_CHARS);
        clock.now += 1;
    });

    await test("returns 429 for a second in-flight request and releases the lock", async () => {
        const clock = useClock(40_000_000);
        ai.calls = 0;
        ai.hang = true;
        const ip = "203.0.113.30";
        const first = mockRes();
        const pending = handler(mockReq("first in flight", { ip }), first);
        await new Promise((resolve) => setImmediate(resolve));
        const second = mockRes();
        await handler(mockReq("second in flight", { ip }), second);
        assert.strictEqual(second.statusCode, 429);
        assert.strictEqual(second.body.code, "inflight");
        assert.strictEqual(second.headers["retry-after"], "2");
        assert.strictEqual(ai.calls, 1);
        ai.pending.shift()("done");
        await pending;
        assert.strictEqual(first.statusCode, 200);
        ai.hang = false;
        clock.now += LIMITS.COOLDOWN_MS;
        const third = mockRes();
        await handler(mockReq("after the first finished", { ip }), third);
        assert.strictEqual(third.statusCode, 200);
    });

    await test("enforces cooldown, duplicates, burst, and hourly caps per IP", async () => {
        const clock = useClock(50_000_000);
        const ip = "203.0.113.40";
        async function send(text) {
            const res = mockRes();
            await handler(mockReq(text, { ip }), res);
            return res;
        }
        const first = await send("alpha");
        assert.strictEqual(first.statusCode, 200);
        const cooled = await send("beta");
        assert.strictEqual(cooled.statusCode, 429);
        assert.strictEqual(cooled.body.code, "cooldown");

        clock.now += LIMITS.COOLDOWN_MS;
        const duplicate = await send("alpha");
        assert.strictEqual(duplicate.statusCode, 429);
        assert.strictEqual(duplicate.body.code, "duplicate");

        const otherIp = mockRes();
        await handler(mockReq("alpha", { ip: "203.0.113.41" }), otherIp);
        assert.strictEqual(otherIp.statusCode, 200);

        clock.now += LIMITS.DUPLICATE_WINDOW_MS;
        for (let i = 0; i < LIMITS.BURST_MAX - 1; i++) {
            const res = await send("burst-server-" + i);
            assert.strictEqual(res.statusCode, 200, res.body && res.body.error);
            clock.now += LIMITS.COOLDOWN_MS;
        }
        const burst = await send("burst-server-overflow");
        assert.strictEqual(burst.statusCode, 429);
        assert.strictEqual(burst.body.code, "burst");

        clock.now += LIMITS.BURST_WINDOW_MS;
        const hourlyIp = "203.0.113.50";
        serverLimit._resetForTests();
        serverLimit._setNowForTests(() => clock.now);
        for (let i = 0; i < LIMITS.HOUR_MAX; i++) {
            if (i > 0 && i % LIMITS.BURST_MAX === 0) clock.now += LIMITS.BURST_WINDOW_MS;
            const res = mockRes();
            await handler(mockReq("hour-server-" + i, { ip: hourlyIp }), res);
            assert.strictEqual(res.statusCode, 200, "hour " + i + " " + JSON.stringify(res.body));
            clock.now += LIMITS.COOLDOWN_MS;
        }
        const hourly = mockRes();
        await handler(mockReq("hour-server-overflow", { ip: hourlyIp }), hourly);
        assert.strictEqual(hourly.statusCode, 429);
        assert.strictEqual(hourly.body.code, "hourly");
    });

    await test("releases the in-flight lock when the model fails", async () => {
        const clock = useClock(80_000_000);
        const ip = "203.0.113.60";
        ai.error = new Error("model down");
        const failed = mockRes();
        const originalError = console.error;
        console.error = () => {};
        try {
            await handler(mockReq("this will fail", { ip }), failed);
        } finally {
            console.error = originalError;
        }
        assert.strictEqual(failed.statusCode, 500);
        clock.now += LIMITS.COOLDOWN_MS;
        const next = mockRes();
        await handler(mockReq("this should not stick", { ip }), next);
        assert.strictEqual(next.statusCode, 200);
    });

    await test("limits raw request bodies used by the Node server", async () => {
        const small = new EventEmitter();
        small.headers = {};
        small.resume = () => {};
        const smallResult = serverLimit.readLimitedBody(small, 32);
        small.emit("data", "{\"message\":\"hi\"}");
        small.emit("end");
        assert.deepStrictEqual(await smallResult, { tooBig: false, body: "{\"message\":\"hi\"}" });

        const declared = new EventEmitter();
        declared.headers = { "content-length": String(LIMITS.MAX_BODY_BYTES + 5) };
        declared.resume = () => {};
        const declaredResult = await serverLimit.readLimitedBody(declared);
        assert.strictEqual(declaredResult.tooBig, true);

        const streamed = new EventEmitter();
        streamed.headers = {};
        streamed.resume = () => {};
        const streamedResult = serverLimit.readLimitedBody(streamed);
        streamed.emit("data", "a".repeat(LIMITS.MAX_BODY_BYTES));
        streamed.emit("data", "bbbb");
        streamed.emit("end");
        assert.strictEqual((await streamedResult).tooBig, true);
    });

    await test("the Node chat route is wired to the same limiter", () => {
        const source = fs.readFileSync(path.join(root, "server.js"), "utf8");
        const chatBlock = source.split('req.url === "/api/chat"')[1].split('req.url === "/api/contact"')[0];
        assert.match(chatBlock, /enforceChatRateLimit/);
        assert.match(chatBlock, /releaseChatRateLimit/);
        assert.match(chatBlock, /readLimitedBody/);
        assert.doesNotMatch(chatBlock, /slice\(0,\s*300\)/);
    });

    if (process.exitCode) {
        console.error("\nRate-limit verification failed.");
        process.exit(process.exitCode);
    }
    console.log("\n" + passed + " checks passed.");
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
