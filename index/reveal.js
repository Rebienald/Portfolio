document.addEventListener("DOMContentLoaded", () => {
    const scrollContainers = document.querySelectorAll(
        ".services-grid, .timeline-carousel, .projects-marquee, .certs-marquee"
    );
    scrollContainers.forEach((container) => {
        let startX = 0;
        let startY = 0;
        let isVertical = false;
        let isFirstMove = true;
        container.addEventListener(
            "touchstart",
            (e) => {
                startX = e.touches[0].clientX;
                startY = e.touches[0].clientY;
                isVertical = false;
                isFirstMove = true;
            },
            {
                passive: true,
            }
        );
        container.addEventListener(
            "touchmove",
            (e) => {
                if (isVertical) {
                    container.style.overflowX = "hidden";
                    return;
                }
                if (isFirstMove) {
                    isFirstMove = false;
                    const diffX = Math.abs(e.touches[0].clientX - startX);
                    const diffY = Math.abs(e.touches[0].clientY - startY);
                    if (diffY > diffX && diffY > 4) {
                        isVertical = true;
                        container.style.overflowX = "hidden";
                    }
                }
            },
            {
                passive: true,
            }
        );
        container.addEventListener(
            "touchend",
            () => {
                container.style.overflowX = "auto";
            },
            {
                passive: true,
            }
        );
        container.addEventListener(
            "touchcancel",
            () => {
                container.style.overflowX = "auto";
            },
            {
                passive: true,
            }
        );
    });
});

const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

const isMobile = window.innerWidth <= 768;

document.querySelectorAll(".reveal").forEach((el) => {
    if (isMobile && el.closest(".skills-container")) {
        el.classList.add("active");
    } else {
        observer.observe(el);
    }
});

