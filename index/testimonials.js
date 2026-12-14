(function () {
    let currentDeckOrder = [0, 1, 2, 3, 4, 5, 6];
    let isShuffling = false;
    const cardTransformsDesktop = [
        {
            rot: 0,
            x: 0,
            y: 0,
            scale: 1.04,
            opacity: 1,
            zIndex: 14,
        },
        {
            rot: 7,
            x: 180,
            y: 15,
            scale: 0.96,
            opacity: 0.94,
            zIndex: 12,
        },
        {
            rot: -7,
            x: -180,
            y: 15,
            scale: 0.96,
            opacity: 0.94,
            zIndex: 11,
        },
        {
            rot: 13,
            x: 330,
            y: 40,
            scale: 0.9,
            opacity: 0.84,
            zIndex: 9,
        },
        {
            rot: -13,
            x: -330,
            y: 40,
            scale: 0.9,
            opacity: 0.84,
            zIndex: 8,
        },
        {
            rot: 18,
            x: 440,
            y: 65,
            scale: 0.84,
            opacity: 0.72,
            zIndex: 6,
        },
        {
            rot: -18,
            x: -440,
            y: 65,
            scale: 0.84,
            opacity: 0.72,
            zIndex: 5,
        },
    ];
    const cardTransformsMobile = [
        {
            rot: 0,
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            zIndex: 14,
        },
        {
            rot: 3,
            x: 8,
            y: 24,
            scale: 0.96,
            opacity: 0.92,
            zIndex: 12,
        },
        {
            rot: -3,
            x: -8,
            y: 48,
            scale: 0.92,
            opacity: 0.86,
            zIndex: 10,
        },
        {
            rot: 5,
            x: 14,
            y: 72,
            scale: 0.88,
            opacity: 0.8,
            zIndex: 8,
        },
        {
            rot: -5,
            x: -14,
            y: 96,
            scale: 0.84,
            opacity: 0.74,
            zIndex: 6,
        },
        {
            rot: 7,
            x: 20,
            y: 120,
            scale: 0.8,
            opacity: 0.68,
            zIndex: 4,
        },
        {
            rot: -7,
            x: -20,
            y: 144,
            scale: 0.76,
            opacity: 0.6,
            zIndex: 2,
        },
    ];
    function applyDeckTransforms() {
        const cards = document.querySelectorAll(".testimonial-deck-card-legacy");
        if (!cards.length) return;
        const isMobile = window.innerWidth <= 768;
        const transforms = isMobile ? cardTransformsMobile : cardTransformsDesktop;
        currentDeckOrder.forEach((cardIndex, pos) => {
            const card = cards[cardIndex];
            if (!card) return;
            const t = transforms[pos] || transforms[transforms.length - 1];
            card.style.zIndex = t.zIndex;
            card.style.opacity = t.opacity;
            card.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) rotate(${t.rot}deg) scale(${t.scale})`;
        });
    }
    window.shuffleTestimonialDeck = function () {
        if (isShuffling) return;
        isShuffling = true;
        if (typeof playCardShuffleSound === "function") {
            playCardShuffleSound();
        }
        const cards = document.querySelectorAll(".testimonial-deck-card-legacy");
        const topCardIndex = currentDeckOrder[0];
        const topCard = cards[topCardIndex];
        const isMobile = window.innerWidth <= 768;
        if (topCard) {
            topCard.style.transform = isMobile
                ? `translate3d(0, -75px, 0) scale(1.04)`
                : `translate3d(0, -140px, 0) rotate(-18deg) scale(1.1)`;
            topCard.style.opacity = "0.9";
            topCard.style.zIndex = "30";
        }
        setTimeout(
            () => {
                const moved = currentDeckOrder.shift();
                currentDeckOrder.push(moved);
                applyDeckTransforms();
                setTimeout(
                    () => {
                        isShuffling = false;
                    },
                    isMobile ? 180 : 280
                );
            },
            isMobile ? 150 : 210
        );
    };
    document.addEventListener("DOMContentLoaded", () => {
        applyDeckTransforms();
        const cards = document.querySelectorAll(".testimonial-deck-card-legacy");
        cards.forEach((card, idx) => {
            card.addEventListener("click", () => {
                if (typeof playCardShuffleSound === "function") {
                    playCardShuffleSound();
                }
                const posInDeck = currentDeckOrder.indexOf(idx);
                if (posInDeck > 0) {
                    const removed = currentDeckOrder.splice(posInDeck, 1);
                    currentDeckOrder.unshift(removed[0]);
                    applyDeckTransforms();
                } else {
                    window.shuffleTestimonialDeck();
                }
            });
        });
        window.addEventListener("resize", () => {
            applyDeckTransforms();
        });
    });
})();

