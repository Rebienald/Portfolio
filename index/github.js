(() => {
    "use strict";

    const USER = "rebienalddev";
    const CACHE_KEY = "reb-github-stats-v1";
    const CACHE_TTL = 6 * 60 * 60 * 1000;

    const els = {
        panel: document.querySelector(".github-panel"),
        repos: document.getElementById("ghRepos"),
        commits: document.getElementById("ghCommits"),
        contribs: document.getElementById("ghContribs"),
        since: document.getElementById("ghSince"),
        status: document.getElementById("ghStatus"),
        heatmap: document.getElementById("ghHeatmap"),
        months: document.getElementById("ghMonths"),
        graph: document.querySelector(".github-graph"),
        graphRange: document.getElementById("ghGraphRange"),
        graphTotal: document.getElementById("ghGraphTotal"),
    };

    if (!els.panel) return;

    const nf = new Intl.NumberFormat("en-US");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ghHeaders = { Accept: "application/vnd.github+json" };

    function parseDate(iso) {
        return new Date(`${iso}T00:00:00Z`);
    }

    function formatLongDate(iso) {
        return parseDate(iso).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
        });
    }

    function formatMonthYear(iso) {
        return new Date(iso).toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
        });
    }

    function setStatus(message, isError) {
        if (!els.status) return;
        els.status.textContent = message || "";
        els.status.classList.toggle("is-error", Boolean(isError));
        els.status.hidden = !message;
    }

    function countUp(el, value) {
        if (!el) return;
        if (!Number.isFinite(value)) {
            el.textContent = "\u2014";
            return;
        }
        const target = Math.max(0, Math.round(value));
        if (reduceMotion || target === 0) {
            el.textContent = nf.format(target);
            return;
        }
        const duration = 900;
        const start = performance.now();
        const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = nf.format(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    function renderHeatmap(days) {
        if (!els.heatmap || !Array.isArray(days) || days.length === 0) return;

        els.heatmap.innerHTML = "";
        if (els.months) els.months.innerHTML = "";

        const offset = parseDate(days[0].date).getUTCDay();
        const weeks = Math.ceil((offset + days.length) / 7);
        els.heatmap.style.gridTemplateColumns = `repeat(${weeks}, 11px)`;
        if (els.months) els.months.style.gridTemplateColumns = `repeat(${weeks}, 11px)`;

        const cells = document.createDocumentFragment();
        const monthLabels = document.createDocumentFragment();
        let lastMonth = -1;

        days.forEach((day, index) => {
            const slot = offset + index;
            const column = Math.floor(slot / 7) + 1;
            const row = (slot % 7) + 1;
            const count = Number(day.count) || 0;
            const level = Math.max(0, Math.min(4, Number(day.level) || 0));

            const cell = document.createElement("span");
            cell.className = `gh-cell level-${level}`;
            cell.style.gridColumn = String(column);
            cell.style.gridRow = String(row);
            cell.title = `${nf.format(count)} contribution${count === 1 ? "" : "s"} on ${formatLongDate(day.date)}`;
            cells.appendChild(cell);

            const date = parseDate(day.date);
            const month = date.getUTCMonth();
            if (month !== lastMonth) {
                lastMonth = month;
                const label = document.createElement("span");
                label.style.gridColumn = String(column);
                label.textContent = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
                monthLabels.appendChild(label);
            }
        });

        els.heatmap.appendChild(cells);
        if (els.months) els.months.appendChild(monthLabels);

        const total = days.reduce((sum, day) => sum + (Number(day.count) || 0), 0);
        const first = formatLongDate(days[0].date);
        const last = formatLongDate(days[days.length - 1].date);
        els.heatmap.setAttribute(
            "aria-label",
            `GitHub contribution heatmap from ${first} to ${last}, ${nf.format(total)} contributions`,
        );

        if (els.graphRange) {
            els.graphRange.textContent = `${formatMonthYear(days[0].date)} \u2013 ${formatMonthYear(days[days.length - 1].date)}`;
        }
        if (els.graphTotal) {
            els.graphTotal.textContent = `${nf.format(total)} contributions`;
        }
    }

    function render(data) {
        if (!data) return;

        const user = data.user || null;
        const contributions = data.contributions || null;

        countUp(els.repos, user ? user.public_repos : NaN);
        countUp(els.commits, typeof data.commits === "number" ? data.commits : NaN);
        countUp(els.contribs, contributions ? contributions.total && contributions.total.lastYear : NaN);

        if (els.since) {
            if (user && user.created_at) {
                els.since.textContent = formatMonthYear(user.created_at);
                els.since.title = `GitHub member since ${formatLongDate(user.created_at.slice(0, 10))}`;
            } else {
                els.since.textContent = "\u2014";
                els.since.removeAttribute("title");
            }
        }

        if (contributions && Array.isArray(contributions.contributions)) {
            renderHeatmap(contributions.contributions);
            if (els.graph) els.graph.classList.remove("is-empty");
        } else if (els.graph) {
            els.graph.classList.add("is-empty");
        }

        els.panel.classList.remove("is-loading");
    }

    function readCache() {
        try {
            const raw = window.localStorage.getItem(CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.ts) return null;
            return parsed;
        } catch (error) {
            return null;
        }
    }

    function writeCache(data) {
        try {
            window.localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
        } catch (error) {
            /* storage unavailable */
        }
    }

    async function fetchJSON(url, headers) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        try {
            const response = await fetch(url, {
                headers,
                signal: controller.signal,
                cache: "no-store",
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } finally {
            clearTimeout(timer);
        }
    }

    async function fetchAll() {
        const [user, commits, contributions] = await Promise.allSettled([
            fetchJSON(`https://api.github.com/users/${USER}`, ghHeaders),
            fetchJSON(`https://api.github.com/search/commits?q=author:${USER}&per_page=1`, ghHeaders),
            fetchJSON(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`),
        ]);

        if (user.status === "rejected" && commits.status === "rejected" && contributions.status === "rejected") {
            throw new Error("GitHub stats unavailable");
        }

        return {
            user: user.status === "fulfilled" ? user.value : null,
            commits: commits.status === "fulfilled" ? commits.value.total_count : null,
            contributions: contributions.status === "fulfilled" ? contributions.value : null,
            partial: [user, commits, contributions].some((result) => result.status === "rejected"),
        };
    }

    async function load() {
        const cached = readCache();
        if (cached && cached.data) {
            render(cached.data);
        } else {
            els.panel.classList.add("is-loading");
        }

        try {
            const data = await fetchAll();
            render(data);
            writeCache(data);
            setStatus(
                data.partial ? "Live from GitHub \u00b7 some stats are temporarily unavailable." : "",
                data.partial,
            );
        } catch (error) {
            els.panel.classList.remove("is-loading");
            if (cached && cached.data) {
                setStatus("Showing saved GitHub data \u2014 live refresh unavailable.", true);
            } else {
                setStatus("Live GitHub data is temporarily unavailable \u2014 open the profile for details.", true);
            }
        }
    }

    load();
})();
