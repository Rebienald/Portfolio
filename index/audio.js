let audioCtx = null;

let audioUnlocked = false;

let lastHoverSoundTime = 0;

window.isSoundMuted = function () {
    return localStorage.getItem("portfolio_sound_muted") === "true";
};

window.setSoundMuted = function (muted) {
    localStorage.setItem("portfolio_sound_muted", muted ? "true" : "false");
    updateMuteButtonUI();
};

function updateMuteButtonUI() {
    const muteBtn = document.getElementById("muteToggleBtn");
    if (!muteBtn) return;
    const isMuted = window.isSoundMuted();
    const icon = muteBtn.querySelector("i");
    if (isMuted) {
        muteBtn.classList.add("muted");
        if (icon) icon.className = "fas fa-volume-xmark";
        muteBtn.setAttribute("title", "Sound: MUTED (Click to unmute)");
        muteBtn.setAttribute("aria-label", "Sound is muted");
    } else {
        muteBtn.classList.remove("muted");
        if (icon) icon.className = "fas fa-volume-high";
        muteBtn.setAttribute("title", "Sound: ON (Click to mute)");
        muteBtn.setAttribute("aria-label", "Sound is on");
    }
}

function initAudioContext() {
    try {
        if (window.isSoundMuted && window.isSoundMuted()) return;
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }
        if (!audioUnlocked && audioCtx.state === "running") {
            audioUnlocked = true;
            const buffer = audioCtx.createBuffer(1, 1, 22050);
            const source = audioCtx.createBufferSource();
            source.buffer = buffer;
            source.connect(audioCtx.destination);
            source.start(0);
        }
    } catch (e) {}
}

function playHoverSound() {
    if (window.isSoundMuted && window.isSoundMuted()) return;
    try {
        initAudioContext();
        if (!audioCtx) return;
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(2600, t);
        osc.frequency.exponentialRampToValueAtTime(550, t + 0.012);
        gain.gain.setValueAtTime(0.35, t);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.012);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.012);
    } catch (err) {}
}

function playClickSound() {
    if (window.isSoundMuted && window.isSoundMuted()) return;
    try {
        initAudioContext();
        if (!audioCtx) return;
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1600, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.035);
        gain.gain.setValueAtTime(0.5, t);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.035);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.035);
    } catch (err) {}
}

let clickWavUrl = null;

function getClickWavUrl() {
    if (clickWavUrl) return clickWavUrl;
    try {
        const sampleRate = 22050;
        const numSamples = Math.floor(sampleRate * 0.014);
        const dataSize = numSamples * 2;
        const fileSize = 44 + dataSize;
        const buffer = new ArrayBuffer(fileSize);
        const view = new DataView(buffer);
        const writeStr = (off, str) => {
            for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
        };
        writeStr(0, "RIFF");
        view.setUint32(4, fileSize - 8, true);
        writeStr(8, "WAVE");
        writeStr(12, "fmt ");
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, "data");
        view.setUint32(40, dataSize, true);
        for (let i = 0; i < numSamples; i++) {
            const t = i / sampleRate;
            const sample = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t / 0.003) * 0.8;
            view.setInt16(44 + i * 2, Math.floor(sample * 32767), true);
        }
        const blob = new Blob([buffer], {
            type: "audio/wav",
        });
        clickWavUrl = URL.createObjectURL(blob);
    } catch (e) {}
    return clickWavUrl;
}

function playTypingSound() {
    if (window.isSoundMuted && window.isSoundMuted()) return;
    try {
        const url = getClickWavUrl();
        if (url) {
            const a = new Audio(url);
            a.volume = 0.5;
            a.play().catch(() => {});
        }
    } catch (e) {}
    try {
        initAudioContext();
        if (!audioCtx) return;
        const t = audioCtx.currentTime;
        const freq = 2400 + Math.random() * 600;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(500, t + 0.014);
        gain.gain.setValueAtTime(0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.014);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.014);
    } catch (err) {}
}

let lastSelectionTickTime = 0;

function playSelectionTickSound() {
    if (window.isSoundMuted && window.isSoundMuted()) return;
    const now = Date.now();
    if (now - lastSelectionTickTime < 35) return;
    lastSelectionTickTime = now;
    try {
        initAudioContext();
        if (!audioCtx) return;
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(2800, t);
        osc.frequency.exponentialRampToValueAtTime(800, t + 0.009);
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.009);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.009);
    } catch (err) {}
}

function playCardShuffleSound() {
    if (window.isSoundMuted && window.isSoundMuted()) return;
    try {
        initAudioContext();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        [0, 0.035, 0.075].forEach((offset, idx) => {
            const t = now + offset;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(1800 - idx * 250, t);
            osc.frequency.exponentialRampToValueAtTime(600 - idx * 100, t + 0.025);
            gain.gain.setValueAtTime(0.35 - idx * 0.08, t);
            gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.025);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(t);
            osc.stop(t + 0.025);
        });
    } catch (err) {}
}

(function () {
    const unlock = () => {
        initAudioContext();
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("pointermove", unlock);
        window.removeEventListener("mousemove", unlock);
        window.removeEventListener("touchstart", unlock);
        window.removeEventListener("keydown", unlock);
        window.removeEventListener("scroll", unlock);
    };
    window.addEventListener("pointerdown", unlock, {
        passive: true,
    });
    window.addEventListener("pointermove", unlock, {
        passive: true,
    });
    window.addEventListener("mousemove", unlock, {
        passive: true,
    });
    window.addEventListener("touchstart", unlock, {
        passive: true,
    });
    window.addEventListener("keydown", unlock, {
        passive: true,
    });
    window.addEventListener("scroll", unlock, {
        passive: true,
    });
})();

document.addEventListener("DOMContentLoaded", () => {
    const interactiveSelector =
        "a, button, .hamburger, .close-menu, .mobile-menu a, .skill-logo-btn, .tech-float-card, .project-card, .cert-card, .glass-card, .testimonial-deck-card-legacy, .sphere-card-node, [data-tech]";
    let currentHoveredContainer = null;
    document.addEventListener("mouseover", (e) => {
        const container = e.target.closest(interactiveSelector);
        if (container && container !== currentHoveredContainer) {
            currentHoveredContainer = container;
            playHoverSound();
        }
    });
    document.addEventListener("mouseout", (e) => {
        if (!currentHoveredContainer) return;
        const related = e.relatedTarget;
        if (!related || !currentHoveredContainer.contains(related)) {
            currentHoveredContainer = null;
        }
    });
    document.addEventListener("click", (e) => {
        const target = e.target.closest(interactiveSelector);
        if (target) {
            playClickSound();
        }
    });
});

