import { Product } from '../types';

export const SHOP_CATEGORIES = [
  'All',
  'Frocks',
  'Skirts',
  'Tops',
  'Skirt Corset 3 Piece',
  'Eastern Dresses',
] as const;

export const PRODUCTS: Product[] = [
  // --- FROCKS (Exact uploaded images from public/ at Price Rs 3,000) ---
  {
    id: 1,
    name: "Gul-e-Rani Magenta Tiered Frock",
    category: "Frocks",
    price: 3000,
    badge: "New Arrival",
    image: "/frock-magenta.jpeg",
    description: "Vibrant deep magenta floral tiered long frock featuring delicate white lace embroidery trim details on the sleeves, neckline strings, and a tiered flowy silhouette.",
    customisable: true,
  },
  {
    id: 2,
    name: "Safari Leopard Tiered Frock",
    category: "Frocks",
    price: 3000,
    badge: "New Arrival",
    image: "/frock-garden.jpeg",
    description: "Statement golden-brown and black leopard animal print tiered maxi frock with long sleeves, tie-up waist detail, and generous flared sweep.",
    customisable: true,
  },
  {
    id: 3,
    name: "Bahaar Cream Garden Collar Frock",
    category: "Frocks",
    price: 3000,
    badge: "New Arrival",
    image: "/f3.jpeg",
    description: "Delightful cream pure cotton button-down dress featuring spread shirt collar, contrast red buttons, cuffed sleeves, and joyful multicolored floral print.",
    customisable: true,
  },

  // --- SKIRTS (Exact uploaded images from public/ at Price Rs 1,500) ---
  {
    id: 9,
    name: "Classic Black Flared Skirt",
    category: "Skirts",
    price: 1500,
    badge: "Bestseller",
    image: "/black.jpeg",
    description: "Timeless solid black pleated flared midi skirt in soft breathable fabric. Available in Black, White, Pink, Red & Brown on custom order.",
    customisable: true,
  },
  {
    id: 10,
    name: "Pure White Tiered Skirt",
    category: "Skirts",
    price: 1500,
    badge: "Summer Essential",
    image: "/white.jpeg",
    description: "Crisp ethereal white flowy midi skirt crafted from lightweight breathable fabric with generous pleats and delicate movement.",
    customisable: true,
  },

  // --- TOPS ---
  {
    id: 14,
    name: "Ivory Peplum Tie Blouse",
    category: "Tops",
    price: 1500,
    badge: "New",
    image: "/top 1.jpeg",
    description: "Delicate ivory peplum blouse with gathered puff sleeves, button detailing and tailored waist cinch.",
    customisable: true,
  },
  {
    id: 15,
    name: "Classic Cotton Everyday Top",
    category: "Tops",
    price: 2000,
    badge: "New Arrival",
    image: "/top 2.jpeg",
    description: "Breathable pure cotton blouse with comfortable cuff finish and relaxed modern silhouette.",
    customisable: true,
  },
  {
    id: 21,
    name: "Graceful Gathered Everyday Top",
    category: "Tops",
    price: 850,
    badge: "New Arrival",
    image: "/top 3.jpeg",
    description: "Soft breathable top featuring refined tailoring, flattering neckline, and effortless everyday drape.",
    customisable: true,
  },

  // --- SKIRT CORSET  ---
  {
    id: 16,
    name: "Regal Corset & Skirt 3-Piece Set",
    category: "Skirt Corset 3 Piece",
    price: 2700,
    badge: "Signature Set",
    image: "/set 1.jpeg",
    description: "Exquisite 3-piece luxury set: tailored boned corset top, floor-length flared skirt, and coordinating sheer stole dupatta.",
    customisable: true,
  },
  {
    id: 17,
    name: "Silk Satin Corset 3-Piece Ensemble",
    category: "Skirt Corset 3 Piece",
    price: 2700,
    badge: "Festive Edition",
    image: "/set 1 (2).jpeg",
    description: "3-piece designer corset and flowing pleated skirt set with hand-finished trim and matching organza wrap.",
    customisable: true,
  },

  // --- EASTERN DRESSES / 2 PIECE SHIRTS ---
  {
    id: 18,
    name: "Signature 2-Piece Shirt Set",
    category: "Eastern Dresses",
    price: 3200,
    badge: "New Arrival",
    image: "/2 piece.jpeg",
    description: "Effortlessly tailored 2-piece shirt set crafted in soft breathable fabric with clean stitching and a flattering everyday fit.",
    customisable: true,
  },
  {
    id: 19,
    name: "Classic 2-Piece Co-Ord Shirt Set",
    category: "Eastern Dresses",
    price: 3200,
    badge: "New Arrival",
    image: "/2 piece 2.jpeg",
    description: "Graceful 2-piece shirt ensemble designed for all-day comfort and refined Eastern styling.",
    customisable: true,
  },
  {
    id: 20,
    name: "Festive 2-Piece Tailored Shirt Set",
    category: "Eastern Dresses",
    price: 3200,
    badge: "New Arrival",
    image: "/2 piece 3.jpeg",
    description: "Elegant 2-piece Eastern shirt and trouser set crafted with signature finishing and comfortable drape.",
    customisable: true,
  },
];

export const MOODS = [
  {
    name: "Frocks",
    note: "Soft cotton & florals with generous flair · Rs 3,000",
    image: "/frock-magenta.jpeg",
  },
  {
    name: "Skirts",
    note: "Pleated flowy skirts in custom colors · Rs 1,500",
    image: "/black.jpeg",
  },
  {
    name: "Skirt Corset 3 Piece",
    note: "Statement corset tops with full pleated skirts · Rs 2,700",
    image: "/set 1.jpeg",
  },
  {
    name: "Eastern Dresses",
    note: "Tailored 2-piece shirt sets & Eastern wear · Rs 3,200",
    image: "/2 piece.jpeg",
  },
];

export function getStoredProducts(): Product[] {
  try {
    const raw = localStorage.getItem('eloria_custom_product_images');
    if (!raw) return PRODUCTS;
    const customImages: Record<number, string> = JSON.parse(raw);
    return PRODUCTS.map((p) => {
      if (customImages[p.id]) {
        return { ...p, image: customImages[p.id] };
      }
      return p;
    });
  } catch {
    return PRODUCTS;
  }
}

export function saveCustomProductImage(productId: number, imageUrlOrBase64: string): void {
  try {
    const raw = localStorage.getItem('eloria_custom_product_images');
    const customImages: Record<number, string> = raw ? JSON.parse(raw) : {};
    customImages[productId] = imageUrlOrBase64;
    localStorage.setItem('eloria_custom_product_images', JSON.stringify(customImages));
    window.dispatchEvent(new Event('eloria-products-updated'));
  } catch (err) {
    console.error('Failed to save custom product image:', err);
  }
}

export function resetCustomProductImage(productId: number): void {
  try {
    const raw = localStorage.getItem('eloria_custom_product_images');
    if (!raw) return;
    const customImages: Record<number, string> = JSON.parse(raw);
    delete customImages[productId];
    localStorage.setItem('eloria_custom_product_images', JSON.stringify(customImages));
    window.dispatchEvent(new Event('eloria-products-updated'));
  } catch (err) {
    console.error('Failed to reset custom product image:', err);
  }
}

