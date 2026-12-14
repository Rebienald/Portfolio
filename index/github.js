(() => {
    "use strict";

    const USER = "rebienalddev";
    const CACHE_KEY = "reb-github-stats-v2";
    const CACHE_TTL = 60 * 60 * 1000;
    const PROXY_URL = "/api/github";

    const els = {
        panel: document.querySelector(".github-panel"),
        repos: document.getElementById("ghRepos"),
        commits: document.getElementById("ghCommits"),
        contribs: document.getElementById("ghContribs"),
        status: document.getElementById("ghStatus"),
        heatmap: document.getElementById("ghHeatmap"),
        months: document.getElementById("ghMonths"),
        graph: document.querySelector(".github-graph"),
        graphRange: document.getElementById("ghGraphRange"),
        graphTotal: document.getElementById("ghGraphTotal"),
        latest: document.getElementById("ghLatest"),
        latestMessage: document.getElementById("ghLatestMessage"),
        latestRepo: document.getElementById("ghLatestRepo"),
        latestTime: document.getElementById("ghLatestTime"),
        latestLink: document.getElementById("ghLatestLink"),
    };

    if (!els.panel) return;

    const nf = new Intl.NumberFormat("en-US");
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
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

    function formatAbsoluteTime(iso) {
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return "";
        return date.toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    }

    function formatRelativeTime(iso) {
        const then = new Date(iso).getTime();
        if (!Number.isFinite(then)) return "";
        const diff = then - Date.now();
        const units = [
            ["year", 31536000000],
            ["month", 2592000000],
            ["week", 604800000],
            ["day", 86400000],
            ["hour", 3600000],
            ["minute", 60000],
        ];
        for (const [unit, ms] of units) {
            if (Math.abs(diff) >= ms) return rtf.format(Math.round(diff / ms), unit);
        }
        return "just now";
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

    function renderLatestCommit(commit) {
        if (!els.latest) return;
        if (!commit || !commit.message) {
            els.latest.hidden = true;
            return;
        }

        els.latest.hidden = false;
        if (els.latestMessage) {
            els.latestMessage.textContent = commit.message;
            els.latestMessage.title = commit.message;
        }
        if (els.latestRepo) {
            const sha = commit.sha ? commit.sha.slice(0, 7) : null;
            const ref = [commit.repo, sha].filter(Boolean).join(" \u00b7 ");
            els.latestRepo.textContent = commit.date && ref ? `${ref} \u00b7` : ref;
        }

        if (els.latestTime) {
            if (commit.date) {
                els.latestTime.dateTime = commit.date;
                const absolute = formatAbsoluteTime(commit.date);
                els.latestTime.textContent = `${formatRelativeTime(commit.date)} \u00b7 ${absolute}`;
                els.latestTime.title = absolute;
            } else {
                els.latestTime.textContent = "";
                els.latestTime.removeAttribute("datetime");
                els.latestTime.removeAttribute("title");
            }
        }

        if (els.latestLink) {
            els.latestLink.href = commit.url || `https://github.com/${USER}`;
        }
    }

    function render(data) {
        if (!data) return;

        const user = data.user || null;
        const contributions = data.contributions || null;

        countUp(els.repos, user ? user.public_repos : NaN);
        countUp(els.commits, typeof data.commits === "number" ? data.commits : NaN);
        countUp(els.contribs, contributions ? contributions.total && contributions.total.lastYear : NaN);

        renderLatestCommit(data.latestCommit);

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
            if (!parsed || !parsed.ts || !parsed.data) return null;
            if (Date.now() - parsed.ts > CACHE_TTL) return null;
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
        try {
            const proxied = await fetchJSON(PROXY_URL);
            if (proxied && (proxied.user || proxied.contributions || typeof proxied.commits === "number")) {
                return {
                    user: proxied.user || null,
                    commits: typeof proxied.commits === "number" ? proxied.commits : null,
                    latestCommit: proxied.latestCommit || null,
                    contributions: proxied.contributions || null,
                    partial: Boolean(proxied.partial),
                };
            }
        } catch (error) {
            /* proxy unavailable, fall back to direct GitHub API */
        }

        const [user, commits, contributions] = await Promise.allSettled([
            fetchJSON(`https://api.github.com/users/${USER}`, ghHeaders),
            fetchJSON(
                `https://api.github.com/search/commits?q=author:${USER}&sort=committer-date&order=desc&per_page=1`,
                ghHeaders,
            ),
            fetchJSON(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`),
        ]);

        if (user.status === "rejected" && commits.status === "rejected" && contributions.status === "rejected") {
            throw new Error("GitHub stats unavailable");
        }

        let latestCommit = null;
        if (commits.status === "fulfilled") {
            const item = Array.isArray(commits.value.items) ? commits.value.items[0] : null;
            const commitData = item && item.commit ? item.commit : null;
            if (item && commitData) {
                const rawMessage = String(commitData.message || "").split("\n")[0].trim();
                latestCommit = rawMessage
                    ? {
                          message: rawMessage,
                          date: (commitData.committer && commitData.committer.date) || (commitData.author && commitData.author.date) || null,
                          url: item.html_url || null,
                          repo: (item.repository && item.repository.full_name) || null,
                          sha: item.sha || null,
                      }
                    : null;
            }
        }

        return {
            user: user.status === "fulfilled" ? user.value : null,
            commits: commits.status === "fulfilled" ? commits.value.total_count : null,
            latestCommit,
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
