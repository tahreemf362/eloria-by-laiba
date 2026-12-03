import React from 'react';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const freeDeliveryThreshold = 10000;
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / freeDeliveryThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end text-white">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#5c2f4a] border-l border-white/15 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 p-6">
          <h2 className="font-serif text-2xl font-semibold text-white">Shopping Bag</h2>
          <button
            onClick={onClose}
            className="p-1 text-white hover:opacity-80 transition-opacity"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free Delivery Bar */}
        {items.length > 0 && (
          <div className="bg-[#4d253d] px-6 py-3 border-b border-white/15">
            <div className="flex justify-between text-xs text-white/90 mb-1.5 font-medium">
              <span>
                {subtotal >= freeDeliveryThreshold
                  ? '🎉 Free delivery unlocked!'
                  : `Add Rs. ${(freeDeliveryThreshold - subtotal).toLocaleString('en-PK')} for free delivery`}
              </span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="grid min-h-64 place-items-center text-center text-white/85">
              <div>
                <p className="font-serif text-2xl font-semibold text-white">Your bag is empty.</p>
                <p className="mt-2 text-sm text-white/80">Add a piece you love and it will appear here.</p>
              </div>
            </div>
          ) : (
            items.map((item, index) => (
              <div
                key={`${item.product.id}-${item.size}-${index}`}
                className="grid grid-cols-[82px_1fr] gap-4 border-b border-white/15 pb-5"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="aspect-[3/4] h-full w-full object-cover rounded-xs border border-white/20"
                />
                <div className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <h3 className="font-serif text-lg font-medium text-white">
                        {item.product.name}
                      </h3>
                      <button
                        onClick={() => onRemoveItem(index)}
                        className="text-white/80 hover:text-white p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-xs uppercase tracking-wider text-white/80 mt-0.5">
                      Size: {item.size}
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      Rs. {item.product.price.toLocaleString('en-PK')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-3 border border-white/25 px-2 py-1 bg-[#4d253d]">
                      <button
                        onClick={() => onUpdateQuantity(index, -1)}
                        className="text-white hover:opacity-80"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-4 text-center text-sm font-medium text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(index, 1)}
                        className="text-white hover:opacity-80"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <strong className="text-sm font-semibold text-white">
                      Rs. {(item.product.price * item.quantity).toLocaleString('en-PK')}
                    </strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-white/15 p-6 bg-[#4d253d]">
            <div className="mb-4 flex justify-between text-base">
              <span className="text-white/85">Subtotal</span>
              <strong className="text-xl font-serif font-semibold text-white">
                Rs. {subtotal.toLocaleString('en-PK')}
              </strong>
            </div>

            <button
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="h-12 w-full rounded-none bg-[#683854] border border-white/35 font-medium text-white transition hover:bg-[#38152a]"
            >
              Checkout
            </button>

            <p className="mt-3 text-center text-xs text-white/80">
              Free delivery on orders over Rs. 10,000 · Half payment advance must
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
