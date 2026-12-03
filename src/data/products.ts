import { Product } from '../types';

export const SHOP_CATEGORIES = [
  'All',
  'Frocks',
  'Skirts and Tops',
  '3 Psc Sets',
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
    onSale: false,
    outOfStock: false,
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
    onSale: false,
    outOfStock: false,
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
    onSale: false,
    outOfStock: false,
  },

  // --- SKIRTS AND TOPS ---
  {
    id: 9,
    name: "Classic Black Flared Skirt",
    category: "Skirts and Tops",
    price: 1500,
    badge: "Bestseller",
    image: "/black.jpeg",
    description: "Timeless solid black pleated flared midi skirt in soft breathable fabric. Available in Black, White, Pink, Red & Brown on custom order.",
    customisable: true,
    onSale: false,
    outOfStock: false,
  },
  {
    id: 10,
    name: "Pure White Tiered Skirt",
    category: "Skirts and Tops",
    price: 1500,
    badge: "Summer Essential",
    image: "/white.jpeg",
    description: "Crisp ethereal white flowy midi skirt crafted from lightweight breathable fabric with generous pleats and delicate movement.",
    customisable: true,
    onSale: false,
    outOfStock: false,
  },
  {
    id: 14,
    name: "Ivory Peplum Tie Blouse",
    category: "Skirts and Tops",
    price: 1500,
    badge: "New",
    image: "/top 1.jpeg",
    description: "Delicate ivory peplum blouse with gathered puff sleeves, button detailing and tailored waist cinch.",
    customisable: true,
    onSale: false,
    outOfStock: false,
  },
  {
    id: 15,
    name: "Classic Cotton Everyday Top",
    category: "Skirts and Tops",
    price: 2000,
    badge: "New Arrival",
    image: "/top 2.jpeg",
    description: "Breathable pure cotton blouse with comfortable cuff finish and relaxed modern silhouette.",
    customisable: true,
    onSale: false,
    outOfStock: false,
  },
  {
    id: 21,
    name: "Graceful Gathered Everyday Top",
    category: "Skirts and Tops",
    price: 850,
    badge: "New Arrival",
    image: "/top 3.jpeg",
    description: "Soft breathable top featuring refined tailoring, flattering neckline, and effortless everyday drape.",
    customisable: true,
    onSale: false,
    outOfStock: false,
  },

  // --- 3 PSC SETS ---
  {
    id: 16,
    name: "Regal Corset & Skirt 3-Piece Set",
    category: "3 Psc Sets",
    price: 2700,
    badge: "Signature Set",
    image: "/set 1.jpeg",
    description: "Exquisite 3-piece luxury set: tailored boned corset top, floor-length flared skirt, and coordinating sheer stole dupatta.",
    customisable: true,
    onSale: false,
    outOfStock: false,
  },
  {
    id: 17,
    name: "Silk Satin Corset 3-Piece Ensemble",
    category: "3 Psc Sets",
    price: 2700,
    badge: "Festive Edition",
    image: "/set 1 (2).jpeg",
    description: "3-piece designer corset and flowing pleated skirt set with hand-finished trim and matching organza wrap.",
    customisable: true,
    onSale: false,
    outOfStock: false,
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
    onSale: false,
    outOfStock: false,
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
    onSale: false,
    outOfStock: false,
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
    onSale: false,
    outOfStock: false,
  },
];

export const MOODS = [
  {
    name: "Frocks",
    note: "Soft cotton & florals with generous flair · Rs 3,000",
    image: "/frock-magenta.jpeg",
  },
  {
    name: "Skirts and Tops",
    note: "Pleated flowy skirts & tailored blouses · From Rs 850",
    image: "/black.jpeg",
  },
  {
    name: "3 Psc Sets",
    note: "Statement corset tops with full pleated skirts · Rs 2,700",
    image: "/set 1.jpeg",
  },
  {
    name: "Eastern Dresses",
    note: "Tailored 2-piece shirt sets & Eastern wear · Rs 3,200",
    image: "/2 piece.jpeg",
  },
];

export interface CatalogOverride extends Partial<Product> {
  id: number;
  deleted?: boolean;
}

const OVERRIDES_KEY = 'eloria_catalog_overrides';
const LEGACY_IMAGES_KEY = 'eloria_custom_product_images';

export function matchesProductCategory(productCategory: string, selectedCategory: string): boolean {
  if (selectedCategory === 'All') return true;
  const pCat = (productCategory || '').trim().toLowerCase();
  const sCat = selectedCategory.trim().toLowerCase();

  if (pCat === sCat) return true;

  if (sCat === 'skirts and tops') {
    return pCat === 'skirts' || pCat === 'tops' || pCat === 'skirts and tops' || pCat === 'skirts & tops';
  }
  if (sCat === '3 psc sets') {
    return pCat === 'skirt corset 3 piece' || pCat === '3 psc sets' || pCat === '3 piece sets' || pCat === '3 pcs sets';
  }
  return false;
}

export function getCatalogOverrides(): Record<number, CatalogOverride> {
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setCatalogOverridesCache(overrides: Record<number, CatalogOverride>): void {
  try {
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
    window.dispatchEvent(new Event('eloria-products-updated'));
  } catch (err) {
    console.error('Failed to write catalog overrides cache:', err);
  }
}

export function getStoredProducts(): Product[] {
  try {
    const overrides = getCatalogOverrides();
    let legacyImages: Record<number, string> = {};
    try {
      const legacyRaw = localStorage.getItem(LEGACY_IMAGES_KEY);
      if (legacyRaw) legacyImages = JSON.parse(legacyRaw);
    } catch {}

    const baseMerged: Product[] = PRODUCTS.filter((p) => !overrides[p.id]?.deleted).map((p) => {
      const ov = overrides[p.id];
      const legacyImg = legacyImages[p.id];
      return {
        ...p,
        ...(legacyImg ? { image: legacyImg } : {}),
        ...(ov ? ov : {}),
      };
    });

    const baseIds = new Set(PRODUCTS.map((p) => p.id));
    const customAdded: Product[] = Object.values(overrides)
      .filter((ov) => !baseIds.has(ov.id) && !ov.deleted && ov.name)
      .map((ov) => ({
        id: ov.id,
        name: ov.name || 'New ELORIA Article',
        category: ov.category || 'Frocks',
        price: Number(ov.price) || 0,
        originalPrice: ov.originalPrice ? Number(ov.originalPrice) : undefined,
        onSale: Boolean(ov.onSale),
        outOfStock: Boolean(ov.outOfStock),
        badge: ov.badge,
        image: ov.image || '/frock-magenta.jpeg',
        description: ov.description || '',
        customisable: ov.customisable ?? true,
        isCustomAdded: true,
      }));

    return [...baseMerged, ...customAdded];
  } catch {
    return PRODUCTS;
  }
}

export function saveCatalogProductLocal(product: Product): void {
  const overrides = getCatalogOverrides();
  overrides[product.id] = {
    ...overrides[product.id],
    ...product,
    id: product.id,
    deleted: false,
  };
  setCatalogOverridesCache(overrides);
}

export function deleteCatalogProductLocal(productId: number): void {
  const overrides = getCatalogOverrides();
  const isBase = PRODUCTS.some((p) => p.id === productId);
  if (isBase) {
    overrides[productId] = { id: productId, deleted: true };
  } else {
    delete overrides[productId];
  }
  setCatalogOverridesCache(overrides);
}

export function resetCatalogProductLocal(productId: number): void {
  const overrides = getCatalogOverrides();
  delete overrides[productId];
  try {
    const legacyRaw = localStorage.getItem(LEGACY_IMAGES_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      delete legacy[productId];
      localStorage.setItem(LEGACY_IMAGES_KEY, JSON.stringify(legacy));
    }
  } catch {}
  setCatalogOverridesCache(overrides);
}

export function saveCustomProductImage(productId: number, imageUrlOrBase64: string): void {
  const existing = getStoredProducts().find((p) => p.id === productId);
  if (existing) {
    saveCatalogProductLocal({ ...existing, image: imageUrlOrBase64 });
  } else {
    const overrides = getCatalogOverrides();
    overrides[productId] = { ...overrides[productId], id: productId, image: imageUrlOrBase64 };
    setCatalogOverridesCache(overrides);
  }
}

export function resetCustomProductImage(productId: number): void {
  const base = PRODUCTS.find((p) => p.id === productId);
  const overrides = getCatalogOverrides();
  if (overrides[productId] && base) {
    overrides[productId] = { ...overrides[productId], image: base.image };
    setCatalogOverridesCache(overrides);
  }
  try {
    const raw = localStorage.getItem(LEGACY_IMAGES_KEY);
    if (raw) {
      const customImages: Record<number, string> = JSON.parse(raw);
      delete customImages[productId];
      localStorage.setItem(LEGACY_IMAGES_KEY, JSON.stringify(customImages));
    }
  } catch {}
}

export async function compressImageToDataUrl(file: File, maxDim = 900, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      if (!src) return reject(new Error('Empty file'));
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(src);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}
