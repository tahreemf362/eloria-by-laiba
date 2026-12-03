import React, { useState, useMemo } from 'react';
import { X, Search } from 'lucide-react';
import { Product } from '../types';
import { getStoredProducts } from '../data/products';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');

  const allProducts = useMemo(() => getStoredProducts(), [isOpen]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProducts.slice(0, 4);
    return allProducts.filter((p) =>
      `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)
    );
  }, [query, allProducts]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-white">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-lg border border-white/25 bg-[#5c2f4a] p-6 shadow-xl text-white">
        <div className="flex items-center justify-between pb-4 border-b border-white/15">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-white">Search ELORIA</h2>
            <p className="text-sm text-white/85 mt-0.5">
              Find frocks, skirts, tops, 3 psc sets by colour or style.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white hover:opacity-80 transition-opacity"
          >
            <X size={20} />
          </button>
        </div>

        {/* Input */}
        <div className="mt-5 flex items-center gap-3 border border-white/25 bg-[#4d253d] px-4">
          <Search size={18} className="text-white" />
          <input
            type="text"
            placeholder="Try frock, black skirt, top, corset, 2 piece..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 w-full outline-none text-white placeholder:text-white/60 bg-transparent text-sm"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-white/85 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Results */}
        <div className="mt-5 divide-y divide-white/15">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((p) => {
              const isOnSale = Boolean(p.onSale && p.originalPrice && p.originalPrice > p.price);
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectProduct(p);
                    onClose();
                  }}
                  className="flex w-full items-center gap-4 py-3 text-left transition hover:bg-white/10 px-2 rounded-md text-white"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-20 w-16 object-cover rounded-xs border border-white/20"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-wider text-white/80">
                        {p.category}
                      </span>
                      {p.outOfStock && (
                        <span className="rounded bg-rose-800 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">
                          Out of Stock
                        </span>
                      )}
                      {isOnSale && !p.outOfStock && (
                        <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">
                          Sale
                        </span>
                      )}
                    </div>
                    <strong className="block font-serif text-lg font-medium text-white">
                      {p.name}
                    </strong>
                    <div className="flex items-center gap-2 text-sm text-white/90">
                      <span>Rs. {p.price.toLocaleString('en-PK')}</span>
                      {isOnSale && p.originalPrice && (
                        <span className="text-xs line-through text-white/60">
                          Rs. {p.originalPrice.toLocaleString('en-PK')}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center text-white/85">
              No pieces found. Try another name or colour.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
