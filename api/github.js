const https = require("https");

const USER = "rebienalddev";
const MEMORY_TTL_MS = 5 * 60 * 1000;
const CDN_MAX_AGE = 300;
const CDN_STALE = 3600;

let memoryCache = null;

function requestJSON(url, headers) {
    return new Promise((resolve, reject) => {
        const req = https.get(url, { headers }, (res) => {
            let body = "";
            res.on("data", (chunk) => (body += chunk));
            res.on("end", () => {
                if (res.statusCode < 200 || res.statusCode >= 300) {
                    const err = new Error(`HTTP ${res.statusCode}`);
                    err.status = res.statusCode;
                    reject(err);
                    return;
                }
                try {
                    resolve(JSON.parse(body));
                } catch (error) {
                    reject(new Error("Invalid JSON response"));
                }
            });
        });
        req.on("error", reject);
        req.setTimeout(10000, () => {
            req.destroy(new Error("Request timeout"));
        });
    });
}

function githubHeaders() {
    const headers = {
        Accept: "application/vnd.github+json",
        "User-Agent": "portfolio-github-proxy",
    };
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
}

function normalizeLatestCommit(value) {
    const item = value && Array.isArray(value.items) ? value.items[0] : null;
    const commitData = item && item.commit ? item.commit : null;
    if (!item || !commitData) return null;
    const message = String(commitData.message || "")
        .split("\n")[0]
        .trim();
    if (!message) return null;
    return {
        message,
        date:
            (commitData.committer && commitData.committer.date) ||
            (commitData.author && commitData.author.date) ||
            null,
        url: item.html_url || null,
        repo: (item.repository && item.repository.full_name) || null,
        sha: item.sha || null,
    };
}

async function fetchAll() {
    const headers = githubHeaders();
    const [user, commits, contributions] = await Promise.allSettled([
        requestJSON(`https://api.github.com/users/${USER}`, headers),
        requestJSON(
            `https://api.github.com/search/commits?q=author:${USER}&sort=committer-date&order=desc&per_page=1`,
            headers
        ),
        requestJSON(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, {
            Accept: "application/json",
        }),
    ]);

    if (user.status === "rejected" && commits.status === "rejected" && contributions.status === "rejected") {
        throw new Error("GitHub stats unavailable");
    }

    return {
        user:
            user.status === "fulfilled" && user.value
                ? {
                      login: user.value.login,
                      name: user.value.name || null,
                      avatar_url: user.value.avatar_url || null,
                      html_url: user.value.html_url || null,
                      public_repos: user.value.public_repos,
                      followers: user.value.followers,
                      following: user.value.following,
                  }
                : null,
        commits: commits.status === "fulfilled" ? commits.value.total_count : null,
        latestCommit: commits.status === "fulfilled" ? normalizeLatestCommit(commits.value) : null,
        contributions: contributions.status === "fulfilled" ? contributions.value : null,
        partial: [user, commits, contributions].some((result) => result.status === "rejected"),
        fetchedAt: new Date().toISOString(),
    };
}

module.exports = async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }
    if (req.method !== "GET") {
        return res.status(405).json({ error: "Method not allowed. Use GET." });
    }

    const now = Date.now();
    if (memoryCache && now - memoryCache.ts < MEMORY_TTL_MS) {
        res.setHeader("Cache-Control", `public, s-maxage=${CDN_MAX_AGE}, stale-while-revalidate=${CDN_STALE}`);
        res.setHeader("X-GitHub-Stats-Cache", "memory");
        return res.status(200).json(memoryCache.data);
    }

    try {
        const data = await fetchAll();
        memoryCache = { ts: now, data };
        res.setHeader("Cache-Control", `public, s-maxage=${CDN_MAX_AGE}, stale-while-revalidate=${CDN_STALE}`);
        res.setHeader("X-GitHub-Stats-Cache", "miss");
        return res.status(200).json(data);
    } catch (error) {
        if (memoryCache) {
            res.setHeader("Cache-Control", `public, s-maxage=60, stale-while-revalidate=${CDN_STALE}`);
            res.setHeader("X-GitHub-Stats-Cache", "stale");
            return res.status(200).json(memoryCache.data);
        }
        res.setHeader("Cache-Control", "no-store");
        return res.status(503).json({ error: "GitHub stats temporarily unavailable" });
    }
};
