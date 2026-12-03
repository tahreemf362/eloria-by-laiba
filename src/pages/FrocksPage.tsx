import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { getStoredProducts, matchesProductCategory, SHOP_CATEGORIES } from '../data/products';

interface FrocksPageProps {
  initialCategory?: string;
  navigate: (path: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size?: string) => void;
}

export const FrocksPage: React.FC<FrocksPageProps> = ({
  initialCategory,
  navigate,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [productList, setProductList] = useState<Product[]>(() => getStoredProducts());

  useEffect(() => {
    const handleUpdate = () => setProductList(getStoredProducts());
    window.addEventListener('eloria-products-updated', handleUpdate);
    return () => window.removeEventListener('eloria-products-updated', handleUpdate);
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory || 'All'
  );

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    } else {
      setSelectedCategory('All');
    }
  }, [initialCategory]);

  const [sortBy, setSortBy] = useState<'featured' | 'low-high' | 'high-low'>('featured');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const categories = [...SHOP_CATEGORIES];

  const filteredProducts = productList
    .filter((p) => matchesProductCategory(p.category, selectedCategory))
    .sort((a, b) => {
      if (sortBy === 'low-high') return a.price - b.price;
      if (sortBy === 'high-low') return b.price - a.price;
      return 0;
    });

  const getCategoryDetails = () => {
    switch (selectedCategory) {
      case 'Frocks':
        return {
          subtitle: 'SIGNATURE COTTON & PRINTED FROCKS',
          title: 'Easy to wear. Hard to forget.',
          desc: 'Soft cotton silhouettes, gathered waists, and relaxed flared skirts crafted for everyday elegance.',
        };
      case 'Skirts and Tops':
        return {
          subtitle: 'PLEATED SKIRTS & CHIC TOPS',
          title: 'Flowing Skirts & Tailored Tops',
          desc: 'Flowy pleated skirts and effortless tops with puff sleeves, gathered waists and breathable pure cotton textiles.',
        };
      case '3 Psc Sets':
        return {
          subtitle: '3-PIECE CORSET & SKIRT SETS',
          title: '3 Psc Sets Atelier',
          desc: 'Statement corset tops paired with voluminous pleated skirts and lightweight dupattas.',
        };
      case 'Eastern Dresses':
        return {
          subtitle: 'PAKISTANI 2-PIECE & EASTERN WEAR',
          title: 'Timeless Eastern Attire',
          desc: 'Graceful 2-piece co-ord sets and tailored Eastern silhouettes crafted with clean finishing.',
        };
      default:
        return {
          subtitle: 'THE ELORIA SHOP',
          title: 'Explore All Collections',
          desc: 'Discover our complete range of frocks, skirts and tops, 3 psc sets, and bespoke Eastern dresses.',
        };
    }
  };

  const currentDetails = getCategoryDetails();

  return (
    <div className="bg-[#683854] text-white">
      {/* Header */}
      <section className="mx-auto max-w-[1440px] px-5 pt-12 pb-8 sm:px-10 lg:pt-16 lg:pb-12 text-center md:text-left">
        <p className="text-xs uppercase tracking-[.25em] text-white/85 font-medium">
          {currentDetails.subtitle}
        </p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-white">
          {currentDetails.title}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-white/85">
          {currentDetails.desc}
        </p>
      </section>

      {/* Filter Tabs & Products */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-10 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-3 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                selectedCategory === cat
                  ? 'border-white bg-[#4a2239] text-white shadow-xs'
                  : 'border-white/25 bg-[#582d46] text-white hover:border-white/70'
              }`}
            >
              {cat}
            </button>
          ))}

          {/* Refine Dropdown */}
          <div className="relative ml-auto hidden lg:block">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-2 border-b border-white pb-1 text-sm font-medium text-white"
            >
              <SlidersHorizontal size={16} /> Refine
            </button>

            {showSortDropdown && (
              <div className="absolute right-0 top-8 z-30 w-44 rounded-md border border-white/20 bg-[#4a2239] p-2 shadow-lg text-xs text-white">
                <button
                  onClick={() => {
                    setSortBy('featured');
                    setShowSortDropdown(false);
                  }}
                  className={`w-full p-2 text-left rounded hover:bg-white/10 text-white ${
                    sortBy === 'featured' ? 'font-bold bg-white/10' : ''
                  }`}
                >
                  Featured
                </button>
                <button
                  onClick={() => {
                    setSortBy('low-high');
                    setShowSortDropdown(false);
                  }}
                  className={`w-full p-2 text-left rounded hover:bg-white/10 text-white ${
                    sortBy === 'low-high' ? 'font-bold bg-white/10' : ''
                  }`}
                >
                  Price: Low to High
                </button>
                <button
                  onClick={() => {
                    setSortBy('high-low');
                    setShowSortDropdown(false);
                  }}
                  className={`w-full p-2 text-left rounded hover:bg-white/10 text-white ${
                    sortBy === 'high-low' ? 'font-bold bg-white/10' : ''
                  }`}
                >
                  Price: High to Low
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-5 pb-20">
          {filteredProducts.map((p) => {
            const isOnSale = Boolean(p.onSale && p.originalPrice && p.originalPrice > p.price);
            const salePercent = isOnSale && p.originalPrice
              ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
              : 0;

            return (
              <article
                key={p.id}
                className="group cursor-pointer"
                onClick={() => onSelectProduct(p)}
              >
                <div className="relative overflow-hidden bg-[#4a2239] border border-white/15">
                  <img
                    src={p.image}
                    alt={p.name}
                    className={`aspect-[3/4] h-full w-full object-cover transition duration-700 group-hover:scale-[1.025] ${
                      p.outOfStock ? 'opacity-65' : ''
                    }`}
                  />

                  <div className="absolute left-3 top-3 flex flex-col gap-1.5">
                    {p.outOfStock && (
                      <span className="bg-rose-800 border border-white/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                        Out of Stock
                      </span>
                    )}
                    {isOnSale && !p.outOfStock && (
                      <span className="bg-emerald-700 border border-white/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                        Sale {salePercent > 0 ? `-${salePercent}%` : ''}
                      </span>
                    )}
                    {!p.outOfStock && (p.badge ? (
                      <span className="bg-[#4a2239]/90 border border-white/25 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white">
                        {p.badge}
                      </span>
                    ) : p.customisable ? (
                      <span className="bg-[#4a2239]/90 border border-white/25 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white">
                        Customisable
                      </span>
                    ) : null)}
                  </div>

                  {p.outOfStock ? (
                    <div className="absolute inset-x-3 bottom-3 bg-[#4a2239]/95 border border-white/30 py-2.5 text-center font-medium text-white text-xs uppercase tracking-wider">
                      Out of Stock
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAdd(p, 'M');
                      }}
                      className="absolute inset-x-3 bottom-3 translate-y-16 bg-[#4a2239]/95 border border-white/30 py-3 font-medium text-white shadow-lg transition group-hover:translate-y-0 focus:translate-y-0 text-sm hover:bg-[#38152a]"
                    >
                      Quick add — M
                    </button>
                  )}
                </div>

                <p className="mt-4 text-xs uppercase tracking-[.12em] text-white/80">
                  {p.category}
                </p>
                <div className="mt-1 sm:flex sm:justify-between sm:gap-2">
                  <h3 className="font-serif text-lg font-medium text-white">{p.name}</h3>
                  <div className="mt-1 shrink-0 text-right sm:mt-0">
                    {isOnSale && p.originalPrice && (
                      <span className="block text-xs line-through text-white/65">
                        Rs. {p.originalPrice.toLocaleString('en-PK')}
                      </span>
                    )}
                    <p className="text-sm font-semibold text-white">
                      Rs. {p.price.toLocaleString('en-PK')}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* LOOKING FOR SOMETHING SPECIFIC? */}
      <section className="border-t border-white/15 bg-[#582d46] px-6 py-16 text-center sm:px-10">
        <div className="mx-auto max-w-xl">
          <p className="text-xs uppercase tracking-[.25em] text-white/85">
            LOOKING FOR SOMETHING SPECIFIC?
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-white">
            Send us the shape, colour and length.
          </h2>
          <div className="mt-6">
            <button
              onClick={() => navigate('/design-your-own')}
              className="inline-flex items-center gap-2 bg-[#451d35] border border-white/30 px-6 py-3 font-medium text-white transition hover:bg-[#38152a]"
            >
              Start a custom order <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
