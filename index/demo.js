(function initPortfolioDemo() {
    const startBtn = document.getElementById("tryMeDemoBtn");
    if (!startBtn) return;

    let isRunning = false;
    let demoTimer = null;
    let cursorEl = null;
    let tooltipEl = null;
    let stopBtn = null;
    let currentEl = null;
    let rafPending = false;
    let trackRaf = null;

    const isDesktop = () => window.innerWidth > 768;

    function stopTracking() {
        if (trackRaf) cancelAnimationFrame(trackRaf);
        trackRaf = null;
    }

    function startTracking(el) {
        stopTracking();
        if (!isDesktop() || !cursorEl || !tooltipEl) return;
        cursorEl.classList.add("no-glide");
        tooltipEl.classList.add("no-glide");
        const loop = () => {
            if (!isRunning || currentEl !== el) return;
            positionElements(el);
            trackRaf = requestAnimationFrame(loop);
        };
        trackRaf = requestAnimationFrame(loop);
    }

    function clearNoGlide() {
        if (cursorEl) cursorEl.classList.remove("no-glide");
        if (tooltipEl) tooltipEl.classList.remove("no-glide");
    }

    const steps = [
        {
            selector: "#about .btn-primary",
            title: "Email Me",
            text: "Want to reach out? Click here to send me an email.",
            duration: 3000,
        },
        {
            selector: "#downloadCvBtn",
            title: "Download CV",
            text: "Click here to download my latest CV.",
            duration: 3000,
        },
        {
            selector: "#github .github-panel",
            title: "GitHub Activity",
            text: "Live repositories, commits, and contributions pulled straight from my GitHub profile.",
            duration: 3600,
        },
        {
            selector: "#work .project-card",
            title: "Projects",
            text: "Click any project card to explore my web, mobile, Windows, and Discord bot projects.",
            duration: 3600,
        },
        {
            selector: "#expertise .tech-float-card, #expertise .skill-logo-btn",
            title: "Expertise",
            text: "Hover or tap any tech logo to see the tools and languages I use.",
            duration: 3400,
        },
        {
            selector: "#education .stage-year.current",
            fallbackSelector: "#education",
            title: "Education",
            text: "My academic journey and leadership roles from high school to Cavite State University.",
            duration: 3400,
        },
        {
            selector: "#certifications .section-header",
            fallbackSelector: "#certifications",
            title: "Certificates",
            text: "Verified programming certifications from FreeCodeCamp, HackerRank, and more.",
            duration: 3400,
        },
        {
            selector: "#openGuestbookModalBtn",
            title: "Feedback",
            text: "Click this button to leave a message or feedback in the guestbook!",
            duration: 3400,
        },
        {
            selector: ".nav-ai-link",
            mobileSelector: "#ask-ai input, #ask-ai textarea",
            fallbackSelector: "#ask-ai",
            title: "AI Assistant",
            text: "Want to ask anything about my portfolio? Try the built-in AI Assistant!",
            duration: 3400,
        },
        {
            selector: ".nav-linkedin-link",
            title: "LinkedIn",
            text: "Let's connect on LinkedIn for updates and professional opportunities.",
            duration: 3200,
            desktopOnly: true,
            noScroll: true,
        },
    ];

    function onViewportChange() {
        if (!isRunning || !currentEl || rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
            rafPending = false;
            if (isRunning && currentEl) positionElements(currentEl);
        });
    }

    function cleanup() {
        isRunning = false;
        currentEl = null;
        stopTracking();
        if (demoTimer) clearTimeout(demoTimer);
        if (cursorEl) cursorEl.remove();
        if (tooltipEl) tooltipEl.remove();
        if (stopBtn) stopBtn.remove();
        cursorEl = null;
        tooltipEl = null;
        stopBtn = null;
        document.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("resize", onViewportChange);
        window.removeEventListener("scroll", onViewportChange, { passive: true });
    }

    function onKeyDown(e) {
        if (e.key === "Escape") cleanup();
    }

    function getVisibleElement(step) {
        const primarySelector = window.innerWidth <= 768 && step.mobileSelector ? step.mobileSelector : step.selector;
        const candidates = document.querySelectorAll(primarySelector);
        for (const candidate of candidates) {
            const rect = candidate.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) return candidate;
        }
        if (step.fallbackSelector) {
            const fallbacks = document.querySelectorAll(step.fallbackSelector);
            for (const fb of fallbacks) {
                const rect = fb.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) return fb;
            }
        }
        return null;
    }

    function positionElements(el) {
        if (!el || !cursorEl || !tooltipEl) return;
        const rect = el.getBoundingClientRect();
        const targetX = Math.min(Math.max(rect.left + rect.width / 2, 16), window.innerWidth - 16);
        const targetY = Math.min(Math.max(rect.top + Math.min(rect.height / 2, 140), 16), window.innerHeight - 16);

        cursorEl.style.left = targetX + "px";
        cursorEl.style.top = targetY + "px";

        const tooltipW = Math.min(280, window.innerWidth - 32);
        let tipX = targetX + 18;
        if (tipX + tooltipW > window.innerWidth - 16) {
            tipX = Math.max(16, targetX - tooltipW - 18);
        }
        let tipY = targetY + 18;
        if (tipY + 120 > window.innerHeight - 16) {
            tipY = Math.max(16, targetY - 120);
        }

        tooltipEl.style.left = tipX + "px";
        tooltipEl.style.top = tipY + "px";
    }

    function runStep(index) {
        if (!isRunning) return;
        if (index >= steps.length) {
            cleanup();
            return;
        }

        const step = steps[index];
        if (step.desktopOnly && !isDesktop()) {
            runStep(index + 1);
            return;
        }
        const el = getVisibleElement(step);
        if (!el) {
            runStep(index + 1);
            return;
        }
        stopTracking();
        clearNoGlide();
        currentEl = el;

        if (el.id === "ask-ai" || !step.noScroll) {
            if (!el.classList.contains("nav-ai-link")) {
                el.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }

        tooltipEl.innerHTML = `<div class="demo-tooltip-title">${step.title}</div><div>${step.text}</div>`;

        setTimeout(() => {
            if (!isRunning) return;
            positionElements(el);
            cursorEl.classList.add("clicking");
            setTimeout(() => cursorEl && cursorEl.classList.remove("clicking"), 220);
        }, 700);

        if (isDesktop()) {
            setTimeout(() => {
                if (isRunning && currentEl === el) startTracking(el);
            }, 1500);
        }

        demoTimer = setTimeout(() => runStep(index + 1), step.duration);
    }

    startBtn.addEventListener("click", () => {
        if (isRunning) {
            cleanup();
            return;
        }
        isRunning = true;

        cursorEl = document.createElement("div");
        cursorEl.className = "demo-cursor";
        cursorEl.style.left = "50%";
        cursorEl.style.top = "50%";

        tooltipEl = document.createElement("div");
        tooltipEl.className = "demo-tooltip";
        tooltipEl.style.left = "50%";
        tooltipEl.style.top = "55%";

        stopBtn = document.createElement("button");
        stopBtn.className = "demo-stop-btn";
        stopBtn.textContent = "Stop Demo (Esc)";
        stopBtn.addEventListener("click", cleanup);

        document.body.appendChild(cursorEl);
        document.body.appendChild(tooltipEl);
        document.body.appendChild(stopBtn);
        document.addEventListener("keydown", onKeyDown);
        window.addEventListener("resize", onViewportChange);
        window.addEventListener("scroll", onViewportChange, { passive: true });

        runStep(0);
    });
})();
