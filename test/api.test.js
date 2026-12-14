const assert = require("node:assert/strict");
const test = require("node:test");
const https = require("https");
const { mock } = require("node:test");

const ENV_KEYS = [
    "RESEND_API_KEY",
    "CONTACT_EMAIL",
    "RESEND_FROM",
    "GROQ_API_KEY",
    "GEMINI_API_KEY",
    "SUPABASE_URL",
    "SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "GITHUB_TOKEN",
    "GH_TOKEN",
    "ALLOWED_ORIGINS",
];

function saveEnv() {
    const previous = {};
    for (const key of ENV_KEYS) {
        previous[key] = process.env[key];
        delete process.env[key];
    }
    return previous;
}

function restoreEnv(previous) {
    for (const key of ENV_KEYS) {
        if (previous[key] === undefined) delete process.env[key];
        else process.env[key] = previous[key];
    }
}

function mockRes() {
    return {
        statusCode: 0,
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

function mockReq({ method = "POST", headers = {}, body = {} } = {}) {
    const normalized = {};
    for (const [key, value] of Object.entries(headers)) normalized[key.toLowerCase()] = value;
    return { method, headers: normalized, body, socket: { remoteAddress: "203.0.113.10" } };
}

function mockHttpsOk(payload) {
    const encoded = JSON.stringify(payload);
    mock.method(https, "request", (options, callback) => {
        const response = {
            statusCode: 200,
            on(event, fn) {
                if (event === "data") fn(encoded);
                if (event === "end") fn();
            },
        };
        process.nextTick(() => callback(response));
        return { on() { return this; }, write() {}, end() {} };
    });
    mock.method(https, "get", (url, options, callback) => {
        const cb = typeof options === "function" ? options : callback;
        const response = {
            statusCode: 200,
            on(event, fn) {
                if (event === "data") fn(encoded);
                if (event === "end") fn();
            },
        };
        process.nextTick(() => cb(response));
        return { on() { return this; } };
    });
}

test("write APIs stay local and enforce origin, method, and validation", async () => {
    const previous = saveEnv();
    const contact = require("../api/contact.js");
    const guestbook = require("../api/guestbook.js");
    const chat = require("../api/chat.js");
    const cv = require("../api/cv-download.js");
    const github = require("../api/github.js");

    try {
        const evil = mockRes();
        await contact(mockReq({ headers: { origin: "https://evil.example", "x-forwarded-for": "203.0.113.1" }, body: {} }), evil);
        assert.equal(evil.statusCode, 403);
        assert.equal(evil.headers["access-control-allow-origin"], undefined);

        const allowed = mockRes();
        await contact(
            mockReq({
                headers: { origin: "https://www.rebienald.me", "x-forwarded-for": "203.0.113.2" },
                body: {},
            }),
            allowed
        );
        assert.equal(allowed.headers["access-control-allow-origin"], "https://www.rebienald.me");
        assert.equal(allowed.statusCode, 400);

        const local = mockRes();
        await chat(
            mockReq({
                headers: { origin: "http://localhost:3000", "x-forwarded-for": "203.0.113.3" },
                body: { message: "What did Reb build?" },
            }),
            local
        );
        assert.equal(local.statusCode, 200);
        assert.equal(local.headers["access-control-allow-origin"], "http://localhost:3000");
        assert.equal(typeof local.body.response, "string");
        assert.ok(local.body.response.length > 0);

        const missingMessage = mockRes();
        await chat(mockReq({ headers: { "x-forwarded-for": "203.0.113.4" }, body: {} }), missingMessage);
        assert.equal(missingMessage.statusCode, 400);

        const chatOptions = mockRes();
        await chat(mockReq({ method: "OPTIONS", headers: { origin: "https://rebienald.me" } }), chatOptions);
        assert.equal(chatOptions.statusCode, 204);
        assert.equal(chatOptions.headers["access-control-allow-origin"], "https://rebienald.me");

        const guestbookGet = mockRes();
        await guestbook(mockReq({ method: "GET", headers: { "x-forwarded-for": "203.0.113.5" } }), guestbookGet);
        assert.equal(guestbookGet.statusCode, 200);
        assert.equal(guestbookGet.body.source, "local");
        assert.ok(Array.isArray(guestbookGet.body.entries));

        const guestbookBad = mockRes();
        await guestbook(
            mockReq({ headers: { origin: "https://not-the-site.example", "x-forwarded-for": "203.0.113.6" }, body: { name: "A", message: "Hi" } }),
            guestbookBad
        );
        assert.equal(guestbookBad.statusCode, 403);

        const guestbookPost = mockRes();
        await guestbook(
            mockReq({
                headers: { origin: "https://rebienald.me", "x-forwarded-for": "203.0.113.7" },
                body: { name: "Ada", message: "Nice work", rating: 5 },
            }),
            guestbookPost
        );
        assert.equal(guestbookPost.statusCode, 200);
        assert.equal(guestbookPost.body.entry.name, "Ada");

        const like = mockRes();
        await guestbook(
            mockReq({
                headers: { "x-forwarded-for": "203.0.113.8" },
                body: { action: "like", id: "gb_reb_1", likes: 2 },
            }),
            like
        );
        assert.equal(like.statusCode, 200);
        assert.equal(like.body.likes, 2);

        const bot = mockRes();
        await cv(
            mockReq({
                method: "GET",
                headers: { "user-agent": "Googlebot", "x-forwarded-for": "203.0.113.9" },
            }),
            bot
        );
        assert.equal(bot.statusCode, 200);
        assert.equal(bot.body.status, "ignored");

        const unconfigured = mockRes();
        await cv(
            mockReq({
                headers: { "user-agent": "Mozilla/5.0", "x-forwarded-for": "203.0.113.10" },
                body: {},
            }),
            unconfigured
        );
        assert.equal(unconfigured.statusCode, 500);

        process.env.RESEND_API_KEY = "re_test";
        mockHttpsOk({ id: "email_123" });
        const sent = mockRes();
        await contact(
            mockReq({
                headers: { origin: "https://rebienald.me", "x-forwarded-for": "203.0.113.11" },
                body: { name: "Ada", email: "ada@example.com", subject: "Hello", message: "Hi there" },
            }),
            sent
        );
        assert.equal(sent.statusCode, 200);
        assert.equal(sent.body.success, true);
        assert.equal(sent.body.id, "email_123");
        mock.restoreAll();

        const wrongMethod = mockRes();
        await github({ method: "POST", headers: {} }, wrongMethod);
        assert.equal(wrongMethod.statusCode, 405);

        let fetched = false;
        const previousFetch = global.fetch;
        global.fetch = async () => {
            fetched = true;
            throw new Error("network");
        };
        github._resetCache();
        const unavailable = mockRes();
        await github({ method: "GET", headers: {} }, unavailable);
        assert.equal(unavailable.statusCode, 503);
        assert.equal(fetched, true);
        global.fetch = previousFetch;
    } finally {
        mock.restoreAll();
        restoreEnv(previous);
    }
});
