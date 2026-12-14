document.addEventListener("DOMContentLoaded", () => {
    const allTechElements = document.querySelectorAll(".skill-logo-btn, .tech-float-card, [data-tech]");
    let tooltip = document.getElementById("techTooltip");
    if (!tooltip) {
        tooltip = document.createElement("div");
        tooltip.id = "techTooltip";
        tooltip.className = "tech-tooltip";
        tooltip.innerHTML = `
                            <div class="tech-tooltip-header">
                                <div class="tech-tooltip-icon" id="tooltipIcon"></div>
                                <span class="tech-tooltip-name" id="tooltipName">HTML5</span>
                                <span class="tech-tooltip-badge" id="tooltipTag">WEB STRUCTURE</span>
                            </div>
                            <div class="tech-tooltip-body" id="tooltipDesc">The skeleton of websites — defines text, images, and layout structure.</div>
                        `;
        document.body.appendChild(tooltip);
    }
    const tooltipName = document.getElementById("tooltipName");
    const tooltipTag = document.getElementById("tooltipTag");
    const tooltipDesc = document.getElementById("tooltipDesc");
    const tooltipIcon = document.getElementById("tooltipIcon");
    const techDescriptions = {
        HTML5: {
            title: "HTML5",
            tag: "WEB STRUCTURE",
            desc: "The skeleton of websites — defines the structure of text, images, buttons, and page sections.",
            icon: "devicon-html5-plain colored",
        },
        CSS3: {
            title: "CSS3",
            tag: "WEB STYLING",
            desc: "The styling engine — adds colors, custom layouts, fonts, and smooth visual animations to web pages.",
            icon: "devicon-css3-plain colored",
        },
        Tailwind: {
            title: "Tailwind CSS",
            tag: "UI STYLING TOOL",
            desc: "A modern utility framework for styling websites quickly without writing long raw CSS files.",
            icon: "devicon-tailwindcss-original colored",
        },
        JavaScript: {
            title: "JavaScript",
            tag: "WEB LOGIC & DOM",
            desc: "The brain of the web — powers interactive features, popups, calculations, and live page updates.",
            icon: "devicon-javascript-plain colored",
        },
        Bootstrap: {
            title: "Bootstrap",
            tag: "UI FRAMEWORK",
            desc: "A popular ready-made toolkit for building fast, responsive, mobile-friendly website layouts.",
            icon: "devicon-bootstrap-plain colored",
        },
        PHP: {
            title: "PHP",
            tag: "BACKEND ARCHITECTURE",
            desc: "A server-side language that connects web pages to databases, manages user accounts, and processes form data.",
            icon: "devicon-php-plain colored",
        },
        "C#": {
            title: "C#",
            tag: "SOFTWARE DEVELOPMENT",
            desc: "A powerful Microsoft language used to build desktop programs, mobile applications, and enterprise systems.",
            icon: "devicon-csharp-plain colored",
        },
        Java: {
            title: "Java",
            tag: "CROSS-PLATFORM APPS",
            desc: "A versatile programming language for building cross-platform desktop applications and Android software.",
            icon: "devicon-java-plain colored",
        },
        "Node.js": {
            title: "Node.js",
            tag: "SERVER RUNTIME",
            desc: "Allows JavaScript to run on backend servers, handling real-time data, web requests, and APIs.",
            icon: "fab fa-node-js",
        },
        ".NET MAUI": {
            title: ".NET MAUI",
            tag: "MOBILE & DESKTOP",
            desc: "A Microsoft framework for building native Android, iOS, Windows, and Mac apps from a single codebase.",
            icon: "devicon-dotnetcore-plain colored",
        },
        "ASP.NET": {
            title: "ASP.NET",
            tag: "ENTERPRISE WEB APIs",
            desc: "A Microsoft web engine for building secure, high-performance web applications and backend API services.",
            icon: "devicon-dotnetcore-plain colored",
        },
        MySQL: {
            title: "MySQL",
            tag: "RELATIONAL DATABASE",
            desc: "A reliable database system that organizes and stores website data in structured tables.",
            icon: "devicon-mysql-plain colored",
        },
        MongoDB: {
            title: "MongoDB",
            tag: "DOCUMENT DATABASE",
            desc: "A flexible NoSQL database that stores data in JSON-like documents instead of traditional tables.",
            icon: "devicon-mongodb-plain colored",
        },
        SQLite: {
            title: "SQLite",
            tag: "EMBEDDED DATABASE",
            desc: "A lightweight, zero-configuration database stored directly inside a single file for apps and local software.",
            icon: "devicon-sqlite-plain colored",
        },
        Supabase: {
            title: "Supabase",
            tag: "CLOUD BACKEND",
            desc: "A cloud database & authentication platform providing instant database access and real-time data sync.",
            icon: "fas fa-database",
        },
        VS: {
            title: "Visual Studio",
            tag: "ENTERPRISE IDE",
            desc: "A full-featured Microsoft development environment for C#, .NET, desktop programs, and mobile projects.",
            icon: "devicon-visualstudio-plain colored",
        },
        "VS Code": {
            title: "VS Code",
            tag: "CODE EDITOR",
            desc: "A fast, lightweight code editor used for writing, testing, and debugging web and software code.",
            icon: "devicon-vscode-plain colored",
        },
        Cursor: {
            title: "Cursor Editor",
            tag: "AI CODE EDITOR",
            desc: "An AI-powered code editor that helps write, auto-complete, and refactor code intelligently.",
            icon: "fas fa-code",
        },
        Devin: {
            title: "Devin",
            tag: "AI ENGINEERING SUITE",
            desc: "An autonomous AI tool that automates complex software engineering tasks and coding workflows.",
            icon: "fas fa-robot",
        },
        "Android Studio": {
            title: "Android Studio",
            tag: "MOBILE APP IDE",
            desc: "The official editor and emulator suite for designing, building, and testing native Android apps.",
            icon: "devicon-androidstudio-plain colored",
        },
        NetBeans: {
            title: "NetBeans",
            tag: "JAVA DEVELOPMENT",
            desc: "An integrated development environment specially designed for writing and building Java software.",
            icon: "devicon-netbeans-plain colored",
        },
        Ubuntu: {
            title: "Ubuntu Linux",
            tag: "OPERATING SYSTEM",
            desc: "A popular open-source Linux OS used for running cloud servers, web applications, and scripts.",
            icon: "devicon-ubuntu-plain colored",
        },
        "Windows 11": {
            title: "Windows 11",
            tag: "WORKSTATION OS",
            desc: "Microsoft operating system used for daily software development, code compilation, and productivity.",
            icon: "devicon-windows8-original colored",
        },
        "Zorin OS": {
            title: "Zorin OS",
            tag: "LINUX WORKSTATION",
            desc: "A fast, user-friendly Linux distribution optimized for web hosting tools and terminal workflows.",
            icon: "fas fa-desktop",
        },
        Git: {
            title: "Git",
            tag: "VERSION CONTROL",
            desc: "A tool that records every code change, letting developers safely test features and undo mistakes.",
            icon: "devicon-git-plain colored",
        },
        GitHub: {
            title: "GitHub",
            tag: "CODE HOSTING",
            desc: "A cloud platform for storing project code, sharing open-source work, and collaborating with developers.",
            icon: "devicon-github-original colored",
        },
        Vercel: {
            title: "Vercel",
            tag: "WEB HOSTING",
            desc: "A cloud platform for deploying fast, automatic web applications with global edge server hosting.",
            icon: "fas fa-bolt",
        },
        AWS: {
            title: "Amazon Web Services",
            tag: "CLOUD INFRASTRUCTURE",
            desc: "Amazon cloud platform for hosting scalable web applications, databases, and server networks.",
            icon: "fab fa-aws",
        },
        Netlify: {
            title: "Netlify",
            tag: "WEB HOSTING",
            desc: "An automated cloud host for publishing modern static websites and web apps straight from Git.",
            icon: "devicon-netlify-plain colored",
        },
        Render: {
            title: "Render",
            tag: "CLOUD APP HOSTING",
            desc: "A unified cloud hosting platform for running backend APIs, web services, and database instances.",
            icon: "fas fa-server",
        },
        XAMPP: {
            title: "XAMPP",
            tag: "LOCAL WEB SERVER",
            desc: "A local offline server package with Apache, MySQL, and PHP for testing websites on your computer.",
            icon: "fas fa-network-wired",
        },
        InfinityFree: {
            title: "InfinityFree",
            tag: "WEB HOSTING",
            desc: "A free cloud hosting provider for publishing PHP websites and MySQL databases on the web.",
            icon: "fas fa-cloud-upload-alt",
        },
        AeonFree: {
            title: "AeonFree",
            tag: "WEB HOSTING",
            desc: "A cloud hosting platform for hosting web applications, PHP scripts, and online databases.",
            icon: "fas fa-cloud",
        },
    };
    function getIconContent(el, fallbackIcon) {
        const wrapper = el.querySelector(".tech-icon-wrapper") || el;
        const svg = wrapper.querySelector("svg");
        const i = wrapper.querySelector("i");
        if (svg) return svg.outerHTML;
        if (i) return i.outerHTML;
        if (fallbackIcon) return `<i class="${fallbackIcon}"></i>`;
        return `<i class="fas fa-code"></i>`;
    }
    function positionTooltip(e) {
        if (!tooltip) return;
        if (window.innerWidth <= 768) return;
        const padding = 15;
        let x = e.clientX;
        let y = e.clientY - 15;
        const rect = tooltip.getBoundingClientRect();
        const tooltipWidth = rect.width || 250;
        const tooltipHeight = rect.height || 100;
        if (x - tooltipWidth / 2 < padding) {
            x = padding + tooltipWidth / 2;
        } else if (x + tooltipWidth / 2 > window.innerWidth - padding) {
            x = window.innerWidth - padding - tooltipWidth / 2;
        }
        if (y - tooltipHeight < padding + 20) {
            y = e.clientY + 35;
        }
        tooltip.style.left = `${x}px`;
        tooltip.style.top = `${y}px`;
    }
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".skill-logo-btn, .tech-float-card, [data-tech], #techTooltip")) {
            if (tooltip) tooltip.classList.remove("visible");
        }
    });
    document.addEventListener(
        "touchstart",
        (e) => {
            if (!e.target.closest(".skill-logo-btn, .tech-float-card, [data-tech], #techTooltip")) {
                if (tooltip) tooltip.classList.remove("visible");
            }
        },
        {
            passive: true,
        }
    );
    allTechElements.forEach((el) => {
        const name = el.getAttribute("data-tech") || el.getAttribute("title") || "";
        if (!name) return;
        const data = techDescriptions[name] || {
            title: name,
            tag: "TECHNICAL SKILL",
            desc: "Experienced in practical software development and production implementation.",
            icon: "fas fa-code",
        };
        const iconHtml = getIconContent(el, data.icon);
        const activateTech = (e) => {
            if (tooltipName && tooltipTag && tooltipDesc && tooltipIcon) {
                tooltipName.innerText = data.title || name;
                tooltipTag.innerText = data.tag;
                tooltipDesc.innerText = data.desc;
                tooltipIcon.innerHTML = iconHtml;
            }
            if (e && e.clientX && e.clientY && window.innerWidth > 768) {
                positionTooltip(e);
            }
            if (tooltip) tooltip.classList.add("visible");
        };
        el.addEventListener("mouseenter", (e) => {
            if (window.innerWidth > 768) {
                activateTech(e);
            }
        });
        el.addEventListener("mousemove", (e) => {
            if (window.innerWidth > 768 && tooltip && tooltip.classList.contains("visible")) {
                positionTooltip(e);
            }
        });
        el.addEventListener("mouseleave", () => {
            if (window.innerWidth > 768) {
                if (tooltip) tooltip.classList.remove("visible");
            }
        });
        el.addEventListener("click", (e) => {
            e.stopPropagation();
            activateTech(e);
        });
    });
});

