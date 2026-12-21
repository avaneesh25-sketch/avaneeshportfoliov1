/**
 * Verified Portfolio Data for Avaneesh Pramod (/work)
 * Every metric, role, date, and claim is traced directly to verified local sources and supplied decks.
 */

export const PROFILE_META = {
  name: "Avaneesh Pramod",
  roleLine: "Engineer · Builder · Product",
  email: "avaneeshpramod25@gmail.com",
  github: "https://github.com/avaneesh25-sketch",
  linkedin: "https://www.linkedin.com/in/avaneesh-pramod-805527280",
  resumes: [
    { label: "Product Resume (PDF)", href: "../content/work/product-resume.pdf" },
    { label: "Founder's Office Resume (PDF)", href: "../content/work/founders-office-resume.pdf" }
  ]
};

export const LENSES = [
  { id: "recent", label: "Recent (5)" },
  { id: "all", label: "All (13)" },
  { id: "ai-web", label: "AI & Systems" },
  { id: "strategy", label: "Strategy & Cases" },
  { id: "ventures", label: "Ventures" },
  { id: "hardware", label: "Hardware" }
];

export const PROJECTS = [
  {
    id: "dobby",
    number: "01",
    slug: "dobby",
    title: "Dobby",
    category: "Local AI Assistant",
    tag: "LOCAL AI / MCP",
    lenses: ["ai-web"],
    recentFlow: true,
    heroOrbit: true,
    featured: true,
    accent: "#72B8CB",
    monogram: "DB",
    visualType: "dobby",
    question: "Which decisions should my AI assistant leave to me?",
    verifiedMetric: "Python · Qt · Ollama · MCP · SQLite",
    verifiedSummary:
      "Windows local-first AI desktop assistant built with Python, Qt, Ollama, MCP, and SQLite—combining everyday vs. reasoning model routing, MCP tool calling, explicit human approval gates, and local task orchestration.",
    repoHref: "https://github.com/avaneesh25-sketch/dobby-local-ai-agent",
    repoLabel: "GitHub Repo (dobby-local-ai-agent)",
    role: "Creator & Systems Architect",
    problem:
      "Cloud agents trade away privacy, predictable cost, and explicit control over what executes on a personal machine.",
    approach:
      "Built around local Ollama inference, structured MCP tool integrations, permissions policies, and human-in-the-loop approval checkpoints before sensitive actions run.",
    outcomes: [
      "Runs locally on personal hardware using Ollama model routing",
      "Separates routine execution from deeper reasoning workflows",
      "Enforces explicit human approval before destructive or external tool calls"
    ],
    learned:
      "Trust in an AI agent comes less from autonomy and more from clarity about when it pauses to ask.",
    route: "/work/projects/dobby"
  },
  {
    id: "chrysalis",
    number: "02",
    slug: "chrysalis",
    title: "Chrysalis",
    category: "Product Growth Strategy · 2029",
    tag: "EDTECH / AI STRATEGY",
    lenses: ["strategy", "ai-web"],
    recentFlow: true,
    heroOrbit: true,
    featured: true,
    accent: "#C8D0DA",
    monogram: "CH",
    visualType: "photo",
    image: "./assets/projects/chrysalis-award.jpg",
    imageAlt: "Avaneesh Pramod and team winning 1st Runners Up at the Masters' Union x Chrysalis One Day Challenge",
    imageCaption: "Masters' Union × Chrysalis One Day Challenge — 1st Runners Up",
    award: {
      medal: "silver",
      label: "1st Runners Up",
      event: "Masters' Union × Chrysalis Challenge"
    },
    deckHref: "./assets/decks/chrysalis-growth-strategy.pptx",
    deckLabel: "Download Growth Strategy Deck (PPTX · 7 slides)",
    question: "How do you scale teacher-first AI from 850+ to 5,000 schools without adding student screen time?",
    verifiedMetric: "1st Runners Up · 850+ → 5,000 Schools Plan",
    verifiedSummary:
      "1st Runners Up at the Masters' Union × Chrysalis One Day Challenge. Designed a 3-year product growth strategy ('Human Potential at Scale') using teacher-first AI ('Ask Chrysalis', Human Potential Card, Potential Passport) and association-led distribution to map 850+ baseline schools to a 5,000-school 2029 ambition.",
    role: "Product & Growth Strategist (1st Runners Up Team)",
    problem:
      "School leaders resist student-facing AI screen bloat, yet fragmented student records prevent teachers from turning holistic strengths into personalised offline interventions.",
    approach:
      "Anchored the entry wedge on 'Ask Chrysalis' (teacher-first conversational intelligence + Human Potential Card + Potential Passport), paired with a 21-day Human Potential Discovery Programme (~33% eval-to-paid target), association workshops (NISA/AIPSA/IPN), and a gated 90-day pilot proposal.",
    outcomes: [
      "Awarded 1st Runners Up at the Masters' Union × Chrysalis One Day Challenge",
      "Mapped a 5.9× growth architecture (850 base + 4,952 gross wins at ~85% retention → 5,000 schools by 2029)",
      "Modelled acquisition economics (~₹20.7k allocated/win, 4.1-month illustrative payback, ≥50% AI gross margin scale gate)"
    ],
    learned:
      "In K-12 EdTech, the buyer is the school leader and the champion is the teacher—winning adoption means reducing teacher friction rather than adding student screens.",
    route: "/work/projects/chrysalis"
  },
  {
    id: "wayfare-copilot",
    number: "03",
    slug: "wayfare-copilot",
    title: "Wayfare Copilot",
    category: "Connected Trip Operations · TBO VoyageHack 4.0",
    tag: "TRAVEL AI / ORCHESTRATION",
    lenses: ["ai-web", "strategy"],
    recentFlow: true,
    heroOrbit: true,
    featured: true,
    accent: "#5D8BFF",
    monogram: "WC",
    visualType: "photo",
    image: "./assets/projects/wayfare-img-1.jpg",
    imageAlt: "Wayfare Copilot connected trip operations illustration",
    imageCaption: "TBO VoyageHack 4.0 / PS 06 — Team Virus Byeeerus",
    deckHref: "./assets/decks/wayfare-copilot-tbo.pdf",
    deckLabel: "Open Presentation Deck (PDF · 3 pages)",
    question: "When one flight cancels, how should AI orchestrate four linked bookings without removing the travel advisor?",
    verifiedMetric: "TBO VoyageHack 4.0 · ₹14L/mo Illustrative ROI",
    verifiedSummary:
      "Built for TBO VoyageHack 4.0 (PS 06, Team Virus Byeeerus): a connected-trip copilot and Disruption Sentinel that monitors multi-supplier itineraries (flight, transfer, hotel, activity), prepares unified recovery plans, and executes changes only after advisor and traveler approval.",
    role: "Product & AI Workflow Architect (Team Virus Byeeerus)",
    problem:
      "When a flight like AI-402 cancels, travel advisors manually check every downstream supplier separately—creating costly delays across transfers, late check-ins, and booked activities.",
    approach:
      "Designed an event-driven Disruption Sentinel across Discover → Personalize → Compare → Book → Manage → Recover, governed by explicit human-in-the-loop approval ('AI Prepares → Advisor Approves → Wayfare Executes') plus role permissions, audit logs, duplicate protection, and manual fallback.",
    outcomes: [
      "End-to-end 4-booking cascade recovery workflow (flight, airport transfer, hotel late check-in, desert safari)",
      "Human-approved automation model with explicit safeguards and supplier adapter validation",
      "Illustrative ROI model: ₹14 lakh/month savings before fixed costs across 10,000 eligible cases/month"
    ],
    learned:
      "High-stakes operational AI succeeds when it absorbs cross-supplier complexity and hands the human a single clear decision.",
    route: "/work/projects/wayfare-copilot"
  },
  {
    id: "perfora",
    number: "04",
    slug: "perfora",
    title: "Perfora Growth Case",
    category: "D2C Unit Economics & CRO",
    tag: "GROWTH / UNIT ECONOMICS",
    lenses: ["strategy", "ventures"],
    heroOrbit: false,
    featured: true,
    accent: "#E86A33",
    monogram: "PF",
    visualType: "perfora",
    deckHref: "./assets/decks/perfora-growth-case.pptx",
    deckLabel: "Download Growth Case Deck (PPTX · 3 slides)",
    question: "Why fix checkout and RTO leaks before spending another rupee on ads?",
    verifiedMetric: "₹2.07 Cr → ₹6.00 Cr 6-Month Roadmap",
    verifiedSummary:
      "Diagnosed a ₹2.00 Cr/month marketing spend delivering -₹66 Lakhs net monthly loss (1.03x Net ROAS vs. 1.54x break-even, 60% COD, 20% RTO, 40% checkout completion) and structured a 5-lever 6-month profitability roadmap gated strictly by Net ROAS ≥ 1.6x.",
    role: "Growth & Financial Strategist",
    problem:
      "Ad-to-PDP mismatches, manual coupon clutter, a ₹0 free-gift cart bug, and unverified COD orders (20% RTO) drove true delivered CAC from ₹666 to ₹1,132.",
    approach:
      "Sequenced five gated levers—(1) RTO reduction (20%→10%) via UPI defaults & COD OTP, (2) Checkout UX & Ad-to-PDP deep links (CVR 2.0%→2.6%), (3) Pack-of-2 AOV lift (₹900→₹1,050), (4) Day 30–40 replenishment CRM (Repeat 23%→30%), and (5) Traffic scaling only after Net ROAS ≥ 1.6x.",
    outcomes: [
      "Isolated exact monthly revenue leakage (-₹0.63 Cr cancellations/RTO; 40% checkout drop-off; ₹0 cart bug)",
      "Built a 5-phase gated growth plan projecting delivered net revenue from ₹2.07 Cr to ₹6.00 Cr",
      "Stress-tested profitability across 3 traffic-cost scenarios (+₹0.85 Cr flat, +₹0.39 Cr at +15% cost, +₹0.09 Cr at +25% cost)"
    ],
    learned:
      "Scaling paid traffic on top of a leaky funnel just accelerates losses—unit-economics gates turn growth from guesswork into engineering.",
    route: "/work/projects/perfora"
  },
  {
    id: "pepperfry",
    number: "05",
    slug: "pepperfry",
    title: "Pepperfry Benchmark",
    category: "Omnichannel CX Consulting",
    tag: "CX RESEARCH / CONSULTING",
    lenses: ["strategy"],
    heroOrbit: false,
    featured: true,
    accent: "#D94C2B",
    monogram: "PP",
    visualType: "photo",
    image: "./assets/projects/pepperfry-cover.png",
    imageAlt: "Pepperfry Furniture Experience Benchmark cover slide",
    imageCaption: "Masters' Union × Pepperfry Live Consulting Challenge",
    deckHref: "./assets/decks/pepperfry-furniture-benchmark.pptx",
    deckLabel: "Download Consulting Deck (PPTX · 15 slides)",
    question: "Why does a brand with a million-item catalogue lose customer trust right after checkout?",
    verifiedMetric: "15-Slide CX Audit · 5-Brand Benchmark",
    verifiedSummary:
      "Masters' Union × Pepperfry Live Consulting Challenge. Benchmarked Pepperfry against Urban Ladder, IKEA, WoodenStreet, and Wakefit across website, digital trust, Delhi NCR studio visits (SS Plaza & AIPL Joy Street), and post-purchase delivery, installation, and escalation.",
    role: "Live Consulting Team Member (Masters' Union × Pepperfry)",
    problem:
      "Pepperfry scored 8.0/10 on website breadth (31/35 portfolio score) yet dropped to 7.2/10 in digital trust—and customer support fell from 9/10 at purchase to 4/10 returns, 3/10 warranty, and 2/10 escalation.",
    approach:
      "Combined primary store mystery audits (SS Plaza Gurugram & AIPL Joy Street Sector 66), empathy mapping, 9-stage customer journey analysis, and 5-brand competitive benchmarking to redesign around 'One Accountable Experience' instead of four fragmented handoffs.",
    outcomes: [
      "Pinpointed the -0.8 website-to-digital-trust gap and the 4-handoff post-purchase failure chain (store → warehouse → 3PL → technician)",
      "Proposed 6 digital confidence moves (Guided Discovery, Shop the Look, Quality Passport, Price Confidence, Assisted Digital, AR+AI Room Plan)",
      "Designed a 4-stage studio transformation framework (See → Understand → Test → Trust) anchored on hands-on product demos"
    ],
    learned:
      "Customers rarely ask for more choice when a catalogue is already huge—they ask for confidence before buying and single-point ownership after paying.",
    route: "/work/projects/pepperfry"
  },
  {
    id: "spill",
    number: "06",
    slug: "spill",
    title: "SPILL",
    category: "Brand & Product Build",
    tag: "BRAND / PRODUCT",
    lenses: ["ventures"],
    recentFlow: true,
    heroOrbit: true,
    featured: true,
    accent: "#D7AD79",
    monogram: "SP",
    visualType: "spill",
    asset: "./assets/spill-logo.png",
    cardImage: "./assets/projects/spill-mug-front.png",
    cardImageAlt: "SPILL black ceramic mug 3D front render",
    image: "./assets/projects/spill-cover.png",
    imageAlt: "SPILL GTM Strategy for the Workday Coffee Occasion slide 1",
    imageCaption: "SPILL — GTM Strategy for the Workday Coffee Occasion (Slide 1)",
    deckHref: "./assets/decks/spill-gtm-deck.pdf",
    deckLabel: "Open Full GTM Slide Deck (PDF)",
    question: "What would bring someone back tomorrow?",
    verifiedMetric: "Workday Coffee GTM · 3D Ceramic Build",
    verifiedSummary:
      "Go-to-market strategy and product brand build for the workday coffee occasion—from need-gap positioning to custom 3D ceramic vessel modeling and original packaging artwork.",
    role: "Product & Brand Builder",
    problem:
      "Standing out in a crowded consumer category requires a physical and visual experience memorable enough to earn a second visit.",
    approach:
      "Designed cohesive physical-to-digital product assets—including custom 3D ceramic vessel modeling in Blender and original artwork—paired with first-principles product positioning.",
    outcomes: [
      "Original SPILL brand identity and custom 3D obsidian ceramic mug model",
      "End-to-end visual language connecting tactile object design with digital storytelling"
    ],
    learned:
      "Physical craft sets the expectation, but habit and consistency decide whether a customer returns.",
    route: "/work/projects/spill"
  },
  {
    id: "casify",
    number: "07",
    slug: "casify",
    title: "Casify",
    category: "Product Experience",
    tag: "PRODUCT / UX",
    lenses: ["strategy"],
    heroOrbit: false,
    featured: false,
    accent: "#B87542",
    monogram: "CF",
    visualType: "casify",
    repoHref: "https://github.com/avaneesh25-sketch/CASSIFY",
    repoLabel: "GitHub Repo (CASSIFY)",
    extraLinks: [
      { label: "Landing Page Mockup", href: "./assets/casify/index.html" },
      { label: "Competitor Dashboard Mockup", href: "./assets/casify/dashboard.html" }
    ],
    question: "Where would a first-time user hesitate?",
    verifiedMetric: "HTML Mockups · Submission & Deadline Tracking",
    verifiedSummary:
      "Product experience and interactive HTML mockups (landing page + competitor submission-tracking dashboard) designed to remove first-time onboarding friction and keep case-competition deadlines clear.",
    role: "Product Manager & UX Designer",
    problem:
      "First-time users frequently drop off when onboarding asks for commitment before demonstrating clear value.",
    approach:
      "Mapped the end-to-end user journey to isolate hesitation moments, simplify choices, and prioritize high-leverage product interactions.",
    outcomes: [
      "Structured problem framing, user journey flows, and interface prioritization",
      "Focused scope around reducing time-to-clarity for new visitors"
    ],
    learned:
      "Every extra decision on screen taxes attention; great product UX removes questions before users have to ask them.",
    route: "/work/projects/casify"
  },
  {
    id: "7-senses",
    number: "08",
    slug: "7-senses",
    title: "7 Senses",
    category: "E-Commerce Venture",
    tag: "COMMERCE / SHOPIFY",
    lenses: ["ventures"],
    recentFlow: true,
    heroOrbit: true,
    featured: true,
    accent: "#D7AD79",
    monogram: "7S",
    visualType: "7-senses",
    question: "Could better supplier terms give us room to grow?",
    verifiedMetric: "1,000+ users · +20% margin · 30+ SKUs",
    verifiedSummary:
      "Co-founder & Team Lead (Masters' Union Dropshipping Challenge, Jul '26). Built a customized Shopify storefront ('Everything you need. All in one place.'), negotiated 10+ vendors for 20% margin gain, launched 30+ SKUs to 1,000+ users in 3 months, and owned UX, payments, and Meta Ads.",
    role: "Co-founder & Team Lead",
    problem:
      "Thin e-commerce margins leave no room to test paid acquisition or iterate storefront conversion.",
    approach:
      "Renegotiated directly with 10+ suppliers before scaling traffic, built a customized Shopify storefront ('All in one. Made for you.') owning UX and payment integration, and iterated Meta Ads creatives and targeting.",
    outcomes: [
      "Negotiated 10+ vendors to achieve a 20% margin improvement",
      "Launched a 30+ SKU catalogue reaching 1,000+ storefront users within 3 months",
      "Customized Shopify theme UX, checkout payments, and Meta Ads optimization end-to-end"
    ],
    learned:
      "Unit economics start in supplier conversations long before the first ad impression runs.",
    route: "/work/projects/7-senses"
  },
  {
    id: "coffee-koffee",
    number: "09",
    slug: "coffee-koffee",
    title: "Coffee Koffee",
    category: "D2C Coffee Venture",
    tag: "D2C / OPERATIONS",
    lenses: ["ventures"],
    heroOrbit: true,
    featured: true,
    accent: "#B87542",
    monogram: "CK",
    visualType: "coffee-koffee",
    cardImage: "./assets/projects/coffee-koffee-cover.png",
    cardImageAlt: "Coffee Koffee deck cover with stacked wordmark",
    cardImagePos: "left top",
    image: "./assets/projects/coffee-koffee-cover.png",
    imageAlt: "Coffee Koffee — From Cloud Kitchen to QSR strategic deck cover",
    imageCaption: "Coffee Koffee — From Cloud Kitchen to QSR (Deck Cover)",
    secondaryImage: "./assets/projects/coffee-koffee-poster.png",
    secondaryCaption: "Campus promotional poster (₹65 Black / ₹70 Milk · Brewed Fresh)",
    deckHref: "./assets/decks/coffee-koffee-deck.pdf",
    deckLabel: "Open Full Coffee Koffee Deck (PDF)",
    question: "Could I personalise a cup of coffee and still serve fifty a day?",
    verifiedMetric: "0 → 50 cups/day",
    verifiedSummary:
      "Founded a personalized D2C campus coffee venture (Jan–May '25, Bengaluru), scaling from 0 to 50 cups per day by managing sourcing, pricing, and custom recipes shaped by direct customer feedback.",
    role: "Founder & Operator",
    problem:
      "Personalized drinks build loyalty, yet daily campus rush windows punish slow or overly complex preparation.",
    approach:
      "Standardized core sourcing and prep workflows while keeping targeted recipe customization fast enough for repeat daily volume, adjusting pricing directly from customer feedback.",
    outcomes: [
      "Scaled daily demand organically from 0 to 50 cups/day",
      "Managed end-to-end sourcing, pricing, and customer-specific recipes",
      "Used tight daily feedback loops to drive repeat orders"
    ],
    learned:
      "You can tweak a recipe in minutes; the only metric that matters is whether the same customer comes back tomorrow.",
    route: "/work/projects/coffee-koffee"
  },
  {
    id: "wearable-bio-tracker",
    number: "10",
    slug: "wearable-bio-tracker",
    title: "Wearable Bio-Tracker",
    category: "Athlete Hardware + Discovery",
    tag: "HARDWARE / DISCOVERY",
    lenses: ["hardware"],
    heroOrbit: true,
    featured: true,
    accent: "#7CB897",
    monogram: "BT",
    visualType: "bio-tracker",
    image: "./assets/projects/wearable-bio-tracker-flowchart.png",
    imageAlt: "Wearable Bio-Tracker embedded system architecture flowchart",
    imageCaption: "Design Diagram — Embedded System Flowchart (ECG, DHT11, Arrhythmia Check & Blynk Cloud)",
    imageIsDiagram: true,
    question: "Which signals did athletes actually want to track?",
    verifiedMetric: "15 athlete interviews · 4-member team",
    verifiedSummary:
      "Led a 4-member team (Aug–Dec '24) building a wearable prototype tracking heart rate, SpO2, and fatigue. Interviews with 15 athletes reshaped the roadmap to prioritize arrhythmia detection.",
    role: "Team Lead & Hardware Product Owner",
    problem:
      "Hardware teams easily overload a wrist device with sensors that drain power without solving the athlete's sharpest risk.",
    approach:
      "Paired embedded sensor prototyping (HR, SpO2, fatigue) with structured field interviews across 15 athletes to separate nice-to-have telemetry from mission-critical alerts.",
    outcomes: [
      "Conducted 15 athlete discovery interviews that directly reprioritized the roadmap",
      "Focused core signal pipeline on arrhythmia detection alongside HR, SpO2, and fatigue",
      "Directed a 4-member cross-disciplinary hardware and firmware team"
    ],
    learned:
      "I could fit a dozen sensors on a wrist. Talking to athletes taught me which readings actually mattered.",
    route: "/work/projects/wearable-bio-tracker"
  },
  {
    id: "therapeutic-exoskeleton",
    number: "11",
    slug: "therapeutic-exoskeleton",
    title: "Therapeutic Exoskeleton",
    category: "Clinical Rehab Hardware",
    tag: "MEDTECH / CAD",
    lenses: ["hardware"],
    heroOrbit: true,
    featured: false,
    accent: "#72B8CB",
    monogram: "EX",
    visualType: "exoskeleton",
    question: "How do I translate a physiotherapist’s observations into a mechanical design?",
    verifiedMetric: "5-member team · Clinical-advisor validated",
    verifiedSummary:
      "Directed a 5-member team (Feb '24) translating physiotherapist interviews into mechanical and clinical specifications for a post-stroke gait rehabilitation exoskeleton.",
    role: "Team Lead",
    problem:
      "Rehabilitation mechanics often fail in clinic settings when engineers design around ideal lab kinematics instead of therapist workflow constraints.",
    approach:
      "Interviewed physiotherapists to map real gait-training cues, translated qualitative observations into Fusion 360 mechanical tolerances, and iterated with clinical advisors.",
    outcomes: [
      "Led a 5-member engineering team from clinical discovery to working prototype",
      "Translated physiotherapist observations directly into mechanical specifications",
      "Prototype validated by clinical advisors for post-stroke gait rehabilitation"
    ],
    learned:
      "Great hardware requirements live in the phrasing of the clinician watching a patient take one difficult step.",
    route: "/work/projects/therapeutic-exoskeleton"
  },
  {
    id: "tesla-turbine",
    number: "12",
    slug: "tesla-turbine",
    title: "Tesla Turbine",
    category: "Fluid Dynamics Prototype",
    tag: "MECHANICAL / R&D",
    lenses: ["hardware"],
    heroOrbit: true,
    featured: false,
    accent: "#A69E91",
    monogram: "TT",
    visualType: "turbine",
    question: "How close could I get to the numbers on paper?",
    verifiedMetric: "95% predicted performance accuracy",
    verifiedSummary:
      "Individual contributor build of a working bladeless Tesla turbine prototype, validating fluid-dynamics calculations within 95% of predicted performance.",
    role: "Individual Mechanical & Systems Builder",
    problem:
      "Boundary-layer disk turbines look clean on paper, yet spacing tolerances and surface finish quickly create wide gaps between theory and test bench output.",
    approach:
      "Modeled boundary-layer fluid dynamics mathematically, fabricated the multi-disk rotor assembly, and benchmarked measured output directly against analytical predictions.",
    outcomes: [
      "Fabricated and tested a working Tesla turbine prototype solo",
      "Validated physical output within 95% of analytical fluid-dynamics predictions"
    ],
    learned:
      "Closing the last 5% between a spreadsheet calculation and spinning hardware teaches more than ten textbooks.",
    route: "/work/projects/tesla-turbine"
  },
  {
    id: "cinematic-portfolio",
    number: "13",
    slug: "cinematic-portfolio",
    title: "Cinematic Portfolio",
    category: "3D Interactive Web Experience",
    tag: "BLENDER / THREE.JS",
    lenses: ["ai-web"],
    heroOrbit: false,
    featured: false,
    accent: "#D7AD79",
    monogram: "3D",
    visualType: "portfolio",
    question: "What if you could step inside my workspace?",
    verifiedMetric: "Blender V16 → Three.js WebGL",
    verifiedSummary:
      "First-person Blender-to-Three.js interactive studio featuring CRT power-on choreography, 3D turntable, animated workstation camera routes, and a seamless `/work` monitor takeover.",
    role: "Creative Technologist & Developer",
    problem:
      "Standard portfolio grids flatten multidisciplinary work into identical boxes and hide the personality behind how someone builds.",
    approach:
      "Authored a custom nighttime studio in Blender, paired it with WebGL camera choreography, and built a scroll-driven `/work` storytelling canvas with real 3D props and a playable Mini-LM sandbox.",
    outcomes: [
      "Custom Blender studio workstation with baked camera choreography and monitor handoff",
      "Unified Three.js interactive showcase featuring real hardware models, SPILL mug, and Dobby"
    ],
    learned:
      "When the medium itself demonstrates systems craft, visitors understand how you think before reading a single bullet.",
    route: "/work/projects/cinematic-portfolio"
  }
];

export const CAPABILITIES = [
  {
    id: "feasibility",
    code: "LAYER 01",
    title: "Technical Feasibility",
    subtitle: "Automation, AI, Electronics & Systems",
    accent: "#72B8CB",
    items: [
      "Electrical engineering",
      "Artificial intelligence",
      "Automation (PROSAFE / CENTUM VP)",
      "System architecture",
      "Hardware development"
    ],
    proof: [
      "Yokogawa: Zero-defect PROSAFE / CENTUM VP safety-system commissioning across international refinery deployments",
      "Dobby: Local Ollama model routing, MCP tool execution & human approval gates",
      "Hardware R&D: Wearable Bio-Tracker, Therapeutic Exoskeleton, Tesla Turbine (95% predicted accuracy)"
    ]
  },
  {
    id: "desirability",
    code: "LAYER 02",
    title: "User Desirability",
    subtitle: "Discovery, Research & Product Experience",
    accent: "#7CB897",
    items: ["Customer discovery", "Problem identification", "User research", "Product experience"],
    proof: [
      "Wearable Bio-Tracker: 15 athlete interviews reshaped the product roadmap to prioritize arrhythmia detection",
      "Pepperfry CX Audit: Store mystery visits & 5-brand benchmark isolated the post-purchase trust collapse (9/10 → 2/10)",
      "Yokogawa: 10+ client discovery calls informed 100+ HMI graphics, cutting post-deployment change requests"
    ]
  },
  {
    id: "viability",
    code: "LAYER 03",
    title: "Business Viability",
    subtitle: "Ventures, Economics & Commercial Strategy",
    accent: "#D7AD79",
    items: ["Entrepreneurship", "Commercial strategy", "Pricing", "Unit economics", "Business operations"],
    proof: [
      "Chrysalis (1st Runners Up): Scaled 850+ → 5,000 schools growth plan with gated acquisition & retention economics",
      "7 Senses: Negotiated pricing with 10+ vendors for 20% margin gain; scaled 30+ SKUs to 1,000+ users in 3 months",
      "Perfora Case: Built 5-lever unit-economics turnaround (₹2.07 Cr → ₹6.00 Cr) gated strictly by Net ROAS ≥ 1.6x"
    ]
  },
  {
    id: "execution",
    code: "LAYER 04",
    title: "Execution",
    subtitle: "Prioritization, Stakeholders & Delivery",
    accent: "#E2C59F",
    items: ["Product prioritisation", "Stakeholder management", "Cross-functional coordination", "Roadmaps and delivery"],
    proof: [
      "Yokogawa GET: Cut project handover cycle time by 20% across engineering, procurement & QA",
      "Wayfare Copilot: Architected 4-booking cascade recovery workflow with explicit human-in-the-loop approval gates",
      "Coffee Koffee: Scaled personalized D2C campus venture from 0 to 50 cups/day via daily ops & feedback loops"
    ]
  }
];

export const CAPABILITY_BRIDGES = {
  "desirability+feasibility": {
    title: "Discovery-Driven Systems Engineering",
    summary: "Turning field and user pain points directly into technical architecture instead of building in isolation.",
    examples: [
      "Wearable Bio-Tracker: 15 athlete interviews redirected engineering priority toward arrhythmia detection.",
      "Wayfare Copilot: Mapped travel advisor pain points into an event-driven Disruption Sentinel with human approval gates.",
      "Exoskeleton: Physiotherapist interviews translated into clinical-advisor-validated hardware specs."
    ]
  },
  "feasibility+viability": {
    title: "Technically Grounded Unit Economics",
    summary: "Pairing system build ownership with margin, tooling, and operational constraints.",
    examples: [
      "7 Senses: Owned custom Shopify storefront UX, payment integration, and Meta Ads alongside 10+ vendor negotiations (+20% margin).",
      "Perfora Case: Diagnosed ₹0 free-gift cart bug, 20% RTO, and 40% checkout drop-off before gating ad spend at Net ROAS ≥ 1.6x."
    ]
  },
  "execution+feasibility": {
    title: "Zero-Defect Cross-Functional Delivery",
    summary: "Bridging engineering specs, procurement dependencies, QA gates, and executive roadmaps.",
    examples: [
      "Yokogawa GET: Redesigned engineering–procurement–QA handover workflows, cutting cycle time by 20%.",
      "Weekly executive dashboards kept 3 concurrent automation tracks on schedule with zero scope rework."
    ]
  },
  "desirability+viability": {
    title: "Customer Feedback → Repeat Demand",
    summary: "Using direct user loops to tune pricing, offering mix, and conversion.",
    examples: [
      "Coffee Koffee: Scaled 0 → 50 cups/day through customer-specific recipes and direct feedback.",
      "Chrysalis (1st Runners Up): Designed a 21-day teacher-first discovery pilot (~33% eval-to-paid) to scale 850+ → 5,000 schools."
    ]
  },
  "execution+viability": {
    title: "0→1 Venture & Operating Cadence",
    summary: "Executing sourcing, launch timelines, and commercial priorities under real constraints.",
    examples: [
      "7 Senses: Coordinated 10+ suppliers from vendor negotiation through Shopify payment launch within a 3-month sprint.",
      "Coffee Koffee: Ran end-to-end daily campus operations from sourcing to pricing."
    ]
  },
  "desirability+execution": {
    title: "Roadmap Prioritization from User Signal",
    summary: "Translating stakeholder and user feedback into concrete scope calls.",
    examples: [
      "Pepperfry Audit: Synthesized Delhi NCR store visits & 5-brand benchmarks into a single-owner post-purchase redesign.",
      "Wearable Bio-Tracker: Directed a 4-member team and reprioritized roadmap around arrhythmia detection after athlete research."
    ]
  }
};

export const EXPERIENCE_SUMMARY = [
  {
    org: "Yokogawa India Limited",
    role: "Graduate Engineer Trainee — Process Safety & Automation",
    period: "Mar '25 – May '26 · Bengaluru",
    highlight: "20% handover cycle-time reduction · Zero rework · Converted full-time after 6-month evaluation"
  },
  {
    org: "Yokogawa India Limited",
    role: "Engineering Intern — Process Safety & Automation",
    period: "Jun '23 – Jul '23 · Bengaluru",
    highlight: "10+ client discovery calls · 100+ PROSAFE/CENTUM VP graphics · First-pass FAT approval"
  },
  {
    org: "Bharat Electronics Limited (BEL)",
    role: "Summer Intern — Electrical & Communication Systems",
    period: "Bengaluru",
    highlight: "Single-line electrical diagram audit · Applied grid distribution QA standards"
  }
];

export const EDUCATION_SUMMARY = [
  {
    school: "Masters' Union",
    program: "PGP in Technology & Business Management (PGP-TBM YLC Cohort C7)",
    location: "Gurugram",
    detail: "1st Runners Up (Chrysalis Growth Challenge) · Applied venture building, consulting & product execution."
  },
  {
    school: "REVA University",
    program: "B.E. Electrical & Electronics Engineering",
    location: "Bengaluru",
    detail: "Class Representative, Department Club Organizer, Model UN Delegate · Hardware & control systems."
  }
];

export const CERTIFICATIONS = [
  "PROSAFE Safety System Configuration (Yokogawa)",
  "CENTUM VP DCS Engineering (Yokogawa)",
  "Field Instruments, Fieldbus & Plant Resource Manager (Yokogawa)",
  "C++ Programming Fundamentals"
];

export const JOURNEY_TIMELINE = [
  {
    id: "masters-union",
    year: "2026 →",
    org: "Masters’ Union",
    location: "Gurugram",
    role: "PGP in Technology & Business Management (PGP-TBM YLC Cohort C7)",
    accent: "#D7AD79",
    badges: ["1st Runners Up · Chrysalis", "1,000+ Users · 7 Senses", "Live Consulting · Pepperfry"],
    drawerLabel: "what I built there",
    defaultOpen: true,
    projectIds: ["chrysalis", "7-senses", "pepperfry", "perfora", "wayfare-copilot", "spill", "casify", "coffee-koffee"]
  },
  {
    id: "independent",
    year: "2025–26",
    org: "Independent Studio Builds",
    location: "Local / Personal",
    role: "Local AI Agents & Interactive 3D Creative Engineering",
    accent: "#72B8CB",
    badges: ["Local Ollama + MCP", "Blender V16 → WebGL"],
    drawerLabel: "what I built there",
    defaultOpen: false,
    projectIds: ["dobby", "cinematic-portfolio"]
  },
  {
    id: "yokogawa",
    year: "2023–26",
    org: "Yokogawa India Limited",
    location: "Bengaluru",
    role: "Graduate Engineer Trainee (Mar '25–May '26) & Engineering Intern (Jun–Jul '23)",
    accent: "#7CB897",
    badges: ["-20% Handover Cycle Time", "Zero Rework", "10+ Discovery Calls · 100+ HMI Graphics", "Converted Full-Time"],
    drawerLabel: "the work behind it",
    defaultOpen: false,
    highlights: [
      {
        tag: "WORKFLOW REDESIGN",
        title: "20% Faster Project Handovers",
        detail: "Redesigned engineering–procurement–QA operating cadence across concurrent refinery safety projects with zero scope rework."
      },
      {
        tag: "SAFETY COMMISSIONING",
        title: "PROSAFE & CENTUM VP Systems",
        detail: "Delivered zero-defect safety-system commissioning across international deployments and weekly executive status dashboards."
      },
      {
        tag: "CLIENT DISCOVERY",
        title: "100+ Operator HMI Graphics",
        detail: "Captured operator pain points across 10+ client discovery calls, achieving first-pass FAT approval with zero rework."
      }
    ]
  },
  {
    id: "reva",
    year: "2021–25",
    org: "REVA University",
    location: "Bengaluru",
    role: "B.E. Electrical & Electronics Engineering",
    accent: "#B87542",
    badges: ["Class Representative", "Department Club Organizer", "Model UN Delegate"],
    drawerLabel: "what I built there",
    defaultOpen: false,
    projectIds: ["wearable-bio-tracker", "therapeutic-exoskeleton", "tesla-turbine"]
  },
  {
    id: "bel",
    year: "INTERN",
    org: "Bharat Electronics Limited (BEL)",
    location: "Bengaluru",
    role: "Summer Intern — Electrical & Communication Systems",
    accent: "#A69E91",
    badges: ["Single-Line Electrical Diagrams", "Grid Distribution QA Standards"],
    drawerLabel: null,
    defaultOpen: false,
    highlights: []
  }
];
