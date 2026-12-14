const SITE_ORIGINS = ["https://www.rebienald.me", "https://rebienald.me"];

function extraOrigins() {
    return String(process.env.ALLOWED_ORIGINS || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

function isLocalOrigin(origin) {
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin || "");
}

function isAllowedOrigin(origin) {
    if (!origin) return false;
    return SITE_ORIGINS.includes(origin) || extraOrigins().includes(origin) || isLocalOrigin(origin);
}

function applyCors(req, res, methods) {
    const origin = req.headers.origin;
    if (origin && isAllowedOrigin(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Methods", methods);
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function forbidForeignOrigin(req, res) {
    const origin = req.headers.origin;
    if (origin && !isAllowedOrigin(origin)) {
        res.status(403).json({ error: "Origin not allowed" });
        return true;
    }
    return false;
}

function supabaseConfig() {
    const base = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const anon = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
    const service = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    if (!base || (!anon && !service)) return null;
    const root = String(base).replace(/\/$/, "");
    return {
        commentsUrl: `${root}/rest/v1/comments`,
        anonKey: anon || service,
        writeKey: service || anon,
    };
}

module.exports = {
    applyCors,
    forbidForeignOrigin,
    isAllowedOrigin,
    supabaseConfig,
    SITE_ORIGINS,
};
