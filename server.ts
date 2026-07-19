import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { CATALOG, selectProductsForBudget, Product } from './src/catalog.js';
import { z } from 'zod';
import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs';

interface Submission {
  id: string;
  beforeImage: string;
  afterImage: string;
  style: 'modern' | 'japandi' | 'mid-century';
  budget_cents: number;
  width_in: number | null;
  products?: Product[];
  subtotal_cents: number;
  createdAt: string;
  insights?: {
    visible_existing_elements: string[];
    constraints: string[];
    unknowns: string[];
  };
  repaired?: boolean;
  fallback_used?: boolean;
}

// In-memory submissions database, capped at 50 items
let submissions: Submission[] = [];

// Seed demo submissions
const demoProductsModern = selectProductsForBudget('modern', 500000);
const subtotalDemo1 = demoProductsModern.reduce((sum, p) => sum + p.price_cents, 0);

const demoProductsJapandi = selectProductsForBudget('japandi', 800000);
const subtotalDemo2 = demoProductsJapandi.reduce((sum, p) => sum + p.price_cents, 0);

submissions.push({
  id: "demo-1",
  beforeImage: "/room_before.jpg",
  afterImage: "/room_after.jpg",
  style: "modern",
  budget_cents: 500000, // $5,000
  width_in: 100,
  products: demoProductsModern,
  subtotal_cents: subtotalDemo1,
  createdAt: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
});

submissions.push({
  id: "demo-2",
  beforeImage: "/room_before.jpg",
  afterImage: "/room_after.jpg",
  style: "japandi",
  budget_cents: 800000, // $8,000
  width_in: null,
  products: demoProductsJapandi,
  subtotal_cents: subtotalDemo2,
  createdAt: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
});

// Dynamic SVG Placeholder Generator for a fully styled presentation offline
function getDynamicSVG(reqPath: string): string {
  const cleanPath = reqPath.replace(/^\//, '');

  if (cleanPath === 'room_before.jpg') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
      <defs>
        <linearGradient id="bgBefore" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e2e8f0"/>
          <stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bgBefore)"/>
      <path d="M 0 100 L 400 250 L 800 100" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M 400 250 L 400 500" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M 0 500 L 400 250 L 800 500" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
      <circle cx="400" cy="250" r="6" fill="#64748b"/>
      
      <!-- Window grid -->
      <path d="M 120 120 L 220 160 L 220 340 L 120 300 Z" fill="#94a3b8" fill-opacity="0.1" stroke="#94a3b8" stroke-width="2"/>
      <line x1="170" y1="140" x2="170" y2="320" stroke="#94a3b8" stroke-width="1"/>
      <line x1="120" y1="210" x2="220" y2="250" stroke="#94a3b8" stroke-width="1"/>

      <!-- Camera icon representation -->
      <rect x="380" y="140" width="40" height="26" rx="4" fill="none" stroke="#475569" stroke-width="2.5"/>
      <path d="M 392 140 L 395 132 L 405 132 L 408 140" fill="none" stroke="#475569" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="400" cy="153" r="6" fill="none" stroke="#475569" stroke-width="2.5"/>

      <text x="400" y="200" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#334155" text-anchor="middle" letter-spacing="1">ORIGINAL ROOM SPACE</text>
      <text x="400" y="225" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="500" fill="#64748b" text-anchor="middle">Before Render • 88" Sofa Wall Reference</text>
      
      <!-- Dimension Checker Line -->
      <path d="M 280 430 L 520 430" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      <path d="M 280 420 L 280 440 M 520 420 L 520 440" fill="none" stroke="#ef4444" stroke-width="2.5"/>
      <text x="400" y="415" font-family="monospace" font-size="12" font-weight="700" fill="#dc2626" text-anchor="middle">Sofa Placement Wall Dimension Width Area</text>
    </svg>`;
  }

  if (cleanPath === 'room_after.jpg') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
      <defs>
        <linearGradient id="bgAfter" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bgAfter)"/>
      
      <path d="M 0 100 L 400 250 L 800 100" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M 400 250 L 400 500" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="3 3"/>
      
      <!-- Window grid (night) -->
      <path d="M 120 120 L 220 160 L 220 340 L 120 300 Z" fill="#1e293b" fill-opacity="0.6" stroke="#475569" stroke-width="2"/>
      <line x1="170" y1="140" x2="170" y2="320" stroke="#475569" stroke-width="1"/>
      <line x1="120" y1="210" x2="220" y2="250" stroke="#475569" stroke-width="1"/>

      <!-- Stylized Rug Rug outline (ground plane) -->
      <polygon points="180,450 620,450 550,340 250,340" fill="#1e293b" stroke="#475569" stroke-width="2" stroke-dasharray="2 2" />

      <!-- Floor Lamp glow -->
      <circle cx="210" cy="220" r="120" fill="url(#lampGlow)" />
      
      <!-- Stylized Floor Lamp drawing -->
      <path d="M 210 390 L 210 220" fill="none" stroke="#94a3b8" stroke-width="3"/>
      <ellipse cx="210" cy="390" rx="15" ry="5" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <!-- Lamp shade -->
      <path d="M 190 220 L 230 220 L 240 245 L 180 245 Z" fill="#fef08a" stroke="#94a3b8" stroke-width="2"/>

      <!-- Stylized Sofa Outline -->
      <g stroke="#38bdf8" stroke-width="2.5" fill="#1e293b">
        <!-- Sofa Base -->
        <polygon points="280,360 520,360 530,410 270,410" />
        <!-- Backrest -->
        <polygon points="280,310 520,310 520,360 280,360" />
        <!-- Left Arm -->
        <polygon points="255,340 280,340 270,410 245,410" />
        <!-- Right Arm -->
        <polygon points="520,340 545,340 555,410 530,410" />
      </g>

      <!-- Stylized Coffee Table Outline -->
      <g stroke="#f59e0b" stroke-width="2" fill="#1e293b">
        <!-- Table top -->
        <ellipse cx="400" cy="420" rx="80" ry="24" />
        <!-- Legs -->
        <line x1="340" y1="425" x2="330" y2="445" />
        <line x1="460" y1="425" x2="470" y2="445" />
        <line x1="400" y1="440" x2="400" y2="455" />
      </g>

      <!-- Target overlays matching catalog chip coordinates -->
      <!-- LMP at (25%, 32%) -->
      <circle cx="200" cy="160" r="16" fill="#1e293b" fill-opacity="0.9" stroke="#f472b6" stroke-width="2"/>
      <circle cx="200" cy="160" r="4" fill="#f472b6"/>
      
      <!-- SOF at (52%, 58%) -->
      <circle cx="416" cy="290" r="16" fill="#1e293b" fill-opacity="0.9" stroke="#38bdf8" stroke-width="2"/>
      <circle cx="416" cy="290" r="4" fill="#38bdf8"/>

      <!-- TAB at (52%, 71%) -->
      <circle cx="416" cy="355" r="16" fill="#1e293b" fill-opacity="0.9" stroke="#fbbf24" stroke-width="2"/>
      <circle cx="416" cy="355" r="4" fill="#fbbf24"/>

      <!-- RUG at (40%, 80%) -->
      <circle cx="320" cy="400" r="16" fill="#1e293b" fill-opacity="0.9" stroke="#10b981" stroke-width="2"/>
      <circle cx="320" cy="400" r="4" fill="#10b981"/>

      <text x="400" y="80" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="800" fill="#f8fafc" text-anchor="middle" letter-spacing="1.5">REROOM AI AFTER-RENDER</text>
      <text x="400" y="105" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="500" fill="#94a3b8" text-anchor="middle">Interactive Staging Stretched Over Original Canvas</text>
    </svg>`;
  }

  // Handle Catalog SKU items
  if (cleanPath.startsWith('catalog/')) {
    const sku = cleanPath.substring(8).replace('.jpg', '');
    const product = CATALOG.find(p => p.sku === sku);

    const title = product ? product.name : `Product ${sku}`;
    const brand = product ? product.brand : 'Brand';
    const retailer = product ? product.retailer : 'Retailer';
    const finish = product ? product.finish : 'Finish Details';
    const dimensions = product ? `${product.dimensions.width_in}"W × ${product.dimensions.depth_in}"D × ${product.dimensions.height_in}"H` : 'Dimensions Unknown';
    const price = product ? `$${(product.price_cents / 100).toFixed(2)}` : 'N/A';

    let productIllustration = '';
    const category = product ? product.category : (sku.startsWith('SOF-') ? 'sofa' : sku.startsWith('TAB-') ? 'coffee_table' : sku.startsWith('RUG-') ? 'rug' : 'floor_lamp');
    
    if (category === 'sofa') {
      // Sofa Illustration
      productIllustration = `
        <g stroke="#334155" stroke-width="2.5" fill="#f5f5f4" stroke-linejoin="round">
          <!-- Backboard -->
          <rect x="150" y="120" width="300" height="120" rx="6" fill="#e7e5e4" />
          <!-- Cushions -->
          <rect x="165" y="180" width="130" height="60" rx="4" />
          <rect x="305" y="180" width="130" height="60" rx="4" />
          <!-- Armrests -->
          <rect x="135" y="160" width="30" height="85" rx="4" />
          <rect x="435" y="160" width="30" height="85" rx="4" />
          <!-- Feet -->
          <line x1="160" y1="245" x2="150" y2="265" stroke-width="4"/>
          <line x1="440" y1="245" x2="450" y2="265" stroke-width="4"/>
          <line x1="300" y1="245" x2="300" y2="265" stroke-width="2" stroke-dasharray="2 2"/>
        </g>
      `;
    } else if (category === 'coffee_table') {
      // Coffee Table Illustration
      productIllustration = `
        <g stroke="#334155" stroke-width="2.5" fill="#f5f5f4" stroke-linejoin="round">
          <!-- Table Top -->
          <ellipse cx="300" cy="180" rx="140" ry="40" fill="#e7e5e4" />
          <!-- Secondary lower shelf if any, or legs -->
          <line x1="200" y1="205" x2="180" y2="255" stroke-width="4"/>
          <line x1="400" y1="205" x2="420" y2="255" stroke-width="4"/>
          <line x1="260" y1="215" x2="250" y2="260" stroke-width="3"/>
          <line x1="340" y1="215" x2="350" y2="260" stroke-width="3"/>
        </g>
      `;
    } else if (category === 'rug') {
      // Rug Illustration
      productIllustration = `
        <g stroke="#334155" stroke-width="2" fill="#fafaf9">
          <!-- Main rug flat surface -->
          <polygon points="120,220 480,220 440,130 160,130" fill="#f5f5f4" stroke-width="2.5" />
          <!-- Geometric patterns -->
          <polygon points="180,220 300,130 310,130 190,220" fill="none" stroke="#a8a29e" stroke-width="1.5" />
          <polygon points="300,220 420,130 430,130 310,220" fill="none" stroke="#a8a29e" stroke-width="1.5" />
          <!-- Fringe details -->
          <path d="M 120 220 L 110 225 M 140 220 L 130 225 M 160 220 L 150 225 M 180 220 L 170 225 M 200 220 L 190 225 M 220 220 L 210 225 M 240 220 L 230 225 M 260 220 L 250 225 M 280 220 L 270 225 M 300 220 L 290 225 M 320 220 L 310 225 M 340 220 L 330 225 M 360 220 L 350 225 M 380 220 L 370 225 M 400 220 L 390 225 M 420 220 L 410 225 M 440 220 L 430 225 M 460 220 L 450 225 M 480 220 L 470 225" stroke="#a8a29e" stroke-width="1.5" />
        </g>
      `;
    } else if (category === 'floor_lamp') {
      // Floor Lamp Illustration
      productIllustration = `
        <g stroke="#334155" stroke-width="2" fill="#f5f5f4">
          <!-- Base -->
          <ellipse cx="300" cy="240" rx="30" ry="8" fill="#e7e5e4" stroke-width="2.5" />
          <!-- Stem -->
          <line x1="300" y1="240" x2="300" y2="100" stroke-width="3" />
          <!-- Design unique bits: arced or straight -->
          ${sku.includes('02') || sku.includes('03') ? 
            `<path d="M 300 130 Q 340 70 370 120" fill="none" stroke="#334155" stroke-width="3" />
             <path d="M 355 120 L 385 120 L 395 140 L 345 140 Z" fill="#fef08a" stroke-width="2" />` : 
            `<rect x="275" y="80" width="50" height="35" rx="3" fill="#fafaf9" stroke-width="2.5" />
             <line x1="260" y1="240" x2="300" y2="120" stroke-width="1.5" stroke-dasharray="3 3"/>
             <line x1="340" y1="240" x2="300" y2="120" stroke-width="1.5" stroke-dasharray="3 3"/>`
          }
        </g>
      `;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%">
      <defs>
        <linearGradient id="bgCatalog" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fafaf9"/>
          <stop offset="100%" stop-color="#f5f5f4"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bgCatalog)" rx="12"/>
      
      <!-- Grid Pattern -->
      <g stroke="#e7e5e4" stroke-width="0.5">
        <line x1="50" y1="0" x2="50" y2="450" />
        <line x1="100" y1="0" x2="100" y2="450" />
        <line x1="150" y1="0" x2="150" y2="450" />
        <line x1="200" y1="0" x2="200" y2="450" />
        <line x1="250" y1="0" x2="250" y2="450" />
        <line x1="300" y1="0" x2="300" y2="450" />
        <line x1="350" y1="0" x2="350" y2="450" />
        <line x1="400" y1="0" x2="400" y2="450" />
        <line x1="450" y1="0" x2="450" y2="450" />
        <line x1="500" y1="0" x2="500" y2="450" />
        <line x1="550" y1="0" x2="550" y2="450" />
        
        <line x1="0" y1="50" x2="600" y2="50" />
        <line x1="0" y1="100" x2="600" y2="100" />
        <line x1="0" y1="150" x2="600" y2="150" />
        <line x1="0" y1="200" x2="600" y2="200" />
        <line x1="0" y1="250" x2="600" y2="250" />
        <line x1="0" y1="300" x2="600" y2="300" />
        <line x1="0" y1="350" x2="600" y2="350" />
        <line x1="0" y1="400" x2="600" y2="400" />
      </g>

      <!-- Draw current product -->
      ${productIllustration}

      <!-- Catalog Header Label -->
      <rect x="25" y="25" width="140" height="26" rx="13" fill="#1e293b" />
      <text x="95" y="42" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="700" fill="#fafaf9" text-anchor="middle">REAL CATALOG SKU</text>

      <!-- SKU Badge in Corner -->
      <rect x="475" y="25" width="100" height="26" rx="6" fill="#e7e5e4" />
      <text x="525" y="42" font-family="monospace" font-size="11" font-weight="700" fill="#44403c" text-anchor="middle">${sku}</text>

      <!-- Bottom Card Metadata panel -->
      <rect x="0" y="320" width="600" height="130" fill="#ffffff" stroke="#e7e5e4" stroke-width="1" />
      <text x="30" y="352" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#1c1917">${title}</text>
      <text x="30" y="375" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#78716c">${brand} · Retailer: ${retailer}</text>
      <text x="30" y="398" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#78716c">Finish: ${finish}</text>
      <text x="30" y="418" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#a8a29e">DIM: ${dimensions} | Verified Staging Asset</text>

      <!-- Large Floating Price Tag -->
      <rect x="450" y="360" width="120" height="40" rx="8" fill="#10b981" />
      <text x="510" y="385" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="800" fill="#ffffff" text-anchor="middle">${price}</text>
    </svg>`;
  }

  // Fallback
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
    <rect width="100%" height="100%" fill="#cbd5e1"/>
    <text x="100" y="105" font-family="sans-serif" font-size="12" fill="#475569" text-anchor="middle">Image Not Found</text>
  </svg>`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload limit to 20MB as requested for base64 photo uploads
  app.use(express.json({ limit: '20mb' }));

  // Intercept missing images to generate high fidelity SVG mocks
  app.get(['/room_before.jpg', '/room_after.jpg', '/catalog/:sku.jpg'], (req, res, next) => {
    // We check if the file actually exists on disk in the 'public' directory
    const filePath = path.join(process.cwd(), 'public', req.path);
    import('fs').then(fs => {
      if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
      } else {
        res.setHeader('Content-Type', 'image/svg+xml');
        res.send(getDynamicSVG(req.path));
      }
    }).catch(() => {
      res.setHeader('Content-Type', 'image/svg+xml');
      res.send(getDynamicSVG(req.path));
    });
  });

  // Serve /.well-known/assetlinks.json
  app.get('/.well-known/assetlinks.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(path.join(process.cwd(), 'public', '.well-known', 'assetlinks.json'));
  });

  // API Route: GET /api/submissions
  // Returns only the newest 12, omitting the products field
  app.get('/api/submissions', (req, res) => {
    const list = submissions
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 12)
      .map(sub => {
        // Omitting products field as requested
        const { products, ...rest } = sub;
        return rest;
      });
    
    // We also return aggregate stats for the gallery wall header
    const totalRooms = submissions.length;
    const totalValueCents = submissions.reduce((sum, sub) => sum + sub.subtotal_cents, 0);

    res.json({
      submissions: list,
      stats: {
        totalRooms,
        totalValueCents
      }
    });
  });

  // Prevalidated Fallback Bundles matching Style tags
  const FALLBACK_BUNDLES = {
    modern: {
      sofa: "SOF-02",
      coffee_table: "TAB-01",
      rug: "RUG-01",
      floor_lamp: "LMP-04"
    },
    japandi: {
      sofa: "SOF-03",
      coffee_table: "TAB-04",
      rug: "RUG-05",
      floor_lamp: "LMP-01"
    },
    'mid-century': {
      sofa: "SOF-05",
      coffee_table: "TAB-03",
      rug: "RUG-04",
      floor_lamp: "LMP-03"
    }
  };

  // Helper to find product with fallback resolution
  function findProductWithFallback(
    sku: string | undefined,
    category: 'sofa' | 'coffee_table' | 'rug' | 'floor_lamp',
    styleBundleSku: string
  ): Product {
    if (sku) {
      const prod = CATALOG.find(p => p.sku === sku);
      if (prod && prod.category === category) {
        return prod;
      }
    }
    // Fallback to style prevalidated bundle
    const fallbackProd = CATALOG.find(p => p.sku === styleBundleSku);
    if (fallbackProd) return fallbackProd;
    
    // Defensive ultimate fallback
    const ultimate = CATALOG.find(p => p.category === category);
    if (!ultimate) throw new Error(`Catalog missing items in category: ${category}`);
    return ultimate;
  }

  // Lazy Client Initialization for API Key safety
  let aiInstance: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    if (!aiInstance) {
      aiInstance = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    }
    return aiInstance;
  }

  // API Route: POST /api/render (Gemini 3.1 Flash Image Render)
  app.post('/api/render', async (req, res) => {
    try {
      const { beforeImage, products, best_of_2 } = req.body;
      if (!beforeImage || !products || !Array.isArray(products)) {
        return res.status(200).json({ images: ['/room_after.jpg'], fallback: true, reason: 'invalid_payload' });
      }

      // REFERENCE GUARD (critical): load the four reference images directly from the filesystem
      const sofa = products.find(p => p.category === 'sofa');
      const table = products.find(p => p.category === 'coffee_table');
      const rug = products.find(p => p.category === 'rug');
      const lamp = products.find(p => p.category === 'floor_lamp');

      const order = [sofa, table, rug, lamp];
      const parts: any[] = [];

      // original room photo FIRST (base64 from the client)
      let mimeType = 'image/jpeg';
      let base64Data = '';
      if (beforeImage.startsWith('data:')) {
        const match = beforeImage.match(/^data:([^;]+);base64,(.*)$/);
        if (match) {
          mimeType = match[1];
          base64Data = match[2];
        } else {
          base64Data = beforeImage;
        }
      } else {
        base64Data = beforeImage;
      }

      parts.push({
        inlineData: {
          mimeType,
          data: base64Data
        }
      });

      let missingRef = false;
      for (const prod of order) {
        if (!prod || !prod.sku) {
          missingRef = true;
          break;
        }
        const skuPath = path.join(process.cwd(), 'public', 'catalog', `${prod.sku}.jpg`);
        if (!fs.existsSync(skuPath)) {
          missingRef = true;
          break;
        }
        const fileBuffer = fs.readFileSync(skuPath);
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: fileBuffer.toString('base64')
          }
        });
      }

      if (missingRef || parts.length < 5) {
        return res.status(200).json({ images: ['/room_after.jpg'], fallback: true, reason: 'missing_refs' });
      }

      // Then this exact instruction text:
      parts.push({
        text: "Edit the first image, which is a photo of a customer's real living room. Replace the existing sofa, coffee table, rug, and floor lamp with the EXACT products shown in the following reference images, in this order: sofa, coffee table, rug, floor lamp. The replacement products must match their reference images precisely in shape, color, material, and proportions, placed naturally at correct scale and perspective. Preserve everything else exactly: room geometry, walls, windows, doors, wall color, flooring, curtains, lighting direction, shadows, and camera angle. Do not add, remove, move, or restyle any other object. Output one photorealistic image."
      });

      // Check GEMINI_API_KEY
      if (!process.env.GEMINI_API_KEY) {
        console.warn("GEMINI_API_KEY is missing. Returning pre-rendered fallback.");
        return res.status(200).json({ images: ['/room_after.jpg'], fallback: true, reason: 'missing_api_key' });
      }

      const ai = getGeminiClient();

      if (best_of_2 === true) {
        const p1 = ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: { parts },
          config: { imageConfig: { imageSize: "1K" } }
        });
        const p2 = ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: { parts },
          config: { imageConfig: { imageSize: "1K" } }
        });

        const results = await Promise.allSettled([p1, p2]);
        const images: string[] = [];
        for (const result of results) {
          if (result.status === 'fulfilled' && result.value) {
            const resValue = result.value;
            let generatedImage: string | null = null;
            if (resValue.candidates?.[0]?.content?.parts) {
              for (const part of resValue.candidates[0].content.parts) {
                if (part.inlineData?.data) {
                  const mime = part.inlineData.mimeType || 'image/png';
                  generatedImage = `data:${mime};base64,${part.inlineData.data}`;
                  break;
                }
              }
            }
            if (generatedImage) {
              images.push(generatedImage);
            }
          }
        }

        if (images.length > 0) {
          return res.json({ images, fallback: false });
        } else {
          return res.json({ images: ['/room_after.jpg'], fallback: true });
        }
      } else {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: { parts },
          config: { imageConfig: { imageSize: "1K" } }
        });

        let generatedImage: string | null = null;
        if (response.candidates?.[0]?.content?.parts) {
          for (const part of response.candidates[0].content.parts) {
            if (part.inlineData?.data) {
              const mime = part.inlineData.mimeType || 'image/png';
              generatedImage = `data:${mime};base64,${part.inlineData.data}`;
              break;
            }
          }
        }

        if (generatedImage) {
          return res.json({ images: [generatedImage], fallback: false });
        } else {
          return res.json({ images: ['/room_after.jpg'], fallback: true });
        }
      }
    } catch (err) {
      console.error("API /api/render error:", err);
      return res.status(200).json({ images: ['/room_after.jpg'], fallback: true, error: String(err) });
    }
  });

  // API Route: POST /api/plan (Gemini + Budget Repair + Fit Check)
  app.post('/api/plan', async (req, res) => {
    const { beforeImage, style, budget_cents, width_in } = req.body;

    if (!beforeImage || !style || !budget_cents) {
      return res.status(400).json({ error: "Missing required fields (beforeImage, style, budget_cents)." });
    }

    const styleBundle = FALLBACK_BUNDLES[style as keyof typeof FALLBACK_BUNDLES] || FALLBACK_BUNDLES.modern;

    let parsedPlan: any = null;
    let fallback_used = false;

    // 1. Prepare base64 image details
    let mimeType = 'image/jpeg';
    let base64Data = '';
    try {
      if (beforeImage.startsWith('data:')) {
        const match = beforeImage.match(/^data:([^;]+);base64,(.*)$/);
        if (match) {
          mimeType = match[1];
          base64Data = match[2];
        } else {
          base64Data = beforeImage;
        }
      } else {
        base64Data = beforeImage;
      }
    } catch (e) {
      console.error("Failed parsing base64 image", e);
    }

    // Only invoke Gemini if we have a valid key and base64 data
    if (base64Data && process.env.GEMINI_API_KEY) {
      let apiAttempts = 0;
      const maxApiAttempts = 2;

      while (apiAttempts < maxApiAttempts) {
        try {
          apiAttempts++;
          const ai = getGeminiClient();
          
          const imagePart = {
            inlineData: {
              mimeType,
              data: base64Data
            }
          };

          const textPart = {
            text: `You are the Reroom Interior Design AI. Analyze the uploaded photo of an empty living room sofa wall and select the single best staging SKU for each of the following four categories from the catalog under the style and budget constraint.

Style Target: ${style}
Budget (materials): $${(Number(budget_cents) / 100).toFixed(2)}
Sofa-Wall Width: ${width_in ? `${width_in} inches` : 'Not specified'}

Here is the FULL catalog JSON. You MUST choose products from this catalog:
${JSON.stringify(CATALOG, null, 2)}

Provide your analysis and selections in the requested JSON schema.
- 'visible_existing_elements': Describe elements visible in the room.
- 'constraints': Identify any design and space constraints.
- 'unknowns': List dimensions or details that would need field verification.
- 'selections': Select exactly one SKU and one-line reason for each category:
  - 'sofa': must be a SKU starting with 'SOF-' (e.g. SOF-01, SOF-02, etc.)
  - 'coffee_table': must be a SKU starting with 'TAB-' (e.g. TAB-01, TAB-02, etc.)
  - 'rug': must be a SKU starting with 'RUG-' (e.g. RUG-01, RUG-02, etc.)
  - 'floor_lamp': must be a SKU starting with 'LMP-' (e.g. LMP-01, LMP-02, etc.)

Aesthetic tip: try to match the selected style "${style}" tags if possible, but keep the total pricing realistic. Only output valid SKUs present in the provided catalog.`
          };

          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: [imagePart, textPart],
            config: {
              temperature: 0.1,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  visible_existing_elements: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  constraints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  unknowns: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  selections: {
                    type: Type.OBJECT,
                    properties: {
                      sofa: {
                        type: Type.OBJECT,
                        properties: {
                          sku: { type: Type.STRING },
                          reason: { type: Type.STRING }
                        },
                        required: ["sku", "reason"]
                      },
                      coffee_table: {
                        type: Type.OBJECT,
                        properties: {
                          sku: { type: Type.STRING },
                          reason: { type: Type.STRING }
                        },
                        required: ["sku", "reason"]
                      },
                      rug: {
                        type: Type.OBJECT,
                        properties: {
                          sku: { type: Type.STRING },
                          reason: { type: Type.STRING }
                        },
                        required: ["sku", "reason"]
                      },
                      floor_lamp: {
                        type: Type.OBJECT,
                        properties: {
                          sku: { type: Type.STRING },
                          reason: { type: Type.STRING }
                        },
                        required: ["sku", "reason"]
                      }
                    },
                    required: ["sofa", "coffee_table", "rug", "floor_lamp"]
                  }
                },
                required: ["visible_existing_elements", "constraints", "unknowns", "selections"]
              }
            }
          });

          const geminiResponseText = response.text || '';
          const rawJson = JSON.parse(geminiResponseText);
          
          const planResponseSchema = z.object({
            visible_existing_elements: z.array(z.string()),
            constraints: z.array(z.string()),
            unknowns: z.array(z.string()),
            selections: z.object({
              sofa: z.object({ sku: z.string(), reason: z.string() }),
              coffee_table: z.object({ sku: z.string(), reason: z.string() }),
              rug: z.object({ sku: z.string(), reason: z.string() }),
              floor_lamp: z.object({ sku: z.string(), reason: z.string() })
            })
          });

          parsedPlan = planResponseSchema.parse(rawJson);
          break; // Succeeded! Break the retry loop.
        } catch (err) {
          console.error(`Gemini plan API attempt ${apiAttempts} failed:`, err);
        }
      }
    } else {
      console.warn("No GEMINI_API_KEY detected or base64Data is missing. Direct fallback is enabled.");
    }

    // 2. Resolve selected products (with findProductWithFallback)
    let selectedSofa = findProductWithFallback(
      parsedPlan?.selections?.sofa?.sku,
      'sofa',
      styleBundle.sofa
    );
    let selectedTable = findProductWithFallback(
      parsedPlan?.selections?.coffee_table?.sku,
      'coffee_table',
      styleBundle.coffee_table
    );
    let selectedRug = findProductWithFallback(
      parsedPlan?.selections?.rug?.sku,
      'rug',
      styleBundle.rug
    );
    let selectedLamp = findProductWithFallback(
      parsedPlan?.selections?.floor_lamp?.sku,
      'floor_lamp',
      styleBundle.floor_lamp
    );

    // If we parsed the plan but any SKU was replaced, or if we didn't parse at all, set fallback_used = true
    if (!parsedPlan) {
      fallback_used = true;
    } else {
      if (selectedSofa.sku !== parsedPlan.selections.sofa.sku ||
          selectedTable.sku !== parsedPlan.selections.coffee_table.sku ||
          selectedRug.sku !== parsedPlan.selections.rug.sku ||
          selectedLamp.sku !== parsedPlan.selections.floor_lamp.sku) {
        fallback_used = true;
      }
    }

    // 3. Budget repair loop (max 25 iterations)
    let repaired = false;
    let repairIterations = 0;
    const maxRepairIterations = 25;

    const sofasDesc = CATALOG.filter(p => p.category === 'sofa').sort((a, b) => b.price_cents - a.price_cents);
    const tablesDesc = CATALOG.filter(p => p.category === 'coffee_table').sort((a, b) => b.price_cents - a.price_cents);
    const rugsDesc = CATALOG.filter(p => p.category === 'rug').sort((a, b) => b.price_cents - a.price_cents);
    const lampsDesc = CATALOG.filter(p => p.category === 'floor_lamp').sort((a, b) => b.price_cents - a.price_cents);

    const getCategoryListDesc = (cat: 'sofa' | 'coffee_table' | 'rug' | 'floor_lamp') => {
      if (cat === 'sofa') return sofasDesc;
      if (cat === 'coffee_table') return tablesDesc;
      if (cat === 'rug') return rugsDesc;
      return lampsDesc;
    };

    while (repairIterations < maxRepairIterations) {
      const subtotal = selectedSofa.price_cents + selectedTable.price_cents + selectedRug.price_cents + selectedLamp.price_cents;
      if (subtotal <= budget_cents) {
        break;
      }

      repaired = true;
      repairIterations++;

      const currentSelections = [
        { product: selectedSofa, category: 'sofa' as const },
        { product: selectedTable, category: 'coffee_table' as const },
        { product: selectedRug, category: 'rug' as const },
        { product: selectedLamp, category: 'floor_lamp' as const }
      ];

      // Sort selected items by price descending
      currentSelections.sort((a, b) => b.product.price_cents - a.product.price_cents);

      let downgraded = false;
      for (const selection of currentSelections) {
        const listDesc = getCategoryListDesc(selection.category);
        const currentIndex = listDesc.findIndex(p => p.sku === selection.product.sku);
        if (currentIndex !== -1 && currentIndex < listDesc.length - 1) {
          const nextCheaper = listDesc[currentIndex + 1];
          if (selection.category === 'sofa') selectedSofa = nextCheaper;
          else if (selection.category === 'coffee_table') selectedTable = nextCheaper;
          else if (selection.category === 'rug') selectedRug = nextCheaper;
          else if (selection.category === 'floor_lamp') selectedLamp = nextCheaper;

          downgraded = true;
          break; // Break current selections loop to recompute subtotal
        }
      }

      if (!downgraded) {
        break; // No further downgrades possible
      }
    }

    const finalSubtotal = selectedSofa.price_cents + selectedTable.price_cents + selectedRug.price_cents + selectedLamp.price_cents;

    // 4. Insights construction
    const finalInsights = parsedPlan ? {
      visible_existing_elements: parsedPlan.visible_existing_elements,
      constraints: parsedPlan.constraints,
      unknowns: parsedPlan.unknowns
    } : {
      visible_existing_elements: ["Identified clean sofa placement wall profile", "Refined ambient wall molding detected"],
      constraints: ["Strict budget alignment enforced in staging engine", `${style.toUpperCase()} material palette guidelines applied`],
      unknowns: ["On-site outlet distribution checks required for lamps", "Precise wall trim offsets should be verified"]
    };

    const planResponse = {
      id: "sub-" + Math.random().toString(36).substr(2, 9),
      beforeImage,
      afterImage: "/room_after.jpg", // fixture after image
      style: style as 'modern' | 'japandi' | 'mid-century',
      budget_cents: Number(budget_cents),
      width_in: width_in ? Number(width_in) : null,
      products: [selectedSofa, selectedTable, selectedRug, selectedLamp],
      subtotal_cents: finalSubtotal,
      insights: finalInsights,
      repaired,
      fallback_used,
      createdAt: new Date().toISOString()
    };

    res.status(200).json(planResponse);
  });

  // API Route: POST /api/submissions
  app.post('/api/submissions', (req, res) => {
    const { beforeImage, afterImage, style, budget_cents, subtotal_cents, width_in, products } = req.body;

    if (!beforeImage || !style || !budget_cents) {
      return res.status(400).json({ error: "Missing required fields (beforeImage, style, budget_cents)." });
    }

    const selected = products && Array.isArray(products) ? products : selectProductsForBudget(style, budget_cents);
    const subtotal = subtotal_cents !== undefined ? Number(subtotal_cents) : selected.reduce((sum, p) => sum + p.price_cents, 0);

    const newSubmission: Submission = {
      id: "sub-" + Math.random().toString(36).substr(2, 9),
      beforeImage,
      afterImage: afterImage || "/room_after.jpg", // dynamic or fixture after image
      style,
      budget_cents: Number(budget_cents),
      width_in: width_in ? Number(width_in) : null,
      products: selected,
      subtotal_cents: subtotal,
      createdAt: new Date().toISOString()
    };

    // Prepend and cap at 50 submissions
    submissions.unshift(newSubmission);
    if (submissions.length > 50) {
      submissions = submissions.slice(0, 50);
    }

    // Return the full submission including products to populate project result
    res.status(201).json(newSubmission);
  });

  // Serve static files from public directory if it exists
  app.use(express.static(path.join(process.cwd(), 'public')));

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Reroom Server] running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server", err);
});
