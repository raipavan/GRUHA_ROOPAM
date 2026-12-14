import { luxSrc } from "./luxImages";
import type {
  AboutContent,
  BlogPageContent,
  BlogPost,
  ContactPageContent,
  Faq,
  Feature,
  HeroStageCopy,
  HomeContent,
  NumberedItem,
  ProcessStep,
  Project,
  ProjectsPageContent,
  Service,
  ServicesPageContent,
  SiteSettings,
  Testimonial,
} from "./types";

/**
 * Default imagery. The lux_con renders are normalised into responsive WebP by
 * `node scripts/prepare-images.mjs`; components consume the wider `LUX` map
 * when they want a `srcSet`.
 */
export const IMG = {
  villa: luxSrc("home1"),
  villa2: luxSrc("home2"),
  living: luxSrc("interior4"),
  kitchen: luxSrc("interior5"),
  bedroom: luxSrc("interior6"),
  stair: luxSrc("interior3"),
  site: luxSrc("interior1"),
  detail: luxSrc("interior2"),
};

export const seedHeroStages: HeroStageCopy[] = [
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
];

export const seedTrustPoints: Feature[] = [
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
];

export const seedMarqueeWords: string[] = ["Design", "Build", "Interior", "Handover", "Belong"];

export const seedCraftItems: NumberedItem[] = [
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
];

export const seedSettings: SiteSettings = {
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
  mapEmbed: "https://maps.google.com/maps?q=Judicial%20Layout%2C%20GKVK%20Post%2C%20Bengaluru%20560065&t=&z=15&ie=UTF8&iwloc=&output=embed",
  footerNote: "Architecture, construction and interiors — under one roof.",
  navLinks: [
    { href: "/projects", label: "Projects", external: false },
    { href: "/services", label: "Services", external: false },
    { href: "/about", label: "About Us", external: false },
    { href: "/blog", label: "Blog", external: false },
    { href: "/contact", label: "Contact", external: false },
  ],
  serviceDropdownLinks: [
    { href: "/services/interior-design-and-build", label: "Interior Design & Build", external: false },
    { href: "/services/construction-civil", label: "Construction (Civil)", external: false },
    { href: "/services/project-management-consultancy", label: "Project Management Consultancy", external: false },
  ],
  navCtaLabel: "Let's talk",
  navCtaHref: "/contact",
  footerExploreLinks: [
    { href: "/projects", label: "Projects", external: false },
    { href: "/services", label: "Services", external: false },
    { href: "/about", label: "About Us", external: false },
    { href: "/blog", label: "Blog", external: false },
    { href: "/contact", label: "Contact", external: false },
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

export const seedFaqs: Faq[] = [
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
];

export const seedHome: HomeContent = {
  eyebrow: "Architecture · Construction · Interiors",
  title: "We build homes that feel like you.",
  subtitle:
    "A design-and-build studio crafting considered residences, workspaces and interiors across Bangalore.",
  ctaLabel: "Start your project",
  ctaHref: "/contact",
  heroSecondaryCtaLabel: "Explore projects",
  heroSecondaryCtaHref: "/projects",
  scrollHint: "Scroll to build",
  heroStages: seedHeroStages,
  introEyebrow: "The studio",
  introTitle: "From bare ground to a life well lived.",
  introBody:
    "We are a single team of architects, engineers and interior designers. That means one vision from the first sketch to the last switch plate — no handoffs, no diluted ideas, no surprises on site.",
  trustPoints: seedTrustPoints,
  marqueeWords: seedMarqueeWords,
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
  craftItems: seedCraftItems,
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
  heroPoster: "/hero/hero-poster.jpg",
  heroVideo: "/hero/hero-build.mp4",
  faqs: seedFaqs,
  seo: {
    metaTitle: "Griha Roopam — Design, Build, Belong",
    metaDescription:
      "Griha Roopam is a design-and-build studio in Bangalore crafting considered residences, workspaces and interiors — architecture, construction and interiors under one roof.",
  },
};

export const seedProjects: Project[] = [
  {
    slug: "the-courtyard-house",
    title: "The Courtyard House",
    category: "Residential",
    location: "Whitefield, Bengaluru",
    year: "2024",
    area: "6,400 sq ft",
    summary:
      "A two-storey family home wrapped around a quiet central court, where concrete, teak and water meet.",
    description:
      "The Courtyard House was conceived as a retreat from a busy street. Two linear blocks frame a planted court, pulling light and air deep into the plan. Exposed concrete is softened with teak screens, while a shallow reflecting pool cools the living spaces in summer. The interiors carry the same palette inside — lime plaster, oak, linen and brass — so the garden never feels far away.",
    highlights: ["Central landscaped court", "Exposed concrete & teak", "Passive cooling", "Turnkey interiors"],
    cover: luxSrc("home1"),
    gallery: [luxSrc("home1"), luxSrc("interior4"), luxSrc("interior6"), luxSrc("interior3")],
    featured: true,
    order: 1,
  },
  {
    slug: "terra-villa",
    title: "Terra Villa",
    category: "Residential",
    location: "Sadashivanagar, Bengaluru",
    year: "2023",
    area: "4,800 sq ft",
    summary: "A warm, earth-toned villa built for a family of five and their two dogs.",
    description:
      "Terra Villa uses locally sourced stone, terracotta jaali screens and deep verandahs to keep the house cool without relying on air conditioning. The plan opens completely to the garden, with sliding teak doors that disappear into the walls. Interiors are deliberately quiet: textured walls, hand-finished floors and a kitchen designed around a long family table.",
    highlights: ["Terracotta screens", "Deep verandahs", "Local stone", "Pet-friendly garden"],
    cover: luxSrc("home2"),
    gallery: [luxSrc("home2"), luxSrc("interior3"), luxSrc("interior7"), luxSrc("interior5")],
    featured: true,
    order: 2,
  },
  {
    slug: "the-quiet-penthouse",
    title: "The Quiet Penthouse",
    category: "Interiors",
    location: "Indiranagar, Bengaluru",
    year: "2024",
    area: "3,200 sq ft",
    summary: "A full interior transformation of a penthouse into a calm, gallery-like home.",
    description:
      "The brief was simple: make it feel like a deep breath. We removed heavy false ceilings, opened the kitchen to the living space and rebuilt the palette around stone, linen and warm wood. A double-height stair hall becomes the heart of the home, washed with light from a new skylight.",
    highlights: ["Full interior fit-out", "New skylight", "Custom joinery", "Art lighting"],
    cover: luxSrc("interior3"),
    gallery: [luxSrc("interior3"), luxSrc("interior5"), luxSrc("interior6"), luxSrc("interior4")],
    featured: true,
    order: 3,
  },
  {
    slug: "meridian-works",
    title: "Meridian Works",
    category: "Commercial",
    location: "Hebbal, Bengaluru",
    year: "2023",
    area: "42,000 sq ft",
    summary: "A workplace campus designed around daylight, courtyards and quiet focus.",
    description:
      "Meridian Works rethinks the Indian office floorplate. Instead of deep, sealed plates, the building steps around two planted courts, bringing daylight within eight metres of every desk. Materials are robust and honest — polished concrete, oak, powder-coated steel — and the interiors were delivered as a single turnkey package.",
    highlights: ["Two internal courts", "Daylight-led planning", "Turnkey delivery", "LEED-oriented services"],
    cover: luxSrc("interior1"),
    gallery: [luxSrc("interior1"), luxSrc("interior2"), luxSrc("interior5")],
    featured: false,
    order: 4,
  },
  {
    slug: "house-of-light",
    title: "House of Light",
    category: "Residential",
    location: "Jayanagar, Bengaluru",
    year: "2022",
    area: "5,100 sq ft",
    summary: "A compact urban house organised around a top-lit stair and a double-height living room.",
    description:
      "On a tight plot, House of Light borrows space vertically. A sculptural stair brings daylight down through the centre of the plan, while the living room opens to a small, intensely planted garden. The material story is restrained: white plaster, pale oak and a single black steel line that ties the interiors together.",
    highlights: ["Top-lit stair", "Double-height living", "Compact urban plot", "Custom steelwork"],
    cover: luxSrc("interior2"),
    gallery: [luxSrc("interior2"), luxSrc("interior4"), luxSrc("interior6")],
    featured: false,
    order: 5,
  },
  {
    slug: "studio-verde",
    title: "Studio Verde",
    category: "Interiors",
    location: "Koramangala, Bengaluru",
    year: "2024",
    area: "2,600 sq ft",
    summary: "A calm, plant-filled studio for a creative practice, delivered in fourteen weeks.",
    description:
      "Studio Verde is a working studio rather than a showpiece. We kept the existing shell, added a long oak bench, a generous kitchen and a wall of plants that doubles as a divider. Acoustic panels are wrapped in linen, and every surface is chosen to age gracefully.",
    highlights: ["14-week delivery", "Acoustic linings", "Repurposed shell", "Bespoke oak joinery"],
    cover: luxSrc("interior6"),
    gallery: [luxSrc("interior6"), luxSrc("interior5"), luxSrc("interior3")],
    featured: false,
    order: 6,
  },
];

export const seedServices: Service[] = [
  {
    slug: "architecture",
    title: "Architecture & Design",
    summary: "Site studies, concept design, drawings and approvals — the whole design journey.",
    description:
      "We begin with how you want to live, not with a style. Site, light, climate and budget shape every decision, and you see the design develop through models, renders and material samples.",
    deliverables: ["Feasibility & site study", "Concept & schematic design", "3D visualisation", "Working drawings & approvals"],
    image: luxSrc("home2"),
    order: 1,
  },
  {
    slug: "construction",
    title: "Structural Construction",
    summary: "In-house execution with our own engineers, supervisors and vetted crews.",
    description:
      "Our construction team works from the same drawings as the design team, which removes the usual gaps between intent and execution. You get weekly site reports, transparent BOQs and a single point of contact.",
    deliverables: ["RCC & steel structure", "MEP coordination", "Quality & safety audits", "Weekly progress reporting"],
    image: luxSrc("interior1"),
    order: 2,
  },
  {
    slug: "interiors",
    title: "Interior Design",
    summary: "Material palettes, custom joinery and lighting designed room by room.",
    description:
      "Interiors are where a house becomes a home. We design joinery, lighting, finishes and furniture as one composition, then execute it with the same team that built the shell.",
    deliverables: ["Space planning", "Material & lighting design", "Custom furniture", "Styling & handover"],
    image: luxSrc("interior3"),
    order: 3,
  },
  {
    slug: "turnkey",
    title: "Turnkey Execution",
    summary: "One contract, one team, one accountable handover date.",
    description:
      "From demolition to the last cushion, we take responsibility for the entire project. Fixed scope, staged payments and a single schedule you can actually plan around.",
    deliverables: ["Single-point contract", "Procurement & logistics", "Site supervision", "Snag-free handover"],
    image: luxSrc("interior5"),
    order: 4,
  },
  {
    slug: "renovation",
    title: "Renovation & Retrofit",
    summary: "Thoughtful upgrades to existing homes, offices and apartments.",
    description:
      "Sometimes the smartest move is to stay. We retrofit structure, services and interiors to make existing spaces safer, brighter and far more comfortable — without losing what makes them yours.",
    deliverables: ["Structural assessment", "Services upgrade", "Layout rework", "Finish renewal"],
    image: luxSrc("interior6"),
    order: 5,
  },
  {
    slug: "project-management",
    title: "Project Management",
    summary: "Independent oversight for owners who already have a design team.",
    description:
      "If you have drawings but need someone in your corner on site, our project managers control cost, quality and schedule while keeping every consultant aligned.",
    deliverables: ["Cost control", "Vendor coordination", "Schedule tracking", "Owner reporting"],
    image: luxSrc("interior2"),
    order: 6,
  },
  {
    slug: "interior-design-and-build",
    title: "Interior Design & Build",
    summary: "Integrated design and construction from concept to completion.",
    description:
      "We handle every phase — from spatial planning and material selection to structural execution and finishes — under one accountable roof.",
    deliverables: ["Concept design", "Material selection", "Structural coordination", "Finish execution"],
    image: luxSrc("interior3"),
    order: 7,
  },
  {
    slug: "construction-civil",
    title: "Construction (Civil)",
    summary: "In-house civil execution with our own engineers and vetted crews.",
    description:
      "Structural foundation, framing, and civil works executed in-house, coordinated with the design team to eliminate gaps between intent and build.",
    deliverables: ["RCC & steel framing", "Foundation work", "Site supervision", "Quality & safety audits"],
    image: luxSrc("interior1"),
    order: 8,
  },
  {
    slug: "project-management-consultancy",
    title: "Project Management Consultancy",
    summary: "Independent oversight for owners who already have a design team.",
    description:
      "If you have drawings but need someone in your corner on site, our project managers control cost, quality and schedule while keeping every consultant aligned.",
    deliverables: ["Cost control", "Vendor coordination", "Schedule tracking", "Owner reporting"],
    image: luxSrc("interior2"),
    order: 9,
  },
];

export const seedProcess: ProcessStep[] = [
  {
    number: "01",
    title: "Listen",
    description:
      "We visit the site, understand the brief, the budget and the way your family actually lives. No drawings yet — just questions.",
  },
  {
    number: "02",
    title: "Design",
    description:
      "Concepts, plans, 3D views and material samples. We iterate together until the design feels inevitable, then freeze the scope.",
  },
  {
    number: "03",
    title: "Estimate",
    description:
      "A transparent, line-by-line BOQ with no hidden items. You approve the cost before a single bag of cement arrives.",
  },
  {
    number: "04",
    title: "Build",
    description:
      "Our engineers and supervisors run the site. You get weekly reports, photo updates and one number to call.",
  },
  {
    number: "05",
    title: "Handover",
    description:
      "A joint snag walk, deep clean, documentation pack and a one-year workmanship warranty. Then we hand you the keys.",
  },
];

export const seedTestimonials: Testimonial[] = [
  {
    quote:
      "They were the only team who asked how we cook before designing the kitchen. Two years in, the house still works exactly the way they promised.",
    author: "Ananya & Rohit Menon",
    role: "Homeowners",
    project: "The Courtyard House",
    rating: 5,
  },
  {
    quote:
      "Weekly photos, a clean site, and a handover date that actually held. As an NRI client, that peace of mind was worth everything.",
    author: "Sridhar Rao",
    role: "NRI client",
    project: "Terra Villa",
    rating: 5,
  },
  {
    quote:
      "The interiors feel calm in a way I could not have specified myself. Every material has aged beautifully — nothing looks dated.",
    author: "Meera Kapoor",
    role: "Homeowner",
    project: "The Quiet Penthouse",
    rating: 5,
  },
];

export const seedAbout: AboutContent = {
  eyebrow: "About us",
  heroIntro: "Architecture, construction and interiors — under one roof.",
  badgeText: "Bengaluru · Since 2007",
  storyEyebrow: "Our story",
  storyTitle: "A studio built the way we build houses — patiently.",
  storyImage: IMG.villa2,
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
  team: [
    { name: "Arjun Varma", role: "Principal Architect", bio: "Leads design across residential and commercial work. Twenty years of practice in Bangalore." },
    { name: "Lakshmi Iyer", role: "Head of Interiors", bio: "Builds material palettes and custom joinery with a quiet, tactile sensibility." },
    { name: "Vikram Reddy", role: "Construction Director", bio: "Runs site operations, quality and safety across every Griha Roopam project." },
    { name: "Sneha Kulkarni", role: "Project Manager", bio: "Keeps schedules, budgets and clients aligned from first sketch to handover." },
  ],
  seo: {
    metaTitle: "About Us",
    metaDescription:
      "Griha Roopam is a design-and-build studio in Bangalore. Architects, engineers and interior designers working as one team — one accountable practice from first sketch to handover.",
  },
};

export const seedProjectsPage: ProjectsPageContent = {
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
    metaTitle: "Projects",
    metaDescription:
      "Selected residences, workspaces and interiors delivered by Griha Roopam across Bangalore.",
  },
};

export const seedServicesPage: ServicesPageContent = {
  eyebrow: "What we do",
  title: "One team, from first sketch to last switch plate.",
  intro:
    "Most projects fail in the gaps between architect, contractor and interior designer. We removed the gaps by keeping all three under one roof.",
  bandTitle: "Not sure which service you need? Start with a conversation.",
  bandButtonLabel: "Talk to the studio",
  bandButtonHref: "/contact",
  seo: {
    metaTitle: "Services",
    metaDescription:
      "Architecture, structural construction, interior design, turnkey execution and project management — delivered by one team.",
  },
};

export const seedContactPage: ContactPageContent = {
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
    metaTitle: "Contact",
    metaDescription:
      "Start a project with Griha Roopam. Tell us about your site, budget and how you want to live.",
  },
};

export const seedBlogPage: BlogPageContent = {
  eyebrow: "Journal",
  title: "Notes from site & studio.",
  intro:
    "Field notes on civil construction, bespoke interiors, architectural planning and honest project management.",
  filterAllLabel: "All",
  emptyMessage: "No articles in this category yet.",
  detailBackLabel: "All articles",
  relatedHeading: "Continue reading",
  seo: {
    metaTitle: "Blog",
    metaDescription:
      "Essays, technical guides and field notes from Griha Roopam on residential construction, interior design and turnkey project delivery.",
  },
};

export const seedBlogPosts: BlogPost[] = [
  {
    slug: "why-structure-and-interiors-belong-under-one-contract",
    title: "Why Structure and Interiors Belong Under One Contract",
    category: "Architecture",
    author: "Arjun Varma",
    authorRole: "Principal Architect",
    readTime: "5 min read",
    publishedDate: "2026-11-18",
    featured: true,
    order: 1,
    coverImage: luxSrc("home1"),
    coverAlt: "Contemporary residence built and finished by Griha Roopam",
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
    slug: "foundation-to-roof-slab-five-civil-checks",
    title: "Foundation to Roof Slab: Five Civil Checks Every Homeowner Should Ask For",
    category: "Construction",
    author: "Vikram Reddy",
    authorRole: "Construction Director",
    readTime: "6 min read",
    publishedDate: "2026-11-04",
    featured: false,
    order: 2,
    coverImage: luxSrc("interior1"),
    coverAlt: "Reinforced concrete and brickwork construction in progress",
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
    slug: "designing-warm-minimalist-interiors-that-age",
    title: "Designing Warm Minimalist Interiors That Age Over Decades",
    category: "Interiors",
    author: "Lakshmi Iyer",
    authorRole: "Head of Interiors",
    readTime: "4 min read",
    publishedDate: "2026-10-19",
    featured: false,
    order: 3,
    coverImage: luxSrc("interior3"),
    coverAlt: "Warm timber and stone interior living room",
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
    slug: "how-project-management-consultancy-protects-budget-and-schedule",
    title: "How Independent Project Management Consultancy Protects Budget and Schedule",
    category: "Project Management",
    author: "Sneha Kulkarni",
    authorRole: "Project Manager",
    readTime: "5 min read",
    publishedDate: "2026-10-02",
    featured: false,
    order: 4,
    coverImage: luxSrc("interior2"),
    coverAlt: "Site engineering inspection and architectural coordination",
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
