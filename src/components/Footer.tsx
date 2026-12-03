import React from 'react';
import { Camera, ShieldCheck } from 'lucide-react';

interface FooterProps {
  navigate: (path: string) => void;
  openAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const handleNav = (path: string) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#4a2239] border-t border-white/15 px-6 py-14 text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        {/* Brand */}
        <div>
          <span className="relative block h-12 w-36 overflow-hidden rounded-sm sm:h-14 sm:w-44">
            <img
              src="/eloria-logo.jpg"
              alt="ELORIA by Laiba"
              className="absolute left-1/2 top-1/2 h-auto w-[115%] max-w-none -translate-x-1/2 -translate-y-1/2"
            />
          </span>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/85">
            Printed frocks and custom stitching, made in Pakistan.
          </p>
        </div>

        {/* Browse */}
        <div>
          <p className="mb-4 text-xs uppercase tracking-[0.18em] text-white/80 font-semibold">Browse</p>
          <div className="grid gap-3 text-sm">
            <button
              onClick={() => handleNav('/collections/frocks?category=Frocks')}
              className="text-left text-white hover:opacity-80 transition-opacity"
            >
              Frocks
            </button>
            <button
              onClick={() => handleNav('/collections/frocks?category=Skirts+and+Tops')}
              className="text-left text-white hover:opacity-80 transition-opacity"
            >
              Skirts and Tops
            </button>
            <button
              onClick={() => handleNav('/collections/frocks?category=3+Psc+Sets')}
              className="text-left text-white hover:opacity-80 transition-opacity"
            >
              3 Psc Sets
            </button>
            <button
              onClick={() => handleNav('/design-your-own')}
              className="text-left text-white hover:opacity-80 transition-opacity"
            >
              Design Your Own
            </button>
            <button
              onClick={() => handleNav('/fit-room')}
              className="text-left text-white hover:opacity-80 transition-opacity"
            >
              Find Your Fit
            </button>
          </div>
        </div>

        {/* Need Help */}
        <div>
          <p className="mb-4 text-xs uppercase tracking-[0.18em] text-white/80 font-semibold">Need help?</p>
          <div className="grid gap-3 text-sm">
            <button
              onClick={() => handleNav('/customer-care')}
              className="text-left text-white hover:opacity-80 transition-opacity"
            >
              Delivery, returns &amp; payments
            </button>
            <a
              className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity"
              href="https://www.instagram.com/eloriabylaiba/"
              target="_blank"
              rel="noreferrer"
            >
              <Camera size={16} /> @eloriabylaiba
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-[1440px] flex-wrap justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/80">
        <button
          onClick={() => handleNav('/admin')}
          className="text-left text-white hover:opacity-80 transition flex items-center gap-1.5 focus:outline-none"
          title="Store Owner Access"
        >
          <span>© 2026 ELORIA by Laiba</span>
          <ShieldCheck size={11} className="opacity-50 hover:opacity-100 transition-opacity" />
        </button>
        <span className="text-white/85">Made with care in Pakistan</span>
      </div>
    </footer>
  );
};
