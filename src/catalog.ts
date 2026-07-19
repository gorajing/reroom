export interface Product {
  sku: string;
  name: string;
  brand: string;
  retailer: string;
  product_url: string;
  image_path: string;
  price_cents: number;
  dimensions: {
    width_in: number;
    height_in: number;
    depth_in: number;
  };
  finish: string;
  styles: ('modern' | 'japandi' | 'mid-century')[];
  last_checked: string;
  tag_x: number; // Percentage X for overlay on room render
  tag_y: number; // Percentage Y for overlay on room render
  category: 'sofa' | 'coffee_table' | 'rug' | 'floor_lamp';
}

export const CATALOG: Product[] = [
  // --- SOFAS (SOF-*) ---
  {
    sku: "SOF-01",
    name: "Sven Charme Tan Leather Sofa",
    brand: "Article",
    retailer: "Article",
    product_url: "https://www.article.com/product/24178/sven-88-tufted-leather-sofa-charme-tan",
    image_path: "/catalog/SOF-01.jpg",
    price_cents: 189900, // $1,899.00
    dimensions: { width_in: 88, height_in: 34, depth_in: 38 },
    finish: "Charme Tan Full-Aniline Leather, Walnut Legs",
    styles: ["mid-century", "modern"],
    last_checked: "2026-07-19",
    tag_x: 52,
    tag_y: 58,
    category: "sofa"
  },
  {
    sku: "SOF-02",
    name: "Klippan Loveseat Vissle Gray",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/klippan-loveseat-vissle-gray-s09010617/",
    image_path: "/catalog/SOF-02.jpg",
    price_cents: 34900, // $349.00
    dimensions: { width_in: 70, height_in: 26, depth_in: 35 },
    finish: "Vissle Gray durable textile, metal legs",
    styles: ["modern"],
    last_checked: "2026-07-19",
    tag_x: 48,
    tag_y: 55,
    category: "sofa"
  },
  {
    sku: "SOF-03",
    name: "Söderhamn Sectional 3-Seat Sofa",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/soederhamn-sectional-3-seat-fridtuna-dark-gray-s59449620/",
    image_path: "/catalog/SOF-03.jpg",
    price_cents: 59900, // $599.00
    dimensions: { width_in: 78, height_in: 33, depth_in: 39 },
    finish: "Samsta Dark Gray Microfiber Cover, Chrome Feet",
    styles: ["japandi", "modern"],
    last_checked: "2026-07-19",
    tag_x: 50,
    tag_y: 56,
    category: "sofa"
  },
  {
    sku: "SOF-04",
    name: "Andes Sofa (84\")",
    brand: "West Elm",
    retailer: "West Elm",
    product_url: "https://www.westelm.com/products/andes-sofa-h1844/",
    image_path: "/catalog/SOF-04.jpg",
    price_cents: 169900, // $1,699.00
    dimensions: { width_in: 84, height_in: 32, depth_in: 40 },
    finish: "Distressed Velvet Metal Bronze Finish Legs",
    styles: ["modern", "japandi"],
    last_checked: "2026-07-19",
    tag_x: 54,
    tag_y: 57,
    category: "sofa"
  },
  {
    sku: "SOF-05",
    name: "Crosby Mid-Century Sofa",
    brand: "West Elm",
    retailer: "West Elm",
    product_url: "https://www.westelm.com/products/6796700/",
    image_path: "/catalog/SOF-05.jpg",
    price_cents: 129900, // $1,299.00
    dimensions: { width_in: 80, height_in: 35, depth_in: 36 },
    finish: "Twill Fabric, Pecan-Finished Solid Wood Legs",
    styles: ["mid-century"],
    last_checked: "2026-07-19",
    tag_x: 49,
    tag_y: 54,
    category: "sofa"
  },

  // --- COFFEE TABLES (TAB-*) ---
  {
    sku: "TAB-01",
    name: "Lack Coffee Table",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/lack-coffee-table-black-brown-00104291/",
    image_path: "/catalog/TAB-01.jpg",
    price_cents: 4999, // $49.99
    dimensions: { width_in: 46, height_in: 18, depth_in: 31 },
    finish: "Black-Brown Engineered Wood Frame",
    styles: ["modern"],
    last_checked: "2026-07-19",
    tag_x: 55,
    tag_y: 72,
    category: "coffee_table"
  },
  {
    sku: "TAB-02",
    name: "Noguchi Coffee Table",
    brand: "Herman Miller (via DWR)",
    retailer: "Design Within Reach",
    product_url: "https://www.dwr.com/living-accent-coffee-tables/noguchi-table/6115.html",
    image_path: "/catalog/TAB-02.jpg",
    price_cents: 249500, // $2,495.00
    dimensions: { width_in: 50, height_in: 16, depth_in: 36 },
    finish: "Walnut Base, 19mm Heavy Plate Glass Top",
    styles: ["mid-century", "modern"],
    last_checked: "2026-07-19",
    tag_x: 53,
    tag_y: 70,
    category: "coffee_table"
  },
  {
    sku: "TAB-03",
    name: "Amoeba Wild Walnut Coffee Table",
    brand: "Article",
    retailer: "Article",
    product_url: "https://www.article.com/product/24200/amoeba-wild-walnut-42-5-wide-coffee-table",
    image_path: "/catalog/TAB-03.jpg",
    price_cents: 34900, // $349.00
    dimensions: { width_in: 42, height_in: 15, depth_in: 27 },
    finish: "Solid Walnut Veneer Top, Solid Rubberwood Legs",
    styles: ["mid-century"],
    last_checked: "2026-07-19",
    tag_x: 52,
    tag_y: 71,
    category: "coffee_table"
  },
  {
    sku: "TAB-04",
    name: "Drum Storage Coffee Table (32\")",
    brand: "West Elm",
    retailer: "West Elm",
    product_url: "https://www.westelm.com/products/drum-storage-coffee-table-h2557/",
    image_path: "/catalog/TAB-04.jpg",
    price_cents: 69900, // $699.00
    dimensions: { width_in: 32, height_in: 16, depth_in: 32 },
    finish: "Spun Metal Brass Finish with Solid Mango Wood Lid",
    styles: ["japandi", "modern"],
    last_checked: "2026-07-19",
    tag_x: 51,
    tag_y: 69,
    category: "coffee_table"
  },
  {
    sku: "TAB-05",
    name: "Gladom Tray Table",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/gladom-tray-table-black-50411990/",
    image_path: "/catalog/TAB-05.jpg",
    price_cents: 2999, // $29.99
    dimensions: { width_in: 18, height_in: 21, depth_in: 18 },
    finish: "Powder-Coated Steel, Removable Tray Top",
    styles: ["modern", "japandi"],
    last_checked: "2026-07-19",
    tag_x: 65,
    tag_y: 64,
    category: "coffee_table"
  },

  // --- RUGS (RUG-*) ---
  {
    sku: "RUG-01",
    name: "Koldby Cowhide Rug",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/koldby-cowhide-brown-black-white-40222933/",
    image_path: "/catalog/RUG-01.jpg",
    price_cents: 19900, // $199.00
    dimensions: { width_in: 75, height_in: 1, depth_in: 75 },
    finish: "Natural Cowhide, Unique Variations",
    styles: ["modern", "mid-century"],
    last_checked: "2026-07-19",
    tag_x: 40,
    tag_y: 80,
    category: "rug"
  },
  {
    sku: "RUG-02",
    name: "Kasbah Wool Rug (5'x8')",
    brand: "West Elm",
    retailer: "West Elm",
    product_url: "https://www.westelm.com/products/kasbah-rug-t527/",
    image_path: "/catalog/RUG-02.jpg",
    price_cents: 39900, // $399.00
    dimensions: { width_in: 96, height_in: 1, depth_in: 60 },
    finish: "100% Hand-Spun Wool, High-Low Textured Shag",
    styles: ["mid-century", "japandi"],
    last_checked: "2026-07-19",
    tag_x: 44,
    tag_y: 78,
    category: "rug"
  },
  {
    sku: "RUG-03",
    name: "VOLLERSLEV Rug, High Pile, Beige (6'7\"x9'10\")",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/vollerslev-rug-high-pile-beige-60614256/",
    image_path: "/catalog/RUG-03.jpg",
    price_cents: 24900,
    dimensions: { width_in: 79, height_in: 1, depth_in: 118 },
    finish: "High-pile undyed beige wool-look, soft sand tone",
    styles: ["japandi", "modern"],
    last_checked: "2026-07-19",
    tag_x: 46,
    tag_y: 79,
    category: "rug"
  },
  {
    sku: "RUG-04",
    name: "Wallagrass Moroccan Shag Rug (5'x8')",
    brand: "Boutique Rugs",
    retailer: "Boutique Rugs",
    product_url: "https://boutiquerugs.com/products/wallagrass-area-rug",
    image_path: "/catalog/RUG-04.jpg",
    price_cents: 14900, // $149.00
    dimensions: { width_in: 96, height_in: 1, depth_in: 60 },
    finish: "Polypropylene Shag, Charcoal Diamond Grid",
    styles: ["mid-century"],
    last_checked: "2026-07-19",
    tag_x: 42,
    tag_y: 77,
    category: "rug"
  },
  {
    sku: "RUG-05",
    name: "Lohals Flatwoven Rug (8'x10')",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/lohals-rug-flatwoven-natural-00277395/",
    image_path: "/catalog/RUG-05.jpg",
    price_cents: 14900, // $149.00
    dimensions: { width_in: 118, height_in: 1, depth_in: 79 },
    finish: "100% Natural Jute Flatweave, Unbleached Jute",
    styles: ["japandi"],
    last_checked: "2026-07-19",
    tag_x: 45,
    tag_y: 81,
    category: "rug"
  },

  // --- FLOOR LAMPS (LMP-*) ---
  {
    sku: "LMP-01",
    name: "Ranarp Floor Reading Lamp, Black",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/ranarp-floor-reading-lamp-black-00331383/",
    image_path: "/catalog/LMP-01.jpg",
    price_cents: 5999, // $59.99
    dimensions: { width_in: 11, height_in: 60, depth_in: 11 },
    finish: "Black powder-coated steel, brass details",
    styles: ["modern", "japandi"],
    last_checked: "2026-07-19",
    tag_x: 24,
    tag_y: 35,
    category: "floor_lamp"
  },
  {
    sku: "LMP-02",
    name: "Overarching Acrylic Shade Floor Lamp",
    brand: "West Elm",
    retailer: "West Elm",
    product_url: "https://www.westelm.com/products/overarching-acrylic-shade-floor-lamp-brass-smoke-w2249/",
    image_path: "/catalog/LMP-02.jpg",
    price_cents: 29900, // $299.00
    dimensions: { width_in: 46, height_in: 75, depth_in: 14 },
    finish: "Polished Antique Brass, White Acrylic Shade",
    styles: ["modern", "mid-century"],
    last_checked: "2026-07-19",
    tag_x: 26,
    tag_y: 30,
    category: "floor_lamp"
  },
  {
    sku: "LMP-03",
    name: "Gira Floor Lamp, Matte Black",
    brand: "Article",
    retailer: "Article",
    product_url: "https://www.article.com/product/13997/gira-floor-lamp-matte-black",
    image_path: "/catalog/LMP-03.jpg",
    price_cents: 14900, // $149.00
    dimensions: { width_in: 12, height_in: 58, depth_in: 12 },
    finish: "Matte black steel tripod, conical shade",
    styles: ["mid-century"],
    last_checked: "2026-07-19",
    tag_x: 25,
    tag_y: 34,
    category: "floor_lamp"
  },
  {
    sku: "LMP-04",
    name: "Hektar Floor Lamp",
    brand: "IKEA",
    retailer: "IKEA",
    product_url: "https://www.ikea.com/us/en/p/hektar-floor-lamp-dark-gray-70216544/",
    image_path: "/catalog/LMP-04.jpg",
    price_cents: 6999, // $69.99
    dimensions: { width_in: 12, height_in: 71, depth_in: 12 },
    finish: "Dark Gray Industrial Steel Paint, Oversized Shade",
    styles: ["modern"],
    last_checked: "2026-07-19",
    tag_x: 23,
    tag_y: 28,
    category: "floor_lamp"
  },
  {
    sku: "LMP-05",
    name: "Mid-Century Tripod Floor Lamp",
    brand: "West Elm",
    retailer: "West Elm",
    product_url: "https://www.westelm.com/products/mid-century-tripod-floor-lamp-w3395/",
    image_path: "/catalog/LMP-05.jpg",
    price_cents: 24900, // $249.00
    dimensions: { width_in: 22, height_in: 62, depth_in: 22 },
    finish: "Brass Plated Tripod Stand, Linen Drum Shade",
    styles: ["mid-century", "japandi"],
    last_checked: "2026-07-19",
    tag_x: 27,
    tag_y: 32,
    category: "floor_lamp"
  }
];

// Helper to select optimal product set for a budget (in cents) and style
export function selectProductsForBudget(style: 'modern' | 'japandi' | 'mid-century', budgetCents: number): Product[] {
  // Filter CATALOG by style
  const styleProducts = CATALOG.filter(p => p.styles.includes(style));
  
  const sofas = styleProducts.filter(p => p.category === "sofa");
  const tables = styleProducts.filter(p => p.category === "coffee_table");
  const rugs = styleProducts.filter(p => p.category === "rug");
  const lamps = styleProducts.filter(p => p.category === "floor_lamp");

  // Fallbacks in case style filters are empty for some categories
  const fallbackSofas = sofas.length ? sofas : CATALOG.filter(p => p.category === "sofa");
  const fallbackTables = tables.length ? tables : CATALOG.filter(p => p.category === "coffee_table");
  const fallbackRugs = rugs.length ? rugs : CATALOG.filter(p => p.category === "rug");
  const fallbackLamps = lamps.length ? lamps : CATALOG.filter(p => p.category === "floor_lamp");

  // Target weights for budget distribution:
  // Sofa: 55%, Rug: 20%, Table: 15%, Lamp: 10%
  const targetSofa = budgetCents * 0.55;
  const targetRug = budgetCents * 0.20;
  const targetTable = budgetCents * 0.15;
  const targetLamp = budgetCents * 0.10;

  // Closest item selector
  const findClosest = (items: Product[], target: number): Product => {
    return items.reduce((prev, curr) => 
      Math.abs(curr.price_cents - target) < Math.abs(prev.price_cents - target) ? curr : prev
    , items[0]);
  };

  const chosenSofa = findClosest(fallbackSofas, targetSofa);
  const chosenRug = findClosest(fallbackRugs, targetRug);
  const chosenTable = findClosest(fallbackTables, targetTable);
  const chosenLamp = findClosest(fallbackLamps, targetLamp);

  return [chosenSofa, chosenTable, chosenRug, chosenLamp];
}
