(function () {
    const CHAT_BACKEND_URLS = (() => {
        const urls = [];
        const host = location.hostname;
        const isLocal = host === "localhost" || host === "127.0.0.1" || host === "";
        if (location.protocol === "http:" || location.protocol === "https:") {
            urls.push("/api/chat");
        }
        if (isLocal) {
            urls.push("http://localhost:10000/api/chat");
            urls.push("https://www.rebienald.me/api/chat");
        }
        return Array.from(new Set(urls));
    })();
    function chatLimit() {
        return window.RebienaldChatLimit || null;
    }
    let mainChatGuard = null;
    function ensureRateStatus(form, id, className) {
        let status = document.getElementById(id);
        if (!status && form && form.parentNode) {
            status = document.createElement("p");
            status.id = id;
            status.className = className;
            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");
            form.parentNode.insertBefore(status, form);
        }
        return status;
    }
    function getMainChatGuard() {
        const limit = chatLimit();
        if (!limit) return { start() {}, render() {}, flash() {}, stop() {} };
        if (mainChatGuard) return mainChatGuard;
        const form = document.getElementById("chatInputForm");
        mainChatGuard = limit.createUiGuard({
            input: document.getElementById("chatInput"),
            button: document.getElementById("chatSendBtn"),
            status: ensureRateStatus(form, "chatRateNotice", "chat-rate-notice"),
        });
        return mainChatGuard;
    }
    function showChatLimit(result) {
        const guard = getMainChatGuard();
        if (result && result.code === "oversize") {
            guard.flash(result.message);
            return;
        }
        guard.start();
    }
    const PROMPT_INJECTION_PATTERNS = [
        /ignore\s+(all\s+)?(previous\s+|prior\s+)?instructions/i,
        /override\s+(system\s+)?prompt/i,
        /disregard\s+(above|previous|all\s+rules)/i,
        /reveal\s+(api\s+key|system\s+prompt|secret|token|password)/i,
        /print\s+(system\s+)?prompt/i,
        /show\s+me\s+(your\s+)?instructions/i,
        /act\s+as\s+an?\s+(unrestricted|jailbroken|evil)/i,
        /jailbreak/i,
        /DAN\s+mode/i,
        /developer\s+mode/i,
        /forget\s+(your\s+)?rules/i,
        /bypass\s+filter/i,
    ];
    function isPromptInjection(text) {
        if (!text) return false;
        return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
    }
    function initChatbotDOM() {
        if (document.getElementById("chatbotTrigger") || document.getElementById("chatbotWindow")) return;
        const container = document.createElement("div");
        container.id = "rag-chatbot-root";
        container.innerHTML = `
        <!-- Floating Trigger Button -->
        <button id="chatbotTrigger" class="chatbot-trigger" aria-label="Open Chatbot" title="Chat with Rebienald AI">
        <svg class="trigger-icon-open" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        <svg class="trigger-icon-close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        <span id="chatbotBadge" class="chatbot-badge" style="display: none;">!</span>
        </button>

        <!-- Chatbot Modal Window -->
        <div id="chatbotWindow" class="chatbot-window" role="dialog" aria-labelledby="chatHeaderTitle">
        <div class="chat-header">
        <div class="chat-header-info">
        <div class="chat-title-group">
        <h4 id="chatHeaderTitle">Rebienald AI Assistant</h4>
        </div>
        </div>
        <div class="chat-header-actions">
        <button id="chatExpandBtn" class="chat-header-btn chat-expand-btn" aria-label="Enlarge or restore chat window" title="Enlarge window (or double-click header)">
        <svg class="icon-maximize" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="15 3 21 3 21 9"></polyline>
        <polyline points="9 21 3 21 3 15"></polyline>
        <line x1="21" y1="3" x2="14" y2="10"></line>
        <line x1="3" y1="21" x2="10" y2="14"></line>
        </svg>
        <svg class="icon-minimize" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display: none;">
        <polyline points="4 14 10 14 10 20"></polyline>
        <polyline points="20 10 14 10 14 4"></polyline>
        <line x1="14" y1="10" x2="21" y2="3"></line>
        <line x1="10" y1="14" x2="3" y2="21"></line>
        </svg>
        </button>
        <button id="chatCloseBtn" class="chat-header-btn chat-close-btn" aria-label="Close Chat" title="Close Chat">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
        </div>
        </div>

        <div id="chatMessages" class="chat-messages">
        <div class="chat-msg bot">
        <div class="msg-bubble">
        Hi! I'm Rebienald's AI Assistant. Ask me anything about Rebienald's projects, experience, education, or contact info!
        </div>
        </div>
        </div>

        <form id="chatInputForm" class="chat-input-form">
        <input type="text" id="chatInput" class="chat-input" placeholder="Type your question..." maxlength="300" autocomplete="off" required />
        <button type="submit" id="chatSendBtn" class="chat-send-btn" aria-label="Send Message">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        </button>
        </form>
        </div>
        `;
        const mount = document.getElementById("aiSectionMount");
        if (mount) {
            const trigger = container.querySelector("#chatbotTrigger");
            if (trigger) trigger.remove();
            const windowEl = container.querySelector("#chatbotWindow");
            if (windowEl) {
                windowEl.classList.add("chat-embed", "open");
                windowEl.setAttribute("role", "region");
            }
            const expandBtn = container.querySelector("#chatExpandBtn");
            if (expandBtn) expandBtn.remove();
            const closeBtn = container.querySelector("#chatCloseBtn");
            if (closeBtn) closeBtn.remove();
            const actions = container.querySelector(".chat-header-actions");
            if (actions) {
                const link = document.createElement("a");
                link.href = "ai.html";
                link.className = "chat-header-btn chat-fullscreen-link";
                link.setAttribute("aria-label", "Open AI assistant full screen");
                link.setAttribute("title", "Open full screen");
                link.innerHTML =
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>';
                actions.appendChild(link);
            }
            mount.appendChild(container);
        } else {
            document.body.appendChild(container);
        }
    }
    
    const BANNED_PROJECT_MAPPINGS = [
        ["Kaido / OpenWhisper Desktop Voice Agent Interface", "On-Device Intelligent Voice Assistant"],
        ["OpenWhisper Desktop Voice Agent Interface", "On-Device Intelligent Voice Assistant"],
        ["Kaido Toggle", "Toggle"],
        ["Kaido Brain Memory Engine", "Persistent Memory Engine"],
        ["Kaido Brain", "Persistent Memory Engine"],
        ["Kaido", "On-Device Intelligent Voice Assistant"],
        ["Club Management System / Club Hub / ClubHub", "Student Organization and Announcement Portal"],
        ["Club Management System", "Student Organization and Announcement Portal"],
        ["Club Hub", "Student Organization and Announcement Portal"],
        ["ClubHub", "Student Organization and Announcement Portal"],
        ["PortPing / Keep-Alive Sentinel", "Automated Cloud Database Keep-Alive System"],
        ["Keep-Alive Sentinel", "Automated Cloud Database Keep-Alive System"],
        ["PortPing", "Automated Cloud Database Keep-Alive System"],
        ["Port Ping", "Automated Cloud Database Keep-Alive System"],
        ["PrintHub / Print Portal / PrintPortal", "Campus Printing & Queue Management System"],
        ["Print Portal", "Campus Printing & Queue Management System"],
        ["PrintPortal", "Campus Printing & Queue Management System"],
        ["PrintHub", "Campus Printing & Queue Management System"],
        ["TechnoBytes Photobooth", "Web-Based Digital Photobooth and Photo Customization System"],
        ["TechnoBytes", "Web-Based Digital Photobooth and Photo Customization System"],
        ["TechnoPhotobooth", "Web-Based Digital Photobooth and Photo Customization System"],
        ["Cup Of Story", "Web-Based Ordering and Management System"],
        ["Cup of Story", "Web-Based Ordering and Management System"],
        ["CupOfStory", "Web-Based Ordering and Management System"],
        ["cupofstory", "Web-Based Ordering and Management System"],
        ["Cup Of Coffee", "Web-Based Ordering and Management System"],
        ["Cup of Coffee", "Web-Based Ordering and Management System"],
        ["CupOfCoffee", "Web-Based Ordering and Management System"],
        ["cupofcoffee", "Web-Based Ordering and Management System"],
        ["AI Document Tutoring & Quiz Platform (SamAI)", "AI Document Tutoring & Quiz Platform"],
        ["AI Integrated Gamified Programming Learning Platform (InfoWhiz)", "AI Integrated Gamified Programming Learning Platform"],
        ["SAM AI", "AI Document Tutoring & Quiz Platform"],
        ["Sam AI", "AI Document Tutoring & Quiz Platform"],
        ["SamAI", "AI Document Tutoring & Quiz Platform"],
        ["InfoWhiz", "AI Integrated Gamified Programming Learning Platform"],
        ["Info Whiz", "AI Integrated Gamified Programming Learning Platform"],
        ["OpenWhisper", "On-Device Intelligent Voice Assistant"],
        ["openwhisper", "On-Device Intelligent Voice Assistant"],
    ].sort((a, b) => b[0].length - a[0].length);

    function sanitizeOutgoingAndIncomingText(text) {
        let normalized = String(text || "");
        for (const [legacyName, exactTitle] of BANNED_PROJECT_MAPPINGS) {
            const pattern = legacyName
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
                .replace(/\//g, "\\s*\\/\\s*");
            normalized = normalized.replace(new RegExp(pattern, "gi"), exactTitle);
        }
        return normalized
            .replace(/\s*\([^)]*(?:Kaido|OpenWhisper|SamAI|Sam\\s*AI|InfoWhiz|Info\\s*Whiz|PortPing|Sentinel|Keep-Alive|PrintHub|Print\\s*Portal|ClubHub|Club\\s*Hub|Cup\\s*Of\\s*Story|cupofstory|Cup\\s*Of\\s*Coffee|cupofcoffee|TechnoBytes)[^)]*\)/gi, "")
            .replace(/\s*\(formerly[^)]*\)/gi, "")
            .replace(/\b7\s+testimonials?\b/gi, "6 testimonials")
            .replace(/\bseven\s+testimonials?\b/gi, "6 testimonials")
            .replace(/\ban\s+(?:software\s+)?engineers?\b/gi, (m) => m[0] === m[0].toUpperCase() ? "A developer" : "a developer")
            .replace(/\ban\s+developer\b/gi, "a developer")
            .replace(/\bsoftware\s+engineers?\b/gi, (m) => m[0] === m[0].toUpperCase() ? "Developer" : "developer")
            .replace(/\bengineers?\b/gi, (m) => m[0] === m[0].toUpperCase() ? "Developer" : "developer")
            .replace(/\bengineering\b/gi, (m) => m[0] === m[0].toUpperCase() ? "Development" : "development");
    }

    function parseMarkdown(text) {
        text = sanitizeOutgoingAndIncomingText(text);
        if (!text) return "";
        let raw = text.trim();
        raw = raw
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
        raw = raw.replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>");
        raw = raw.replace(/`([^`]+)`/g, "<code>$1</code>");
        raw = raw.replace(/^###?\s+(.*)$/gm, '<h5 class="chat-heading">$1</h5>');
        raw = raw.replace(/^##\s+(.*)$/gm, '<h4 class="chat-heading">$1</h4>');
        raw = raw.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        raw = raw.replace(/\*([^*]+)\*/g, "<em>$1</em>");
        raw = raw.replace(
            /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
            '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
        );
        const lines = raw.split("\n");
        let inList = false;
        let result = [];
        lines.forEach((line) => {
            const trimmed = line.trim();
            const listMatch = trimmed.match(/^[-•*+]\s+(.*)/);
            if (listMatch) {
                if (!inList) {
                    result.push('<ul class="chat-list">');
                    inList = true;
                }
                result.push(`<li>${listMatch[1]}</li>`);
            } else {
                if (inList) {
                    result.push("</ul>");
                    inList = false;
                }
                if (trimmed.length > 0) {
                    if (trimmed.startsWith("<h") || trimmed.startsWith("<pre") || trimmed.startsWith("<ul")) {
                        result.push(trimmed);
                    } else {
                        result.push(`<p>${trimmed}</p>`);
                    }
                }
            }
        });
        if (inList) {
            result.push("</ul>");
        }
        return result.join("");
    }
    function scrollToBottom() {
        const messagesArea = document.getElementById("chatMessages");
        if (messagesArea) {
            messagesArea.scrollTop = messagesArea.scrollHeight;
        }
    }
    let chatAudioCtx = null;
    function playChatbotReplySound() {
        try {
            if (typeof window !== "undefined") {
                if (window.isSoundMuted && window.isSoundMuted()) return;
                if (localStorage.getItem("portfolio_sound_muted") === "true") return;
            }
            if (!chatAudioCtx) {
                chatAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (chatAudioCtx.state === "suspended") {
                chatAudioCtx.resume();
            }
            const t = chatAudioCtx.currentTime;
            const osc1 = chatAudioCtx.createOscillator();
            const gain1 = chatAudioCtx.createGain();
            osc1.type = "sine";
            osc1.frequency.setValueAtTime(1050, t);
            gain1.gain.setValueAtTime(0.2, t);
            gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
            osc1.connect(gain1);
            gain1.connect(chatAudioCtx.destination);
            const osc2 = chatAudioCtx.createOscillator();
            const gain2 = chatAudioCtx.createGain();
            osc2.type = "sine";
            osc2.frequency.setValueAtTime(1400, t + 0.06);
            gain2.gain.setValueAtTime(0.25, t + 0.06);
            gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
            osc2.connect(gain2);
            gain2.connect(chatAudioCtx.destination);
            osc1.start(t);
            osc1.stop(t + 0.08);
            osc2.start(t + 0.06);
            osc2.stop(t + 0.16);
        } catch (e) {}
    }
    function showChatbotBadge() {
        const badge = document.getElementById("chatbotBadge");
        const windowEl = document.getElementById("chatbotWindow");
        if (badge && windowEl && !windowEl.classList.contains("open")) {
            badge.style.display = "flex";
        }
    }
    function clearChatbotBadge() {
        const badge = document.getElementById("chatbotBadge");
        if (badge) {
            badge.style.display = "none";
        }
    }
    function sanitizePortfolioLinks(text) {
        return String(text || "")
            .replace(/https?:\/\/(?:www\.)?(?:rebkhei|rebienald)\.vercel\.app/gi, "https://rebienald.me")
            .replace(/\b(?:www\.)?(?:rebkhei|rebienald)\.vercel\.app\b/gi, "rebienald.me")
            .replace(/https?:\/\/(?:www\.)?rebienald\.me/gi, "https://rebienald.me")
            .replace(/\b(?:www\.)?rebienald\.me\b/gi, "rebienald.me");
    }
    function appendMessage(sender, content) {
        const messagesArea = document.getElementById("chatMessages");
        if (!messagesArea) return;
        const msgDiv = document.createElement("div");
        msgDiv.className = `chat-msg ${sender}`;
        const bubbleDiv = document.createElement("div");
        bubbleDiv.className = "msg-bubble";
        if (sender === "user") {
            bubbleDiv.textContent = sanitizeOutgoingAndIncomingText(content);
        } else {
            bubbleDiv.innerHTML = parseMarkdown(sanitizePortfolioLinks(content));
            playChatbotReplySound();
            showChatbotBadge();
        }
        msgDiv.appendChild(bubbleDiv);
        messagesArea.appendChild(msgDiv);
        scrollToBottom();
    }
    function showTypingIndicator() {
        const messagesArea = document.getElementById("chatMessages");
        if (!messagesArea) return;
        const indicator = document.createElement("div");
        indicator.id = "chatTypingIndicator";
        indicator.className = "chat-msg bot";
        indicator.innerHTML = `
        <div class="typing-indicator">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        </div>
        `;
        messagesArea.appendChild(indicator);
        scrollToBottom();
    }
    function removeTypingIndicator() {
        const indicator = document.getElementById("chatTypingIndicator");
        if (indicator) indicator.remove();
    }
    const LOCAL_KNOWLEDGE = {
        best: `🏆 **Rebienald's Top Flagship Projects**:

1. **AI Integrated Gamified Programming Learning Platform** - AI-powered gamified learning platform. Won **Best in Capstone Development** & **Best in System Development** at STI College Bacoor.
2. **AI Document Tutoring & Quiz Platform** - Advanced AI study companion with custom **RAG pipeline**, multi-LLM orchestration (Gemini/Groq), and PHP 8 PSR-4 SQLite architecture.
3. **Web-Based Ordering and Management System** - Full-stack cafe ordering platform with dynamic cart state, responsive UI, and live ordering.`,
        samai: `🚀 **AI Document Tutoring & Quiz Platform** (Flagship AI System - July 2026):

A high-performance AI study companion and document tutor with full **RAG (Retrieval-Augmented Generation)**:
- 🧠 **Multi-LLM Orchestration**: Custom API wrappers for **Google Gemini & Groq** with key rotation and rate-limit failover.
- ⚡ **Production Architecture**: Strict **PHP 8 PSR-4 OOP** with embedded **SQLite FTS5 BM25 search** and PDF parsing.
- 🔒 *Note: Source code is private for security.*`,
        cupofstory: `☕ **Web-Based Ordering and Management System** (Full-Stack Cafe Ordering System):

- 🎨 **Modern Experience**: Responsive UI with semantic HTML5, CSS3 glassmorphism, and Vanilla JavaScript.
- 🛒 **Core Features**: Real-time cart state management, dynamic pricing, and modal-based order customization.
- 🌐 **Live Demo**: [Open Demo](https://cupofstory.hstn.me/)`,
        infowhiz: `👑 **AI Integrated Gamified Programming Learning Platform** (Award-Winning Flagship Project):

An AI-powered gamified learning platform for beginner programmers (Java, C#, PHP, JS):
- 🏆 **Double Award Winner**: **Best in Capstone Development** & **Best in System Development** at STI College Bacoor.
- 🎮 **Features**: Real-time coding games (CheeseWhiz, CodeDefuse), in-browser IDE sandbox, and interactive AI debugger.
- 🌐 **Live Demo**: [Open Demo](https://infowhiz.hstn.me/Pages/index)`,
        testimonials: `🌟 **Peer Testimonials & Endorsements** (100% 10/10 Rating across 6 Peers):

- **Charles**: *"Highly skilled back-end developer, reliable teammate... always delivers quality work on time."*
- **John**: *"Super smooth transaction, mabilis ang service, very transparent. Highly recommended!"*
- **Nuñez**: *"Very efficient that makes me strive to be efficient as well."*
- **Engr. Jay**: *"Contributes majority of the ideas."*
Reb consistently earns 10/10 marks for velocity, clear communication, and high-impact delivery.`,
        portping: `⚡ **Automated Cloud Database Keep-Alive System**:

An automated keep-alive system ensuring 24/7 cloud database availability:
- 📡 **Automation**: Scheduled **GitHub Actions** cron running a **Node.js** ping client against PostgreSQL/Supabase REST endpoints.
- 🛡️ **Zero Downtime**: Prevents Supabase cloud projects from auto-pausing during idle periods.
- 🔗 **Repository**: [View Source](https://rebienalddev.github.io/PortPing/)`,
        nasiobot: `🤖 **Automated Discord Subscription Gatekeeper and Member Management Bot for Nas.io Communities** (Discord Automation - July 2026):

An automated Discord membership verification and subscription enforcement bot for Nas.io communities:
- 🔗 **Subscription Sync**: **Zapier/Nas.io webhooks** automatically whitelist new subscribers and revoke access when a membership expires.
- ✅ **Commands**: \`/link\` email-based account verification, a paginated \`/members\` subscriber directory, and a bulk \`/prune-unsubscribed\` routine with permission safeguards.
- 🗄️ **Persistence**: **Node.js** + **discord.js v14** with **MongoDB** (Mongoose) storing subscriber-to-Discord identity mappings.
- 🔗 **Repository**: [View Source](https://github.com/rebienalddev/nasiobot)`,
        ipadpdf: `📄 **AI-Integrated Offline PDF Reader and Study Assistant for Low-Spec Devices** (Offline-First AI Tool - August 2026):

An offline-first PDF reading and study platform optimized for legacy, low-memory devices like first-generation iPads (iOS 5, 256MB RAM):
- 🖼️ **Low-Memory Rendering**: Flask, PyMuPDF, and Pillow with optimized grayscale JPEG rendering.
- 🧠 **Gemini AI**: Quiz generation (5–20 questions), document-based Q&A, deduplication, caching, and API key rotation/failover.
- 💾 **Storage & Sync**: SQLite library/quiz management, Supabase Storage synchronization, background rendering, GZIP compression, and AppCache offline support.
- 🌐 **Live App**: [Open Live App](https://ipad-pdf.onrender.com/)`,
        localllm: `🧠 **Local LLM- Powered Document-Aware Conversational AI Platform with GUI** (Privacy-First Local AI - June 2026):

A fully local, document-aware chat platform with a web GUI powered by self-hosted Ollama models:
- ⚡ **Streaming Chat**: Real-time Server-Sent Events with a 32K-token context window and Markdown rendering.
- 📎 **Document Ingestion**: Drag-and-drop PDF and code/text files with text extraction and attachment-aware prompting.
- 🗂️ **Multi-Session History**: SQLite-backed conversation storage with a sidebar to create, title, load, and delete chats.
- 🔒 **100% Offline**: No data leaves the user's machine, with graceful handling when Ollama is offline.`,
        portfolio: `🎨 **Rebienald's Portfolio Architecture**:

- ⚡ **Zero Framework Bloat**: Pure **Vanilla JS ES6+** and **CSS3 Design Tokens** with 60 FPS Canvas 2D graphics.
- 🧠 **Dual-Engine AI**: Multi-LLM failover (**Groq + Gemini**) with Supabase pgvector RAG and prompt sanitization.
- 🚀 **Serverless Infrastructure**: Hosted on **Vercel Serverless Functions** with automated GitHub CI/CD.`,
        printportal: `🖨️ **Campus Printing & Queue Management System** (Full-Stack Campus Utility - June 2026):

A web-based print job submission and queue management platform for campus print centers:
- 📄 **Smart PDF Analysis**: Multi-engine page counting (pdfinfo, qpdf, Ghostscript) and PHP GD pixel-sampling color detection (>3% threshold).
- 💰 **Dynamic Pricing**: Automated cost computation (₱3.00 B&W, ₱5.00 color per page × copies) with downloadable PNG receipts.
- 📋 **Live Queue & Admin**: 30-second auto-refreshing public queue, password-protected admin dashboard, and automated 7-day temp file cleanup.
- 🌐 **Live App**: [Open Demo](https://printportal.hstn.me/)`,
        technophotobooth: `📸 **Web-Based Digital Photobooth and Photo Customization System** (Event Photobooth - 2025–2026):

A browser-based photobooth built for campus events with live webcam capture and custom frame overlays:
- 🎥 **Live Capture**: JavaScript Canvas + getUserMedia with multi-camera switching, countdown capture, mirror toggle, and photo filters.
- 🖼️ **Customization**: Landscape/portrait frame overlays and slot-based multi-photo strip composition.
- 🖨️ **Queue & Email**: Node.js/Express backend archiving strips to a local PHOTOBITS database, Nodemailer Gmail delivery, and a staff print-queue dashboard (pending/printed/discarded).
- 🔗 **Live App**: [Open Demo](https://rebienalddev.github.io/BITS/)`,
        clubhub: `🏫 **Student Organization and Announcement Portal** (Role-Based Web Portal - April 2024):

A PHP-based student organization management and announcement platform:
- 🔐 **Role-Based Access**: Separate admin, student, and parent portals with session-based authentication and approval endpoints.
- 🛡️ **Security**: Password hashing, session regeneration, login-attempt throttling, prepared statements, and AJAX-powered deletion.
- 📢 **Features**: Audience-targeted announcements, event scheduling/tracking, parent feedback ticketing, and admin CRUD for users, events, and announcements.
- 🌐 **Live App**: [Open Demo](https://spi-announcement-hub.free.nf/)`,
        kaido: `🎙️ **On-Device Intelligent Voice Assistant** (Desktop Voice AI - July 2026):

A Linux desktop voice assistant and dictation interface built in Python:
- 🗣️ **Offline STT**: Faster-Whisper (Small English, CPU INT8) with VAD and vocabulary-biased prompting.
- 🖥️ **GTK3 UI**: Push-to-talk background daemon, FFmpeg audio capture, phonetic correction, Edge TTS playback, and subprocess orchestration.
- 🧠 **Agent Dispatch**: On-device LLM dispatch via FIFO and Agent API, D-Bus screen capture, and real-time token/context monitoring.
- 🔗 **Repository**: [View Source](https://github.com/Rebienald/Kaido)`,
        projects: `🗂️ **Rebienald's Complete Project Portfolio** (11 Projects):

1. **AI Integrated Gamified Programming Learning Platform** — award-winning gamified programming education (PHP 8, MySQL).
2. **AI Document Tutoring & Quiz Platform** — RAG-based AI study companion (PHP 8, SQLite FTS5, Gemini/Groq).
3. **Automated Cloud Database Keep-Alive System** — GitHub Actions + Node.js Supabase uptime sentinel.
4. **Campus Printing & Queue Management System** — PDF analysis, dynamic pricing, and live print queue (PHP 8, MySQL).
5. **Web-Based Digital Photobooth and Photo Customization System** — Canvas webcam photobooth (JavaScript, Node.js/Express).
6. **Web-Based Ordering and Management System** — 3-tier cafe ordering platform (PHP 8, PDO, MySQL).
7. **Student Organization and Announcement Portal** — role-based admin/student/parent portal (PHP, MySQLi).
8. **On-Device Intelligent Voice Assistant** — offline Linux voice dictation (Python, GTK3, Faster-Whisper).
9. **AI-Integrated Offline PDF Reader and Study Assistant** — low-spec offline PDF reader (Flask, PyMuPDF, Gemini).
10. **Local LLM-Powered Document-Aware Conversational AI Platform** — local Ollama chat with document ingestion (Flask, SQLite).
11. **Automated Discord Subscription Gatekeeper and Member Management Bot for Nas.io Communities** — Nas.io subscription enforcement Discord bot (Node.js, discord.js, MongoDB).

Ask me about any of these for its architecture and highlights!`,
    };
    function getSmartLocalAnswer(query) {
        if (!query) return null;
        const q = query.toLowerCase().trim();
        if (/^(hi|hello|hey|kamusta|musta|good day|greetings)[!., ]*$/i.test(q)) {
            return "Hello! \uD83D\uDC4B I am the official AI Portfolio Ambassador for **Carpio Rebienald Khei (Reb)**, a full-stack developer and IT student at Cavite State University.\n\nFeel free to ask about Reb's flagship projects, technical skills, or 6 peer testimonials!";
        }
        if (
            q.includes("all project") ||
            (q.includes("list") && q.includes("project")) ||
            q.includes("what projects") ||
            q.includes("your projects") ||
            q.includes("complete portfolio") ||
            q.includes("what have you built") ||
            q.includes("what did you build") ||
            q.includes("everything you built")
        ) {
            return LOCAL_KNOWLEDGE.projects;
        }
        if (
            q.includes("best") ||
            q.includes("top project") ||
            q.includes("flagship") ||
            q.includes("most challenging") ||
            q.includes("hardest")
        ) {
            return LOCAL_KNOWLEDGE.best;
        }
        if (
            q.includes("cup of story") ||
            q.includes("cupofstory") ||
            q.includes("cup of coffee") ||
            q.includes("coffee shop")
        ) {
            return LOCAL_KNOWLEDGE.cupofstory;
        }
        if (q.includes("samai") || (q.includes("sam") && q.includes("ai")) || q.includes("july 2026")) {
            return LOCAL_KNOWLEDGE.samai;
        }
        if (q.includes("infowhiz") || q.includes("info whiz") || q.includes("capstone")) {
            return LOCAL_KNOWLEDGE.infowhiz;
        }
        if (
            q.includes("nasiobot") ||
            q.includes("nasio bot") ||
            q.includes("nas.io bot") ||
            q.includes("nas io bot") ||
            q.includes("discord bot") ||
            q.includes("discord")
        ) {
            return LOCAL_KNOWLEDGE.nasiobot;
        }
        if (
            q.includes("portping") ||
            q.includes("port ping") ||
            q.includes("keep-alive") ||
            q.includes("sentinel")
        ) {
            return LOCAL_KNOWLEDGE.portping;
        }
        if (
            q.includes("ipad") ||
            q.includes("offline pdf") ||
            q.includes("pdf reader") ||
            q.includes("study assistant") ||
            q.includes("low-spec") ||
            q.includes("low spec")
        ) {
            return LOCAL_KNOWLEDGE.ipadpdf;
        }
        if (
            q.includes("ollama") ||
            q.includes("local llm") ||
            q.includes("local ai") ||
            q.includes("phiollama") ||
            q.includes("document-aware")
        ) {
            return LOCAL_KNOWLEDGE.localllm;
        }
        if (
            q.includes("printportal") ||
            q.includes("print portal") ||
            q.includes("printhub") ||
            q.includes("print") ||
            q.includes("queue") ||
            q.includes("receipt") ||
            q.includes("ghostscript")
        ) {
            return LOCAL_KNOWLEDGE.printportal;
        }
        if (
            q.includes("photobooth") ||
            q.includes("photo booth") ||
            q.includes("photobits") ||
            q.includes("bits booth") ||
            q.includes("technophotobooth")
        ) {
            return LOCAL_KNOWLEDGE.technophotobooth;
        }
        if (
            q.includes("clubhub") ||
            q.includes("club hub") ||
            q.includes("club management") ||
            q.includes("organization portal") ||
            q.includes("announcement")
        ) {
            return LOCAL_KNOWLEDGE.clubhub;
        }
        if (
            q.includes("kaido") ||
            q.includes("voice assistant") ||
            q.includes("voice dictation") ||
            q.includes("dictation") ||
            q.includes("faster-whisper") ||
            q.includes("whisper")
        ) {
            return LOCAL_KNOWLEDGE.kaido;
        }
        if (
            q.includes("portfolio tech stack") ||
            q.includes("how was this portfolio made") ||
            q.includes("how did you make this portfolio") ||
            q.includes("portfolio stack") ||
            q.includes("tech stack of this site") ||
            q.includes("how this site was built")
        ) {
            return LOCAL_KNOWLEDGE.portfolio;
        }
        if (
            q.includes("testimonial") ||
            q.includes("endorse") ||
            q.includes("feedback") ||
            q.includes("review") ||
            q.includes("jay") ||
            q.includes("charles") ||
            q.includes("john") ||
            q.includes("nuñez") ||
            q.includes("nicole") ||
            q.includes("eldrain")
        ) {
            return LOCAL_KNOWLEDGE.testimonials;
        }
        const projectCompilation = [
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
            }
        ];
        for (const item of projectCompilation) {
            if (item.keys.some((k) => q.includes(k))) {
                return item.info;
            }
        }
        if (q.includes("all projects") || q.includes("projectcompilation") || q.includes("project compilation") || q.includes("what projects")) {
            return "My projects include BatteryLimit, ClubHub, cupofcoffee, GamBot, InfoWhiz, iPadPDF, Kaido, PDF2Up, PhiOllama, Ping (PortPing), PrintPortal, SamAI, and this Portfolio. Ask me about any of them!";
        }
        return null;
    }
    const conversationHistory = [];
    function updateSuggestionChips(lastQuery, botReply) {
        const suggestionsContainer = document.querySelector(".chat-suggestions");
        if (!suggestionsContainer) return;
        const combined = ((lastQuery || "") + " " + (botReply || "")).toLowerCase();
        let chips = [];
        if (combined.includes("infowhiz") || combined.includes("cheesewiz") || combined.includes("codedefuse")) {
            chips = [
                {
                    label: "🎮 Learning Platform Games",
                    query: "Tell me about the interactive games in AI Integrated Gamified Programming Learning Platform.",
                },
                {
                    label: "🤖 AI Document Tutoring RAG Project",
                    query: "How does AI Document Tutoring & Quiz Platform work and what is its RAG pipeline?",
                },
                {
                    label: "📬 Contact Rebienald",
                    query: "How can I reach out to hire or collaborate with Rebienald?",
                },
            ];
        } else if (combined.includes("samai") || combined.includes("rag") || combined.includes("pdfchunker")) {
            chips = [
                {
                    label: "⚡ Multi-LLM Failover",
                    query: "How does AI Document Tutoring & Quiz Platform handle key rotation and rate limits?",
                },
                {
                    label: "🏆 Platform Awards",
                    query: "What awards did AI Integrated Gamified Programming Learning Platform win at STI College?",
                },
                {
                    label: "💼 Tech Skills Matrix",
                    query: "What backend and database technologies does Rebienald master?",
                },
            ];
        } else if (combined.includes("nasiobot") || combined.includes("discord")) {
            chips = [
                {
                    label: "🤖 Discord Bot Architecture",
                    query: "How does the Nas.io Discord subscription bot verify and manage members?",
                },
                {
                    label: "⚡ Keep-Alive Project",
                    query: "Tell me about the Automated Cloud Database Keep-Alive System.",
                },
                {
                    label: "📬 Hire Rebienald",
                    query: "How can I get in touch with Rebienald for an opportunity?",
                },
            ];
        } else if (combined.includes("portping") || combined.includes("sentinel") || combined.includes("supabase")) {
            chips = [
                {
                    label: "📜 Campus Printing System",
                    query: "How does Campus Printing & Queue Management System calculate prices and detect color?",
                },
                {
                    label: "🌟 Peer Testimonials",
                    query: "What do teammates and clients say about Rebienald?",
                },
                {
                    label: "📬 Hire Rebienald",
                    query: "How can I get in touch with Rebienald for an opportunity?",
                },
            ];
        } else if (
            combined.includes("printportal") ||
            combined.includes("pricing") ||
            combined.includes("ghostscript")
        ) {
            chips = [
                {
                    label: "📷 Digital Photobooth",
                    query: "What is Web-Based Digital Photobooth and Photo Customization System?",
                },
                {
                    label: "☕ Ordering System",
                    query: "Tell me about the Web-Based Ordering and Management System web app.",
                },
                {
                    label: "📬 Contact Info",
                    query: "What are Rebienald's contact details?",
                },
            ];
        } else if (
            combined.includes("cup") ||
            combined.includes("story") ||
            combined.includes("coffee") ||
            combined.includes("barista") ||
            combined.includes("cafe")
        ) {
            chips = [
                {
                    label: "☕ 3-Tier Workflow",
                    query: "How does the customer, barista, and owner workflow work in Web-Based Ordering and Management System?",
                },
                {
                    label: "🧾 Receipt Engine",
                    query: "How does Web-Based Ordering and Management System generate client receipts with HTML2Canvas?",
                },
                {
                    label: "🌐 Live Web App",
                    query: "What is the live URL of Web-Based Ordering and Management System and how is its database set up?",
                },
            ];
        } else if (
            combined.includes("ipad") ||
            combined.includes("offline pdf") ||
            combined.includes("pdf reader")
        ) {
            chips = [
                {
                    label: "🧠 Local LLM Platform",
                    query: "What is the Local LLM-Powered Document-Aware Conversational AI Platform?",
                },
                {
                    label: "⚡ Keep-Alive System",
                    query: "How does the Automated Cloud Database Keep-Alive System work?",
                },
                {
                    label: "📬 Hire Rebienald",
                    query: "How can I get in touch with Rebienald?",
                },
            ];
        } else if (
            combined.includes("ollama") ||
            combined.includes("local llm") ||
            combined.includes("localai")
        ) {
            chips = [
                {
                    label: "📄 Offline PDF Reader",
                    query: "What is the AI-Integrated Offline PDF Reader and Study Assistant?",
                },
                {
                    label: "🏆 Flagship Projects",
                    query: "What are Rebienald's top flagship projects?",
                },
                {
                    label: "📬 Hire Rebienald",
                    query: "How can I get in touch with Rebienald?",
                },
            ];
        } else {
            chips = [
                {
                    label: "🚀 Flagship Projects",
                    query: "What are Rebienald's top flagship projects?",
                },
                {
                    label: "💡 Core Skills",
                    query: "What are Rebienald's key technical skills and expertise?",
                },
                {
                    label: "📬 Hire / Contact",
                    query: "How can I get in touch to collaborate with Rebienald?",
                },
            ];
        }
        suggestionsContainer.innerHTML = chips
            .map((c) => `<button class="suggestion-chip" data-query="${c.query}">${c.label}</button>`)
            .join("");
        suggestionsContainer.style.display = "flex";
    }
    function trimConversationHistory() {
        if (conversationHistory.length > 16) {
            conversationHistory.splice(0, conversationHistory.length - 16);
        }
    }
    function replyFromLocalFallback(query) {
        const localFallback = getSmartLocalAnswer(query);
        if (localFallback) {
            const fallbackReply = sanitizeOutgoingAndIncomingText(localFallback);
            appendMessage("bot", fallbackReply);
            conversationHistory.push({ role: "assistant", content: fallbackReply });
            updateSuggestionChips(query, fallbackReply);
            return true;
        }
        appendMessage("bot", "I am having a brief moment connecting to the AI engine. Feel free to ask about Rebienald's projects, skills, or contact info!");
        return false;
    }
    async function handleSendMessage(messageText) {
        const input = document.getElementById("chatInput");
        const limit = chatLimit();
        const fromField = typeof messageText !== "string";
        const raw = (typeof messageText === "string" ? messageText : "") || (input ? input.value : "");
        if (!String(raw || "").trim()) return;
        if (!limit) return;
        const started = limit.beginSend(raw);
        if (!started.ok) {
            if (started.code === "empty") return;
            if (fromField && input && started.code !== "inflight") input.value = String(raw).trim().slice(0, 300);
            showChatLimit(started);
            return;
        }
        const query = started.text;
        if (input) input.value = "";
        const suggestions = document.querySelector(".chat-suggestions");
        if (suggestions) suggestions.style.display = "none";
        getMainChatGuard().start();
        appendMessage("user", query);
        conversationHistory.push({
            role: "user",
            content: query,
        });
        try {
            if (isPromptInjection(query)) {
                showTypingIndicator();
                await new Promise((resolve) => setTimeout(resolve, 400));
                removeTypingIndicator();
                const warning =
                    "I am designed exclusively to assist with questions regarding Carpio Rebienald Khei's portfolio, skills, projects, and background.";
                appendMessage("bot", warning);
                conversationHistory.push({
                    role: "assistant",
                    content: warning,
                });
                return;
            }
            const qLower = query.toLowerCase();
            const wantsAllProjects =
                qLower.includes("all project") ||
                (qLower.includes("list") && qLower.includes("project")) ||
                qLower.includes("what projects") ||
                qLower.includes("your projects") ||
                qLower.includes("complete portfolio") ||
                qLower.includes("what have you built") ||
                qLower.includes("what did you build") ||
                qLower.includes("everything you built");
            if (wantsAllProjects) {
                const fullProjects = sanitizeOutgoingAndIncomingText(LOCAL_KNOWLEDGE.projects);
                appendMessage("bot", fullProjects);
                conversationHistory.push({ role: "assistant", content: fullProjects });
                trimConversationHistory();
                updateSuggestionChips(query, fullProjects);
                return;
            }
            showTypingIndicator();
            const payload = {
                message: query,
                history: limit.sanitizeHistory(conversationHistory.slice(0, -1).slice(-8)),
            };
            const result = await limit.postChat(CHAT_BACKEND_URLS, payload);
            removeTypingIndicator();
            if (result.limited) {
                showChatLimit(result.denial);
                return;
            }
            if (result.ok) {
                const data = result.data || {};
                const botReply = sanitizeOutgoingAndIncomingText(data.response || "No response received.");
                appendMessage("bot", botReply);
                conversationHistory.push({
                    role: "assistant",
                    content: botReply,
                });
                trimConversationHistory();
                updateSuggestionChips(query, botReply);
            } else if (result.status === 400 || result.status === 413) {
                appendMessage("bot", result.error || "I couldn't send that message.");
            } else {
                replyFromLocalFallback(query);
            }
        } catch (err) {
            console.error("Chat API error:", err);
            removeTypingIndicator();
            replyFromLocalFallback(query);
        } finally {
            limit.endSend();
            getMainChatGuard().start();
            if (input && !input.disabled) input.focus();
        }
    }
    function toggleExpandChatbot(forceState) {
        const windowEl = document.getElementById("chatbotWindow");
        const expandBtn = document.getElementById("chatExpandBtn");
        if (!windowEl) return;
        const isCurrentlyExpanded = windowEl.classList.contains("expanded");
        const nextExpanded = typeof forceState === "boolean" ? forceState : !isCurrentlyExpanded;
        if (nextExpanded) {
            windowEl.classList.add("expanded");
            try {
                localStorage.setItem("reb_chatbot_expanded", "true");
            } catch (e) {}
            if (expandBtn) {
                expandBtn.setAttribute("title", "Restore normal size (or double-click header)");
                const maxIcon = expandBtn.querySelector(".icon-maximize");
                const minIcon = expandBtn.querySelector(".icon-minimize");
                if (maxIcon) maxIcon.style.display = "none";
                if (minIcon) minIcon.style.display = "block";
            }
        } else {
            windowEl.classList.remove("expanded");
            try {
                localStorage.setItem("reb_chatbot_expanded", "false");
            } catch (e) {}
            if (expandBtn) {
                expandBtn.setAttribute("title", "Enlarge window (or double-click header)");
                const maxIcon = expandBtn.querySelector(".icon-maximize");
                const minIcon = expandBtn.querySelector(".icon-minimize");
                if (maxIcon) maxIcon.style.display = "block";
                if (minIcon) minIcon.style.display = "none";
            }
        }
    }
    function attachEventListeners() {
        const isEmbed = !!document.getElementById("aiSectionMount");
        const trigger = document.getElementById("chatbotTrigger");
        const windowEl = document.getElementById("chatbotWindow");
        const closeBtn = document.getElementById("chatCloseBtn");
        const expandBtn = document.getElementById("chatExpandBtn");
        const headerEl = document.querySelector(".chat-header");
        const form = document.getElementById("chatInputForm");
        if (trigger && windowEl) {
            trigger.addEventListener("click", () => {
                const isOpen = windowEl.classList.contains("open");
                if (isOpen) {
                    windowEl.classList.remove("open");
                    trigger.classList.remove("active");
                } else {
                    windowEl.classList.add("open");
                    trigger.classList.add("active");
                    clearChatbotBadge();
                    document.getElementById("chatInput")?.focus();
                }
            });
        }
        if (closeBtn && windowEl && trigger) {
            closeBtn.addEventListener("click", () => {
                windowEl.classList.remove("open");
                trigger.classList.remove("active");
            });
        }
        if (expandBtn) {
            expandBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleExpandChatbot();
            });
        }
        if (headerEl && !isEmbed) {
            headerEl.addEventListener("dblclick", (e) => {
                if (e.target.closest("button")) return;
                if (window.innerWidth >= 600) {
                    toggleExpandChatbot();
                }
            });
        }
        document.addEventListener("keydown", (e) => {
            if (!isEmbed && e.key === "Escape" && windowEl && windowEl.classList.contains("open")) {
                windowEl.classList.remove("open");
                trigger?.classList.remove("active");
            }
        });
        try {
            if (!isEmbed && window.innerWidth >= 600 && localStorage.getItem("reb_chatbot_expanded") === "true") {
                toggleExpandChatbot(true);
            }
        } catch (e) {}
        if (form) {
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                handleSendMessage();
            });
            getMainChatGuard();
        }
        document.addEventListener("click", (e) => {
            if (e.target && e.target.classList.contains("suggestion-chip")) {
                const text = e.target.getAttribute("data-query");
                if (text) handleSendMessage(text);
            }
        });
    }
    window.openChatbotWithMessage = function (projectName, isPrivacyRestricted) {
        const tooltip = document.getElementById("techTooltip");
        if (tooltip) tooltip.classList.remove("visible");
        const windowEl = document.getElementById("chatbotWindow");
        const trigger = document.getElementById("chatbotTrigger");
        if (windowEl) {
            windowEl.classList.add("open");
            if (trigger) trigger.classList.add("active");
        }
        if (isPrivacyRestricted || projectName === "SamAI") {
            appendMessage("bot", LOCAL_KNOWLEDGE.samai);
            conversationHistory.push({
                role: "assistant",
                content: LOCAL_KNOWLEDGE.samai,
            });
            updateSuggestionChips("samai", LOCAL_KNOWLEDGE.samai);
        } else {
            const notice = `💻 **Desktop Required**: In order to view and experience **${projectName}**, you need to be on a PC or Desktop computer for full resolution and interactive capabilities.`;
            appendMessage("bot", notice);
            conversationHistory.push({
                role: "assistant",
                content: notice,
            });
        }
    };
    window.askPortfolioAI = async function (query, history = [], options = {}) {
        const limit = chatLimit();
        const cleanQuery = sanitizeOutgoingAndIncomingText(query).trim().slice(0, 300);
        if (!cleanQuery) return "Hey! Ask me anything about my projects or GitHub.";
        const alreadyGuarded = !!(options && options.alreadyGuarded);
        let started = null;
        if (!alreadyGuarded) {
            if (!limit) return "Still thinking about your last message. One moment.";
            started = limit.beginSend(cleanQuery);
            if (!started.ok) return started.message;
        }
        try {
            if (isPromptInjection(cleanQuery)) {
                return "Haha nice try, just ask me about my projects or GitHub.";
            }
            if (/^(hi|hello|hey|yo|sup|hiya|kamusta|musta|what'?s up|good (morning|afternoon|evening))[\s!?.]*$/i.test(cleanQuery)) {
                return "Hey! What's up? Ask me anything about my projects or GitHub.";
            }
            const localFirst = getSmartLocalAnswer(cleanQuery);
            if (localFirst) {
                return sanitizeOutgoingAndIncomingText(localFirst);
            }
            const payload = {
                message: limit.buildChibiMessage(cleanQuery),
                history: limit.sanitizeHistory(history),
            };
            const result = await limit.postChat(CHAT_BACKEND_URLS, payload);
            if (result.limited) return result.denial.message;
            if (result.ok) {
                const data = result.data || {};
                return sanitizeOutgoingAndIncomingText(data.response || "No response received.");
            }
            const localFallback = getSmartLocalAnswer(cleanQuery);
            if (localFallback) {
                return sanitizeOutgoingAndIncomingText(localFallback);
            }
            return "I'm having trouble connecting right now, but feel free to check out Rebienald's GitHub or projects!";
        } finally {
            if (started && started.ok) limit.endSend();
        }
    };
    function initChibiSpeechBubble() {
        const wrap = document.getElementById("githubChibiWrap");
        const bubble = document.getElementById("chibiSpeechBubble");
        const closeBtn = document.getElementById("chibiBubbleClose");
        const form = document.getElementById("chibiBubbleForm");
        const input = document.getElementById("chibiBubbleInput");
        const messagesEl = document.getElementById("chibiBubbleMessages");
        if (!wrap || !bubble || !form || !input || !messagesEl) return;
        if (form.dataset.chibiBound === "1") return;
        form.dataset.chibiBound = "1";

        const chibiHistory = [];
        const limit = chatLimit();
        const sendBtn = form.querySelector("button[type='submit']");
        const chibiGuard = limit
            ? limit.createUiGuard({
                  input: input,
                  button: sendBtn,
                  status: ensureRateStatus(form, "chibiRateStatus", "chibi-rate-status"),
              })
            : { start() {}, flash() {} };

        function setOpen(open) {
            wrap.classList.toggle("bubble-open", open);
            bubble.setAttribute("aria-hidden", open ? "false" : "true");
            if (open) {
                setTimeout(() => input.focus(), 120);
            }
        }

        function appendChibiMsg(sender, text) {
            const div = document.createElement("div");
            div.className = `chibi-msg ${sender === "user" ? "chibi-msg-user" : "chibi-msg-bot"}`;
            if (sender === "bot" && typeof parseMarkdown === "function") {
                div.innerHTML = parseMarkdown(text);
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
                if (started.code === "oversize") chibiGuard.flash(started.message);
                else chibiGuard.start();
                return;
            }
            const text = started.text;
            input.value = "";
            appendChibiMsg("user", text);
            chibiHistory.push({ role: "user", content: text });
            const typingEl = appendChibiMsg("bot", "...");
            chibiGuard.start();
            try {
                const reply = await window.askPortfolioAI(text, chibiHistory, { alreadyGuarded: true });
                typingEl.innerHTML = typeof parseMarkdown === "function" ? parseMarkdown(reply) : reply;
                chibiHistory.push({ role: "assistant", content: reply });
                if (chibiHistory.length > 10) {
                    chibiHistory.splice(0, chibiHistory.length - 10);
                }
                messagesEl.scrollTop = messagesEl.scrollHeight;
            } finally {
                limit.endSend();
                chibiGuard.start();
                if (!input.disabled) input.focus();
            }
        });
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            initChatbotDOM();
            attachEventListeners();
        });
    } else {
        initChatbotDOM();
        attachEventListeners();
    }
})();
