const PROJECT_MODAL_DATA = {
    infowhiz: {
        id: "infowhiz",
        title: "AI Integrated Gamified Programming Learning Platform",
        titleSub: "AI-Powered Gamified Programming Learning Platform",
        badges: [
            {
                text: "BEST IN CAPSTONE DEVELOPMENT",
                class: "gold",
                icon: "fas fa-trophy",
            },
            {
                text: "BEST IN SYSTEM DEVELOPMENT",
                class: "gold",
                icon: "fas fa-medal",
            },
            {
                text: "FLAGSHIP PROJECT",
                class: "primary",
                icon: "fas fa-star",
            },
        ],
        subtitle:
            "Rebienald's flagship, double-award winning capstone platform built for STI College Bacoor SHS ICT. Combines 3 interactive game modes, real-time code evaluation, student learning telemetry, and an embedded AI chatbot tutor powered by Google Gemini.",
        heroImage: "projectimages/infowhiz.webp",
        heroWidth: 1920,
        heroHeight: 1080,
        heroTags: [
            {
                icon: "fas fa-trophy",
                text: "Won Best in Capstone & System Dev (STI College Bacoor)",
            },
            {
                icon: "fas fa-robot",
                text: "Google Gemini API Integration",
            },
            {
                icon: "fas fa-gamepad",
                text: "3 Custom Games: CheeseWhiz, CodeDefuse, CodeQuest",
            },
        ],
        apis: [
            {
                name: "Google Gemini 3.1 Flash API",
                icon: "fas fa-robot",
                color: "#60a5fa",
                desc: "Embedded AI Programming Tutor (ChatBot.php) with multi-key rotation and hint generation",
            },
            {
                name: "PHP PDO MySQL API",
                icon: "fas fa-database",
                color: "#38bdf8",
                desc: "Secure database abstraction layer connecting remote sql311.hstn.me host",
            },
            {
                name: "HTML5 Web Audio API",
                icon: "fas fa-volume-up",
                color: "#fbbf24",
                desc: "Custom sound synthesizer and background music orchestrator (bgMusic.js)",
            },
            {
                name: "JavaScript Fetch API",
                icon: "fas fa-bolt",
                color: "#34d399",
                desc: "Asynchronous session telemetry and live code execution submission",
            },
        ],
        techStack: [
            {
                name: "PHP 8.0",
                icon: "devicon-php-plain colored",
            },
            {
                name: "MySQL Relational DB",
                icon: "devicon-mysql-plain colored",
            },
            {
                name: "JavaScript ES6+",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "vlucas/phpdotenv",
                icon: "fas fa-shield-alt",
                color: "#a78bfa",
            },
            {
                name: "PressStart2P Pixel Font",
                icon: "fas fa-font",
                color: "#f472b6",
            },
            {
                name: "HTML5 Canvas 2D",
                icon: "devicon-html5-plain colored",
            },
            {
                name: "CSS3 Glassmorphism",
                icon: "devicon-css3-plain colored",
            },
            {
                name: "Bootstrap UI Framework",
                icon: "devicon-bootstrap-plain colored",
            },
        ],
        architecture: [
            {
                icon: "fas fa-gamepad",
                title: "3 Interactive Programming Game Engines",
                desc: "Engineered three distinct game mechanics: <strong>CheeseWhiz</strong> (algorithmic pathfinding maze with Jerry mascot), <strong>CodeDefuse</strong> (timed syntax error debugger with live validation), and <strong>CodeQuest</strong> (virtual client job simulation with real deliverables).",
            },
            {
                icon: "fas fa-laptop-code",
                title: "In-Browser IDE & Code Execution Parser",
                desc: "Built-in real-time code editor (<code>IDE.php</code>, <code>IDE.JS</code>) with syntax highlighting, input evaluation, and live execution output terminal for hands-on practice.",
            },
            {
                icon: "fas fa-chart-line",
                title: "Student Learning Telemetry & Time Tracking",
                desc: "Custom background session recorder (<code>track_time.php</code>) measuring active coding durations, error frequencies, and lesson progression stored into MySQL.",
            },
            {
                icon: "fas fa-user-shield",
                title: "Admin & Module Management Dashboard",
                desc: "Administrative suite (<code>AdminPage.php</code>, <code>admin_handler.php</code>) allowing instructors to manage student accounts, inspect analytics, and configure coding modules.",
            },
        ],
        features: [
            {
                icon: "fas fa-puzzle-piece",
                title: "Pedagogical Gamified Learning Loop",
                desc: "Breaks complex coding topics (variables, loops, conditional branching, functions) into interactive puzzle levels with points, achievements, and unlockable stages.",
            },
            {
                icon: "fas fa-comments",
                title: "AI-Powered Programming Study Chatbot",
                desc: "Embedded Gemini-powered tutor (<code>ChatBot.php</code>) offering contextual hints, syntax clarifications, and debugging assistance without giving away direct answers.",
            },
            {
                icon: "fas fa-users-cog",
                title: "Role-Based Authentication & Leaderboards",
                desc: "Session-secured authentication with student profiles, personal progress monitors (<code>ProgressPage.php</code>), and competitive class rankings.",
            },
            {
                icon: "fas fa-music",
                title: "Immersive Audio & Character Sprites",
                desc: "Dynamic sound tracks (<code>CheeseWhiz.mp3</code>, <code>CodeDefuse.mp3</code>, <code>CodeQuest.mp3</code>), animated mascot sprites, and responsive UI effects.",
            },
        ],
        liveUrl: "https://infowhiz.hstn.me/Pages/index",
        liveBtnText: "View Live Project",
        isPrivate: false,
    },
    samai: {
        id: "samai",
        title: "AI Document Tutoring & Quiz Platform",
        titleSub: "AI Document Tutoring & Quiz Platform",
        badges: [
            {
                text: "FLAGSHIP AI SYSTEM",
                class: "primary",
                icon: "fas fa-crown",
            },
            {
                text: "JULY 2026",
                class: "secondary",
                icon: "fas fa-calendar-alt",
            },
            {
                text: "PRIVATE ARCHITECTURE",
                class: "private",
                icon: "fas fa-lock",
            },
        ],
        subtitle:
            "A full-stack, heading-aware RAG learning assistant engineered by Rebienald Carpio. Features dual-LLM failover (Gemini + Groq LLaMA-3), 4-tier PDF extraction with Tesseract OCR fallback, zero-latency SQLite caching, and a responsive study companion dashboard.",
        heroImage: "projectimages/samai.webp",
        heroWidth: 1920,
        heroHeight: 1080,
        heroTags: [
            {
                icon: "fas fa-microchip",
                text: "Dual LLM: Gemini + Groq (LLaMA-3.3)",
            },
            {
                icon: "fas fa-database",
                text: "Embedded SQLite Zero-Latency Vector Caching",
            },
            {
                icon: "fas fa-heart",
                text: "Student UX & Interactive Companion Theme",
            },
        ],
        apis: [
            {
                name: "Google Gemini 3.5 Flash API",
                icon: "fas fa-robot",
                color: "#60a5fa",
                desc: "Primary LLM inference endpoint (generativelanguage.googleapis.com) with automated key rotation",
            },
            {
                name: "Groq Cloud REST API (LLaMA-3.3-70B)",
                icon: "fas fa-bolt",
                color: "#f59e0b",
                desc: "Ultra-fast fallback LLM inference endpoint (api.groq.com/openai/v1/chat/completions)",
            },
            {
                name: "Tesseract OCR Engine API",
                icon: "fas fa-eye",
                color: "#ec4899",
                desc: "Optical character recognition (thiagoalessio/tesseract_ocr) for scanned slide text",
            },
            {
                name: "Mozilla PDF.js Extraction API",
                icon: "fas fa-file-pdf",
                color: "#ef4444",
                desc: "Client-side PDF canvas rendering and stream extraction",
            },
            {
                name: "PHP PDO SQLite API",
                icon: "fas fa-database",
                color: "#38bdf8",
                desc: "Zero-latency local database storage for chunks, summaries, and quizzes",
            },
        ],
        techStack: [
            {
                name: "PHP 8.0+ (PSR-4)",
                icon: "devicon-php-plain colored",
            },
            {
                name: "SQLite 3 (PDO)",
                icon: "devicon-sqlite-plain colored",
            },
            {
                name: "Smalot PDFParser",
                icon: "fas fa-file-alt",
                color: "#f87171",
            },
            {
                name: "Setasign FPDI & TCPDF",
                icon: "fas fa-file-invoice",
                color: "#fb923c",
            },
            {
                name: "Ghostscript & pdftotext",
                icon: "fas fa-terminal",
                color: "#10b981",
            },
            {
                name: "vlucas/phpdotenv",
                icon: "fas fa-shield-alt",
                color: "#a78bfa",
            },
            {
                name: "JavaScript ES6+ (NDJSON Stream)",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "CSS3 Glassmorphism",
                icon: "devicon-css3-plain colored",
            },
        ],
        architecture: [
            {
                icon: "fas fa-brain",
                title: "Dual-LLM Failover & Key Rotation Engine",
                desc: "Integrates primary <strong>Google Gemini API</strong> with automated real-time fallback to <strong>Groq Cloud (LLaMA-3.3-70B)</strong>. Maintains an active key cooldown manager (<code>key_cooldowns.json</code>) to seamlessly overcome strict rate limits and guarantee continuous student uptime.",
            },
            {
                icon: "fas fa-file-pdf",
                title: "4-Tier Robust Document Extraction Pipeline",
                desc: "Combines client-side <strong>PDF.js</strong>, server-side <strong>Smalot PDFParser</strong> with encryption bypass, native Linux <strong>pdftotext</strong>, and <strong>Tesseract OCR</strong> to accurately extract text from academic syllabi, encrypted slides, and scanned images.",
            },
            {
                icon: "fas fa-stream",
                title: "Recursive Heading-Aware RAG Pipeline",
                desc: "Custom <code>PDFChunker.php</code> partitions large academic documents by semantic headings. <code>SearchService.php</code> scores chunks with token BM25 indexing, injecting relevant excerpts into <code>PromptBuilder.php</code> to ground answers in course materials and eliminate hallucinations.",
            },
            {
                icon: "fas fa-database",
                title: "Embedded SQLite Zero-Latency Caching",
                desc: "Zero-latency local database (<code>samai.sqlite</code> via PHP PDO) caches parsed text chunks, multi-level study summaries, and generated quiz questions indexed by MD5 file hashes for instant subsequent loads without re-hitting external AI APIs.",
            },
        ],
        features: [
            {
                icon: "fas fa-compress-alt",
                title: "Multi-Level Smart Summarization",
                desc: "Offers <em>Brief (quick cramming)</em>, <em>Moderate (core conceptual takeaways)</em>, and <em>In-Depth (comprehensive chapter breakdown)</em> summarization modes tailored to student study needs.",
            },
            {
                icon: "fas fa-spell-check",
                title: "Automated Quiz & Assessment Generator",
                desc: "Dynamically synthesizes Multiple Choice, True/False, and Identification quizzes from handout text, with instant grading, scoring metrics, and detailed answer explanations.",
            },
            {
                icon: "fas fa-comments",
                title: "Context-Anchored AI Study Buddy Chat",
                desc: "Real-time conversational tutor grounded strictly in uploaded PDF handouts, providing exact source citations and conceptual clarifications.",
            },
            {
                icon: "fas fa-heart",
                title: "Interactive Companion Theme & Student UX",
                desc: "Cheerful, motivating user interface with study timers, animated motivational quotes (<code>quotes.json</code>), responsive audio feedback, and streamlined handout library management.",
            },
            {
                icon: "fas fa-broom",
                title: "Automated 30-Day Storage Maintenance",
                desc: "Integrated rolling cleanup sentinel that purges expired temporary PDF storage and associated SQLite records to prevent server bloat.",
            },
        ],
        liveUrl: "contacts/contact.html",
        liveBtnText: "Inquire About SamAI",
        isPrivate: true,
    },
    portping: {
        id: "portping",
        title: "Automated Cloud Database Keep-Alive System",
        titleSub: "Automated Cloud Database Keep-Alive System",
        badges: [
            {
                text: "DEVOPS & CLOUD AUTOMATION",
                class: "green",
                icon: "fas fa-server",
            },
            {
                text: "100% UPTIME SENTINEL",
                class: "primary",
                icon: "fas fa-shield-alt",
            },
            {
                text: "OPEN SOURCE",
                class: "secondary",
                icon: "fas fa-code-branch",
            },
        ],
        subtitle:
            "A high-reliability automated keep-alive daemon built with Node.js and GitHub Actions. PortPing performs automated cron health-checks against Supabase PostgreSQL databases via PostgREST to prevent inactivity auto-pausing and ensure 100% uptime for portfolio data services.",
        heroImage: "projectimages/NASIO.webp",
        heroWidth: 1899,
        heroHeight: 1055,
        heroTags: [
            {
                icon: "fas fa-bolt",
                text: "Automated GitHub Actions Cron Sentinel",
            },
            {
                icon: "fas fa-database",
                text: "Supabase PostgreSQL Auto-Pause Prevention",
            },
            {
                icon: "fas fa-terminal",
                text: "Cyberpunk Server Console Telemetry",
            },
        ],
        apis: [
            {
                name: "Supabase PostgREST API",
                icon: "fas fa-plug",
                color: "#38bdf8",
                desc: "HTTPS REST endpoint (/rest/v1/comments?select=id&limit=1) executing authenticated database I/O",
            },
            {
                name: "GitHub Actions CI/CD REST API",
                icon: "devicon-github-original",
                color: "#ffffff",
                desc: "Scheduled cron execution trigger and automated git commit sync",
            },
            {
                name: "Node.js Fetch API",
                icon: "fas fa-bolt",
                color: "#34d399",
                desc: "Native global fetch request handler with timeout and exponential backoff retry logic",
            },
        ],
        techStack: [
            {
                name: "Node.js 18+ (ESM)",
                icon: "devicon-nodejs-plain colored",
            },
            {
                name: "GitHub Actions CI/CD",
                icon: "devicon-github-original",
            },
            {
                name: "Supabase (PostgreSQL)",
                icon: "devicon-postgresql-plain colored",
            },
            {
                name: "JavaScript ES6+",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "JetBrains Mono Typography",
                icon: "fas fa-font",
                color: "#f59e0b",
            },
            {
                name: "JSON Audit DB (pings.json)",
                icon: "fas fa-file-code",
                color: "#a78bfa",
            },
            {
                name: "HTML5 & CSS3 Terminal UI",
                icon: "devicon-html5-plain colored",
            },
        ],
        architecture: [
            {
                icon: "fas fa-clock",
                title: "Automated GitHub Actions Cron Scheduler",
                desc: "Headless CI/CD automation running on scheduled workflows (<code>.github/workflows/main.yml</code>), triggering automated database keep-alive pings without paid hosting costs.",
            },
            {
                icon: "fas fa-network-wired",
                title: "Zero-Latency PostgREST Query Engine",
                desc: "Lightweight Node.js daemon (<code>ping.js</code>) executing authenticated REST queries against Supabase endpoints with status evaluation, retry backoffs, and latency benchmarking.",
            },
            {
                icon: "fas fa-chart-bar",
                title: "Live Server Telemetry Dashboard",
                desc: "Cyberpunk-themed web console (<code>index.html</code>) displaying millisecond latency distribution charts, 24-hour countdown timers, and service health status from <code>pings.json</code>.",
            },
            {
                icon: "fas fa-sync-alt",
                title: "Automated Git Rebase & Push Sync",
                desc: "Automated <code>github-actions[bot]</code> commit pipeline recording every ping attempt to repository JSON logs with rebase handling to guarantee audit accuracy.",
            },
        ],
        features: [
            {
                icon: "fas fa-shield-alt",
                title: "Eliminates Free-Tier Database Dormancy",
                desc: "Keeps cloud databases continuously warm, preventing Supabase from pausing projects after 7 days of inactivity so the Portfolio Guestbook is always instant.",
            },
            {
                icon: "fas fa-terminal",
                title: "CLI Controller & Multi-Mode Flags",
                desc: "Supports single-shot execution (<code>node ping.js</code>), continuous local loop mode (<code>--loop</code>), and forced immediate execution (<code>--force</code>).",
            },
            {
                icon: "fas fa-history",
                title: "Historical Latency Audit Log",
                desc: "Preserves the last 1,000 ping records with precise UTC timestamps, HTTP response codes, and round-trip execution durations.",
            },
            {
                icon: "fas fa-feather",
                title: "Ultra-Lightweight Zero-Dependency Daemon",
                desc: "Built purely on native Node.js core modules (<code>node:timers/promises</code>, <code>node:fs</code>, <code>node:child_process</code>) for instantaneous execution.",
            },
        ],
        liveUrl: "https://rebienalddev.github.io/PortPing/",
        liveBtnText: "View Live Sentinel Dashboard",
        isPrivate: false,
    },
    printportal: {
        id: "printportal",
        title: "Campus Printing & Queue Management System",
        titleSub: "Campus Printing & Queue Management System",
        badges: [
            {
                text: "FULL-STACK WEB SYSTEM",
                class: "primary",
                icon: "fas fa-print",
            },
            {
                text: "CAMPUS UTILITY",
                class: "green",
                icon: "fas fa-university",
            },
            {
                text: "PHP & MYSQL",
                class: "secondary",
                icon: "devicon-php-plain colored",
            },
        ],
        subtitle:
            "A full-stack campus printing management system designed to eliminate congested print shop queues. Features automated PDF structure analysis, GD pixel-sampling color detection, dynamic price computation, receipt generation, and real-time public queue tracking.",
        heroImage: "projectimages/printportal.webp",
        heroWidth: 1920,
        heroHeight: 1080,
        heroTags: [
            {
                icon: "fas fa-calculator",
                text: "Automated Page Counting & Dynamic Costing",
            },
            {
                icon: "fas fa-palette",
                text: "GD Pixel-Sampling Color Detection",
            },
            {
                icon: "fas fa-list-ol",
                text: "30s Auto-Refreshing Public Queue Board",
            },
        ],
        apis: [
            {
                name: "Poppler Utilities pdfinfo API",
                icon: "fas fa-file-pdf",
                color: "#ef4444",
                desc: "CLI-based PDF metadata parser for instant page count extraction",
            },
            {
                name: "Ghostscript (gs) & QPDF CLI API",
                icon: "fas fa-terminal",
                color: "#10b981",
                desc: "Stream decryption and rasterized page rendering engine",
            },
            {
                name: "PHP GD Graphics Library API",
                icon: "fas fa-image",
                color: "#f59e0b",
                desc: "Color pixel percentage sampling (>3% threshold) and PNG receipt generation (receipt.php)",
            },
            {
                name: "Mozilla PDF.js API",
                icon: "fas fa-file-alt",
                color: "#38bdf8",
                desc: "Client-side PDF canvas preview and instant page pre-scan",
            },
            {
                name: "PHP MySQLi / PDO Database API",
                icon: "fas fa-database",
                color: "#a78bfa",
                desc: "Relational database persistence for print jobs, pricing, and receipts",
            },
        ],
        techStack: [
            {
                name: "PHP 8.0",
                icon: "devicon-php-plain colored",
            },
            {
                name: "MySQL Relational DB",
                icon: "devicon-mysql-plain colored",
            },
            {
                name: "PHP GD Library",
                icon: "fas fa-palette",
                color: "#f59e0b",
            },
            {
                name: "Poppler Utilities & Ghostscript",
                icon: "fas fa-terminal",
                color: "#10b981",
            },
            {
                name: "JavaScript ES6+",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "HTML5 & CSS3 Glassmorphism",
                icon: "devicon-css3-plain colored",
            },
        ],
        architecture: [
            {
                icon: "fas fa-file-upload",
                title: "Multi-Engine PDF Analysis Pipeline",
                desc: "Multi-stage fallback page counter combining <code>pdfinfo</code> (poppler-utils), <code>qpdf</code>, <code>Ghostscript</code>, and regex stream structure parsing to reliably read complex multi-page documents.",
            },
            {
                icon: "fas fa-palette",
                title: "Pixel-Sampling Color Detection Engine",
                desc: "Server-side GD graphics analyzer inspecting rendered page rasterizations with a <code>> 3%</code> color pixel threshold to accurately distinguish color pages from monochrome text.",
            },
            {
                icon: "fas fa-calculator",
                title: "Dynamic Algorithmic Price Computation",
                desc: "Automatic pricing engine calculating precise print costs: <code>(B&W pages × ₱3.00 + Color pages × ₱5.00) × Copies</code>, factoring in paper sizes (Letter, A4, Legal) and binding options.",
            },
            {
                icon: "fas fa-tasks",
                title: "5-Stage Order Lifecycle Pipeline",
                desc: "State machine managing jobs through <em>Pending &rarr; Verified &rarr; Printing &rarr; Ready for Pickup &rarr; Completed</em> with downloadable receipts (<code>receipt.php</code>).",
            },
        ],
        features: [
            {
                icon: "fas fa-laptop",
                title: "Remote Student Order Submission",
                desc: "Allows students to configure print settings, upload documents, and submit payment verification slips from mobile or desktop before arriving at the print shop.",
            },
            {
                icon: "fas fa-desktop",
                title: "Password-Protected Admin Portal",
                desc: "Staff dashboard (<code>admin.php</code>) providing print job queues, source document downloads, order status controls, and sales summary ledgers.",
            },
            {
                icon: "fas fa-clock",
                title: "30-Second Auto-Refreshing Public Queue",
                desc: "Public order display board (<code>queue.php</code>) updating in real-time to show queue positions and estimated completion times.",
            },
            {
                icon: "fas fa-broom",
                title: "Automated 7-Day Storage Cleanup",
                desc: "Integrated background sentinel purging temporary uploaded documents and payment verification slips after 7 days to maintain server efficiency.",
            },
        ],
        liveUrl: "https://printportal.hstn.me/",
        liveBtnText: "View Live Print Portal",
        isPrivate: false,
    },
    technophotobooth: {
        id: "technophotobooth",
        title: "Web-Based Digital Photobooth and Photo Customization System",
        titleSub: "Web-Based Digital Photobooth and Photo Customization System",
        badges: [
            {
                text: "EVENT APPLICATION",
                class: "primary",
                icon: "fas fa-camera-retro",
            },
            {
                text: "STI FOUNDATION WEEK",
                class: "gold",
                icon: "fas fa-calendar-check",
            },
            {
                text: "WEBRTC & CANVAS",
                class: "green",
                icon: "fas fa-layer-group",
            },
        ],
        subtitle:
            "A custom web photobooth system developed for the TechnoBytes organization during STI College Bacoor Foundation Week. Features real-time WebRTC camera capture, audio-synchronized countdown sequences, custom event frame compositing, and instant thermal strip photo printing.",
        heroImage: "projectimages/bitsbooth.webp",
        heroWidth: 1889,
        heroHeight: 945,
        heroTags: [
            {
                icon: "fas fa-video",
                text: "Zero-Latency WebRTC Camera Streaming",
            },
            {
                icon: "fas fa-layer-group",
                text: "HTML5 Canvas Frame & Sticker Compositor",
            },
            {
                icon: "fas fa-print",
                text: "Direct Thermal Print Strip Formatting",
            },
        ],
        apis: [
            {
                name: "WebRTC MediaDevices API",
                icon: "fas fa-video",
                color: "#38bdf8",
                desc: "HTML5 navigator.mediaDevices.getUserMedia camera feed capture with mirror mode",
            },
            {
                name: "HTML5 Canvas 2D Context API",
                icon: "fas fa-paint-brush",
                color: "#f59e0b",
                desc: "Real-time multi-layer frame overlay blending, sticker composition, and PNG strip rendering",
            },
            {
                name: "HTML5 Web Audio API",
                icon: "fas fa-volume-up",
                color: "#fbbf24",
                desc: "Synthesized countdown beeps, shutter release audio, and visual screen flash triggers",
            },
            {
                name: "CSS Print Media API",
                icon: "fas fa-print",
                color: "#a855f7",
                desc: "Formatted @media print style rules for instant 2x6 dual photostrip and 4x6 printouts",
            },
        ],
        techStack: [
            {
                name: "JavaScript ES6+",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "WebRTC MediaStream",
                icon: "fas fa-video",
                color: "#38bdf8",
            },
            {
                name: "HTML5 Canvas 2D",
                icon: "devicon-html5-plain colored",
            },
            {
                name: "Web Audio API",
                icon: "fas fa-volume-up",
                color: "#fbbf24",
            },
            {
                name: "CSS3 Micro-Animations",
                icon: "devicon-css3-plain colored",
            },
            {
                name: "Direct Print Media CSS",
                icon: "fas fa-print",
                color: "#a855f7",
            },
        ],
        architecture: [
            {
                icon: "fas fa-video",
                title: "WebRTC Zero-Latency Live Camera Streamer",
                desc: "Connects directly to connected USB webcams and DSLR capture cards via <code>navigator.mediaDevices.getUserMedia</code> with live mirrored preview and auto-exposure.",
            },
            {
                icon: "fas fa-stopwatch",
                title: "Synchronized 3-Shot Burst Sequencer",
                desc: "Visual and audio-cued countdown timer capturing multi-shot photos at timed intervals without interrupting the live video stream.",
            },
            {
                icon: "fas fa-object-group",
                title: "Client-Side Canvas Compositor Engine",
                desc: "Composites high-resolution STI Foundation Week graphics, organization watermarks, timestamps, and decorative borders onto captured photos.",
            },
            {
                icon: "fas fa-print",
                title: "Instant Layout & Direct Print Driver",
                desc: "Formats composite photos into standardized 2x6 dual-strip or 4x6 grid dimensions optimized for event dye-sublimation and thermal printers.",
            },
        ],
        features: [
            {
                icon: "fas fa-store-alt",
                title: "Campus Event Kiosk Architecture",
                desc: "Engineered for high-volume foot traffic during STI Foundation Week, delivering rapid photo turnarounds for hundreds of students.",
            },
            {
                icon: "fas fa-palette",
                title: "Themed Frame & Overlay Selector",
                desc: "Students choose between diverse event frame borders, organization badges, and color themes before initiating the photo capture sequence.",
            },
            {
                icon: "fas fa-volume-up",
                title: "Tactile Audio & Screen Flash Feedback",
                desc: "Beeping countdown audio, authentic shutter click sound effects, and full-screen flash animations create a fun commercial photobooth feel.",
            },
            {
                icon: "fas fa-download",
                title: "Dual Output: Physical Print & Digital PNG",
                desc: "Sends formatted strips directly to connected print dialogs while providing immediate high-resolution PNG downloads for social media sharing.",
            },
        ],
        liveUrl: "https://rebienalddev.github.io/BITS/",
        liveBtnText: "View Live Photobooth",
        isPrivate: false,
    },
    cupofstory: {
        id: "cupofstory",
        title: "Web-Based Ordering and Management System",
        titleSub: "Web-Based Ordering and Management System",
        badges: [
            {
                text: "FULL-STACK WEB SYSTEM",
                class: "primary",
                icon: "fas fa-mug-hot",
            },
            {
                text: "3-TIER ROLE WORKFLOW",
                class: "secondary",
                icon: "fas fa-user-shield",
            },
            {
                text: "PHP & MYSQL PDO",
                class: "green",
                icon: "fas fa-database",
            },
        ],
        subtitle:
            "A full-stack cafe ordering, kitchen fulfillment, and business management system engineered for specialty coffee houses. Features a customer self-ordering POS with live order tracking, a real-time barista kitchen display system (KDS) with drink preparation workflows and refund handling, and an owner administration dashboard with product catalog controls and sales analytics.",
        heroImage: "projectimages/cupofstory.webp",
        heroWidth: 1900,
        heroHeight: 963,
        heroTags: [
            {
                icon: "fas fa-coffee",
                text: "Customer POS & Live Order Lifecycle",
            },
            {
                icon: "fas fa-clipboard-check",
                text: "Real-Time Barista KDS & Refund Workflow",
            },
            {
                icon: "fas fa-chart-line",
                text: "Owner Product Catalog & Period Analytics",
            },
        ],
        apis: [
            {
                name: "Device Fingerprint & Storage API",
                icon: "fas fa-id-badge",
                color: "#60a5fa",
                desc: "Hardware fingerprinting and client-side session state for continuous order recovery and polling",
            },
            {
                name: "HTML2Canvas Rendering Engine",
                icon: "fas fa-receipt",
                color: "#f59e0b",
                desc: "Client-side thermal receipt image generation and instant customer download",
            },
            {
                name: "PHP PDO Transactional Engine",
                icon: "fas fa-database",
                color: "#34d399",
                desc: "ACID-compliant order submission, state transitions, and audit-safe database transactions",
            },
        ],
        techStack: [
            {
                name: "PHP 8 (PDO)",
                icon: "devicon-php-plain colored",
            },
            {
                name: "MySQL / MariaDB",
                icon: "devicon-mysql-plain colored",
            },
            {
                name: "JavaScript ES6+",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "Minimalist Paper UI (CSS3)",
                icon: "devicon-css3-plain colored",
            },
            {
                name: "CSS Grid & Flexbox",
                icon: "fas fa-th-large",
                color: "#38bdf8",
            },
            {
                name: "Responsive Web Design",
                icon: "fas fa-mobile-alt",
                color: "#a78bfa",
            },
        ],
        architecture: [
            {
                icon: "fas fa-cash-register",
                title: "Customer Self-Ordering POS Interface",
                desc: "Dynamic cafe menu with category filtering (Espresso, Brewed, Iced, Bakery), tray calculation with taxes, counter pickup checkout, and live order polling (Pending, Brewing, Completed, Received, Refunded).",
            },
            {
                icon: "fas fa-utensils",
                title: "Barista Live Kitchen Display System (KDS)",
                desc: "Real-time order queue with status progression, recipe checklist verification for barista drink assembly, customer refund request approvals, and order completion clearance.",
            },
            {
                icon: "fas fa-chart-bar",
                title: "Owner Administration & Analytics Dashboard",
                desc: "Inventory management to add and update products, pricing, and availability toggles, paired with period-based revenue statistics (daily, weekly, monthly) and CSV reporting export.",
            },
            {
                icon: "fas fa-scroll",
                title: "Paper Cafe Aesthetic & Anti-Vibe-Coded Design",
                desc: "Built strictly around flat paper cafe styling with warm earth tones (#fbf9f5 canvas, #4a332a espresso accents, linen borders) focusing on extreme readability, zero visual clutter, and zero bloated frameworks.",
            },
        ],
        features: [
            {
                icon: "fas fa-sync-alt",
                title: "End-to-End Order Lifecycle & State Synchronization",
                desc: "Seamless, automated polling keeps the customer ticket tracker, kitchen queue, and business dashboard perfectly in sync across every order transition.",
            },
            {
                icon: "fas fa-undo-alt",
                title: "Customer-Initiated Refund Workflow",
                desc: "Allows customers to request refunds directly from active order tickets with barista review and automated cart state clearing.",
            },
            {
                icon: "fas fa-file-invoice-dollar",
                title: "Instant Thermal Receipt Export",
                desc: "Generates branded digital receipts client-side with ticket numbers, timestamped item breakdown, and instant download via HTML2Canvas.",
            },
            {
                icon: "fas fa-server",
                title: "Hybrid Local & Cloud Database Connectivity",
                desc: "Engineered with environment auto-detection supporting local LAMPP development with automatic fallback to live cPanel MySQL clusters.",
            },
        ],
        liveUrl: "https://cupofstory.hstn.me/cupofcoffee/user/index.php",
        liveBtnText: "View Live Web App",
        isPrivate: false,
    },
    clubhub: {
        id: "clubhub",
        title: "Student Organization and Announcement Portal",
        titleSub: "Student Organization and Announcement Portal",
        badges: [
            {
                text: "FULL-STACK WEB PLATFORM",
                class: "primary",
                icon: "fas fa-users",
            },
            {
                text: "3-TIER ROLE-BASED ACCESS",
                class: "secondary",
                icon: "fas fa-user-shield",
            },
            {
                text: "CAMPUS UTILITY",
                class: "green",
                icon: "fas fa-calendar-alt",
            },
        ],
        subtitle:
            "A comprehensive multi-organization administration platform built with PHP and MySQL. Streamlines campus extracurriculars with role-based dashboards for Admins, Students, and Parents, dedicated organization hubs, announcement feeds, event calendars, and membership moderation.",
        heroImage: "projectimages/clubhub.webp",
        heroWidth: 1920,
        heroHeight: 1080,
        heroTags: [
            {
                icon: "fas fa-user-shield",
                text: "3-Tier RBAC: Admin, Student, Parent Portals",
            },
            {
                icon: "fas fa-layer-group",
                text: "5 Dedicated Academic Club Hubs",
            },
            {
                icon: "fas fa-database",
                text: "MySQL Database with Asia/Manila Time Sync",
            },
        ],
        apis: [
            {
                name: "PHP MySQLi Database API",
                icon: "fas fa-database",
                color: "#38bdf8",
                desc: "Direct relational database connection (sql204.infinityfree.com) with Asia/Manila (+08:00) timezone synchronization",
            },
            {
                name: "RESTful Action Dispatchers API",
                icon: "fas fa-exchange-alt",
                color: "#10b981",
                desc: "Modular backend action handlers (actions/add_announcement.php, actions/add_event.php, status/approve_user.php)",
            },
            {
                name: "PHP Session Security API",
                icon: "fas fa-shield-alt",
                color: "#f59e0b",
                desc: "Role-segregated session validation preventing unauthorized access between Admin, Student, and Parent views",
            },
        ],
        techStack: [
            {
                name: "PHP 8.0",
                icon: "devicon-php-plain colored",
            },
            {
                name: "MySQL / MariaDB",
                icon: "devicon-mysql-plain colored",
            },
            {
                name: "JavaScript ES6+",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "CSS3 Admin UI (admin-style.css)",
                icon: "devicon-css3-plain colored",
            },
            {
                name: "Session RBAC Security",
                icon: "fas fa-shield-alt",
                color: "#10b981",
            },
        ],
        architecture: [
            {
                icon: "fas fa-user-shield",
                title: "3-Tier Role-Based Access Control (RBAC)",
                desc: "Role-segregated portal dashboards for <strong>Admins</strong> (<code>view/admin.php</code> - user moderation, announcement & event publishing), <strong>Students</strong> (<code>view/student.php</code> - club enrollment & ticketing), and <strong>Parents</strong> (<code>view/parent.php</code> - oversight) with session security.",
            },
            {
                icon: "fas fa-building",
                title: "5 Dedicated Academic Club Portals",
                desc: "Specialized modular hubs for Journalism (<code>club/journ.php</code>), Mathematics (<code>club/math.php</code>), Science (<code>club/science.php</code>), Sports (<code>club/sports.php</code>), and Teatro (<code>club/teatro.php</code>).",
            },
            {
                icon: "fas fa-bullhorn",
                title: "Announcement & Event CRUD Pipeline",
                desc: "Secure action dispatchers (<code>actions/add_announcement.php</code>, <code>actions/add_event.php</code>, <code>actions/delete_announcement.php</code>, <code>actions/delete_event.php</code>) handling campus-wide publications.",
            },
            {
                icon: "fas fa-user-check",
                title: "Membership Moderation & Application Queue",
                desc: "Student club application queue with approval/rejection moderation (<code>status/approve_user.php</code>, <code>status/reject_user.php</code>) and member directory tracking.",
            },
        ],
        features: [
            {
                icon: "fas fa-comments",
                title: "Unified Campus Communication Feed",
                desc: "Consolidates official circulars, meeting schedules, and club activity notices into a centralized campus feed.",
            },
            {
                icon: "fas fa-user-friends",
                title: "Parental Transparency & Oversight Portal",
                desc: "Allows parents to monitor student club affiliations, event attendance, and official school activity broadcasts.",
            },
            {
                icon: "fas fa-calendar-check",
                title: "Event Scheduling & Attendee Rosters",
                desc: "Club officers schedule rehearsals, workshops, and competitions with real-time attendee tracking.",
            },
            {
                icon: "fas fa-ticket-alt",
                title: "Integrated Support & Inquiry Ticketing",
                desc: "Direct student inquiry ticketing system (<code>actions/delete_ticket.php</code>) allowing members to request club assistance.",
            },
        ],
        liveUrl: "https://spi-announcement-hub.free.nf/",
        liveBtnText: "View Live Club Hub",
        isPrivate: false,
    },
    kaido: {
        id: "kaido",
        title: "On-Device Intelligent Voice Assistant",
        titleSub: "On-Device Intelligent Voice Assistant",
        badges: [
            {
                text: "AI VOICE INTERFACE",
                class: "primary",
                icon: "fas fa-microphone",
            },
            {
                text: "KAIDO BRAIN MEMORY",
                class: "green",
                icon: "fas fa-brain",
            },
            {
                text: "LOCAL NEURAL SPEECH",
                class: "secondary",
                icon: "fas fa-wave-square",
            },
            {
                text: "PYTHON & GTK 3",
                class: "blue",
                icon: "fab fa-python",
            },
        ],
        subtitle:
            "A high-performance minimalist desktop voice dictation and agent interface. Built with Python, GTK 3, and faster-whisper, Kaido integrates Kaido Brain for continuous context persistence, low-latency voice commanding, multi-request prompt batching, live screen capture via FreeDesktop ScreenCast portal, real-time LLM token monitoring, and seamless execution dispatch to AI agents and Linux terminals.",
        heroImage: "projectimages/kaido.webp",
        heroWidth: 1920,
        heroHeight: 1200,
        heroTags: [
            {
                icon: "fas fa-brain",
                text: "Kaido Brain Persistent Memory Engine",
            },
            {
                icon: "fas fa-microphone-alt",
                text: "Local Neural Speech-to-Text & VAD",
            },
            {
                icon: "fas fa-desktop",
                text: "ScreenCast Portal Display Context Integration",
            },
            {
                icon: "fas fa-chart-pie",
                text: "Live Token & Session Usage Gauges",
            },
        ],
        apis: [
            {
                name: "Kaido Brain Memory Engine",
                icon: "fas fa-database",
                color: "#a855f7",
                desc: "Embedded SQLite-backed memory architecture storing cross-session context, project decisions, and developer preferences with zero token bloat",
            },
            {
                name: "Faster-Whisper Engine",
                icon: "fas fa-wave-square",
                color: "#60a5fa",
                desc: "CPU-optimized int8 neural inference delivering fast, accurate local speech transcription",
            },
            {
                name: "FreeDesktop ScreenCast DBus API",
                icon: "fas fa-camera",
                color: "#f59e0b",
                desc: "Secure Wayland and X11 portal integration capturing active screens for multimodal context",
            },
            {
                name: "Edge TTS Neural Synthesizer",
                icon: "fas fa-volume-up",
                color: "#34d399",
                desc: "Natural voice output for AI agent response playback with adjustable speaking rates",
            },
        ],
        techStack: [
            {
                name: "Python 3",
                icon: "devicon-python-plain colored",
            },
            {
                name: "SQLite 3 (Kaido Brain)",
                icon: "fas fa-database",
                color: "#a855f7",
            },
            {
                name: "GTK 3 / PyGObject",
                icon: "fas fa-window-restore",
                color: "#3b82f6",
            },
            {
                name: "faster-whisper",
                icon: "fas fa-brain",
                color: "#10b981",
            },
            {
                name: "FFmpeg Audio Pipeline",
                icon: "fas fa-sliders-h",
                color: "#ef4444",
            },
            {
                name: "Edge-TTS & Speech-Dispatcher",
                icon: "fas fa-headphones",
                color: "#8b5cf6",
            },
            {
                name: "Linux DBus / FreeDesktop Portal",
                icon: "fas fa-terminal",
                color: "#f59e0b",
            },
        ],
        architecture: [
            {
                icon: "fas fa-brain",
                title: "Kaido Brain Continuous Context Architecture",
                desc: "Indexes conversations, project metadata, and session notes into an embedded SQLite database, providing continuous recall across coding sessions without token bloat.",
            },
            {
                icon: "fas fa-layer-group",
                title: "Dark Floating HUD & Always-On-Top Window",
                desc: "Crafted with a sleek dark aesthetic (#0c0c0e canvas, zinc borders, monospace telemetry) designed to stay unobtrusively pinned above developer IDEs and terminals.",
            },
            {
                icon: "fas fa-microphone",
                title: "Dual Workflow: Interactive GUI & Global Shortcut Daemon",
                desc: "Includes both a full-featured PyGObject control center and a lightweight global shortcut background daemon (Kaido Toggle) for instant push-to-talk workflows.",
            },
            {
                icon: "fas fa-tachometer-alt",
                title: "Live LLM Session Token Gauges",
                desc: "Continuously monitors active Antigravity session transcripts and displays live context token counts, model tier limits, and visual warning bars.",
            },
            {
                icon: "fas fa-paper-plane",
                title: "Direct Antigravity & Terminal Dispatch",
                desc: "Automatically routes speech commands and attached screenshot context into active agent sessions, headless worker processes, or system terminals.",
            },
        ],
        features: [
            {
                icon: "fas fa-brain",
                title: "Kaido Brain Persistent Memory Engine",
                desc: "Embedded SQLite-backed continuous context architecture (brain.db) that indexes conversations, developer preferences, project scopes, and milestone audit logs across sessions with zero token overhead.",
            },
            {
                icon: "fas fa-spell-check",
                title: "Phonetic Developer Auto-Correction",
                desc: "Equipped with custom regex vocabularies and phonetic replacements to reliably catch developer keywords, git commands, and project nomenclature.",
            },
            {
                icon: "fas fa-camera-retro",
                title: "One-Click Screen Attachment",
                desc: "Attaches screen context with a single toggle, allowing users to ask queries about visible code, compiler errors, or designs seamlessly.",
            },
            {
                icon: "fas fa-forward",
                title: "Customizable TTS Speech Rate & Thinking Presets",
                desc: "Cycle playback speeds (1x to 3x) and adjust agent thinking levels (Low, Med, High) on the fly with instantaneous visual feedback.",
            },
            {
                icon: "fab fa-github",
                title: "Open Source Codebase",
                desc: "Source code publicly available on GitHub with clear documentation and setup instructions for Linux power users.",
            },
        ],
        liveUrl: "https://github.com/Rebienald/Kaido",
        liveBtnText: "View Source Code on GitHub",
        isPrivate: false,
    },
    ipadpdf: {
        id: "ipadpdf",
        title: "AI-Integrated Offline PDF Reader and Study Assistant for Low-Spec Devices",
        titleSub: "AI-Integrated Offline PDF Reader and Study Assistant for Low-Spec Devices",
        badges: [
            {
                text: "OFFLINE-FIRST AI TOOL",
                class: "primary",
                icon: "fas fa-file-pdf",
            },
            {
                text: "LOW-SPEC DEVICE OPTIMIZED",
                class: "green",
                icon: "fas fa-tablet-alt",
            },
            {
                text: "OPEN SOURCE",
                class: "secondary",
                icon: "fas fa-code-branch",
            },
        ],
        subtitle:
            "An offline-first PDF reading and study platform that runs on legacy, low-memory devices. It pairs optimized document rendering with Gemini-powered quiz generation and document Q&A, SQLite library management, and Supabase synchronization.",
        heroImage: "projectimages/ipadPDF.webp",
        heroWidth: 1900,
        heroHeight: 954,
        heroTags: [
            {
                icon: "fas fa-tablet-alt",
                text: "Optimized for First-Generation iPads (iOS 5, 256MB RAM)",
            },
            {
                icon: "fas fa-brain",
                text: "Gemini Quiz Generation & Document Q&A",
            },
            {
                icon: "fas fa-database",
                text: "SQLite Library + Supabase Storage Sync",
            },
        ],
        techStack: [
            {
                name: "Flask",
                icon: "devicon-flask-original",
            },
            {
                name: "Python",
                icon: "devicon-python-plain colored",
            },
            {
                name: "PyMuPDF",
                icon: "fas fa-file-pdf",
                color: "#ef4444",
            },
            {
                name: "Pillow",
                icon: "fas fa-image",
                color: "#f59e0b",
            },
            {
                name: "SQLite",
                icon: "devicon-sqlite-plain colored",
            },
            {
                name: "Supabase Storage",
                icon: "devicon-supabase-plain colored",
            },
            {
                name: "Google Gemini API",
                icon: "fas fa-robot",
                color: "#38bdf8",
            },
            {
                name: "HTML5 & CSS3",
                icon: "devicon-html5-plain colored",
            },
        ],
        features: [
            {
                icon: "fas fa-file-pdf",
                title: "Offline-First PDF Rendering",
                desc: "Developed an offline-first PDF reading platform using Flask, PyMuPDF, and Pillow, featuring optimized grayscale JPEG rendering to minimize memory consumption on first-generation iPads (iOS 5, 256MB RAM).",
            },
            {
                icon: "fas fa-brain",
                title: "AI Quiz Generation & Document Q&A",
                desc: "Integrated Gemini-powered quiz generation (5–20 questions) with deduplication, caching, document-based Q&A, API key rotation, and backup-key failover.",
            },
            {
                icon: "fas fa-database",
                title: "Library, Sync & Offline Caching",
                desc: "Implemented SQLite-based library and quiz management with Supabase Storage synchronization, background-threaded PDF rendering and backups, GZIP compression, and AppCache-powered offline caching.",
            },
        ],
        liveUrl: "https://ipad-pdf.onrender.com/",
        liveBtnText: "View Live App",
        isPrivate: false,
    },
    localllm: {
        id: "localllm",
        title: "Local LLM- Powered Document-Aware Conversational AI Platform with GUI",
        titleSub: "Local LLM- Powered Document-Aware Conversational AI Platform with GUI",
        badges: [
            {
                text: "LOCAL LLM CHAT PLATFORM",
                class: "primary",
                icon: "fas fa-microchip",
            },
            {
                text: "PRIVACY-FIRST OFFLINE",
                class: "green",
                icon: "fas fa-shield-alt",
            },
            {
                text: "DOCUMENT-AWARE",
                class: "secondary",
                icon: "fas fa-file-alt",
            },
        ],
        subtitle:
            "A fully local, document-aware conversational AI web platform with a graphical chat interface. It connects to locally hosted Ollama models, streams responses in real time, ingests PDFs and code files, and persists multi-session history in SQLite — all without sending data to the cloud.",
        heroImage: "projectimages/localAI.webp",
        heroWidth: 1920,
        heroHeight: 1200,
        heroTags: [
            {
                icon: "fas fa-bolt",
                text: "Streaming Responses over Server-Sent Events",
            },
            {
                icon: "fas fa-file-import",
                text: "Drag-and-Drop PDF & Code Document Ingestion",
            },
            {
                icon: "fas fa-history",
                text: "SQLite Multi-Session Chat History",
            },
        ],
        techStack: [
            {
                name: "Flask",
                icon: "devicon-flask-original",
            },
            {
                name: "Python",
                icon: "devicon-python-plain colored",
            },
            {
                name: "Ollama",
                icon: "fas fa-microchip",
                color: "#a78bfa",
            },
            {
                name: "SQLite",
                icon: "devicon-sqlite-plain colored",
            },
            {
                name: "PyMuPDF",
                icon: "fas fa-file-pdf",
                color: "#ef4444",
            },
            {
                name: "Server-Sent Events",
                icon: "fas fa-bolt",
                color: "#f59e0b",
            },
            {
                name: "JavaScript",
                icon: "devicon-javascript-plain colored",
            },
            {
                name: "Marked.js",
                icon: "fas fa-code",
                color: "#38bdf8",
            },
        ],
        features: [
            {
                icon: "fas fa-microchip",
                title: "Local, Document-Aware AI Chat",
                desc: "Developed a local, document-aware conversational AI platform with a Flask backend and a web-based chat GUI powered by self-hosted Ollama models, enabling fully offline model selection, Markdown-rendered responses, and privacy-first inference.",
            },
            {
                icon: "fas fa-bolt",
                title: "Real-Time Streaming & Document Ingestion",
                desc: "Engineered real-time streaming chat over Server-Sent Events (SSE) with a 32K-token context window, plus drag-and-drop ingestion of PDFs and code/text files using PyMuPDF text extraction and attachment-aware prompting.",
            },
            {
                icon: "fas fa-history",
                title: "Multi-Session History & Model Switching",
                desc: "Implemented SQLite-backed multi-session conversation history with a sidebar to create, title, load, and delete chats, alongside live model switching and graceful error handling when the local Ollama service is unavailable.",
            },
        ],
        liveUrl:
            "https://github.com/rebienalddev/AI-Integrated-Offline-PDF-Reader-and-Study-Assistant-for-Low-Spec-Devices",
        liveBtnText: "View Source Code on GitHub",
        isPrivate: false,
    },
    nasiobot: {
        id: "nasiobot",
        title: "Automated Discord Subscription Gatekeeper and Member Management Bot for Nas.io Communities",
        titleSub: "Automated Discord Subscription Gatekeeper & Member Management Bot",
        badges: [
            {
                text: "DISCORD COMMUNITY AUTOMATION",
                class: "primary",
                icon: "fab fa-discord",
            },
            {
                text: "SUBSCRIPTION ENFORCEMENT",
                class: "green",
                icon: "fas fa-user-shield",
            },
            {
                text: "OPEN SOURCE",
                class: "secondary",
                icon: "fas fa-code-branch",
            },
        ],
        subtitle:
            "An automated Discord membership verification and subscription enforcement bot for Nas.io communities. It connects Nas.io billing events to Discord through Zapier webhooks, persists subscriber-to-Discord mappings in MongoDB, and automatically grants or revokes server access.",
        heroImage: "projectimages/NASIOIMG.webp",
        heroWidth: 1635,
        heroHeight: 1030,
        heroTags: [
            {
                icon: "fas fa-bolt",
                text: "Zapier Webhook Subscription Synchronization",
            },
            {
                icon: "fas fa-database",
                text: "MongoDB Subscriber Identity Mapping",
            },
            {
                icon: "fas fa-user-slash",
                text: "Automated Kick & Prune Enforcement",
            },
        ],
        techStack: [
            {
                name: "Node.js",
                icon: "devicon-nodejs-plain colored",
            },
            {
                name: "Discord.js",
                icon: "fab fa-discord",
                color: "#5865F2",
            },
            {
                name: "Express",
                icon: "devicon-express-original",
            },
            {
                name: "MongoDB",
                icon: "devicon-mongodb-plain colored",
            },
            {
                name: "Mongoose",
                icon: "fas fa-leaf",
                color: "#880000",
            },
            {
                name: "Zapier",
                icon: "fas fa-bolt",
                color: "#ff4f00",
            },
            {
                name: "Nas.io",
                icon: "fas fa-globe",
                color: "#22c55e",
            },
            {
                name: "Render",
                icon: "fas fa-server",
                color: "#46e3b7",
            },
        ],
        features: [
            {
                icon: "fas fa-bolt",
                title: "Subscription Webhook Synchronization",
                desc: "Developed a Node.js Discord bot (discord.js v14 + Express) integrated with Nas.io through Zapier webhooks, automatically whitelisting new subscribers on signup and revoking access when a membership expires.",
            },
            {
                icon: "fas fa-user-check",
                title: "Slash-Command Verification & Directory",
                desc: "Implemented slash commands for email-based account linking and verification, a paginated subscriber directory with interactive button navigation, and a bulk /prune-unsubscribed routine with permission and role-hierarchy safeguards.",
            },
            {
                icon: "fas fa-database",
                title: "Cloud Subscriber Identity Mapping",
                desc: "Persisted subscriber-to-Discord mappings in cloud-hosted MongoDB via Mongoose, keeping payment status, server access, and automated kick logic synchronized in real time.",
            },
        ],
        liveUrl: "https://github.com/rebienalddev/nasiobot",
        liveBtnText: "View Source Code on GitHub",
        isPrivate: false,
    },
};

document.addEventListener("DOMContentLoaded", () => {
    const projectModal = document.getElementById("projectModal") || document.getElementById("samaiModal");
    const contentEl = document.getElementById("projectModalDynamicContent");
    const closeProjectBtn =
        document.getElementById("closeProjectModalBtn") || document.getElementById("closeSamaiModalBtn");
    const closeProjectFooterBtn =
        document.getElementById("closeProjectModalFooterBtn") || document.getElementById("closeSamaiModalFooterBtn");
    const liveBtn = document.getElementById("projectModalLiveBtn");
    const liveBtnText = document.getElementById("projectModalLiveBtnText");
    const liveBtnIcon = document.getElementById("projectModalLiveBtnIcon");
    function renderProjectModal(projectId) {
        const data = PROJECT_MODAL_DATA[projectId] || PROJECT_MODAL_DATA.infowhiz;
        if (!contentEl) return;
        const techHtml = (data.techStack || [])
            .map(
                (t) => `
                            <span class="proj-min-tech-tag">${t.name}</span>
                        `
            )
            .join("");
        const highlights = data.features && data.features.length > 0 ? data.features : data.architecture || [];
        const highlightsHtml = highlights
            .map((f) => {
                const cleanDesc = (f.desc || "").replace(/<\/?(code|em|strong|span|i|div)[^>]*>/gi, "");
                return `
                                <li class="proj-min-highlight-item">
                                    <span class="proj-min-highlight-bullet">&bull;</span>
                                    <div class="proj-min-highlight-text">
                                        <strong>${f.title}:</strong> <span>${cleanDesc}</span>
                                    </div>
                                </li>
                            `;
            })
            .join("");
        let galleryHtml = "";
        if (data.gallery && data.gallery.length > 0) {
            const galleryItemsHtml = data.gallery
                .map(
                    (g) => `
                                <div class="proj-min-gallery-item" data-full-img="${g.img}" data-caption="${g.caption || g.title}">
                                    <img loading="lazy" src="${g.img}" alt="${g.title}" class="proj-min-gallery-img">
                                    <span class="proj-min-gallery-label">${g.title}</span>
                                </div>
                            `
                )
                .join("");
            galleryHtml = `
                                <div class="proj-min-section">
                                    <h4 class="proj-min-section-title">// SYSTEM SCREENSHOTS</h4>
                                    <div class="proj-min-gallery-grid">
                                        ${galleryItemsHtml}
                                    </div>
                                </div>
                            `;
        }
        const categoryText = data.badges && data.badges[0] ? data.badges[0].text : "SELECTED WORK";
        contentEl.innerHTML = `
                            <div class="proj-min-header">
                                <div class="proj-min-meta">
                                    <span class="proj-min-category">// ${categoryText}</span>
                                    ${data.isPrivate ? '<span class="proj-min-private-tag">PRIVATE DEPLOYMENT</span>' : ""}
                                </div>
                                <h2 id="projectModalTitle" class="proj-min-title">${data.title}</h2>
                                <p class="proj-min-desc">${data.subtitle}</p>
                            </div>

                            ${
                                data.heroImage
                                    ? `<div class="proj-min-hero">
                                <img src="${data.heroImage}" alt="${data.title} Interface" class="proj-min-hero-img" width="${data.heroWidth || 1600}" height="${data.heroHeight || 900}" loading="lazy">
                            </div>`
                                    : ""
                            }

                            <div class="proj-min-body">
                                <div class="proj-min-section">
                                    <h4 class="proj-min-section-title">// KEY CAPABILITIES & IMPACT</h4>
                                    <ul class="proj-min-highlights-list">
                                        ${highlightsHtml}
                                    </ul>
                                </div>

                                <div class="proj-min-section">
                                    <h4 class="proj-min-section-title">// TECHNOLOGIES & TOOLS</h4>
                                    <div class="proj-min-tech-wrap">
                                        ${techHtml}
                                    </div>
                                </div>

                                ${galleryHtml}
                            </div>
                        `;
        if (liveBtn) {
            liveBtn.href = data.liveUrl;
            if (data.isPrivate) {
                liveBtn.removeAttribute("target");
                if (liveBtnText) liveBtnText.innerText = data.liveBtnText || "Inquire About Project";
                if (liveBtnIcon) liveBtnIcon.className = "fas fa-arrow-right";
            } else {
                liveBtn.setAttribute("target", "_blank");
                liveBtn.setAttribute("rel", "noopener noreferrer");
                if (liveBtnText) liveBtnText.innerText = data.liveBtnText || "View Live Project";
                if (liveBtnIcon) liveBtnIcon.className = "fas fa-arrow-up-right-from-square";
            }
        }
    }
    let modalScrollY = 0;
    window.openProjectModal = function (projectId) {
        if (!projectModal) return;
        if (!projectModal.classList.contains("active")) {
            modalScrollY = window.scrollY || window.pageYOffset || 0;
        }
        renderProjectModal(projectId);
        projectModal.classList.add("active");
        projectModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        document.documentElement.classList.add("modal-open");
        document.body.classList.add("modal-open");
        playClickSound();
    };
    window.closeProjectModal = function () {
        if (!projectModal) return;
        projectModal.classList.remove("active");
        projectModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        document.documentElement.classList.remove("modal-open");
        document.body.classList.remove("modal-open");
        requestAnimationFrame(() => window.scrollTo({ top: modalScrollY, left: 0, behavior: "instant" }));
        playClickSound();
    };
    window.openSamaiModal = () => window.openProjectModal("samai");
    window.closeSamaiModal = window.closeProjectModal;
    if (closeProjectBtn) closeProjectBtn.addEventListener("click", window.closeProjectModal);
    if (closeProjectFooterBtn) closeProjectFooterBtn.addEventListener("click", window.closeProjectModal);
    if (projectModal) {
        renderProjectModal("infowhiz");
        projectModal.addEventListener("click", (e) => {
            if (e.target === projectModal) window.closeProjectModal();
        });
    }
    const lightbox = document.getElementById("samaiLightbox");
    const lightboxImg = document.getElementById("samaiLightboxImg");
    const lightboxCaption = document.getElementById("samaiLightboxCaption");
    const closeLightboxBtn = document.getElementById("closeSamaiLightboxBtn");
    window.openSamaiLightbox = function (src, caption) {
        if (!lightbox || !lightboxImg) return;
        lightboxImg.src = src;
        if (lightboxCaption) lightboxCaption.innerText = caption || "";
        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");
        playClickSound();
    };
    window.closeSamaiLightbox = function () {
        if (!lightbox) return;
        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");
        playClickSound();
    };
    if (closeLightboxBtn) closeLightboxBtn.addEventListener("click", window.closeSamaiLightbox);
    if (lightbox) {
        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox || e.target === closeLightboxBtn) {
                window.closeSamaiLightbox();
            }
        });
    }
    document.addEventListener("click", (e) => {
        const galleryItem = e.target.closest(".samai-gallery-item, .proj-min-gallery-item");
        if (galleryItem) {
            const fullImg = galleryItem.getAttribute("data-full-img");
            const caption = galleryItem.getAttribute("data-caption");
            if (fullImg) {
                window.openSamaiLightbox(fullImg, caption);
            }
        }
    });
    document.addEventListener("click", (e) => {
        const certCard = e.target.closest(".cert-card");
        if (!certCard) return;
        const certImg = certCard.querySelector(".cert-img");
        if (!certImg || !certImg.getAttribute("src")) return;
        const title = certCard.querySelector(".cert-info h4");
        const issuer = certCard.querySelector(".cert-info p");
        const caption = [title && title.textContent.trim(), issuer && issuer.textContent.trim()]
            .filter(Boolean)
            .join(" — ");
        window.openSamaiLightbox(certImg.src, caption);
    });
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (lightbox && lightbox.classList.contains("active")) {
                window.closeSamaiLightbox();
                return;
            }
            if (projectModal && projectModal.classList.contains("active")) {
                window.closeProjectModal();
            }
        }
    });
    document.addEventListener(
        "click",
        (e) => {
            const card = e.target.closest(".project-card");
            if (!card) return;
            if (Date.now() - globalMarqueeDragTimestamp < 350) {
                e.preventDefault();
                e.stopPropagation();
                return false;
            }
            e.preventDefault();
            e.stopPropagation();
            let projectId = card.getAttribute("data-project-id");
            if (!projectId) {
                const href = card.getAttribute("href") || "";
                const text = card.textContent || "";
                const privateAttr = card.getAttribute("data-private-project") || "";
                if (href.includes("samai") || text.includes("SamAI") || privateAttr === "SamAI") projectId = "samai";
                else if (href.includes("infowhiz") || text.includes("InfoWhiz")) projectId = "infowhiz";
                else if (href.includes("PortPing") || href.includes("ping") || text.includes("PortPing"))
                    projectId = "portping";
                else if (href.includes("printportal") || text.includes("Print Portal")) projectId = "printportal";
                else if (
                    href.includes("TechnoPhotobooth") ||
                    text.includes("TechnoBytes") ||
                    text.includes("Photobooth")
                )
                    projectId = "technophotobooth";
                else if (href.includes("cupofstory") || text.includes("Cup Of Story")) projectId = "cupofstory";
                else if (href.includes("club") || text.includes("Club Hub")) projectId = "clubhub";
                else if (href.includes("Kaido") || href.includes("kaido") || text.includes("Kaido"))
                    projectId = "kaido";
            }
            if (projectId && window.openProjectModal) {
                window.openProjectModal(projectId);
            }
        },
        true
    );
});

