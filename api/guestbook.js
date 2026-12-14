const https = require("https");
const { applyCors, forbidForeignOrigin, supabaseConfig } = require("./config");

const DEFAULT_GUESTBOOK = [
    {
        id: "gb_reb_1",
        name: "Reb",
        role: "Developer",
        rating: 5,
        message: "Try leaving a note!",
        date: "Aug 16, 2026",
        likes: 0,
    },
];

function sanitizeInput(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function parseBody(req) {
    let parsed = req.body;
    if (typeof req.body === "string") {
        try {
            parsed = JSON.parse(req.body);
        } catch (e) {
            parsed = {};
        }
    }
    return parsed || {};
}

function supabaseRequest(method, url, key, payload) {
    return new Promise((resolve) => {
        const parsedUrl = new URL(url);
        const body = payload === undefined ? null : JSON.stringify(payload);
        const headers = {
            apikey: key,
            Authorization: `Bearer ${key}`,
        };
        if (body) {
            headers["Content-Type"] = "application/json";
            headers["Content-Length"] = Buffer.byteLength(body);
            headers.Prefer = "return=minimal";
        }
        const req = https.request(
            {
                hostname: parsedUrl.hostname,
                path: parsedUrl.pathname + parsedUrl.search,
                method,
                headers,
            },
            (sbRes) => {
                let data = "";
                sbRes.on("data", (chunk) => (data += chunk));
                sbRes.on("end", () => resolve({ status: sbRes.statusCode || 500, body: data }));
            }
        );
        req.on("error", () => resolve({ status: 500, body: "" }));
        if (body) req.write(body);
        req.end();
    });
}

module.exports = async function handler(req, res) {
    applyCors(req, res, "GET, POST, OPTIONS");
    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }
    if (forbidForeignOrigin(req, res)) return;

    const cfg = supabaseConfig();

    if (req.method === "GET") {
        if (!cfg) {
            return res.status(200).json({
                status: "success",
                entries: DEFAULT_GUESTBOOK,
                source: "local",
            });
        }
        const result = await supabaseRequest("GET", `${cfg.commentsUrl}?select=*&order=id.desc`, cfg.anonKey);
        try {
            const parsed = JSON.parse(result.body);
            if (result.status >= 200 && result.status < 300 && Array.isArray(parsed) && parsed.length > 0) {
                return res.status(200).json({
                    status: "success",
                    entries: parsed,
                    source: "supabase",
                });
            }
        } catch (e) {}
        return res.status(200).json({
            status: "success",
            entries: DEFAULT_GUESTBOOK,
            source: "local",
        });
    }

    if (req.method === "POST") {
        try {
            const parsed = parseBody(req);
            if (parsed.action === "like") {
                const id = String(parsed.id || "");
                if (!/^[A-Za-z0-9_-]+$/.test(id)) {
                    return res.status(400).json({ error: "Invalid id" });
                }
                const likes = Math.max(0, Math.min(100000, parseInt(parsed.likes, 10) || 0));
                if (cfg) {
                    await supabaseRequest(
                        "PATCH",
                        `${cfg.commentsUrl}?id=eq.${encodeURIComponent(id)}`,
                        cfg.writeKey,
                        { likes }
                    );
                }
                return res.status(200).json({ status: "success", id, likes });
            }

            const name = sanitizeInput((parsed.name || "").trim().slice(0, 50));
            const role = sanitizeInput((parsed.role || "Visitor").trim().slice(0, 50));
            const message = sanitizeInput((parsed.message || "").trim().slice(0, 300));
            const rating = Math.min(5, Math.max(1, parseInt(parsed.rating) || 5));
            if (!name || !message) {
                return res.status(400).json({
                    error: "Name and message are required.",
                });
            }
            const newEntry = {
                id: "gb_" + Date.now(),
                name: name,
                role: role || "Visitor",
                rating: rating,
                message: message,
                date: new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                }),
                likes: 0,
            };
            if (cfg) {
                await supabaseRequest("POST", cfg.commentsUrl, cfg.anonKey, newEntry);
            }
            return res.status(200).json({
                status: "success",
                entry: newEntry,
            });
        } catch (err) {
            return res.status(500).json({
                error: "Server Error",
            });
        }
    }

    return res.status(405).json({
        error: "Method not allowed",
    });
};
