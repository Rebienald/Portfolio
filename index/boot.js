(function () {
    "use strict";

    var root = document.documentElement;
    var boot = document.getElementById("rebBoot");
    if (!boot || root.getAttribute("data-boot") !== "play") return;

    var log = document.getElementById("rebBootLog");
    var bar = document.getElementById("rebBootBar");
    var pctEl = document.getElementById("rebBootPct");

    var lines = [
        { html: '<span class="cmd">$</span> <span>./reb.dev --boot</span>', pct: 8 },
        { html: '<span class="ok">[ ok ]</span> <span>mounting interface</span>', pct: 32 },
        { html: '<span class="ok">[ ok ]</span> <span>indexing projects</span>', pct: 54 },
        { html: '<span class="ok">[ ok ]</span> <span>linking github</span>', pct: 74 },
        { html: '<span class="ok">[ ok ]</span> <span>starting assistant</span>', pct: 91 },
        { html: '<span class="ok">[ ok ]</span> <span>ready — welcome.</span>', pct: 100 }
    ];

    var MIN_VISIBLE = 2000;
    var MAX_VISIBLE = 3200;
    var STEP_DELAY = 320;
    var startTime = performance.now();
    var finished = false;
    var stepsDone = false;
    var cleared = false;
    var pageLoaded = document.readyState === "complete";

    function setPct(p) {
        if (bar) bar.style.width = p + "%";
        if (pctEl) pctEl.textContent = (p < 100 ? "0" : "") + p + "%";
    }

    function addLine(i) {
        if (!log) return;
        var line = document.createElement("div");
        line.className = "reb-boot-line";
        line.innerHTML = lines[i].html;
        if (i === lines.length - 1) {
            var caret = document.createElement("span");
            caret.className = "reb-boot-caret";
            caret.setAttribute("aria-hidden", "true");
            line.appendChild(caret);
        }
        log.appendChild(line);
        setPct(lines[i].pct);
    }

    var MASK_SUPPORTED =
        !!(window.CSS &&
            CSS.supports &&
            (CSS.supports("mask-image", "linear-gradient(#000, #000)") ||
                CSS.supports("-webkit-mask-image", "linear-gradient(#000, #000)")));

    function clearBoot() {
        if (cleared) return;
        cleared = true;
        if (boot.parentNode) boot.parentNode.removeChild(boot);
        root.removeAttribute("data-boot");
    }

    function finishFade() {
        boot.classList.add("is-done");
        window.setTimeout(clearBoot, 700);
    }

    function openCircle() {
        if (!MASK_SUPPORTED) {
            finishFade();
            return;
        }
        boot.classList.add("is-opening");

        var w = window.innerWidth;
        var h = window.innerHeight;
        var maxRadius = Math.sqrt(w * w + h * h) / 2 + 60;
        var duration = 800;
        var startedAt = null;
        var safety = window.setTimeout(finishFade, 220 + duration + 700);

        function ease(t) {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function frame(now) {
            if (startedAt === null) startedAt = now;
            var progress = Math.min((now - startedAt) / duration, 1);
            var radius = ease(progress) * maxRadius;
            var mask =
                "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0px, rgba(0,0,0,0) " +
                radius +
                "px, #000 " +
                (radius + 32) +
                "px)";
            boot.style.webkitMaskImage = mask;
            boot.style.maskImage = mask;
            boot.style.maskMode = "alpha";
            boot.style.webkitMaskMode = "alpha";
            if (progress < 1) {
                window.requestAnimationFrame(frame);
            } else {
                window.clearTimeout(safety);
                clearBoot();
            }
        }

        window.setTimeout(function () {
            window.requestAnimationFrame(frame);
        }, 220);
    }

    function finish() {
        if (finished) return;
        finished = true;
        try {
            sessionStorage.setItem("rebBootDone", "1");
        } catch (e) {}
        root.classList.remove("reb-booting");
        openCircle();
    }

    function tryFinish() {
        if (finished || !stepsDone) return;
        var elapsed = performance.now() - startTime;
        if (elapsed < MIN_VISIBLE) {
            window.setTimeout(tryFinish, MIN_VISIBLE - elapsed);
            return;
        }
        if (!pageLoaded) return;
        finish();
    }

    if (!pageLoaded) {
        window.addEventListener(
            "load",
            function () {
                pageLoaded = true;
                tryFinish();
            },
            { once: true }
        );
    }

    window.setTimeout(function () {
        stepsDone = true;
        pageLoaded = true;
        finish();
    }, MAX_VISIBLE);

    var index = 0;
    (function next() {
        addLine(index);
        index += 1;
        if (index < lines.length) {
            window.setTimeout(next, STEP_DELAY);
        } else {
            stepsDone = true;
            tryFinish();
        }
    })();
})();
