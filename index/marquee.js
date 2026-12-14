var globalMarqueeDragTimestamp = 0;

let globalMarqueePointerStartX = 0;

let globalMarqueePointerStartY = 0;

let globalMarqueeIsPointerDown = false;

window.addEventListener(
    "mousedown",
    (e) => {
        if (e.target.closest(".projects-marquee, .certs-marquee, .project-card, .cert-card")) {
            globalMarqueeIsPointerDown = true;
            globalMarqueePointerStartX = e.clientX;
            globalMarqueePointerStartY = e.clientY;
        }
    },
    true
);

window.addEventListener(
    "mousemove",
    (e) => {
        if (globalMarqueeIsPointerDown) {
            const dist = Math.hypot(e.clientX - globalMarqueePointerStartX, e.clientY - globalMarqueePointerStartY);
            if (dist > 4) {
                globalMarqueeDragTimestamp = Date.now();
            }
        }
    },
    true
);

window.addEventListener(
    "mouseup",
    (e) => {
        if (globalMarqueeIsPointerDown) {
            const dist = Math.hypot(e.clientX - globalMarqueePointerStartX, e.clientY - globalMarqueePointerStartY);
            if (dist > 4) {
                globalMarqueeDragTimestamp = Date.now();
            }
            globalMarqueeIsPointerDown = false;
        }
    },
    true
);

window.addEventListener(
    "touchstart",
    (e) => {
        if (
            e.touches &&
            e.touches.length > 0 &&
            e.target.closest(".projects-marquee, .certs-marquee, .project-card, .cert-card")
        ) {
            globalMarqueeIsPointerDown = true;
            globalMarqueePointerStartX = e.touches[0].clientX;
            globalMarqueePointerStartY = e.touches[0].clientY;
        }
    },
    {
        passive: true,
        capture: true,
    }
);

window.addEventListener(
    "touchmove",
    (e) => {
        if (globalMarqueeIsPointerDown && e.touches && e.touches.length > 0) {
            const dist = Math.hypot(
                e.touches[0].clientX - globalMarqueePointerStartX,
                e.touches[0].clientY - globalMarqueePointerStartY
            );
            if (dist > 4) {
                globalMarqueeDragTimestamp = Date.now();
            }
        }
    },
    {
        passive: true,
        capture: true,
    }
);

window.addEventListener(
    "touchend",
    (e) => {
        if (globalMarqueeIsPointerDown) {
            if (e.changedTouches && e.changedTouches.length > 0) {
                const dist = Math.hypot(
                    e.changedTouches[0].clientX - globalMarqueePointerStartX,
                    e.changedTouches[0].clientY - globalMarqueePointerStartY
                );
                if (dist > 4) {
                    globalMarqueeDragTimestamp = Date.now();
                }
            }
            globalMarqueeIsPointerDown = false;
        }
    },
    {
        passive: true,
        capture: true,
    }
);

document.addEventListener("DOMContentLoaded", () => {
    const marquees = document.querySelectorAll(".certs-marquee");
    marquees.forEach((marquee) => {
        const track = marquee.querySelector(".projects-marquee-track, .certs-marquee-track");
        if (!track) return;
        const group = track.querySelector(".projects-marquee-group, .certs-marquee-group");
        if (!group) return;
        const clone = group.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
        clone.querySelectorAll(".reveal").forEach((el) => el.classList.remove("reveal"));
        track.appendChild(clone);
        const isLTR = marquee.classList.contains("certs-marquee-ltr");
        const speed = marquee.classList.contains("certs-marquee") ? 0.5 : 0.8;
        let scrollPos = isLTR ? group.offsetWidth : 0;
        marquee.scrollLeft = scrollPos;
        let isInteracting = false;
        let resumeTimeout = null;
        let isMouseDown = false;
        let dragStartX = 0;
        let scrollStart = 0;
        let hasDragged = false;
        let isHovered = false;
        let lastX = 0;
        let lastTime = 0;
        let velocity = 0;
        let inertiaFrame = null;
        function wrapScroll() {
            const maxScroll = group.offsetWidth;
            if (maxScroll > 0) {
                if (marquee.scrollLeft >= maxScroll) {
                    marquee.scrollLeft -= maxScroll;
                } else if (marquee.scrollLeft <= 0) {
                    marquee.scrollLeft += maxScroll;
                }
            }
            scrollPos = marquee.scrollLeft;
        }
        function step() {
            if (!isInteracting && !isMouseDown) {
                const maxScroll = group.offsetWidth;
                if (isLTR) {
                    scrollPos -= speed;
                    if (scrollPos <= 0) scrollPos = maxScroll;
                } else {
                    scrollPos += speed;
                    if (scrollPos >= maxScroll) scrollPos = 0;
                }
                marquee.scrollLeft = scrollPos;
            }
            requestAnimationFrame(step);
        }
        let lastMarqueeScroll = marquee.scrollLeft;
        marquee.addEventListener(
            "scroll",
            () => {
                if ((isInteracting || isMouseDown) && Math.abs(marquee.scrollLeft - lastMarqueeScroll) > 40) {
                    lastMarqueeScroll = marquee.scrollLeft;
                    playSelectionTickSound();
                }
            },
            {
                passive: true,
            }
        );
        function setupScrollFadeCards() {
            const projectCards = document.querySelectorAll(".project-card");
            if (!projectCards.length) return;
            const updateVisibleCards = () => {
                const marqueeRect = marquee.getBoundingClientRect();
                if (!marqueeRect.width) return;
                const focusCenter = marqueeRect.left + marqueeRect.width / 2;
                const focusThreshold = Math.max(180, marqueeRect.width * 0.22);
                let focusedCard = null;
                let closestDistance = Number.POSITIVE_INFINITY;
                projectCards.forEach((card) => {
                    const rect = card.getBoundingClientRect();
                    const cardCenter = rect.left + rect.width / 2;
                    const distance = Math.abs(cardCenter - focusCenter);
                    const isVisible = rect.right > marqueeRect.left && rect.left < marqueeRect.right;
                    if (isVisible && distance < closestDistance) {
                        closestDistance = distance;
                        focusedCard = card;
                    }
                });
                projectCards.forEach((card) => {
                    const rect = card.getBoundingClientRect();
                    const cardCenter = rect.left + rect.width / 2;
                    const distance = Math.abs(cardCenter - focusCenter);
                    const isVisible = rect.right > marqueeRect.left && rect.left < marqueeRect.right;
                    const isFocused = focusedCard === card && distance <= focusThreshold;
                    card.classList.toggle("focused", isFocused);
                    card.classList.toggle("visible", isVisible && !isFocused);
                    card.classList.toggle("leaving", !isVisible);
                });
            };
            updateVisibleCards();
            marquee.addEventListener("scroll", updateVisibleCards, {
                passive: true,
            });
            window.addEventListener("scroll", updateVisibleCards, {
                passive: true,
            });
            window.addEventListener("resize", updateVisibleCards);
        }
        requestAnimationFrame(step);
        setupScrollFadeCards();
        function stopInertia() {
            if (inertiaFrame) {
                cancelAnimationFrame(inertiaFrame);
                inertiaFrame = null;
            }
        }
        function startInertia() {
            stopInertia();
            if (Math.abs(velocity) < 0.1) {
                scheduleResumeAutoScroll();
                return;
            }
            let v = velocity;
            if (v > 75) v = 75;
            if (v < -75) v = -75;
            let lastFrameTime = performance.now();
            function stepInertia() {
                if (Math.abs(v) > 0.15 && !isMouseDown) {
                    const now = performance.now();
                    const deltaFactor = Math.min((now - lastFrameTime) / 16.67, 2);
                    lastFrameTime = now;
                    marquee.scrollLeft -= v * deltaFactor;
                    wrapScroll();
                    v *= 0.955;
                    inertiaFrame = requestAnimationFrame(stepInertia);
                } else {
                    stopInertia();
                    scheduleResumeAutoScroll();
                }
            }
            inertiaFrame = requestAnimationFrame(stepInertia);
        }
        function scheduleResumeAutoScroll() {
            if (resumeTimeout) clearTimeout(resumeTimeout);
            resumeTimeout = setTimeout(() => {
                if (!isHovered && !isMouseDown && !inertiaFrame) {
                    isInteracting = false;
                }
            }, 1200);
        }
        marquee.addEventListener("mouseenter", () => {
            isHovered = true;
            isInteracting = true;
            if (resumeTimeout) clearTimeout(resumeTimeout);
        });
        marquee.addEventListener("mouseleave", () => {
            isHovered = false;
            if (isMouseDown) return;
            scheduleResumeAutoScroll();
        });
        let touchStartX = 0;
        let touchStartY = 0;
        marquee.addEventListener("mousedown", (e) => {
            if (e.button !== 0) return;
            stopInertia();
            isMouseDown = true;
            hasDragged = false;
            dragStartX = e.pageX - marquee.offsetLeft;
            scrollStart = marquee.scrollLeft;
            lastX = e.pageX;
            lastTime = performance.now();
            velocity = 0;
            isInteracting = true;
            if (resumeTimeout) clearTimeout(resumeTimeout);
            marquee.style.cursor = "grabbing";
        });
        window.addEventListener(
            "mousemove",
            (e) => {
                if (!isMouseDown) return;
                const x = e.pageX - marquee.offsetLeft;
                const walk = x - dragStartX;
                if (Math.abs(walk) > 6) hasDragged = true;
                marquee.scrollLeft = scrollStart - walk;
                wrapScroll();
                const now = performance.now();
                const dt = now - lastTime;
                if (dt > 0) {
                    const dx = e.pageX - lastX;
                    const frameV = (dx / dt) * 16.67;
                    velocity = velocity * 0.4 + frameV * 0.6;
                }
                lastX = e.pageX;
                lastTime = now;
            },
            true
        );
        window.addEventListener("mouseup", () => {
            if (!isMouseDown) return;
            isMouseDown = false;
            marquee.style.cursor = "grab";
            startInertia();
        });
        marquee.addEventListener(
            "click",
            (e) => {
                if (hasDragged) {
                    e.preventDefault();
                    e.stopPropagation();
                    hasDragged = false;
                    return false;
                }
            },
            true
        );
        marquee.addEventListener(
            "touchstart",
            (e) => {
                stopInertia();
                isInteracting = true;
                hasDragged = false;
                if (resumeTimeout) clearTimeout(resumeTimeout);
                lastX = e.touches[0].clientX;
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                lastTime = performance.now();
                velocity = 0;
            },
            {
                passive: true,
            }
        );
        marquee.addEventListener(
            "touchmove",
            (e) => {
                isInteracting = true;
                if (resumeTimeout) clearTimeout(resumeTimeout);
                const currentTouchX = e.touches[0].clientX;
                const currentTouchY = e.touches[0].clientY;
                if (Math.abs(currentTouchX - touchStartX) > 6 || Math.abs(currentTouchY - touchStartY) > 6) {
                    hasDragged = true;
                }
                const now = performance.now();
                const dt = now - lastTime;
                if (dt > 0) {
                    const dx = currentTouchX - lastX;
                    const frameV = (dx / dt) * 16.67;
                    velocity = velocity * 0.3 + frameV * 0.7;
                }
                lastX = currentTouchX;
                lastTime = now;
                wrapScroll();
            },
            {
                passive: true,
            }
        );
        marquee.addEventListener("touchend", () => {
            startInertia();
        });
        marquee.addEventListener(
            "scroll",
            () => {
                if (isInteracting || isMouseDown) {
                    scrollPos = marquee.scrollLeft;
                }
            },
            {
                passive: true,
            }
        );
        const cards = marquee.querySelectorAll(".project-card, .cert-card, .glass-card");
        cards.forEach((card) => {
            card.setAttribute("draggable", "false");
            card.querySelectorAll("img, a, h3, p, div").forEach((el) => el.setAttribute("draggable", "false"));
        });
    });
});

document.addEventListener("dragstart", (e) => {
    e.preventDefault();
});

