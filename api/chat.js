const { getRAGContext, queryAI, saveToGeneralBrain } = require("../shared_rag.js");
const { applyCors, forbidForeignOrigin } = require("./config");

module.exports = async function handler(req, res) {
    applyCors(req, res, "GET, POST, OPTIONS");
    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }
    if (forbidForeignOrigin(req, res)) return;
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed",
        });
    }
    try {
        const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
        const userMsg = (body.message || "").trim().slice(0, 300);
        const history = Array.isArray(body.history) ? body.history : [];
        const sessionId = String(body.session_id || body.sessionId || "anonymous").slice(0, 80);
        if (!userMsg) {
            return res.status(400).json({
                error: "Message is required",
            });
        }
        const ragContext = await getRAGContext(userMsg, history);
        const reply = await queryAI(userMsg, ragContext, history);
        res.status(200).json({
            status: "success",
            response: reply,
        });
        saveToGeneralBrain(sessionId, userMsg, reply).catch(() => {});
        return;
    } catch (err) {
        console.error("API Chat Handler Error:", err);
        return res.status(500).json({
            error: "Server Error",
        });
    }
};
