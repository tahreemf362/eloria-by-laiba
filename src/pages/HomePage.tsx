import React, { useState, useEffect } from 'react';
import { ArrowRight, Truck, CreditCard, ShieldCheck } from 'lucide-react';
import { Product } from '../types';
import { MOODS, getStoredProducts } from '../data/products';

interface HomePageProps {
  navigate: (path: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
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

  const freshProducts = productList.slice(0, 4);

  return (
    <div className="bg-[#683854] text-white">
      {/* Hero Section */}
      <section className="relative mx-auto min-h-[calc(100svh-106px)] max-w-[1440px] overflow-hidden bg-[#582d46] lg:grid lg:min-h-[720px] lg:grid-cols-[.86fr_1.14fr]">
        {/* Mobile Background Image - Original Studio Photo */}
        <img
          src="/frock-magenta.jpeg"
          alt="Woman wearing ELORIA magenta floral tiered frock"
          className="absolute inset-0 h-full w-full object-cover object-center lg:hidden"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#3e1a2f] via-[#582d46]/55 to-transparent lg:hidden" />

        {/* Hero Content Left */}
        <div className="relative z-10 flex min-h-[calc(100svh-106px)] flex-col justify-end px-6 pb-12 text-white sm:px-10 lg:min-h-[720px] lg:justify-center lg:px-16">
          <p className="text-xs uppercase tracking-[.25em] text-white/90 font-medium">
            NEW PRINTED FROCKS
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2.8rem,5.4vw,5rem)] font-semibold leading-[1.02] text-white">
            The dress you’ll{' '}
            <span className="font-light text-white/90">
              reach for again.
            </span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/90">
            Soft printed frocks for lunches, evenings out and all the ordinary days in between.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/collections/frocks')}
              className="inline-flex h-12 items-center bg-[#451d35] border border-white/30 px-6 font-medium text-white transition hover:bg-[#38152a]"
            >
              Categories
            </button>
            <button
              onClick={() => navigate('/design-your-own')}
              className="inline-flex h-12 items-center border border-white/50 bg-[#683854]/40 px-5 font-medium text-white transition hover:bg-white/15"
            >
              Custom order
            </button>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium uppercase tracking-wider text-white/90">
            <span>Made in Pakistan</span>
            <span>&middot;</span>
            <span>Sizes XS–XL</span>
            <span>&middot;</span>
            <span>Custom length available</span>
            <span>&middot;</span>
            <span>Half Payment Advance Must + COD</span>
          </div>
        </div>

        {/* Hero Right Image Desktop - Original Studio Photo */}
        <div className="hidden min-h-[720px] lg:block overflow-hidden bg-[#50273f]">
          <img
            src="/frock-magenta.jpeg"
            alt="Woman wearing ELORIA magenta floral tiered frock"
            className="h-full w-full object-cover object-center"
          />
        </div>
      </section>

      {/* SHOP BY MOOD */}
      <section className="mx-auto max-w-[1440px] px-6 py-20 sm:px-10 lg:py-28">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[.25em] text-white/85 font-medium">
              SHOP BY MOOD
            </p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-white">
              What are you dressing for?
            </h2>
          </div>
          <p className="max-w-md leading-7 text-white/85">
            Start with the day you have in mind. We’ll help with sizing or small changes before you order.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MOODS.map((mood, idx) => (
            <button
              key={mood.name}
              onClick={() => navigate(`/collections/frocks?category=${encodeURIComponent(mood.name)}`)}
              className={`group relative min-h-[430px] overflow-hidden text-left border border-white/15 ${
                idx % 2 ? 'lg:mt-10' : ''
              }`}
            >
              <img
                src={mood.image}
                alt={mood.name}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3b182d]/95 via-[#4e243d]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h3 className="font-serif text-3xl font-semibold text-white">{mood.name}</h3>
                <p className="mt-2 text-sm text-white/85">{mood.note}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white">
                  See the edit <ArrowRight size={15} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* JUST IN */}
      <section className="border-y border-white/15 bg-[#582d46] px-5 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-white/85">JUST IN</p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-white">
                Fresh from the rack
              </h2>
            </div>
            <button
              onClick={() => navigate('/collections/frocks')}
              className="hidden items-center gap-2 border-b border-white pb-1 text-sm font-medium text-white hover:opacity-80 sm:flex"
            >
              View all <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4 lg:gap-5">
            {freshProducts.map((p) => {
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
                      {p.badge && !p.outOfStock && (
                        <span className="bg-[#4a2239]/90 border border-white/25 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white">
                          {p.badge}
                        </span>
                      )}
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
        </div>
      </section>

      {/* NEED A SMALL CHANGE? */}
      <section className="mx-auto grid max-w-[1440px] lg:grid-cols-2 border-b border-white/15">
        <img
          src="/f3.jpeg"
          alt="Cream floral ELORIA collar frock"
          className="h-[420px] w-full object-cover lg:h-[600px]"
        />
        <div className="flex flex-col justify-center bg-[#50273f] px-8 py-12 text-white sm:px-16 lg:px-20">
          <p className="text-sm uppercase tracking-[.2em] text-white/85">
            NEED A SMALL CHANGE?
          </p>
          <h2 className="mt-4 max-w-xl font-serif text-4xl font-semibold leading-tight sm:text-5xl text-white">
            Keep the dress.
            <br />
            Change what matters.
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-white/85">
            Prefer full sleeves? Want extra length? Every ELORIA frock can be adapted to your preference before it leaves our Bahawalpur studio.
          </p>
          <div className="mt-8">
            <button
              onClick={() => navigate('/design-your-own')}
              className="inline-flex h-12 items-center bg-[#683854] border border-white/35 px-6 font-medium text-white transition hover:bg-[#4a2239]"
            >
              Start a custom order
            </button>
          </div>
        </div>
      </section>

      {/* Trust & Details Section */}
      <section className="mx-auto grid max-w-[1440px] gap-10 px-6 py-20 text-center sm:px-10 md:grid-cols-3 lg:py-28">
        <div>
          <Truck size={24} className="mx-auto text-white" />
          <h3 className="mt-4 font-serif text-2xl font-semibold text-white">
            Delivery across Pakistan
          </h3>
          <p className="mt-2 text-sm leading-6 text-white/85">
            Orders usually arrive in 3–5 working days. Made-to-order pieces take longer.
          </p>
        </div>

        <div>
          <CreditCard size={24} className="mx-auto text-white" />
          <h3 className="mt-4 font-serif text-2xl font-semibold text-white">
            Half Payment Advance Must
          </h3>
          <p className="mt-2 text-sm leading-6 text-white/85">
            Half payment advance is must via Easypaisa or Bank Deposit (send SS on WhatsApp 03067854880) and pay the remaining half on Cash on Delivery.
          </p>
        </div>

        <div>
          <ShieldCheck size={24} className="mx-auto text-white" />
          <h3 className="mt-4 font-serif text-2xl font-semibold text-white">
            Help before checkout
          </h3>
          <p className="mt-2 text-sm leading-6 text-white/85">
            Unsure about size or fabric? Message us before placing the order.
          </p>
        </div>
      </section>
    </div>
  );
};
