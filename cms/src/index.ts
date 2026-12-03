import type { Core } from "@strapi/strapi";

const projects = [
  {
    title: "The Courtyard House",
    slug: "the-courtyard-house",
    category: "Residential",
    location: "Jubilee Hills, Hyderabad",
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
    location: "Kondapur, Hyderabad",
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
    location: "Banjara Hills, Hyderabad",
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
    location: "HITEC City, Hyderabad",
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
    location: "Gachibowli, Hyderabad",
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
    location: "Madhapur, Hyderabad",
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
    bio: "Leads design across residential and commercial work. Twenty years of practice in Hyderabad.",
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
  phone: "+91 90000 00000",
  email: "hello@griharoopam.com",
  address: "Plot 42, Road No. 12, Banjara Hills",
  city: "Hyderabad, Telangana 500034",
  instagram: "https://instagram.com/griharoopam",
  whatsapp: "https://wa.me/919000000000",
  mapEmbed:
    "https://maps.google.com/maps?q=Banjara%20Hills%20Hyderabad&t=&z=13&ie=UTF8&iwloc=&output=embed",
  footerNote: "Architecture, construction and interiors — under one roof.",
};

const homepage = {
  eyebrow: "Architecture · Construction · Interiors",
  title: "We build homes that feel like you.",
  subtitle:
    "A design-and-build studio crafting considered residences, workspaces and interiors across Hyderabad.",
  ctaLabel: "Start your project",
  ctaHref: "/contact",
  scrollHint: "Scroll to build",
  introTitle: "From bare ground to a life well lived.",
  introBody:
    "We are a single team of architects, engineers and interior designers. That means one vision from the first sketch to the last switch plate — no handoffs, no diluted ideas, no surprises on site.",
  interiorsTitle: "Inside, the story continues.",
  interiorsBody:
    "Every room is drawn around the way you actually live — the light, the texture, the quiet corners. Our interiors team works alongside the structure team from day one, so nothing feels added on later.",
  stats: [
    { value: "120+", label: "Homes delivered" },
    { value: "18", label: "Years building" },
    { value: "4.2M", label: "Sq ft constructed" },
    { value: "96%", label: "Client referrals" },
  ],
};

const aboutPage = {
  storyTitle: "A studio built the way we build houses — patiently.",
  story:
    "Griha Roopam began in 2007 with two architects, one engineer and a shared frustration: the gap between what a drawing promises and what a site delivers. We decided to close that gap by keeping design and construction under one roof. Eighteen years and 120 homes later, that is still the whole idea. We are not the biggest studio in Hyderabad, and we do not want to be. We take on a limited number of projects each year so that every one gets the attention it deserves.",
  missionTitle: "Good homes should outlive trends.",
  mission:
    "We design for the long term — materials that age well, plans that adapt as families grow, and details that are built to be maintained rather than replaced. Our measure of success is a client who calls us back for their next project, or sends a friend.",
  values: [
    { title: "One team", description: "Architects, engineers and interior designers sit together from day one. No handoffs, no blame." },
    { title: "Honest cost", description: "Line-item BOQs, staged payments and no surprise variations. You always know where the money is." },
    { title: "Built to last", description: "We choose materials for how they will look in ten years, not for how they photograph on day one." },
    { title: "On time", description: "We commit to dates we can defend, then protect them with weekly reviews and real site supervision." },
  ],
};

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

const seedSingle = async (strapi: Core.Strapi, uid: string, data: Record<string, unknown>) => {
  const existing = await (strapi.documents as any)(uid).findFirst();
  if (existing) return;
  try {
    await (strapi.documents as any)(uid).create({ data, status: "published" });
    strapi.log.info(`[seed] Created ${uid}`);
  } catch (error) {
    strapi.log.error(`[seed] Failed to create ${uid}`, error);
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
      "api::enquiry.enquiry.create",
    ]);

    await seedSingle(strapi, "api::site-setting.site-setting", siteSetting);
    await seedSingle(strapi, "api::homepage.homepage", homepage);
    await seedSingle(strapi, "api::about-page.about-page", aboutPage);

    await seedCollection(strapi, "api::project.project", projects);
    await seedCollection(strapi, "api::service.service", services);
    await seedCollection(strapi, "api::process-step.process-step", processSteps);
    await seedCollection(strapi, "api::testimonial.testimonial", testimonials);
    await seedCollection(strapi, "api::team-member.team-member", team);

    strapi.log.info("[seed] Griha Roopam CMS ready.");
  },
};
