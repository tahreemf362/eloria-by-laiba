import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string) => void;
  onNavigateFitRoom: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onNavigateFitRoom,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('M');

  if (!product) return null;

  const isOnSale = Boolean(product.onSale && product.originalPrice && product.originalPrice > product.price);
  const salePercent = isOnSale && product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    if (product.outOfStock) return;
    onAddToCart(product, selectedSize);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-white">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-lg border border-white/20 bg-[#5c2f4a] p-0 shadow-2xl text-white">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 grid h-8 w-8 place-items-center rounded-full bg-[#4a2239]/90 border border-white/30 text-white hover:bg-[#38152a] transition-colors"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="grid md:grid-cols-2">
          {/* Image */}
          <div className="relative bg-[#4a2239]">
            <img
              src={product.image}
              alt={product.name}
              className={`h-full min-h-[380px] md:min-h-[460px] w-full object-cover ${
                product.outOfStock ? 'opacity-65' : ''
              }`}
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {product.outOfStock && (
                <span className="bg-rose-800 border border-white/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-xs">
                  Out of Stock
                </span>
              )}
              {isOnSale && !product.outOfStock && (
                <span className="bg-emerald-700 border border-white/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-xs">
                  Sale {salePercent > 0 ? `-${salePercent}%` : ''}
                </span>
              )}
              {product.badge && !product.outOfStock && (
                <span className="bg-[#4a2239]/90 border border-white/25 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white shadow-xs">
                  {product.badge}
                </span>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <div>
              <p className="text-sm font-medium uppercase tracking-[.12em] text-white/85">
                {product.category}
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-white">
                {product.name}
              </h2>
              <p className="mt-4 text-base leading-7 text-white/85">
                {product.description}
              </p>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <p className="text-2xl font-semibold text-white">
                Rs. {product.price.toLocaleString('en-PK')}
              </p>
              {isOnSale && product.originalPrice && (
                <p className="text-base line-through text-white/65">
                  Rs. {product.originalPrice.toLocaleString('en-PK')}
                </p>
              )}
            </div>

            {/* Sizes */}
            <div className="mt-8">
              <p className="mb-3 font-medium text-sm text-white">Choose a size</p>
              <div className="flex flex-wrap gap-2">
                {['XS', 'S', 'M', 'L', 'XL'].map((size) => (
                  <button
                    key={size}
                    disabled={product.outOfStock}
                    onClick={() => setSelectedSize(size)}
                    className={`grid h-11 w-12 place-items-center border text-sm font-medium transition disabled:opacity-45 ${
                      selectedSize === size
                        ? 'border-white bg-[#451d35] text-white'
                        : 'border-white/25 bg-[#683854] text-white hover:border-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Action */}
            <button
              onClick={handleAddToCart}
              disabled={product.outOfStock}
              className="mt-8 h-12 w-full rounded-none bg-[#451d35] border border-white/30 font-medium text-white transition hover:bg-[#38152a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {product.outOfStock ? 'Currently Out of Stock' : 'Add to bag'}
            </button>

            <button
              onClick={() => {
                onClose();
                onNavigateFitRoom();
              }}
              className="mt-4 text-center text-sm text-white/85 underline underline-offset-4 hover:text-white"
            >
              Check the measurement guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
