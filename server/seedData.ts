/**
 * Fictional sample content. Seeded once, when the tables are empty (see server/seed.ts).
 * Every company, person, email and number below is made up.
 * Edit here before the first start, or edit live content from /admin.
 */
import type { InsertProject } from "../drizzle/schema";

export const SEED_VERSION = 1;

export const seedSettings = {
  openToWork: true,
  availabilityNote: "Full-time or contract, from January 2027",
};

export const seedProjects: InsertProject[] = [
  {
    slug: "oda-tea",
    title: "Oda Tea",
    client: "Oda Tea Co.",
    category: "packaging",
    year: 2026,
    summary: "One red box for twelve teas, built to stand out on a crowded grocery shelf.",
    background:
      "Oda sold twelve loose-leaf teas in twelve different boxes. On the shelf they looked like twelve small brands, and shoppers walked past. The founders wanted one family that still let each flavor be found in seconds.",
    role:
      "Lead designer. I ran the shelf audit, designed the box system and the leaf mark, prepared print-ready dielines for three box sizes and worked with the printer on the red ink match. Two-person team with a freelance copywriter.",
    process: [
      {
        title: "Shelf audit and first sketches",
        body: "I photographed 40 tea shelves in 9 stores. Almost every brand used green and gold, so red was the open lane. The leaf mark came out of two days of sketching one simple shape.",
        image: "/work/oda-process.webp",
        caption: "Sketchbook pages and dieline tests",
      },
      {
        title: "One system, twelve flavors",
        body: "A single tomato-red box with the leaf in mustard. Flavor is a colored band at the top edge, readable from two meters away, so the family stays together and each tea is still easy to find.",
      },
      {
        title: "Print and launch",
        body: "Three box sizes share one dieline, which cut print prep to two weeks. The new boxes launched in 40 stores in March.",
        image: "/work/oda-final.webp",
        caption: "The new range on shelf",
      },
    ],
    results: [
      { value: "+38%", label: "sales" },
      { value: "12 → 1", label: "box designs" },
      { value: "2 weeks", label: "print prep" },
    ],
    coverImage: "/work/oda-final.webp",
    art: "tea",
    color: "paper",
    position: 1,
    published: true,
  },
  {
    slug: "fieldnote",
    title: "Fieldnote",
    client: "Fieldnote Paper Goods",
    category: "branding",
    year: 2025,
    summary: "A blocky mark and a mustard cover that turned a notebook into a collectible.",
    background:
      "Fieldnote made sturdy pocket notebooks but had no real identity: a different logo on every product and a website nobody remembered. They were about to grow from 3 products to 14.",
    role:
      "Brand designer. Naming of the product lines, the logo and mark, color and type system, packaging bands and the brand guidelines used by their in-house team.",
    process: [
      {
        title: "Mark exploration",
        body: "Over 60 mark sketches pinned to the wall. We kept the one that still worked as a 12 mm deboss on a cover and as a stamp on a shipping box.",
        image: "/work/fieldnote-process.webp",
        caption: "Logo explorations on the studio wall",
      },
      {
        title: "Color and system",
        body: "Mustard became the signature cover color, navy the type color. Each line gets one accent, so a set of notebooks looks like a set.",
      },
      {
        title: "Roll-out",
        body: "Guidelines, templates and packaging bands for 14 product lines, handed over so the in-house team can keep it consistent.",
        image: "/work/fieldnote-final.webp",
        caption: "The mustard covers with the debossed mark",
      },
    ],
    results: [
      { value: "+52%", label: "repeat orders" },
      { value: "14", label: "product lines" },
      { value: "1", label: "guideline, used daily" },
    ],
    coverImage: "/work/fieldnote-final.webp",
    art: "grid",
    color: "mustard",
    position: 2,
    published: true,
  },
  {
    slug: "kumo",
    title: "Kumo",
    client: "Kumo Sleep",
    category: "web",
    year: 2025,
    summary: "A calm, friendly online shop for a kids' sleep speaker.",
    background:
      "Kumo sells a bedside speaker that plays sleep sounds for kids. The old shop explained the tech but not the bedtime. Parents dropped off at checkout and wrote in with the same questions.",
    role:
      "Web and brand designer. I designed the shop, the product page and checkout, the cloud mascot and the illustration set, and worked with one developer on the build.",
    process: [
      {
        title: "Wireframes with parents",
        body: "Paper wireframes tested with 8 parents. The top question was 'how loud is it?', so volume and the night light moved to the first screen.",
        image: "/work/kumo-process.webp",
        caption: "Paper wireframes and the first mascot doodles",
      },
      {
        title: "The cloud mascot",
        body: "A mint cloud with two eyes that blinks when the page loads and sleeps on the checkout page. It carries the brand where words would be too much.",
      },
      {
        title: "Shop and checkout",
        body: "One product page, a three-step checkout and answers placed right where the questions came up.",
        image: "/work/kumo-final.webp",
        caption: "The new shop on desktop",
      },
    ],
    results: [
      { value: "+27%", label: "checkout conversion" },
      { value: "−41%", label: "support emails" },
      { value: "3 steps", label: "to buy" },
    ],
    coverImage: "/work/kumo-final.webp",
    art: "cloud",
    color: "mint",
    position: 3,
    published: true,
  },
  {
    slug: "brisa",
    title: "Brisa",
    client: "Brisa Sparkling Water",
    category: "packaging",
    year: 2024,
    summary: "Slim cans with one bold wave, for a new sparkling water brand.",
    background:
      "A new sparkling water brand entering cafés and gyms. The cans had to be noticed in a fridge door, where you only see the top third.",
    role: "Packaging designer. Can artwork for four flavors, multipack sleeves and the fridge display.",
    process: [
      {
        title: "Label proofs",
        body: "We printed the wave at full size and tested it in real fridge doors. The wave sits high on the can, so it shows even when the can is half hidden.",
        image: "/work/brisa-process.webp",
        caption: "Label artwork proofs",
      },
      {
        title: "Four flavors, one wave",
        body: "Cobalt cans for every flavor, with the wave band in mint, tomato, mustard or white.",
        image: "/work/brisa-final.webp",
        caption: "The four cans on ice",
      },
    ],
    results: [
      { value: "1.2M", label: "cans sold in year one" },
      { value: "+19%", label: "fridge share in cafés" },
    ],
    coverImage: "/work/brisa-final.webp",
    art: "wave",
    color: "sky",
    position: 4,
    published: true,
  },
  {
    slug: "molino",
    title: "Molino Bakery",
    client: "Molino Bakery",
    category: "branding",
    year: 2024,
    summary: "A warm identity for a neighborhood bakery opening its second shop.",
    background:
      "Molino was loved on its own street but unknown two blocks away. They were opening a second shop and needed a look people would recognize on a bag, a cup and a storefront.",
    role: "Brand designer. Logo, hand-lettering, bags, cups, signage and the menu board.",
    process: [
      {
        title: "Lettering and the arch",
        body: "The arch comes from the old bread oven in the first shop. I drew the lettering by hand so it feels like the bakery, not a chain.",
        image: "/work/molino-process.webp",
        caption: "Brush lettering and arch sketches",
      },
      {
        title: "On the counter",
        body: "Mustard bags and tomato cups, the arch on everything.",
        image: "/work/molino-final.webp",
        caption: "Bags and cups at the new shop",
      },
    ],
    results: [
      { value: "+31%", label: "weekday visitors" },
      { value: "2", label: "shops, one look" },
    ],
    coverImage: "/work/molino-final.webp",
    art: "arch",
    color: "tomato",
    position: 5,
    published: true,
  },
  {
    slug: "tandem",
    title: "Tandem Bike Repair",
    client: "Tandem Bike Repair",
    category: "web",
    year: 2023,
    summary: "A booking site that took a bike shop's phone off the hook.",
    background:
      "Tandem's two mechanics spent their mornings answering the phone to book repairs. They wanted customers to pick a time and a service online.",
    role: "UX and web designer. Booking flow, service menu, the website and the shop's small brand refresh.",
    process: [
      {
        title: "Mapping the booking flow",
        body: "We mapped every call for a week. Most were the same three repairs, so the flow starts with those three, then a time.",
        image: "/work/tandem-process.webp",
        caption: "Screen flow on the workshop table",
      },
      {
        title: "Booking in under a minute",
        body: "Pick a repair, pick a time, leave a phone number. The shop confirms by text.",
        image: "/work/tandem-final.webp",
        caption: "The booking screen on a phone",
      },
    ],
    results: [
      { value: "62%", label: "of bookings now online" },
      { value: "< 1 min", label: "to book a repair" },
    ],
    coverImage: "/work/tandem-final.webp",
    art: "calendar",
    color: "paper",
    position: 6,
    published: true,
  },
];

/** Sample call requests; `dayOffset` counts working days from the seed date, times are in brand.timeZone. */
export const seedCalls = [
  {
    token: "sample-requested-7f3k2q9x",
    name: "Priya Natarajan",
    company: "Greenhouse Foods (sample)",
    email: "priya.n@example.com",
    hiringFor: "Senior packaging designer",
    note: "We are relaunching our snack range next spring. Would love to hear about Oda.",
    dayOffset: 2,
    time: "11:30",
    status: "requested" as const,
    ownerMessage: null as string | null,
  },
  {
    token: "sample-confirmed-4m8w1z6c",
    name: "Daniel Okafor",
    company: "Lumen Studio (sample)",
    email: "daniel@example.com",
    hiringFor: "Brand designer, contract",
    note: "Three-month contract, remote friendly.",
    dayOffset: 3,
    time: "14:00",
    status: "confirmed" as const,
    ownerMessage: "Looking forward to it. I'll call the number in your email signature.",
  },
  {
    token: "sample-done-9h2r5t1b",
    name: "Hannah Vogel",
    company: "Northwind Coffee (sample)",
    email: "hannah.vogel@example.com",
    hiringFor: "Head of design",
    note: null as string | null,
    dayOffset: -4,
    time: "10:00",
    status: "done" as const,
    ownerMessage: "Thanks Hannah, sending the portfolio PDF today.",
  },
  {
    token: "sample-declined-2b6n8v3p",
    name: "Leo Martins",
    company: "Pixel Forge (sample)",
    email: "leo.martins@example.com",
    hiringFor: "Junior UI designer",
    note: null as string | null,
    dayOffset: 1,
    time: "16:30",
    status: "declined" as const,
    ownerMessage: "Thank you for reaching out. I'm only looking at senior roles right now.",
  },
];
