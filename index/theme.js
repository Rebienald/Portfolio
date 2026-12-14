(function () {
    document.documentElement.style.scrollSnapType = "none";
    document.body.style.scrollSnapType = "none";
    const muteBtn = document.getElementById("muteToggleBtn");
    if (muteBtn) {
        muteBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const nextMuted = !window.isSoundMuted();
            window.setSoundMuted(nextMuted);
            if (!nextMuted && typeof playClickSound === "function") {
                playClickSound();
            }
        });
        if (typeof updateMuteButtonUI === "function") {
            updateMuteButtonUI();
        }
    }
    const snapBtn = document.getElementById("snapToggleBtn");
    if (snapBtn) {
        snapBtn.style.display = "none";
    }
})();

