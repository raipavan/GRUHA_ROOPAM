import type { Core } from "@strapi/strapi";
import { heroStages, LEGACY_HERO_TITLE, luxeHomepage, spaces } from "./seed/luxe";
import { showcaseHomepage, showcasePopulate } from "./seed/showcase";

const projects = [
  {
    title: "The Courtyard House",
    slug: "the-courtyard-house",
    category: "Residential",
    location: "Whitefield, Bengaluru",
    year: "2024",
    area: "6,400 sq ft",
    summary:
      "A two-storey family home wrapped around a quiet central court, where concrete, teak and water meet.",
    description:
      "The Courtyard House was conceived as a retreat from a busy street. Two linear blocks frame a planted court, pulling light and air deep into the plan. Exposed concrete is softened with teak screens, while a shallow reflecting pool cools the living spaces in summer. The interiors carry the same palette inside — lime plaster, oak, linen and brass — so the garden never feels far away.",
    highlights: ["Central landscaped court", "Exposed concrete & teak", "Passive cooling", "Turnkey interiors"],
    featured: true,
    order: 1,
  },
  {
    title: "Terra Villa",
    slug: "terra-villa",
    category: "Residential",
    location: "Sadashivanagar, Bengaluru",
    year: "2023",
    area: "4,800 sq ft",
    summary: "A warm, earth-toned villa built for a family of five and their two dogs.",
    description:
      "Terra Villa uses locally sourced stone, terracotta jaali screens and deep verandahs to keep the house cool without relying on air conditioning. The plan opens completely to the garden, with sliding teak doors that disappear into the walls. Interiors are deliberately quiet: textured walls, hand-finished floors and a kitchen designed around a long family table.",
    highlights: ["Terracotta screens", "Deep verandahs", "Local stone", "Pet-friendly garden"],
    featured: true,
    order: 2,
  },
  {
    title: "The Quiet Penthouse",
    slug: "the-quiet-penthouse",
    category: "Interiors",
    location: "Indiranagar, Bengaluru",
    year: "2024",
    area: "3,200 sq ft",
    summary: "A full interior transformation of a penthouse into a calm, gallery-like home.",
    description:
      "The brief was simple: make it feel like a deep breath. We removed heavy false ceilings, opened the kitchen to the living space and rebuilt the palette around stone, linen and warm wood. A double-height stair hall becomes the heart of the home, washed with light from a new skylight.",
    highlights: ["Full interior fit-out", "New skylight", "Custom joinery", "Art lighting"],
    featured: true,
    order: 3,
  },
  {
    title: "Meridian Works",
    slug: "meridian-works",
    category: "Commercial",
    location: "Hebbal, Bengaluru",
    year: "2023",
    area: "42,000 sq ft",
    summary: "A workplace campus designed around daylight, courtyards and quiet focus.",
    description:
      "Meridian Works rethinks the Indian office floorplate. Instead of deep, sealed plates, the building steps around two planted courts, bringing daylight within eight metres of every desk. Materials are robust and honest — polished concrete, oak, powder-coated steel — and the interiors were delivered as a single turnkey package.",
    highlights: ["Two internal courts", "Daylight-led planning", "Turnkey delivery", "LEED-oriented services"],
    featured: false,
    order: 4,
  },
  {
    title: "House of Light",
    slug: "house-of-light",
    category: "Residential",
    location: "Jayanagar, Bengaluru",
    year: "2022",
    area: "5,100 sq ft",
    summary: "A compact urban house organised around a top-lit stair and a double-height living room.",
    description:
      "On a tight plot, House of Light borrows space vertically. A sculptural stair brings daylight down through the centre of the plan, while the living room opens to a small, intensely planted garden. The material story is restrained: white plaster, pale oak and a single black steel line that ties the interiors together.",
    highlights: ["Top-lit stair", "Double-height living", "Compact urban plot", "Custom steelwork"],
    featured: false,
    order: 5,
  },
  {
    title: "Studio Verde",
    slug: "studio-verde",
    category: "Interiors",
    location: "Koramangala, Bengaluru",
    year: "2024",
    area: "2,600 sq ft",
    summary: "A calm, plant-filled studio for a creative practice, delivered in fourteen weeks.",
    description:
      "Studio Verde is a working studio rather than a showpiece. We kept the existing shell, added a long oak bench, a generous kitchen and a wall of plants that doubles as a divider. Acoustic panels are wrapped in linen, and every surface is chosen to age gracefully.",
    highlights: ["14-week delivery", "Acoustic linings", "Repurposed shell", "Bespoke oak joinery"],
    featured: false,
    order: 6,
  },
];

const services = [
  {
    title: "Architecture & Design",
    slug: "architecture",
    summary: "Site studies, concept design, drawings and approvals — the whole design journey.",
    description:
      "We begin with how you want to live, not with a style. Site, light, climate and budget shape every decision, and you see the design develop through models, renders and material samples.",
    deliverables: ["Feasibility & site study", "Concept & schematic design", "3D visualisation", "Working drawings & approvals"],
    order: 1,
  },
  {
    title: "Structural Construction",
    slug: "construction",
    summary: "In-house execution with our own engineers, supervisors and vetted crews.",
    description:
      "Our construction team works from the same drawings as the design team, which removes the usual gaps between intent and execution. You get weekly site reports, transparent BOQs and a single point of contact.",
    deliverables: ["RCC & steel structure", "MEP coordination", "Quality & safety audits", "Weekly progress reporting"],
    order: 2,
  },
  {
    title: "Interior Design",
    slug: "interiors",
    summary: "Material palettes, custom joinery and lighting designed room by room.",
    description:
      "Interiors are where a house becomes a home. We design joinery, lighting, finishes and furniture as one composition, then execute it with the same team that built the shell.",
    deliverables: ["Space planning", "Material & lighting design", "Custom furniture", "Styling & handover"],
    order: 3,
  },
  {
    title: "Turnkey Execution",
    slug: "turnkey",
    summary: "One contract, one team, one accountable handover date.",
    description:
      "From demolition to the last cushion, we take responsibility for the entire project. Fixed scope, staged payments and a single schedule you can actually plan around.",
    deliverables: ["Single-point contract", "Procurement & logistics", "Site supervision", "Snag-free handover"],
    order: 4,
  },
  {
    title: "Renovation & Retrofit",
    slug: "renovation",
    summary: "Thoughtful upgrades to existing homes, offices and apartments.",
    description:
      "Sometimes the smartest move is to stay. We retrofit structure, services and interiors to make existing spaces safer, brighter and far more comfortable — without losing what makes them yours.",
    deliverables: ["Structural assessment", "Services upgrade", "Layout rework", "Finish renewal"],
    order: 5,
  },
  {
    title: "Project Management",
    slug: "project-management",
    summary: "Independent oversight for owners who already have a design team.",
    description:
      "If you have drawings but need someone in your corner on site, our project managers control cost, quality and schedule while keeping every consultant aligned.",
    deliverables: ["Cost control", "Vendor coordination", "Schedule tracking", "Owner reporting"],
    order: 6,
  },
  {
    title: "Interior Design & Build",
    slug: "interior-design-and-build",
    summary: "Bespoke residential & studio interiors — designed, fabricated and installed by one workshop.",
    description:
      "We carry architectural clarity inside: spatial planning, custom Burma-teak joinery, natural stone masonry, layered lighting and turnkey soft furnishing delivered end to end.",
    deliverables: ["Space planning & 3D views", "Bespoke joinery & wardrobes", "Stone, wood & lighting design", "Turnkey installation & styling"],
    order: 7,
  },
  {
    title: "Construction (Civil)",
    slug: "construction-civil",
    summary: "End-to-end civil & structural construction with in-house engineers and vetted crews.",
    description:
      "Soil investigation, RCC foundations, multi-storey framing, masonry, MEP and waterproofing executed under strict line-item BOQs, cube tests and weekly progress reporting.",
    deliverables: ["Soil test & structural engineering", "RCC frame & slabs", "Masonry, waterproofing & MEP", "Weekly site supervision & QA"],
    order: 8,
  },
  {
    title: "Project Management Consultancy",
    slug: "project-management-consultancy",
    summary: "Owner-side project management protecting cost, quality and delivery timelines.",
    description:
      "For clients with an existing design team, our project managers lead BOQ benchmarking, contractor tendering, site quality audits, stage-bill certification and critical-path scheduling.",
    deliverables: ["BOQ estimation & tendering", "Contractor & vendor audits", "Milestone cost & schedule control", "Weekly client reporting"],
    order: 9,
  },
];

const processSteps = [
  {
    number: "01",
    title: "Listen",
    description:
      "We visit the site, understand the brief, the budget and the way your family actually lives. No drawings yet — just questions.",
    order: 1,
  },
  {
    number: "02",
    title: "Design",
    description:
      "Concepts, plans, 3D views and material samples. We iterate together until the design feels inevitable, then freeze the scope.",
    order: 2,
  },
  {
    number: "03",
    title: "Estimate",
    description:
      "A transparent, line-by-line BOQ with no hidden items. You approve the cost before a single bag of cement arrives.",
    order: 3,
  },
  {
    number: "04",
    title: "Build",
    description:
      "Our engineers and supervisors run the site. You get weekly reports, photo updates and one number to call.",
    order: 4,
  },
  {
    number: "05",
    title: "Handover",
    description:
      "A joint snag walk, deep clean, documentation pack and a one-year workmanship warranty. Then we hand you the keys.",
    order: 5,
  },
];

const testimonials = [
  {
    quote:
      "They were the only team who asked how we cook before designing the kitchen. Two years in, the house still works exactly the way they promised.",
    author: "Ananya & Rohit Menon",
    role: "Homeowners",
    project: "The Courtyard House",
    rating: 5,
    order: 1,
  },
  {
    quote:
      "Weekly photos, a clean site, and a handover date that actually held. As an NRI client, that peace of mind was worth everything.",
    author: "Sridhar Rao",
    role: "NRI client",
    project: "Terra Villa",
    rating: 5,
    order: 2,
  },
  {
    quote:
      "The interiors feel calm in a way I could not have specified myself. Every material has aged beautifully — nothing looks dated.",
    author: "Meera Kapoor",
    role: "Homeowner",
    project: "The Quiet Penthouse",
    rating: 5,
    order: 3,
  },
];

const team = [
  {
    name: "Arjun Varma",
    role: "Principal Architect",
    bio: "Leads design across residential and commercial work. Twenty years of practice in Bangalore.",
    order: 1,
  },
  {
    name: "Lakshmi Iyer",
    role: "Head of Interiors",
    bio: "Builds material palettes and custom joinery with a quiet, tactile sensibility.",
    order: 2,
  },
  {
    name: "Vikram Reddy",
    role: "Construction Director",
    bio: "Runs site operations, quality and safety across every Griha Roopam project.",
    order: 3,
  },
  {
    name: "Sneha Kulkarni",
    role: "Project Manager",
    bio: "Keeps schedules, budgets and clients aligned from first sketch to handover.",
    order: 4,
  },
];

const siteSetting = {
  brandName: "GRIHA ROOPAM",
  brandMark: "GR",
  tagline: "Design · Build · Belong",
  phone: "+91 9110409979",
  email: "info@griharoopam.com",
  address: "8th Main, 13th A Cross, Judicial Layout, GKVK Post",
  city: "Bengaluru - 560065",
  hours: "Monday – Saturday, 9:30 – 18:30",
  instagram: "https://instagram.com/griharoopam",
  whatsapp: "https://wa.me/919110409979",
  mapEmbed:
    "https://maps.google.com/maps?q=Judicial%20Layout%2C%20GKVK%20Post%2C%20Bengaluru%20560065&t=&z=15&ie=UTF8&iwloc=&output=embed",
  footerNote: "Architecture, construction and interiors — under one roof.",
  navLinks: [
    { label: "Projects", href: "/projects", external: false },
    { label: "Services", href: "/services", external: false },
    { label: "About Us", href: "/about", external: false },
    { label: "Blog", href: "/blog", external: false },
    { label: "Contact", href: "/contact", external: false },
  ],
  serviceDropdownLinks: [
    { label: "Interior Design & Build", href: "/services/interior-design-and-build", external: false },
    { label: "Construction (Civil)", href: "/services/construction-civil", external: false },
    { label: "Project Management Consultancy", href: "/services/project-management-consultancy", external: false },
  ],
  navCtaLabel: "Let's talk",
  navCtaHref: "/contact",
  footerExploreLinks: [
    { label: "Projects", href: "/projects", external: false },
    { label: "Services", href: "/services", external: false },
    { label: "About Us", href: "/about", external: false },
    { label: "Blog", href: "/blog", external: false },
    { label: "Contact", href: "/contact", external: false },
  ],
  footerServices: [
    "Architecture & Design",
    "Structural Construction",
    "Interior Design",
    "Turnkey Execution",
  ],
  footerHeadings: {
    explore: "Explore",
    services: "What we do",
    contact: "Get in touch",
  },
  notFoundEyebrow: "404",
  notFoundTitle: "This room doesn't exist yet.",
  notFoundBody:
    "The page you were looking for has moved or never made it off the drawing board.",
  titleTemplate: "%s | Griha Roopam",
  seo: {
    seoTitle: "Griha Roopam — Design, Build, Belong",
    seoDescription:
      "Griha Roopam is a design-and-build studio in Bangalore crafting considered residences, workspaces and interiors — architecture, construction and interiors under one roof.",
    focusKeyword: "design and build Bangalore",
    secondaryKeywords:
      "construction company Bangalore, interior design Bangalore, turnkey interiors Bengaluru, residential architects Bangalore",
    ogType: "website",
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "LocalBusiness",
    metaTitle: "Griha Roopam — Design, Build, Belong",
    metaDescription:
      "Griha Roopam is a design-and-build studio in Bangalore crafting considered residences, workspaces and interiors — architecture, construction and interiors under one roof.",
  },
};

const homepage = {
  eyebrow: "Architecture · Construction · Interiors",
  title: "We build homes that feel like you.",
  subtitle:
    "A design-and-build studio crafting considered residences, workspaces and interiors across Bangalore.",
  ctaLabel: "Start your project",
  ctaHref: "/contact",
  heroSecondaryCtaLabel: "Explore projects",
  heroSecondaryCtaHref: "/projects",
  scrollHint: "Scroll to build",
  heroStages: [
    {
      label: "Site",
      kicker: "00 — SITE",
      title: "A plot, and a question.",
      body: "We read the land first — its levels, its light, and the way it already moves. Then we draw.",
    },
    {
      label: "Foundation",
      kicker: "01 — FOUNDATION",
      title: "Good homes start below ground.",
      body: "Soil tests, setting out, footings and plinth. The work no one photographs is the work everything rests on.",
    },
    {
      label: "Structure",
      kicker: "02 — STRUCTURE",
      title: "Brick by brick, on a checked grid.",
      body: "Laterite and wire-cut brick rise between an RCC frame — every course plumbed, every opening set where the light asks.",
    },
    {
      label: "Shell",
      kicker: "03 — SHELL",
      title: "Timber, tile, and the first coat.",
      body: "Hand-cut roof trusses, terracotta tiles and lime plaster close the house against the monsoon.",
    },
    {
      label: "Finishing",
      kicker: "04 — FINISHING",
      title: "Carved wood and cool stone.",
      body: "Granite steps, teak joinery and paint — the interior takes shape in the hands of carpenters and masons.",
    },
    {
      label: "Home",
      kicker: "05 — HOME",
      title: "And finally, a home.",
      body: "Lamps lit, brass polished, the courtyard filled with flowers. We hand over keys, not excuses.",
    },
  ],
  introEyebrow: "The studio",
  introTitle: "From bare ground to a life well lived.",
  introBody:
    "We are a single team of architects, engineers and interior designers. That means one vision from the first sketch to the last switch plate — no handoffs, no diluted ideas, no surprises on site.",
  trustPoints: [
    {
      title: "Transparent pricing",
      body: "Line-item BOQs and staged payments. No hidden variations.",
      icon: "pricing",
    },
    {
      title: "Quality inspected",
      body: "Checked at every stage by our own engineers, not a third party.",
      icon: "quality",
    },
    {
      title: "Delivered on schedule",
      body: "A published stage plan, reviewed every single week.",
      icon: "schedule",
    },
    {
      title: "One accountable team",
      body: "Architects, engineers and interiors under one roof.",
      icon: "team",
    },
  ],
  marqueeWords: ["Design", "Build", "Interior", "Handover", "Belong"],
  interiorsEyebrow: "Inside",
  interiorsTitle: "Inside, the story continues.",
  interiorsBody:
    "Every room is drawn around the way you actually live — the light, the texture, the quiet corners. Our interiors team works alongside the structure team from day one, so nothing feels added on later.",
  interiorsScrollHint: "Scroll to explore the rooms",
  featuredHeading: {
    eyebrow: "Selected work",
    title: "Homes, studios and spaces we've handed over.",
    linkLabel: "View all projects →",
    linkHref: "/projects",
  },
  servicesHeading: {
    eyebrow: "What we do",
    title: "One team, from first sketch to last switch plate.",
    linkLabel: "All services →",
    linkHref: "/services",
  },
  processHeading: {
    eyebrow: "How it works",
    title: "A process you can actually follow.",
  },
  craftHeading: {
    eyebrow: "The Griha standard",
    title: "The details you only notice when they are missing.",
    body: "A home is a thousand small decisions. We document each one, inspect it on site and hand it over with the evidence.",
  },
  craftTagline: "Built to be lived in",
  craftItems: [
    {
      number: "01",
      title: "Structure before surface",
      body: "Soil tests, engineered RCC frames and cured slabs. The parts you never see are the parts we inspect hardest.",
    },
    {
      number: "02",
      title: "Services that disappear",
      body: "Concealed conduits, planned plumbing shafts and labelled switch circuits — so future repairs never mean breaking a wall.",
    },
    {
      number: "03",
      title: "Materials that age well",
      body: "Natural stone, seasoned hardwood and low-VOC finishes chosen for how they wear in ten years, not how they photograph on day one.",
    },
    {
      number: "04",
      title: "A handover you can use",
      body: "As-built drawings, warranty files and a walkthrough with the site team. You leave knowing how your home works.",
    },
  ],
  testimonialsHeading: {
    eyebrow: "In their words",
    title: "The clients who send their friends.",
  },
  faqHeading: {
    eyebrow: "Before you ask",
    title: "The questions we hear most.",
    body: "Still unsure about something? Call us — we would rather answer it now than on site.",
  },
  ctaHeading: {
    eyebrow: "Start a project",
    title: "Let's build something that lasts.",
    body: "Tell us about your site, your budget and how you want to live. We'll tell you honestly what is possible.",
    linkLabel: "Book a consultation",
    linkHref: "/contact",
  },
  stats: [
    { value: "120+", label: "Homes delivered" },
    { value: "18", label: "Years building" },
    { value: "4.2M", label: "Sq ft constructed" },
    { value: "96%", label: "Client referrals" },
  ],
  faqs: [
    {
      question: "What does a project cost?",
      answer:
        "Every project is priced from a line-by-line BOQ after we understand the site, the scope and the finish level. You approve the cost before work starts, and variations are quoted in writing — never added silently to the bill.",
    },
    {
      question: "How long does a home take?",
      answer:
        "A typical 4,000–6,000 sq ft residence takes 12–16 months from design freeze to handover. We publish a stage-wise schedule at the start and review it every week, so you always know what is happening next.",
    },
    {
      question: "Do you handle design and construction together?",
      answer:
        "Yes. Architects, engineers, interior designers and site supervisors sit in one team. That removes the gap between the drawing and the build, and gives you a single point of accountability.",
    },
    {
      question: "Can you work with my existing architect?",
      answer:
        "Often, yes. We can execute drawings you already have, or provide independent project management that controls cost, quality and schedule while your consultant stays involved.",
    },
    {
      question: "What areas do you build in?",
      answer:
        "We work across Bangalore and the surrounding districts, with our studio in Judicial Layout, GKVK Post, Bengaluru. For larger commissions we travel across Karnataka.",
    },
    {
      question: "What happens after handover?",
      answer:
        "You get a documentation pack, a joint snag walk and a one-year workmanship warranty. Our team remains reachable for maintenance questions and the small adjustments every new home needs.",
    },
  ],
  seo: {
    seoTitle: "Griha Roopam — Design, Build, Belong",
    seoDescription:
      "Griha Roopam is a design-and-build studio in Bangalore crafting considered residences, workspaces and interiors — architecture, construction and interiors under one roof.",
    focusKeyword: "home construction and interiors Bangalore",
    secondaryKeywords:
      "design and build studio Bangalore, custom home builders Bengaluru, luxury villa construction, turnkey interior design",
    ogType: "website",
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "LocalBusiness",
    metaTitle: "Griha Roopam — Design, Build, Belong",
    metaDescription:
      "Griha Roopam is a design-and-build studio in Bangalore crafting considered residences, workspaces and interiors — architecture, construction and interiors under one roof.",
  },
};

const aboutPage = {
  eyebrow: "About us",
  heroIntro: "Architecture, construction and interiors — under one roof.",
  badgeText: "Bengaluru · Since 2007",
  storyEyebrow: "Our story",
  storyTitle: "A studio built the way we build houses — patiently.",
  story:
    "Griha Roopam began in 2007 with two architects, one engineer and a shared frustration: the gap between what a drawing promises and what a site delivers. We decided to close that gap by keeping design and construction under one roof. Eighteen years and 120 homes later, that is still the whole idea. We are not the biggest studio in Bangalore, and we do not want to be. We take on a limited number of projects each year so that every one gets the attention it deserves.",
  missionEyebrow: "Our mission",
  missionTitle: "Good homes should outlive trends.",
  mission:
    "We design for the long term — materials that age well, plans that adapt as families grow, and details that are built to be maintained rather than replaced. Our measure of success is a client who calls us back for their next project, or sends a friend.",
  primaryCtaLabel: "Start your project",
  primaryCtaHref: "/contact",
  secondaryCtaLabel: "See our work",
  secondaryCtaHref: "/projects",
  valuesHeading: {
    eyebrow: "What we value",
    title: "Four things we refuse to compromise.",
  },
  peopleHeading: {
    eyebrow: "The people",
    title: "Small by choice, senior by design.",
  },
  values: [
    { title: "One team", description: "Architects, engineers and interior designers sit together from day one. No handoffs, no blame." },
    { title: "Honest cost", description: "Line-item BOQs, staged payments and no surprise variations. You always know where the money is." },
    { title: "Built to last", description: "We choose materials for how they will look in ten years, not for how they photograph on day one." },
    { title: "On time", description: "We commit to dates we can defend, then protect them with weekly reviews and real site supervision." },
  ],
  seo: {
    seoTitle: "About Us",
    seoDescription:
      "Griha Roopam is a design-and-build studio in Bangalore. Architects, engineers and interior designers working as one team — one accountable practice from first sketch to handover.",
    focusKeyword: "Griha Roopam Bangalore",
    secondaryKeywords:
      "architecture construction interior team Bangalore, design build studio Bengaluru, residential builders since 2007",
    ogType: "website",
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "WebPage",
    metaTitle: "About Us",
    metaDescription:
      "Griha Roopam is a design-and-build studio in Bangalore. Architects, engineers and interior designers working as one team — one accountable practice from first sketch to handover.",
  },
};

const projectsPage = {
  eyebrow: "Selected work",
  title: "Projects we've handed over.",
  intro:
    "A small selection of homes, workspaces and interiors. Each one designed, built and finished by the same team.",
  filterAllLabel: "All",
  emptyMessage: "No projects in this category yet.",
  detailBackLabel: "← All projects",
  detailBriefEyebrow: "The brief",
  detailNextEyebrow: "Next project",
  seo: {
    seoTitle: "Projects",
    seoDescription:
      "Selected residences, workspaces and interiors delivered by Griha Roopam across Bangalore.",
    focusKeyword: "Bangalore residential projects",
    secondaryKeywords:
      "custom homes Bangalore, luxury villa interiors Bengaluru, architectural portfolio Griha Roopam",
    ogType: "website",
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "WebPage",
    metaTitle: "Projects",
    metaDescription:
      "Selected residences, workspaces and interiors delivered by Griha Roopam across Bangalore.",
  },
};

const servicesPage = {
  eyebrow: "What we do",
  title: "One team, from first sketch to last switch plate.",
  intro:
    "Most projects fail in the gaps between architect, contractor and interior designer. We removed the gaps by keeping all three under one roof.",
  bandTitle: "Not sure which service you need? Start with a conversation.",
  bandButtonLabel: "Talk to the studio",
  bandButtonHref: "/contact",
  seo: {
    seoTitle: "Services",
    seoDescription:
      "Architecture, structural construction, interior design, turnkey execution and project management — delivered by one team.",
    focusKeyword: "turnkey construction and interiors Bangalore",
    secondaryKeywords:
      "civil construction Bangalore, interior design and build, project management consultancy Bengaluru, architectural design",
    ogType: "website",
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "ProfessionalService",
    metaTitle: "Services",
    metaDescription:
      "Architecture, structural construction, interior design, turnkey execution and project management — delivered by one team.",
  },
};

const contactPage = {
  eyebrow: "Contact",
  title: "Tell us what you're imagining.",
  intro:
    "A site visit is free and there is no obligation. Bring your drawings, your questions, or just a rough idea — we will tell you honestly what is possible.",
  formEyebrow: "Project enquiry",
  formHeading: "Start with a conversation.",
  studioEyebrow: "The studio",
  studioHeading: "Visit us, or we'll come to your *site.*",
  projectTypeOptions: ["New home", "Interiors", "Commercial", "Renovation", "Something else"],
  budgetOptions: ["To be discussed", "Under ₹50L", "₹50L – ₹1Cr", "₹1Cr – ₹3Cr", "₹3Cr+"],
  submitLabel: "Send enquiry",
  replyNote: "We reply within one working day",
  successEyebrow: "Thank you",
  successTitle: "Your note is with us.",
  successBody:
    "A member of the studio will get back to you within one working day. If it is urgent, call us directly — we answer our own phones.",
  successResetLabel: "Send another enquiry →",
  seo: {
    seoTitle: "Contact",
    seoDescription:
      "Start a project with Griha Roopam. Tell us about your site, budget and how you want to live.",
    focusKeyword: "contact Griha Roopam Bangalore",
    secondaryKeywords:
      "home construction quote Bangalore, interior design consultation Bengaluru, Judicial Layout studio",
    ogType: "website",
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "LocalBusiness",
    metaTitle: "Contact",
    metaDescription:
      "Start a project with Griha Roopam. Tell us about your site, budget and how you want to live.",
  },
};

const blogPage = {
  eyebrow: "Journal",
  title: "Notes from site & studio.",
  intro:
    "Field notes on civil construction, bespoke interiors, architectural planning and honest project management.",
  filterAllLabel: "All",
  emptyMessage: "No articles in this category yet.",
  detailBackLabel: "All articles",
  relatedHeading: "Continue reading",
  seo: {
    seoTitle: "Blog",
    seoDescription:
      "Essays, technical guides and field notes from Griha Roopam on residential construction, interior design and turnkey project delivery.",
    focusKeyword: "construction and interiors journal",
    secondaryKeywords:
      "home building guide Bangalore, civil engineering checks, turnkey interiors blog, project management insights",
    ogType: "website",
    twitterCard: "summary_large_image",
    noIndex: false,
    noFollow: false,
    schemaType: "WebPage",
    metaTitle: "Blog",
    metaDescription:
      "Essays, technical guides and field notes from Griha Roopam on residential construction, interior design and turnkey project delivery.",
  },
};

const blogPosts = [
  {
    title: "Why Structure and Interiors Belong Under One Contract",
    slug: "why-structure-and-interiors-belong-under-one-contract",
    category: "Architecture",
    author: "Arjun Varma",
    authorRole: "Principal Architect",
    readTime: "5 min read",
    publishedDate: "2026-11-18",
    featured: true,
    order: 1,
    excerpt:
      "Most residential delays happen in the handoff between the civil contractor and the interior decorator. When one team draws and builds both, walls never need breaking twice.",
    content: `Every homeowner has heard the same story: the structural shell finishes two months late, and the interior contractor walks onto site only to start chiselling newly plastered brick for concealed lighting, AC drains and wardrobe niches.

## The cost of the split handoff

When architecture, civil construction and interior fit-out sit in separate contracts, no one owns the tolerance between them. Floor levels shift by twenty millimetres, electrical conduits miss joinery elevations, and waterproofing gets punctured before the stone is even ordered.

## Designing the whole house at schematic stage

At Griha Roopam, our interior designers sit at the table before the excavation begins. Electrical loops, slab drops for wet areas, ceiling cove recesses and heavy-joinery blocking are built straight into the structural RCC drawings.

- Fewer site variations and zero rework on fresh masonry
- Consistent material language from exterior stone to interior brass
- One weekly site review and one accountable handover date

The result is quieter engineering, cleaner lines and a home that arrives ready to live in.`,
  },
  {
    title: "Foundation to Roof Slab: Five Civil Checks Every Homeowner Should Ask For",
    slug: "foundation-to-roof-slab-five-civil-checks",
    category: "Construction",
    author: "Vikram Reddy",
    authorRole: "Construction Director",
    readTime: "6 min read",
    publishedDate: "2026-11-04",
    featured: false,
    order: 2,
    excerpt:
      "Before marble or teak arrives on site, your home's longevity is decided in soil testing, rebar lapping and concrete curing. Here is what our engineers sign off every week.",
    content: `Great interiors cannot rescue weak civil work. Before a single tile is laid, five technical checkpoints determine how a structure performs twenty monsoons from now.

## 1. Site-specific soil bearing capacity (SBC)
Never size footings from a neighbour's plot. Soil strata vary dramatically even across adjacent streets; a lab-verified SBC report sets footing depth and steel tonnage accurately.

## 2. Rebar grade, cover blocks and lapping
Every column cage should hold true cover blocks—never broken brick—so moisture never reaches the steel. Staggered lap zones prevent stress concentration at floor junctions.

## 3. Design-mix concrete & 7/28-day cube tests
Using RMC or weigh-batched M25 design mix with logged slump and cube crushing strength removes guesswork from slab pours.

## 4. Disciplined water curing
No chemical compound replaces fourteen full days of ponded slab curing and hessian-wrapped columns.

## 5. Pre-plaster pressure testing of concealed plumbing
Every concealed line is pressure-tested to 10 bar for twenty-four hours before chase-filling.`,
  },
  {
    title: "Designing Warm Minimalist Interiors That Age Over Decades",
    slug: "designing-warm-minimalist-interiors-that-age",
    category: "Interiors",
    author: "Lakshmi Iyer",
    authorRole: "Head of Interiors",
    readTime: "4 min read",
    publishedDate: "2026-10-19",
    featured: false,
    order: 3,
    excerpt:
      "A house shouldn't peak on handover day. How honed stone, oiled Burma teak and honest lime plaster gather patina instead of wear.",
    content: `Glossy laminates and trend-driven false ceilings look dated within five years. We build interior palettes around materials that absorb morning light and reward daily touch.

## Honest timber over synthetic veneers
Solid Burma teak rails, fluted oak cabinetry finished in natural oil, and unlacquered brass hardware deepen in tone rather than peeling at the edges.

## Layered architectural lighting
Instead of flooding ceilings with stark downlights, we pair concealed perimeter coves, warm 2700 K task spots and low-glare reading lamps so rooms shift effortlessly from bright workdays to quiet evenings.

> Good interiors feel inevitable—like every piece of stone and joinery grew out of the architecture itself.`,
  },
  {
    title: "How Independent Project Management Consultancy Protects Budget and Schedule",
    slug: "how-project-management-consultancy-protects-budget-and-schedule",
    category: "Project Management",
    author: "Sneha Kulkarni",
    authorRole: "Project Manager",
    readTime: "5 min read",
    publishedDate: "2026-10-02",
    featured: false,
    order: 4,
    excerpt:
      "Already working with an external architect? Here is how structured BOQ verification, milestone billing and weekly site audits keep execution transparent.",
    content: `Even the clearest set of architectural drawings can drift in cost and timeline when dozens of vendors work without tight sequencing.

## Line-item BOQ clarity before tender
We translate working drawings into measurable quantities—steel, cement, stone, MEP and joinery—so vendor quotes compare apples to apples with zero hidden allowances.

## Critical-path scheduling
Electrical first-fix, HVAC ducting, waterproofing pond tests and facade scaffolding must interlock cleanly. Missing one sequence cascades into weeks of idle labour.

## Owner-first reporting
Every Friday, clients receive certified stage bills, site photographs, cube-test logs and a rolling three-week look-ahead—especially valuable for families supervising builds remotely.`,
  },
];

const allowPublic = async (strapi: Core.Strapi, actions: string[]) => {
  const role = await strapi.db
    .query("plugin::users-permissions.role")
    .findOne({ where: { type: "public" } });
  if (!role) return;

  for (const action of actions) {
    const existing = await strapi.db
      .query("plugin::users-permissions.permission")
      .findOne({ where: { action, role: role.id } });
    if (!existing) {
      await strapi.db
        .query("plugin::users-permissions.permission")
        .create({ data: { action, role: role.id } });
    }
  }
};

const seedCollection = async (
  strapi: Core.Strapi,
  uid: string,
  rows: Record<string, unknown>[],
) => {
  const existing = await (strapi.documents as any)(uid).findMany({ limit: 1 });
  if (existing.length > 0) return;

  for (const row of rows) {
    try {
      await (strapi.documents as any)(uid).create({ data: row, status: "published" });
    } catch (error) {
      strapi.log.error(`[seed] Failed to create ${uid}`, error);
    }
  }
  strapi.log.info(`[seed] Created ${rows.length} entries for ${uid}`);
};

/**
 * Create a single-type entry when missing, or backfill only null/empty fields
 * on an existing entry so editor customizations are never overwritten.
 */
const backfillSingle = async (
  strapi: Core.Strapi,
  uid: string,
  seed: Record<string, unknown>,
  populate: Record<string, unknown> = {},
) => {
  const existing = await (strapi.documents as any)(uid).findFirst({
    status: "published",
    ...(Object.keys(populate).length ? { populate } : {}),
  });

  if (!existing) {
    try {
      await (strapi.documents as any)(uid).create({ data: seed, status: "published" });
      strapi.log.info(`[seed] Created ${uid}`);
    } catch (error) {
      strapi.log.error(`[seed] Failed to create ${uid}`, error);
    }
    return;
  }

  const patch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(seed)) {
    const current = existing[key];
    const empty =
      current === null ||
      current === undefined ||
      current === "" ||
      (Array.isArray(current) && current.length === 0);
    if (empty) {
      patch[key] = value;
    }
  }

  if (Object.keys(patch).length > 0) {
    try {
      await (strapi.documents as any)(uid).update({
        documentId: existing.documentId,
        data: patch,
        status: "published",
      });
      strapi.log.info(`[seed] Backfilled ${Object.keys(patch).length} field(s) on ${uid}`);
    } catch (error) {
      strapi.log.error(`[seed] Failed to backfill ${uid}`, error);
    }
  }
};

/**
 * Safely populates the expanded shared.seo fields on existing single-type
 * entries without overwriting editor customizations or uploaded ogImage media.
 */
const backfillSeoFields = async (
  strapi: Core.Strapi,
  entries: { uid: string; seo: Record<string, unknown> }[],
) => {
  for (const { uid, seo: defaults } of entries) {
    try {
      const existing = await (strapi.documents as any)(uid).findFirst({
        status: "published",
        populate: { seo: { populate: { ogImage: true } } },
      });
      if (!existing) continue;

      const cur = (existing.seo && typeof existing.seo === "object" ? existing.seo : {}) as Record<string, unknown>;
      const nextSeo: Record<string, unknown> = {};
      let changed = false;

      if (cur.ogImage && typeof cur.ogImage === "object" && (cur.ogImage as { id?: unknown }).id) {
        nextSeo.ogImage = (cur.ogImage as { id: unknown }).id;
      }

      const copyIfEmpty = (key: string, value: unknown) => {
        const val = cur[key];
        const isEmpty = val === undefined || val === null || val === "";
        if (!isEmpty) {
          nextSeo[key] = val;
        } else if (value !== undefined && value !== null && value !== "") {
          nextSeo[key] = value;
          changed = true;
        }
      };

      const preserve = (key: string) => {
        if (cur[key] !== undefined && cur[key] !== null && cur[key] !== "") {
          nextSeo[key] = cur[key];
        }
      };

      copyIfEmpty("seoTitle", cur.metaTitle || defaults.seoTitle);
      copyIfEmpty("seoDescription", cur.metaDescription || defaults.seoDescription);
      copyIfEmpty("metaTitle", cur.seoTitle || defaults.metaTitle);
      copyIfEmpty("metaDescription", cur.seoDescription || defaults.metaDescription);
      copyIfEmpty("focusKeyword", defaults.focusKeyword);
      copyIfEmpty("secondaryKeywords", defaults.secondaryKeywords);
      copyIfEmpty("ogType", defaults.ogType ?? "website");
      copyIfEmpty("twitterCard", defaults.twitterCard ?? "summary_large_image");
      copyIfEmpty("schemaType", defaults.schemaType ?? "Auto");

      if (typeof cur.noIndex !== "boolean") {
        nextSeo.noIndex = Boolean(defaults.noIndex ?? false);
        changed = true;
      } else {
        nextSeo.noIndex = cur.noIndex;
      }
      if (typeof cur.noFollow !== "boolean") {
        nextSeo.noFollow = Boolean(defaults.noFollow ?? false);
        changed = true;
      } else {
        nextSeo.noFollow = cur.noFollow;
      }

      preserve("canonicalUrl");
      preserve("ogTitle");
      preserve("ogDescription");
      preserve("h1Heading");
      preserve("customSchemaJson");

      if (changed) {
        await (strapi.documents as any)(uid).update({
          documentId: existing.documentId,
          data: { seo: nextSeo },
          status: "published",
        });
        strapi.log.info(`[seed] Backfilled SEO component fields on ${uid}`);
      }
    } catch (error) {
      strapi.log.error(`[seed] Failed SEO backfill on ${uid}`, error);
    }
  }
};

const replaceCityText = (text: string): string =>
  text
    .replace(/Hyderabad,\s*Telangana\s*500034/gi, "Bengaluru - 560065")
    .replace(/Telangana and Andhra Pradesh/gi, "Karnataka")
    .replace(/project offices in Banjara Hills/gi, "our studio in Judicial Layout, GKVK Post, Bengaluru")
    .replace(/Banjara Hills,\s*Hyderabad/gi, "Indiranagar, Bengaluru")
    .replace(/Jubilee Hills,\s*Hyderabad/gi, "Whitefield, Bengaluru")
    .replace(/Kondapur,\s*Hyderabad/gi, "Sadashivanagar, Bengaluru")
    .replace(/HITEC City,\s*Hyderabad/gi, "Hebbal, Bengaluru")
    .replace(/Gachibowli,\s*Hyderabad/gi, "Jayanagar, Bengaluru")
    .replace(/Madhapur,\s*Hyderabad/gi, "Koramangala, Bengaluru")
    .replace(/Hyderabad · Since 2007/gi, "Bengaluru · Since 2007")
    .replace(/Hyderabad/gi, "Bangalore");

const migrateCityToBangalore = async (strapi: Core.Strapi) => {
  const singleTypes: { uid: string; populate?: Record<string, unknown> }[] = [
    { uid: "api::site-setting.site-setting", populate: { seo: true } },
    { uid: "api::homepage.homepage", populate: { faqs: true, seo: true } },
    { uid: "api::about-page.about-page", populate: { seo: true } },
    { uid: "api::projects-page.projects-page", populate: { seo: true } },
  ];

  for (const { uid, populate } of singleTypes) {
    try {
      const entry = await (strapi.documents as any)(uid).findFirst({
        status: "published",
        ...(populate ? { populate } : {}),
      });
      if (!entry) continue;
      const patch: Record<string, unknown> = {};
      for (const field of ["subtitle", "badgeText", "story"] as const) {
        if (typeof entry[field] === "string" && /hyderabad|telangana|banjara/i.test(entry[field])) {
          patch[field] = replaceCityText(entry[field]);
        }
      }
      if (entry.seo && typeof entry.seo.metaDescription === "string" && /hyderabad/i.test(entry.seo.metaDescription)) {
        patch.seo = {
          metaTitle: entry.seo.metaTitle,
          metaDescription: replaceCityText(entry.seo.metaDescription),
        };
      }
      if (Array.isArray(entry.faqs)) {
        const hasLegacy = entry.faqs.some((f: { answer?: string }) =>
          typeof f?.answer === "string" && /hyderabad|telangana|banjara/i.test(f.answer),
        );
        if (hasLegacy) {
          patch.faqs = entry.faqs.map((f: { question: string; answer: string }) => ({
            question: f.question,
            answer: typeof f.answer === "string" ? replaceCityText(f.answer) : f.answer,
          }));
        }
      }
      if (Object.keys(patch).length > 0) {
        await (strapi.documents as any)(uid).update({
          documentId: entry.documentId,
          data: patch,
          status: "published",
        });
        strapi.log.info(`[seed] Updated city text to Bangalore on ${uid}`);
      }
    } catch (error) {
      strapi.log.error(`[seed] Failed city migration on ${uid}`, error);
    }
  }

  for (const [uid, field] of [
    ["api::project.project", "location"],
    ["api::team-member.team-member", "bio"],
  ] as const) {
    try {
      const rows = await (strapi.documents as any)(uid).findMany({ status: "published", limit: 100 });
      for (const row of rows) {
        const val = row[field];
        if (typeof val === "string" && /hyderabad|banjara|jubilee|kondapur|hitec|gachibowli|madhapur/i.test(val)) {
          await (strapi.documents as any)(uid).update({
            documentId: row.documentId,
            data: { [field]: replaceCityText(val) },
            status: "published",
          });
        }
      }
    } catch (error) {
      strapi.log.error(`[seed] Failed city migration on ${uid}`, error);
    }
  }
};

const syncSiteContactAndDropdown = async (strapi: Core.Strapi) => {
  const uid = "api::site-setting.site-setting";
  const existing = await (strapi.documents as any)(uid).findFirst({
    status: "published",
    populate: { serviceDropdownLinks: true },
  });
  if (!existing) return;

  const patch: Record<string, unknown> = {};
  if (existing.email === "hello@griharoopam.com") patch.email = siteSetting.email;
  if (existing.phone === "+91 90000 00000") patch.phone = siteSetting.phone;
  if (existing.whatsapp === "https://wa.me/919000000000") patch.whatsapp = siteSetting.whatsapp;
  if (existing.address === "Plot 42, Road No. 12, Banjara Hills") patch.address = siteSetting.address;
  if (existing.city === "Hyderabad, Telangana 500034") patch.city = siteSetting.city;
  if (typeof existing.mapEmbed === "string" && existing.mapEmbed.includes("Banjara%20Hills")) {
    patch.mapEmbed = siteSetting.mapEmbed;
  }

  const dropdown = Array.isArray(existing.serviceDropdownLinks) ? existing.serviceDropdownLinks : [];
  if (dropdown.length === 0 || dropdown.some((item: { href?: string }) => item?.href?.includes("/services#"))) {
    patch.serviceDropdownLinks = siteSetting.serviceDropdownLinks;
  }

  if (Object.keys(patch).length > 0) {
    try {
      await (strapi.documents as any)(uid).update({
        documentId: existing.documentId,
        data: patch,
        status: "published",
      });
      strapi.log.info(`[seed] Synced contact details / service dropdown on site-setting`);
    } catch (error) {
      strapi.log.error("[seed] Failed to sync site-setting contact details", error);
    }
  }
};

const ensureServicesBySlug = async (
  strapi: Core.Strapi,
  rows: Record<string, unknown>[],
) => {
  const uid = "api::service.service";
  for (const row of rows) {
    const slug = String(row.slug ?? "");
    if (!slug) continue;
    const found = await (strapi.documents as any)(uid).findMany({
      filters: { slug },
      limit: 1,
    });
    if (found.length === 0) {
      try {
        await (strapi.documents as any)(uid).create({ data: row, status: "published" });
        strapi.log.info(`[seed] Created service ${slug}`);
      } catch (error) {
        strapi.log.error(`[seed] Failed to create service ${slug}`, error);
      }
    }
  }
};

const ensureNavLink = async (
  strapi: Core.Strapi,
  field: "navLinks" | "footerExploreLinks",
  item: { label: string; href: string; external: boolean },
  insertBeforeHref?: string,
) => {
  const uid = "api::site-setting.site-setting";
  const existing = await (strapi.documents as any)(uid).findFirst({
    status: "published",
    populate: { navLinks: true, footerExploreLinks: true },
  });
  if (!existing) return;

  const list = Array.isArray(existing[field]) ? existing[field] : [];
  if (list.some((link: { href?: string }) => link?.href === item.href)) return;

  const cleaned = list.map((link: { label: string; href: string; external?: boolean }) => ({
    label: link.label,
    href: link.href,
    external: Boolean(link.external),
  }));
  const idx = insertBeforeHref
    ? cleaned.findIndex((link: { href: string }) => link.href === insertBeforeHref)
    : -1;
  if (idx >= 0) {
    cleaned.splice(idx, 0, item);
  } else {
    cleaned.push(item);
  }

  try {
    await (strapi.documents as any)(uid).update({
      documentId: existing.documentId,
      data: { [field]: cleaned },
      status: "published",
    });
    strapi.log.info(`[seed] Added ${item.label} (${item.href}) to site-setting.${field}`);
  } catch (error) {
    strapi.log.error(`[seed] Failed to update site-setting.${field}`, error);
  }
};

/**
 * One-off content migration: the hero footage changed from Kerala stills to a
 * portrait construction reveal. Replace the stage copy only while it is still
 * the untouched original, so editor changes are never overwritten.
 */
const migrateHeroStages = async (strapi: Core.Strapi) => {
  const uid = "api::homepage.homepage";
  const existing = await (strapi.documents as any)(uid).findFirst({
    status: "published",
    populate: { heroStages: true },
  });
  if (!existing || existing.heroStages?.[0]?.title !== LEGACY_HERO_TITLE) return;
  try {
    await (strapi.documents as any)(uid).update({
      documentId: existing.documentId,
      data: { heroStages },
      status: "published",
    });
    strapi.log.info("[seed] Migrated hero stage copy to the construction reveal");
  } catch (error) {
    strapi.log.error("[seed] Failed to migrate hero stages", error);
  }
};

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await allowPublic(strapi, [
      "api::project.project.find",
      "api::project.project.findOne",
      "api::service.service.find",
      "api::service.service.findOne",
      "api::process-step.process-step.find",
      "api::process-step.process-step.findOne",
      "api::testimonial.testimonial.find",
      "api::testimonial.testimonial.findOne",
      "api::team-member.team-member.find",
      "api::team-member.team-member.findOne",
      "api::site-setting.site-setting.find",
      "api::homepage.homepage.find",
      "api::about-page.about-page.find",
      "api::projects-page.projects-page.find",
      "api::services-page.services-page.find",
      "api::contact-page.contact-page.find",
      "api::blog-page.blog-page.find",
      "api::blog-post.blog-post.find",
      "api::blog-post.blog-post.findOne",
      "api::enquiry.enquiry.create",
      "api::space.space.find",
      "api::space.space.findOne",
    ]);

    await backfillSingle(strapi, "api::site-setting.site-setting", siteSetting, {
      navLinks: true,
      serviceDropdownLinks: true,
      footerExploreLinks: true,
      seo: true,
    });
    await ensureNavLink(
      strapi,
      "navLinks",
      { label: "Blog", href: "/blog", external: false },
      "/contact",
    );
    await ensureNavLink(
      strapi,
      "footerExploreLinks",
      { label: "Blog", href: "/blog", external: false },
      "/contact",
    );
    await syncSiteContactAndDropdown(strapi);
    await migrateCityToBangalore(strapi);
    await backfillSingle(strapi, "api::homepage.homepage", homepage, {
      heroStages: true,
      trustPoints: true,
      featuredHeading: true,
      servicesHeading: true,
      processHeading: true,
      craftHeading: true,
      craftItems: true,
      testimonialsHeading: true,
      faqHeading: true,
      ctaHeading: true,
      stats: true,
      faqs: true,
      seo: true,
    });
    await backfillSingle(strapi, "api::about-page.about-page", aboutPage, {
      valuesHeading: true,
      peopleHeading: true,
      values: true,
      seo: true,
    });
    await backfillSingle(strapi, "api::projects-page.projects-page", projectsPage, { seo: true });
    await backfillSingle(strapi, "api::services-page.services-page", servicesPage, { seo: true });
    await backfillSingle(strapi, "api::contact-page.contact-page", contactPage, { seo: true });
    await backfillSingle(strapi, "api::blog-page.blog-page", blogPage, { seo: true });
    await backfillSeoFields(strapi, [
      { uid: "api::site-setting.site-setting", seo: siteSetting.seo },
      { uid: "api::homepage.homepage", seo: homepage.seo },
      { uid: "api::about-page.about-page", seo: aboutPage.seo },
      { uid: "api::projects-page.projects-page", seo: projectsPage.seo },
      { uid: "api::services-page.services-page", seo: servicesPage.seo },
      { uid: "api::contact-page.contact-page", seo: contactPage.seo },
      { uid: "api::blog-page.blog-page", seo: blogPage.seo },
    ]);

    await seedCollection(strapi, "api::project.project", projects);
    await seedCollection(strapi, "api::service.service", services);
    await ensureServicesBySlug(strapi, services.slice(6));
    await seedCollection(strapi, "api::process-step.process-step", processSteps);
    await seedCollection(strapi, "api::testimonial.testimonial", testimonials);
    await seedCollection(strapi, "api::team-member.team-member", team);
    await seedCollection(strapi, "api::space.space", spaces);
    await seedCollection(strapi, "api::blog-post.blog-post", blogPosts);

    // Luxe redesign: new homepage sections (fills empty fields only).
    await backfillSingle(strapi, "api::homepage.homepage", luxeHomepage, {
      visionPoints: true,
      flagshipHeading: true,
      lifestyleHeading: true,
      blueprintHeading: true,
    });
    // Showcase redesign: cinema hero, disciplines, work rail, collage, build stack.
    await backfillSingle(strapi, "api::homepage.homepage", showcaseHomepage, showcasePopulate);
    await migrateHeroStages(strapi);

    strapi.log.info("[seed] Griha Roopam CMS ready.");
  },
};
