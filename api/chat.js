const { getRAGContext, queryAI, saveToGeneralBrain } = require("../shared_rag.js");
const {
    enforceChatRateLimit,
    releaseChatRateLimit,
    prepareChatPayload,
    MAX_CHAT_BODY_BYTES,
} = require("../lib/chatRateLimit.js");

module.exports = async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed",
        });
    }
    let acquired = false;
    try {
        if (typeof req.body === "string" && Buffer.byteLength(req.body) > MAX_CHAT_BODY_BYTES) {
            return res.status(413).json({
                error: "Message is too large.",
            });
        }
        let body = req.body;
        if (typeof body === "string") {
            try {
                body = JSON.parse(body || "{}");
            } catch (err) {
                return res.status(400).json({
                    error: "Invalid JSON body",
                });
            }
        }
        const prepared = prepareChatPayload(body || {});
        if (!prepared.ok) {
            return res.status(prepared.status).json({
                error: prepared.error,
            });
        }
        const limit = enforceChatRateLimit(req, prepared.message);
        if (!limit.allowed) {
            res.setHeader("Retry-After", String(limit.retryAfter));
            return res.status(429).json({
                error: limit.error,
                retryAfter: limit.retryAfter,
                code: limit.code,
            });
        }
        acquired = true;
        const ragContext = await getRAGContext(prepared.message, prepared.history);
        const reply = await queryAI(prepared.message, ragContext, prepared.history);
        res.status(200).json({
            status: "success",
            response: reply,
        });
        saveToGeneralBrain(prepared.sessionId, prepared.message, reply).catch(() => {});
        return;
    } catch (err) {
        console.error("API Chat Handler Error:", err);
        return res.status(500).json({
            error: "Server Error",
        });
    } finally {
        if (acquired) releaseChatRateLimit(req);
    }
};
