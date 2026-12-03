import React, { useState } from 'react';
import { Menu, X, ShoppingBag, Search, Camera, User } from 'lucide-react';
import { CustomerAccount } from '../types';

interface NavbarProps {
  currentPath: string;
  currentSearch?: string;
  navigate: (path: string) => void;
  cartCount: number;
  openCart: () => void;
  openSearch: () => void;
  openAccount: () => void;
  customerAccount: CustomerAccount | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  currentSearch = '',
  navigate,
  cartCount,
  openCart,
  openSearch,
  openAccount,
  customerAccount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeCategory = new URLSearchParams(currentSearch).get('category') || '';

  const handleNav = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const firstName = customerAccount?.name?.trim()?.split(' ')[0];

  return (
    <>
      {/* Announcement Bar - Professional Sliding Marquee */}
      <div className="bg-[#4a2239] border-b border-white/15 overflow-hidden py-2 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-white sm:text-[0.73rem]">
        <div className="animate-eloria-marquee">
          {[0, 1].map((dupIdx) => (
            <div key={dupIdx} className="flex items-center shrink-0">
              <span className="px-6 text-white">Custom stitching · Delivery across Pakistan</span>
              <span className="text-white/80">✦</span>
              <span className="px-6 font-semibold text-white">
                Half payment advance is must to confirm order
              </span>
              <span className="text-white/80">✦</span>
              <span className="px-6 text-white">Custom stitching · Delivery across Pakistan</span>
              <span className="text-white/80">✦</span>
              <span className="px-6 font-semibold text-white">
                Half payment advance is must to confirm order
              </span>
              <span className="text-white/80">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#683854]/95 backdrop-blur-xl transition-all text-white">
        <div className="mx-auto grid h-[74px] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-[78px] sm:px-6 lg:px-8">
          
          {/* Mobile menu button */}
          <div className="flex items-center gap-3 justify-self-start lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1 text-white hover:opacity-80 transition-opacity"
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
            <button
              onClick={openSearch}
              className="p-1 text-white hover:opacity-80 transition-opacity"
              aria-label="Search"
            >
              <Search size={21} />
            </button>
          </div>

          {/* Desktop Left Nav: Home, Frocks, Skirts and Tops, 3 Psc Sets */}
          <nav className="hidden items-center gap-4 xl:gap-6 text-xs xl:text-sm font-medium tracking-wide lg:flex whitespace-nowrap">
            <button
              onClick={() => handleNav('/')}
              className={`text-white hover:opacity-80 transition-opacity ${
                currentPath === '/' ? 'font-semibold underline underline-offset-4' : ''
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNav('/collections/frocks?category=Frocks')}
              className={`text-white hover:opacity-80 transition-opacity ${
                currentPath.startsWith('/collections/frocks') && activeCategory === 'Frocks'
                  ? 'font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              Frocks
            </button>
            <button
              onClick={() => handleNav('/collections/frocks?category=Skirts+and+Tops')}
              className={`text-white hover:opacity-80 transition-opacity ${
                currentPath.startsWith('/collections/frocks') && activeCategory === 'Skirts and Tops'
                  ? 'font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              Skirts and Tops
            </button>
            <button
              onClick={() => handleNav('/collections/frocks?category=3+Psc+Sets')}
              className={`text-white hover:opacity-80 transition-opacity ${
                currentPath.startsWith('/collections/frocks') && activeCategory === '3 Psc Sets'
                  ? 'font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              3 Psc Sets
            </button>
          </nav>

          {/* Center Logo */}
          <button
            onClick={() => handleNav('/')}
            className="justify-self-center focus:outline-none"
            aria-label="ELORIA by Laiba home"
          >
            <span className="relative block h-12 w-32 overflow-hidden rounded-sm sm:h-14 sm:w-40">
              <img
                src="/eloria-logo.jpg"
                alt="ELORIA by Laiba"
                className="absolute left-1/2 top-1/2 h-auto w-[115%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
              />
            </span>
          </button>

          {/* Right Actions + Design Your Own & Find Your Fit */}
          <div className="flex items-center justify-end gap-3 xl:gap-5">
            <nav className="hidden lg:flex items-center gap-4 xl:gap-5 text-xs xl:text-sm font-medium tracking-wide whitespace-nowrap mr-1">
              <button
                onClick={() => handleNav('/design-your-own')}
                className={`text-white hover:opacity-80 transition-opacity ${
                  currentPath === '/design-your-own' ? 'font-semibold underline underline-offset-4' : ''
                }`}
              >
                Design Your Own
              </button>
              <button
                onClick={() => handleNav('/fit-room')}
                className={`text-white hover:opacity-80 transition-opacity ${
                  currentPath === '/fit-room' ? 'font-semibold underline underline-offset-4' : ''
                }`}
              >
                Find Your Fit
              </button>
            </nav>

            <button
              onClick={openSearch}
              className="hidden lg:inline-flex p-1 text-white hover:opacity-80 transition-opacity"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            <button
              onClick={openAccount}
              className="inline-flex items-center gap-1.5 rounded border border-white/30 bg-[#582d46] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#4a2239] transition whitespace-nowrap"
              aria-label="Customer Account"
            >
              <User size={15} />
              <span className="hidden sm:inline">{firstName ? firstName : 'Sign In'}</span>
            </button>

            <a
              className="hidden xl:inline-flex text-white hover:opacity-80 transition-opacity"
              href="https://www.instagram.com/eloriabylaiba/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Camera size={19} />
            </a>

            {/* Shopping Bag Button */}
            <button
              onClick={openCart}
              className="relative p-1 text-white hover:opacity-80 transition-opacity"
              aria-label="Shopping Bag"
            >
              <ShoppingBag size={22} />
              {cartCount > 0 && (
                <span className="absolute -right-2.5 -top-2.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#4a2239] border border-white/40 px-1 text-[0.65rem] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-[82%] max-w-sm flex-col bg-[#5c2f4a] p-6 shadow-2xl text-white border-r border-white/15">
            <div className="flex items-center justify-between pb-6 border-b border-white/15">
              <span className="relative block h-10 w-28 overflow-hidden rounded-sm">
                <img
                  src="/eloria-logo.jpg"
                  alt="ELORIA by Laiba"
                  className="absolute left-1/2 top-1/2 h-auto w-[115%] max-w-none -translate-x-1/2 -translate-y-1/2"
                />
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-white hover:opacity-80"
              >
                <X size={22} />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-4 text-base font-serif text-white">
              <button
                onClick={() => handleNav('/')}
                className="text-left text-lg font-serif text-white hover:opacity-80"
              >
                Home
              </button>
              <button
                onClick={() => handleNav('/collections/frocks?category=Frocks')}
                className="text-left text-white hover:opacity-80"
              >
                Frocks
              </button>
              <button
                onClick={() => handleNav('/collections/frocks?category=Skirts+and+Tops')}
                className="text-left text-white hover:opacity-80"
              >
                Skirts and Tops
              </button>
              <button
                onClick={() => handleNav('/collections/frocks?category=3+Psc+Sets')}
                className="text-left text-white hover:opacity-80"
              >
                3 Psc Sets
              </button>
              <button
                onClick={() => handleNav('/collections/frocks?category=All')}
                className="text-left font-serif text-white/90 hover:text-white text-sm"
              >
                All Collections
              </button>
              <button
                onClick={() => handleNav('/design-your-own')}
                className="text-left text-white hover:opacity-80 pt-2 border-t border-white/15"
              >
                Design Your Own
              </button>
              <button
                onClick={() => handleNav('/fit-room')}
                className="text-left text-white hover:opacity-80"
              >
                Find Your Fit
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAccount();
                }}
                className="text-left text-sm font-sans text-white flex items-center gap-2 bg-[#4a2239] border border-white/20 p-2.5 rounded-lg"
              >
                <User size={15} />
                <span>{customerAccount ? `Account (${customerAccount.name})` : 'Sign In / Create Account'}</span>
              </button>
              <button
                onClick={() => handleNav('/customer-care')}
                className="text-left text-sm font-sans text-white/90 hover:text-white"
              >
                Customer Care &amp; FAQ
              </button>
            </div>

            <div className="mt-auto border-t border-white/15 pt-6">
              <a
                href="https://www.instagram.com/eloriabylaiba/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm text-white/90 hover:text-white"
              >
                <Camera size={16} /> @eloriabylaiba
              </a>
              <p className="mt-3 text-xs text-white/80">
                Custom stitching &middot; Delivery across Pakistan
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
