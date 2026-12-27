import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

// Load .env.local automatically if DATABASE_URL isn't already in process.env
if (!process.env.DATABASE_URL) {
  const envPath = path.join(rootDir, ".env.local");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const databaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://postgres:123@localhost:5432/prime_threads";

const PRODUCTS = [
  {
    slug: "contrast-polo-obsidian",
    sort_order: 0,
    name: "Obsidian Contrast Camp Polo",
    subtitle: "Crisp White Placket & Collar Knit Polo",
    category: "Polos",
    price: 78,
    original_price: 95,
    color_name: "Obsidian / White",
    color_hex: "#161618",
    image: "/asset/hero1.jpg",
    gallery: ["/asset/hero1.jpg", "/asset/hero2.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "HERO DROP 01",
    fabric: "290 GSM Mercerized Piqué Cotton",
    description:
      "Architectural short-sleeve camp-collar button polo in deep obsidian black with crisp alabaster-white collar, front placket, and cuff trims.",
    featured: true,
    stock: 18,
  },
  {
    slug: "contrast-polo-sand",
    sort_order: 1,
    name: "Sand Contrast Camp Polo",
    subtitle: "Obsidian Placket & Collar Knit Polo",
    category: "Polos",
    price: 78,
    original_price: 95,
    color_name: "Warm Sand / Black",
    color_hex: "#C5B9A5",
    image: "/asset/hero2.jpg",
    gallery: ["/asset/hero2.jpg", "/asset/hero1.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "HERO DROP 02",
    fabric: "290 GSM Mercerized Piqué Cotton",
    description:
      "Refined warm sand camp-collar polo contrasted with matte obsidian collar, button placket, and sleeve hems for sharp resort-to-street styling.",
    featured: true,
    stock: 16,
  },
  {
    slug: "contrast-shacket-maroon",
    sort_order: 2,
    name: "Maroon Contrast Shacket",
    subtitle: "Structured Heavy Twill Overshirt",
    category: "Shackets",
    price: 128,
    original_price: 155,
    color_name: "Maroon",
    color_hex: "#6B1D36",
    image: "/asset/1.jpg",
    gallery: ["/asset/1.jpg", "/asset/2.jpg", "/asset/3.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "SIGNATURE DROP",
    fabric: "420 GSM Brushed Cotton Twill",
    description:
      "Tailored boxy silhouette with matte obsidian contrast chest flaps, reinforced welt pockets, and custom horn-finish buttons.",
    featured: true,
    stock: 14,
  },
  {
    slug: "contrast-shacket-olive",
    sort_order: 3,
    name: "Olive Contrast Shacket",
    subtitle: "Structured Heavy Twill Overshirt",
    category: "Shackets",
    price: 128,
    original_price: 155,
    color_name: "Olive",
    color_hex: "#464F38",
    image: "/asset/2.jpg",
    gallery: ["/asset/2.jpg", "/asset/1.jpg", "/asset/3.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "LIMITED",
    fabric: "420 GSM Brushed Cotton Twill",
    description:
      "Utility-inspired olive twill finished with crisp chalk-white pocket trims and clean architectural seams for effortless layering.",
    featured: true,
    stock: 11,
  },
  {
    slug: "contrast-shacket-navy",
    sort_order: 4,
    name: "Navy Contrast Shacket",
    subtitle: "Structured Heavy Twill Overshirt",
    category: "Shackets",
    price: 128,
    original_price: null,
    color_name: "Deep Navy",
    color_hex: "#1E2D52",
    image: "/asset/3.jpg",
    gallery: ["/asset/3.jpg", "/asset/1.jpg", "/asset/2.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "NEW ARRIVAL",
    fabric: "420 GSM Brushed Cotton Twill",
    description:
      "Deep maritime navy outer shell paired with bone-white contrast flaps and side slash detailing. Built for cool city evenings.",
    featured: false,
    stock: 19,
  },
  {
    slug: "cable-knit-quarter-zip-black",
    sort_order: 5,
    name: "Obsidian Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: 140,
    color_name: "Obsidian Black",
    color_hex: "#1A1A1D",
    image: "/asset/7.jpg",
    gallery: ["/asset/7.jpg", "/asset/cover.jpg", "/asset/6.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "BESTSELLER",
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Heavy-gauge braided cable knit with a brushed steel quarter-zip mock neck, ribbed storm cuffs, and tonal heritage embroidery.",
    featured: true,
    stock: 9,
  },
  {
    slug: "cable-knit-quarter-zip-ivory",
    sort_order: 6,
    name: "Ivory Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: null,
    color_name: "Ivory White",
    color_hex: "#EFECE4",
    image: "/asset/6.jpg",
    gallery: ["/asset/6.jpg", "/asset/cover.jpg", "/asset/9.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "WINTER '26",
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Luminous ivory winter knit engineered for soft drape and warmth without bulk. Features heavy metal zipper pull and navy crest.",
    featured: true,
    stock: 16,
  },
  {
    slug: "cable-knit-quarter-zip-coffee",
    sort_order: 7,
    name: "Coffee Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: null,
    color_name: "Espresso Coffee",
    color_hex: "#4A2E1F",
    image: "/asset/4.jpg",
    gallery: ["/asset/4.jpg", "/asset/cover.jpg", "/asset/5.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: null,
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Rich roasted espresso cable weave accented with crimson emblem stitching and a structured stand collar.",
    featured: false,
    stock: 22,
  },
  {
    slug: "cable-knit-quarter-zip-burgundy",
    sort_order: 8,
    name: "Burgundy Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: 135,
    color_name: "Burgundy",
    color_hex: "#5B1427",
    image: "/asset/5.jpg",
    gallery: ["/asset/5.jpg", "/asset/cover.jpg", "/asset/4.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "LOW STOCK",
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Deep oxblood burgundy knitwear with crisp silver-zip hardware and sculpted rib hem that holds its form all day.",
    featured: false,
    stock: 6,
  },
  {
    slug: "cable-knit-quarter-zip-olive",
    sort_order: 9,
    name: "Olive Green Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: null,
    color_name: "Olive Green",
    color_hex: "#4A5233",
    image: "/asset/8.jpg",
    gallery: ["/asset/8.jpg", "/asset/cover.jpg", "/asset/9.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: null,
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Earthy moss-olive cable sweater finished with a high-density collar and contrast chest insignia.",
    featured: false,
    stock: 18,
  },
  {
    slug: "cable-knit-quarter-zip-beige",
    sort_order: 10,
    name: "Light Beige Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: null,
    color_name: "Sand Beige",
    color_hex: "#D5C3AA",
    image: "/asset/9.jpg",
    gallery: ["/asset/9.jpg", "/asset/cover.jpg", "/asset/6.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: "ESSENTIAL",
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Warm sand-beige colorway designed to pair effortlessly with charcoal trousers or raw denim.",
    featured: false,
    stock: 20,
  },
  {
    slug: "cable-knit-quarter-zip-grey",
    sort_order: 11,
    name: "Light Grey Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: null,
    color_name: "Heather Grey",
    color_hex: "#B9BDC2",
    image: "/asset/10.jpg",
    gallery: ["/asset/10.jpg", "/asset/cover.jpg", "/asset/7.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: null,
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Cool architectural heather grey knit with a clean double-ribbed collar and durable YKK quarter-zip closure.",
    featured: false,
    stock: 17,
  },
  {
    slug: "cable-knit-quarter-zip-navy",
    sort_order: 12,
    name: "Navy Blue Cable Quarter-Zip",
    subtitle: "Winter Collection Knitwear",
    category: "Quarter-Zips",
    price: 115,
    original_price: null,
    color_name: "Midnight Navy",
    color_hex: "#192642",
    image: "/asset/11.jpg",
    gallery: ["/asset/11.jpg", "/asset/cover.jpg", "/asset/7.jpg"],
    sizes: ["S", "M", "L", "XL"],
    badge: null,
    fabric: "100% Combed Merino-Blend Cable Knit",
    description:
      "Classic midnight navy heavy cable knit crafted for refined layering over crisp tees or collared shirts.",
    featured: false,
    stock: 21,
  },
  {
    slug: "divided-heavyweight-tee",
    sort_order: 13,
    name: "Divided Heavyweight Tee",
    subtitle: "Drop-Shoulder Metallic Print Tee",
    category: "Tees",
    price: 54,
    original_price: 68,
    color_name: "Charcoal / Gold",
    color_hex: "#262629",
    image: "/asset/tshirt1.1.jpg",
    gallery: [
      "/asset/tshirt1.1.jpg",
      "/asset/tshirt1.jpg",
      "/asset/tshirt1.2.jpg",
      "/asset/tshirt1.3.jpg",
    ],
    sizes: ["S", "M", "L", "XL"],
    badge: "ARCHIVE TEE",
    fabric: "280 GSM Combed Ring-Spun Cotton",
    description:
      "Relaxed drop-shoulder jersey in washed charcoal featuring distressed metallic gold chest and sleeve typography.",
    featured: true,
    stock: 15,
  },
];

async function main() {
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const schemaSql = fs.readFileSync(
      path.join(rootDir, "db", "schema.sql"),
      "utf8"
    );
    await client.query(schemaSql);

    for (const p of PRODUCTS) {
      await client.query(
        `INSERT INTO products (
           slug, sort_order, name, subtitle, category, price, original_price,
           color_name, color_hex, image, gallery, sizes, badge, fabric,
           description, featured, stock
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$14,$15,$16,$17)
         ON CONFLICT (slug) DO UPDATE SET
           sort_order = EXCLUDED.sort_order,
           name = EXCLUDED.name,
           subtitle = EXCLUDED.subtitle,
           category = EXCLUDED.category,
           price = EXCLUDED.price,
           original_price = EXCLUDED.original_price,
           color_name = EXCLUDED.color_name,
           color_hex = EXCLUDED.color_hex,
           image = EXCLUDED.image,
           gallery = EXCLUDED.gallery,
           sizes = EXCLUDED.sizes,
           badge = EXCLUDED.badge,
           fabric = EXCLUDED.fabric,
           description = EXCLUDED.description,
           featured = EXCLUDED.featured,
           stock = EXCLUDED.stock`,
        [
          p.slug,
          p.sort_order,
          p.name,
          p.subtitle,
          p.category,
          p.price,
          p.original_price,
          p.color_name,
          p.color_hex,
          p.image,
          JSON.stringify(p.gallery),
          JSON.stringify(p.sizes),
          p.badge,
          p.fabric,
          p.description,
          p.featured,
          p.stock,
        ]
      );
    }
    console.log("Prime Threads PostgreSQL schema initialized and 12 products seeded.");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Failed to initialize PostgreSQL:", err.message);
  process.exit(1);
});
