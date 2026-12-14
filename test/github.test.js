const assert = require("node:assert/strict");
const test = require("node:test");

function mockRes() {
    return {
        statusCode: 0,
        headers: {},
        body: null,
        setHeader(name, value) {
            this.headers[name] = value;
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

test("GitHub proxy requests last-year contributions", async () => {
    const previousFetch = global.fetch;
    const envKeys = ["GITHUB_TOKEN", "GH_TOKEN", "GITHUB_USERNAME", "GITHUB_CONTRIBUTIONS_API"];
    const previousEnv = {};
    for (const key of envKeys) {
        previousEnv[key] = process.env[key];
        delete process.env[key];
    }

    const calls = [];
    global.fetch = async (url) => {
        const href = String(url);
        calls.push(href);
        if (href.includes("github-contributions-api.jogruber.de")) {
            return {
                ok: true,
                async json() {
                    return {
                        total: { lastYear: 595 },
                        contributions: [{ date: "2026-12-01", count: 2, level: 1 }],
                    };
                },
            };
        }
        if (href.includes("/users/")) {
            return { ok: true, async json() { return { public_repos: 12, login: "rebienalddev" }; } };
        }
        if (href.includes("/search/commits")) {
            return { ok: true, async json() { return { total_count: 4, items: [] }; } };
        }
        throw new Error(`unexpected fetch ${href}`);
    };

    try {
        const handler = require("../api/github.js");
        handler._resetCache();
        const res = mockRes();
        await handler({ method: "GET", headers: {} }, res);

        const contribUrl = calls.find((url) => url.includes("github-contributions-api.jogruber.de"));
        assert.equal(
            contribUrl,
            "https://github-contributions-api.jogruber.de/v4/rebienalddev?y=last"
        );
        assert.equal(res.statusCode, 200);
        assert.equal(res.body.contributions.total.lastYear, 595);
        assert.ok(!Object.prototype.hasOwnProperty.call(res.body.contributions.total, "2026"));
    } finally {
        global.fetch = previousFetch;
        for (const key of envKeys) {
            if (previousEnv[key] === undefined) delete process.env[key];
            else process.env[key] = previousEnv[key];
        }
        delete require.cache[require.resolve("../api/github.js")];
    }
});
