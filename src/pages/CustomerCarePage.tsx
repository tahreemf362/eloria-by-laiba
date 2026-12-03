import React from 'react';
import { Truck, CreditCard, RefreshCcw, PackageCheck, MessageCircle } from 'lucide-react';

export const CustomerCarePage: React.FC = () => {
  return (
    <div className="bg-[#683854] text-white">
      {/* Hero */}
      <section className="bg-[#582d46] border-b border-white/15 px-6 py-20 text-center lg:py-28">
        <p className="text-xs uppercase tracking-[.25em] text-white/85 font-medium">
          CUSTOMER CARE
        </p>
        <h1 className="mx-auto mt-4 max-w-4xl font-serif text-[clamp(2.8rem,7vw,6rem)] font-semibold leading-[1.02] text-white">
          Everything you need
          <br />
          <em className="font-light text-white/90">before you order.</em>
        </h1>
      </section>

      {/* 4 Policy Articles */}
      <section className="mx-auto grid max-w-[1100px] gap-4 px-5 py-20 sm:grid-cols-2 sm:px-10 lg:py-28">
        <article className="bg-[#582d46] border border-white/15 p-8 sm:p-10">
          <Truck size={24} className="text-white" />
          <h2 className="mt-7 font-serif text-3xl font-semibold text-white">Delivery</h2>
          <p className="mt-4 leading-7 text-white/85">
            Ready pieces usually arrive within 3–5 working days across Pakistan. Custom orders are given a separate timeline when the design is confirmed.
          </p>
        </article>

        <article className="bg-[#582d46] border border-white/15 p-8 sm:p-10">
          <CreditCard size={24} className="text-white" />
          <h2 className="mt-7 font-serif text-3xl font-semibold text-white">Payments</h2>
          <p className="mt-4 leading-7 text-white/85">
            To confirm your order, <strong>half payment advance is must</strong> (50% of your total order bill) via <strong>Easypaisa (03067854880)</strong> or <strong>Bank Deposit</strong>, and send the payment screenshot on WhatsApp (<strong>03067854880</strong>). The remaining half is paid via <strong>Cash on Delivery (COD)</strong> when your parcel arrives.
          </p>
        </article>

        <article className="bg-[#582d46] border border-white/15 p-8 sm:p-10">
          <RefreshCcw size={24} className="text-white" />
          <h2 className="mt-7 font-serif text-3xl font-semibold text-white">Size exchanges</h2>
          <p className="mt-4 leading-7 text-white/85">
            Contact us within 3 days of delivery if a ready-to-wear piece needs a different size. The item must be unworn, unwashed and in its original condition.
          </p>
        </article>

        <article className="bg-[#582d46] border border-white/15 p-8 sm:p-10">
          <PackageCheck size={24} className="text-white" />
          <h2 className="mt-7 font-serif text-3xl font-semibold text-white">Custom orders</h2>
          <p className="mt-4 leading-7 text-white/85">
            Because custom pieces are made to your measurements, they cannot be exchanged for change of mind. We confirm every detail before work begins.
          </p>
        </article>
      </section>

      {/* Still unsure */}
      <section className="mx-auto max-w-[900px] px-6 pb-24 text-center">
        <MessageCircle size={26} className="mx-auto text-white" />
        <h2 className="mt-5 font-serif text-4xl font-semibold text-white">Still unsure?</h2>
        <p className="mx-auto mt-3 max-w-lg leading-7 text-white/85">
          Send us your question, measurements or a screenshot of the piece you like on WhatsApp (03067854880).
        </p>
        <a
          href="https://wa.me/923067854880?text=Assalam-o-Alaikum%20ELORIA%20by%20Laiba%2C%20I%20need%20help%20with%20an%20order."
          target="_blank"
          rel="noreferrer"
          className="mt-7 inline-flex bg-[#451d35] border border-white/30 px-6 py-3 font-medium text-white transition hover:bg-[#38152a]"
        >
          Chat on WhatsApp (03067854880)
        </a>
      </section>
    </div>
  );
};
