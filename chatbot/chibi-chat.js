(function () {
    const CHAT_ENDPOINTS = [];
    if (typeof window !== "undefined") {
        const host = window.location.hostname;
        if (host === "localhost" || host === "127.0.0.1") {
            CHAT_ENDPOINTS.push("http://localhost:10000/api/chat");
        }
        CHAT_ENDPOINTS.push("/api/chat");
        CHAT_ENDPOINTS.push("https://www.rebienald.me/api/chat");
    }

    const PROJECT_KNOWLEDGE = [
        {
            keys: ["batterylimit", "battery limit"],
            info: "I built BatteryLimit as a desktop utility to manage and limit battery charge thresholds so my laptop battery stays healthy."
        },
        {
            keys: ["clubhub", "club hub"],
            info: "ClubHub is a student org and club management platform I made for handling memberships, events, and announcements."
        },
        {
            keys: ["cupofcoffee", "cup of coffee", "coffee"],
            info: "cupofcoffee is a web app I built around a coffee shop experience."
        },
        {
            keys: ["gambot", "gam bot"],
            info: "GamBot is an automated gaming and chat bot project I worked on."
        },
        {
            keys: ["infowhiz", "info whiz"],
            info: "InfoWhiz is an info lookup and knowledge assistant app I put together."
        },
        {
            keys: ["ipadpdf", "ipad pdf"],
            info: "iPadPDF is a PDF viewing and workflow tool I tailored for iPad use."
        },
        {
            keys: ["kaido"],
            info: "Kaido is one of my full-stack projects — you can check it out on my GitHub at github.com/Rebienald/Kaido."
        },
        {
            keys: ["pdf2up", "pdf 2up"],
            info: "PDF2Up is a utility I built to arrange PDFs into 2-up layouts for easier printing and reading."
        },
        {
            keys: ["phiollama", "phi ollama", "ollama"],
            info: "PhiOllama is my local AI setup running Phi models through Ollama with deployment support."
        },
        {
            keys: ["ping", "portping"],
            info: "Ping (PortPing) is my automated uptime and database keep-alive monitor using Node.js and GitHub Actions."
        },
        {
            keys: ["printportal", "print portal"],
            info: "PrintPortal is a web portal I built for managing and submitting print jobs."
        },
        {
            keys: ["samai", "sam ai"],
            info: "SamAI is an AI assistant project I built."
        },
        {
            keys: ["rag", "agno", "qwen", "gemma", "deepseek", "qdrant", "snowflake-arctic-embed", "cli inference", "self-hosted", "self hosted", "latest project"],
            info: "My latest project is a Self-Hosted RAG Engine & Local LLM CLI Inference Platform. I built it in Python using Agno and Ollama (supporting Qwen 3, Gemma 3, and DeepSeek-R1) on a dedicated remote PC for offline document querying and web-augmented reasoning, with PDF/web ingestion via LangChain loaders, snowflake-arctic-embed embeddings, and a Dockerized Qdrant vector database."
        }
    ];

    function formatReplyHtml(text) {
        const escaped = String(text || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        return escaped
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/`([^`]+)`/g, "<code>$1</code>")
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            .replace(/\n/g, "<br>");
    }

    function getLocalReply(query) {
        const q = query.toLowerCase().trim();
        if (/^(hi|hello|hey|yo|sup|hiya|kamusta|musta|what'?s up|good (morning|afternoon|evening))[\s!?.]*$/i.test(q)) {
            return "Hey! What's up? Ask me anything about my projects or GitHub.";
        }
        for (const item of PROJECT_KNOWLEDGE) {
            if (item.keys.some((k) => q.includes(k))) {
                return item.info;
            }
        }
        if (q.includes("all projects") || q.includes("projectcompilation") || q.includes("what projects") || q.includes("your projects")) {
            return "My projects include my Self-Hosted RAG Engine & Local LLM CLI Inference Platform, BatteryLimit, ClubHub, cupofcoffee, GamBot, InfoWhiz, iPadPDF, Kaido, PDF2Up, PhiOllama, Ping (PortPing), PrintPortal, SamAI, and this Portfolio. Ask me about any of them!";
        }
        if (q.includes("github")) {
            return "You can check out my GitHub at github.com/rebienalddev — that's where I push my web apps, automation tools, and experiments.";
        }
        return null;
    }

    function chatLimit() {
        return window.RebienaldChatLimit || null;
    }

    async function askRebienald(query, history) {
        const limit = chatLimit();
        const cleanQuery = String(query || "").trim().slice(0, 300);
        if (!cleanQuery) return { text: "Hey! Ask me anything about my projects or GitHub." };

        const local = getLocalReply(cleanQuery);
        if (local) return { text: local };
        if (!limit) {
            return { text: "I'm having trouble connecting right now, but feel free to check out my GitHub or ask about any of my projects!" };
        }

        const payload = {
            message: limit.buildChibiMessage(cleanQuery),
            history: limit.sanitizeHistory(history)
        };
        const result = await limit.postChat(CHAT_ENDPOINTS, payload);
        if (result.limited) return { limited: true, text: result.denial.message };
        if (result.ok && result.data && result.data.response) {
            return { text: String(result.data.response).trim() };
        }
        return { text: "I'm having trouble connecting right now, but feel free to check out my GitHub or ask about any of my projects!" };
    }

    function initChibiChat() {
        const wrap = document.getElementById("githubChibiWrap");
        const bubble = document.getElementById("chibiSpeechBubble");
        const closeBtn = document.getElementById("chibiBubbleClose");
        const form = document.getElementById("chibiBubbleForm");
        const input = document.getElementById("chibiBubbleInput");
        const messagesEl = document.getElementById("chibiBubbleMessages");
        if (!wrap || !bubble || !form || !input || !messagesEl) return;
        if (form.dataset.chibiBound === "1") return;
        form.dataset.chibiBound = "1";

        const history = [];
        const limit = chatLimit();
        const sendBtn = form.querySelector(".chibi-bubble-send");
        let status = document.getElementById("chibiRateStatus");
        if (!status) {
            status = document.createElement("p");
            status.id = "chibiRateStatus";
            status.className = "chibi-rate-status";
            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");
            form.parentNode.insertBefore(status, form);
        }
        const guard = limit
            ? limit.createUiGuard({ input: input, button: sendBtn, status: status })
            : { start() {}, flash() {} };

        function setOpen(open) {
            wrap.classList.toggle("bubble-open", open);
            bubble.setAttribute("aria-hidden", open ? "false" : "true");
            if (open) {
                setTimeout(() => input.focus(), 120);
            }
        }

        function appendMsg(sender, text) {
            const div = document.createElement("div");
            div.className = `chibi-msg ${sender === "user" ? "chibi-msg-user" : "chibi-msg-bot"}`;
            if (sender === "bot") {
                div.innerHTML = formatReplyHtml(text);
            } else {
                div.textContent = text;
            }
            messagesEl.appendChild(div);
            messagesEl.scrollTop = messagesEl.scrollHeight;
            return div;
        }

        wrap.addEventListener("click", (e) => {
            if (e.target.closest("#chibiSpeechBubble")) return;
            setOpen(!wrap.classList.contains("bubble-open"));
        });

        wrap.addEventListener("keydown", (e) => {
            if (e.target === wrap && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                setOpen(!wrap.classList.contains("bubble-open"));
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                setOpen(false);
            });
        }

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            e.stopPropagation();
            const raw = input.value;
            if (!String(raw || "").trim()) return;
            if (!limit) return;
            const started = limit.beginSend(raw);
            if (!started.ok) {
                if (started.code === "empty") return;
                if (started.code !== "inflight") input.value = String(raw).trim().slice(0, 300);
                if (started.code === "oversize") guard.flash(started.message);
                else guard.start();
                return;
            }
            const text = started.text;
            input.value = "";
            appendMsg("user", text);
            history.push({ role: "user", content: text });
            const typingEl = appendMsg("bot", "...");
            guard.start();
            try {
                const reply = await askRebienald(text, history);
                if (reply && reply.limited) {
                    typingEl.remove();
                    guard.start();
                    return;
                }
                const replyText = reply && reply.text
                    ? reply.text
                    : "I'm having trouble connecting right now, but feel free to check out my GitHub or ask about any of my projects!";
                typingEl.innerHTML = formatReplyHtml(replyText);
                history.push({ role: "assistant", content: replyText });
                if (history.length > 10) {
                    history.splice(0, history.length - 10);
                }
                messagesEl.scrollTop = messagesEl.scrollHeight;
            } catch (err) {
                typingEl.innerHTML = formatReplyHtml("I'm having trouble connecting right now, but feel free to check out my GitHub or ask about any of my projects!");
            } finally {
                limit.endSend();
                guard.start();
                if (!input.disabled) input.focus();
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initChibiChat);
    } else {
        initChibiChat();
    }
})();
