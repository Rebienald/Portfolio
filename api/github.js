const USER = process.env.GITHUB_USERNAME || "rebienalddev";
const CACHE_MS = 5 * 60 * 1000;
const CONTRIBUTIONS_API = (
    process.env.GITHUB_CONTRIBUTIONS_API || "https://github-contributions-api.jogruber.de/v4"
).replace(/\/$/, "");

const cache = { ts: 0, data: null };
let clock = () => Date.now();

function cacheControl(res) {
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=3600");
}

async function fetchJson(url, headers) {
    const response = await fetch(url, { headers });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
}

function latestFromSearch(payload) {
    const item = payload && Array.isArray(payload.items) ? payload.items[0] : null;
    const commitData = item && item.commit ? item.commit : null;
    if (!item || !commitData) return null;
    const rawMessage = String(commitData.message || "").split("\n")[0].trim();
    if (!rawMessage) return null;
    return {
        message: rawMessage,
        date:
            (commitData.committer && commitData.committer.date) ||
            (commitData.author && commitData.author.date) ||
            null,
        url: item.html_url || null,
        repo: (item.repository && item.repository.full_name) || null,
        sha: item.sha || null,
    };
}

function assemble(user, commits, contributions) {
    return {
        user: user.status === "fulfilled" ? user.value : null,
        commits: commits.status === "fulfilled" ? commits.value.total_count : null,
        latestCommit: commits.status === "fulfilled" ? latestFromSearch(commits.value) : null,
        contributions: contributions.status === "fulfilled" ? contributions.value : null,
        partial: [user, commits, contributions].some((result) => result.status === "rejected"),
    };
}

async function handler(req, res) {
    res.setHeader("Allow", "GET, OPTIONS");
    if (req.method === "OPTIONS") {
        res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");
        return res.status(204).end();
    }
    if (req.method !== "GET") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const now = clock();
    if (cache.data && now - cache.ts < CACHE_MS) {
        cacheControl(res);
        return res.status(200).json(cache.data);
    }

    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
    const ghHeaders = {
        Accept: "application/vnd.github+json",
        "User-Agent": "rebienald-portfolio",
    };
    if (token) ghHeaders.Authorization = `Bearer ${token}`;
    const publicHeaders = {
        Accept: "application/json",
        "User-Agent": "rebienald-portfolio",
    };

    const [user, commits, contributions] = await Promise.allSettled([
        fetchJson(`https://api.github.com/users/${encodeURIComponent(USER)}`, ghHeaders),
        fetchJson(
            `https://api.github.com/search/commits?q=author:${encodeURIComponent(USER)}&per_page=1`,
            ghHeaders
        ),
        fetchJson(`${CONTRIBUTIONS_API}/${encodeURIComponent(USER)}?y=last`, publicHeaders),
    ]);

    if (user.status === "rejected" && commits.status === "rejected" && contributions.status === "rejected") {
        if (cache.data) {
            cacheControl(res);
            return res.status(200).json(cache.data);
        }
        res.setHeader("Cache-Control", "no-store");
        return res.status(503).json({ error: "GitHub stats unavailable" });
    }

    const data = assemble(user, commits, contributions);
    cache.ts = now;
    cache.data = data;
    cacheControl(res);
    return res.status(200).json(data);
}

handler._resetCache = () => {
    cache.ts = 0;
    cache.data = null;
};
handler._setClock = (fn) => {
    clock = typeof fn === "function" ? fn : () => Date.now();
};

module.exports = handler;
