/**
 * Seed copy for the redesigned homepage sections. Images are left empty: the
 * website falls back to its bundled HD photography until an editor uploads a
 * picture in the Media Library. Wrap a word in *asterisks* to set it in gold italic.
 */
const item = (title: string, place: string, category: string, year = "", area = "") => ({
  title,
  place,
  category,
  year,
  area,
  href: "/projects",
});

export const showcaseHomepage: Record<string, unknown> = {
  cinemaEyebrow: "Construction & Interiors — Bangalore",
  cinemaTitle: "Built from the ground up. Finished to the last *detail.*",
  cinemaPrimaryLabel: "Book a private viewing",
  cinemaPrimaryHref: "/contact",
  cinemaSecondaryLabel: "What we build",
  cinemaPlateCaption: "One team · Structure to soft furnishing",
  heroSlides: [
    item("The Lawn House", "Whitefield", "Construction"),
    item("The Marble Hall", "Sadashivanagar", "Interiors"),
    item("Noir Lounge", "Koramangala", "Interiors"),
    item("Board-formed Court", "Hebbal", "Construction"),
    item("The Teak Suite", "Indiranagar", "Interiors"),
    item("Double-height Salon", "Jayanagar", "Interiors"),
  ],
  disciplinesHeading: {
    eyebrow: "What we do",
    title: "Two crafts. One team, one *contract.*",
    body: "Most homes are handed between a builder and a decorator. Ours never change hands — the team that pours your footings also fits your last brass handle.",
  },
  disciplines: [
    {
      number: "01",
      title: "Construction",
      body: "Our own engineers and site crews take your plot from soil test to roof slab — RCC frame, masonry, MEP and waterproofing, built to a fixed, line-item BOQ.",
      statValue: "4.2M",
      statLabel: "sq ft built",
      services: ["Soil test & structural design", "RCC frame & slabs", "Masonry & plastering", "MEP & waterproofing", "Façade & landscape"],
      linkLabel: "Explore construction",
      linkHref: "/services",
    },
    {
      number: "02",
      title: "Interiors",
      body: "The same drawings carried inside by our own interior studio — joinery, stone, lighting and soft furnishing, made in our workshop and installed by our team.",
      statValue: "380+",
      statLabel: "interiors handed over",
      services: ["Space planning & 3D visualisation", "Bespoke joinery & wardrobes", "Stone, wood & lighting design", "Kitchens & bath suites", "Styling & soft furnishing"],
      linkLabel: "Explore interiors",
      linkHref: "/services",
    },
  ],
  workHeading: {
    eyebrow: "Selected work · Bangalore",
    title: "Homes we’ve *built & dressed.*",
    linkLabel: "All projects",
    linkHref: "/projects",
  },
  workCategories: ["Residences", "Interiors", "On site"],
  workItems: [
    item("The Lawn House", "Whitefield", "Residences", "2024", "8,400 sq ft"),
    item("The Marble Hall", "Sadashivanagar", "Interiors", "2024", "3,100 sq ft"),
    item("Board-formed Court", "Hebbal", "Residences", "2023", "6,200 sq ft"),
    item("Noir Lounge", "Koramangala", "Interiors", "2024", "1,850 sq ft"),
    item("Devanahalli Estate", "Devanahalli", "On site", "2025", "11,000 sq ft"),
    item("The Stone Villa", "Yelahanka", "Residences", "2023", "9,600 sq ft"),
    item("The Teak Suite", "Indiranagar", "Interiors", "2025", "780 sq ft"),
    item("Vaulted Lounge", "JP Nagar", "Interiors", "2023", "1,400 sq ft"),
    item("Hennur Residences", "Hennur", "On site", "2025", "22,000 sq ft"),
    item("Double-height Salon", "Jayanagar", "Interiors", "2024", "2,200 sq ft"),
    item("The Media Residence", "HSR Layout", "Interiors", "2025", "2,650 sq ft"),
    item("Floating Stair House", "Bannerghatta Rd", "Residences", "2022", "5,400 sq ft"),
    item("Champagne Master", "Malleshwaram", "Interiors", "2023", "960 sq ft"),
  ],
  sanctuaryEyebrow: "From bare site to sanctuary",
  sanctuaryStatement:
    "Every Griha Roopam home starts as bare earth and a soil report. Eighteen months later it is lit, furnished and lived in — and not once did it leave our hands.",
  sanctuaryTiles: [
    item("Excavation", "", "Fig. 01"),
    item("Footings", "", "Fig. 02"),
    item("Column cage", "", "Fig. 03"),
    item("Roof slab", "", "Fig. 04"),
    item("Façade", "", "Fig. 05"),
    item("Joinery", "", "Fig. 06"),
    item("Master suite", "", "Fig. 07"),
    item("Handover", "", "Fig. 08"),
  ],
  buildHeading: {
    eyebrow: "How we build",
    title: "Seventy-two weeks, *six promises.*",
    body: "One fixed contract, one site team and a weekly report — from the first soil test to the day we hand you the keys.",
  },
  buildSteps: [
    {
      title: "Brief, site & design",
      body: "We walk your plot, test the soil and survey it, then design the house and its interiors together — plans, elevations and 3D walkthroughs you sign off room by room.",
      weeks: "Weeks 1–6",
      specs: [{ label: "Soil test", value: "SBC report" }, { label: "Design set", value: "Arch + interior" }],
    },
    {
      title: "Structure & foundations",
      body: "Our structural engineers size every footing and column. Excavation, PCC, footings and plinth beam are poured and cured under a full-time site engineer.",
      weeks: "Weeks 7–14",
      specs: [{ label: "Concrete", value: "M25 design mix" }, { label: "Steel", value: "Fe-550D TMT" }],
    },
    {
      title: "Frame & slabs",
      body: "Columns, beams and slabs rise floor by floor. Every pour is cube-tested and logged; you get photos and a progress report each week.",
      weeks: "Weeks 15–32",
      specs: [{ label: "Cube tests", value: "Every pour" }, { label: "Reports", value: "Weekly" }],
    },
    {
      title: "Envelope & services",
      body: "Masonry, plaster, waterproofing, electrical and plumbing — then windows, façade cladding and the landscape that frames the house.",
      weeks: "Weeks 33–52",
      specs: [{ label: "Waterproofing", value: "10-yr warranty" }, { label: "MEP", value: "Concealed, tested" }],
    },
    {
      title: "Interiors & joinery",
      body: "Our interior studio takes over the same drawings: wardrobes, kitchens and panelling from our workshop, stone and lighting placed to the millimetre.",
      weeks: "Weeks 53–70",
      specs: [{ label: "Joinery", value: "In-house workshop" }, { label: "Finishes", value: "Sampled on site" }],
    },
    {
      title: "Styling & handover",
      body: "Furnished, styled, deep-cleaned and snag-free. You receive the keys, the as-built drawings and a ten-year structural warranty.",
      weeks: "Week 72",
      specs: [{ label: "Warranty", value: "10-yr structural" }, { label: "Handover", value: "As-built set" }],
    },
  ],
};

export const showcasePopulate: Record<string, unknown> = {
  heroSlides: true,
  disciplinesHeading: true,
  disciplines: true,
  workHeading: true,
  workItems: true,
  sanctuaryTiles: true,
  buildHeading: true,
  buildSteps: true,
};
