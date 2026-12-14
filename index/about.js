(function initAboutTypingAnimation() {
    const target = document.getElementById("aboutTypedText");
    if (!target) return;

    const roles = [
        "Website Developer",
        "Mobile App Developer",
        "Windows App Developer",
        "Discord Bot Developer",
        "AI Integration Specialist",
        "Automation",
        "Student Leader",
        "Academic Achiever",
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function tick() {
        const current = roles[roleIndex];
        if (isDeleting) {
            charIndex--;
            target.textContent = current.slice(0, charIndex);
            if (charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                setTimeout(tick, 350);
                return;
            }
            setTimeout(tick, 40);
        } else {
            charIndex++;
            target.textContent = current.slice(0, charIndex);
            if (charIndex === current.length) {
                isDeleting = true;
                setTimeout(tick, 1600);
                return;
            }
            setTimeout(tick, 75);
        }
    }

    tick();
})();

