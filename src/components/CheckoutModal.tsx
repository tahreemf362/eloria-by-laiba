import React, { useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Smartphone,
  Building2,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { CartItem, Order } from '../types';
import { saveOrderToCloud } from '../services/orderService';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderCompleted: () => void;
}

type CheckoutStep = 'delivery' | 'payment' | 'review' | 'complete';

const EASYPAISA_NUMBER = '03067854880';
const ADMIN_WHATSAPP = '923067854880';
const ADVANCE_AMOUNT = 500;

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onOrderCompleted,
}) => {
  const [step, setStep] = useState<CheckoutStep>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'easypaisa' | 'bank'>('easypaisa');
  const [city, setCity] = useState<string>('Bahawalpur');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [easypaisaClicked, setEasypaisaClicked] = useState(false);
  const [hasConfirmedPaymentRule, setHasConfirmedPaymentRule] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = subtotal >= 10000 ? 0 : 250;
  const totalAmount = subtotal + deliveryFee;
  const remainingCodAmount = Math.max(0, totalAmount - ADVANCE_AMOUNT);

  const paymentMethodLabel =
    paymentMethod === 'easypaisa'
      ? `Rs. 500 Advance via Easypaisa (${EASYPAISA_NUMBER}) + Rest COD`
      : 'Rs. 500 Advance via Bank Deposit + Rest COD';

  const handleCopyEasypaisa = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(EASYPAISA_NUMBER).catch(() => {});
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 3000);
  };

  const handleOpenEasypaisa = () => {
    setPaymentMethod('easypaisa');
    navigator.clipboard.writeText(EASYPAISA_NUMBER).catch(() => {});
    setCopiedNumber(true);
    setEasypaisaClicked(true);
    setTimeout(() => setCopiedNumber(false), 4000);

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = 'easypaisa://';
      setTimeout(() => {
        window.open('https://easypaisa.com.pk/', '_blank', 'noopener,noreferrer');
      }, 1200);
    } else {
      window.open('https://easypaisa.com.pk/', '_blank', 'noopener,noreferrer');
    }
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);

    const orderPayload = {
      customer_name: form.name.trim(),
      customer_phone: form.phone.trim(),
      customer_email: form.email.trim(),
      city,
      address: form.address.trim(),
      payment_method: paymentMethodLabel,
      notes: form.notes.trim(),
      items: items.map((it) => ({
        product: {
          id: it.product.id,
          name: it.product.name,
          price: it.product.price,
          image: it.product.image,
          category: it.product.category,
        },
        size: it.size,
        quantity: it.quantity,
      })),
      subtotal,
      delivery_fee: deliveryFee,
      total_amount: totalAmount,
    };

    try {
      let savedOrder: Order | null = null;
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderPayload),
        });
        if (res.ok) {
          const data = await res.json();
          savedOrder = data.order;
        }
      } catch (e) {
        console.warn('Backend API unavailable, using local persistence', e);
      }

      if (!savedOrder) {
        savedOrder = {
          id: 'ord_loc_' + Date.now().toString(36),
          order_number: 'EL-' + Math.floor(100000 + Math.random() * 900000),
          customer_id: 'cust_loc_' + Date.now().toString(36),
          customer_name: form.name.trim(),
          customer_phone: form.phone.trim(),
          customer_email: form.email.trim(),
          city,
          address: form.address.trim(),
          payment_method: paymentMethodLabel,
          notes: form.notes.trim(),
          items,
          subtotal,
          delivery_fee: deliveryFee,
          total_amount: totalAmount,
          status: 'Pending',
          created_at: new Date().toISOString(),
        };
      }

      // Save to Cloud Firestore for permanent cross-device persistence
      try {
        await saveOrderToCloud(savedOrder);
      } catch (cloudErr) {
        console.warn('Cloud save error:', cloudErr);
      }

      // Always save to localStorage backup for maximum reliability
      try {
        const existing = JSON.parse(localStorage.getItem('eloria_local_orders') || '[]');
        localStorage.setItem('eloria_local_orders', JSON.stringify([savedOrder, ...existing]));

        const existingCusts = JSON.parse(localStorage.getItem('eloria_local_customers') || '[]');
        const updatedCusts = [
          {
            id: savedOrder.customer_id,
            name: savedOrder.customer_name,
            phone: savedOrder.customer_phone,
            email: savedOrder.customer_email,
            city: savedOrder.city,
            address: savedOrder.address,
            total_orders: 1,
            total_spent: savedOrder.total_amount,
            created_at: savedOrder.created_at,
            last_order_at: savedOrder.created_at,
          },
          ...existingCusts.filter((c: any) => c.phone !== savedOrder?.customer_phone),
        ];
        localStorage.setItem('eloria_local_customers', JSON.stringify(updatedCusts));
      } catch (err) {
        console.error('LocalStorage write error', err);
      }

      setPlacedOrder(savedOrder);
      setStep('complete');
      onOrderCompleted();
    } catch (err: any) {
      console.error('Order error:', err);
      setErrorMsg('Could not submit order. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp message to Admin (03067854880) with order details + Rs. 500 advance & remaining COD
  const finalItems = placedOrder?.items?.length ? placedOrder.items : items;
  const finalTotalAmount = placedOrder ? placedOrder.total_amount : totalAmount;
  const finalRemainingCod = Math.max(0, finalTotalAmount - ADVANCE_AMOUNT);

  const waText = encodeURIComponent(
    `Assalam-o-Alaikum ELORIA by Laiba,\n\nI have placed Order *${placedOrder?.order_number || ''}*.\n\n*Order Items:*\n${finalItems
      .map((i) => `• ${i.product.name} (Size: ${i.size}) x${i.quantity} — Rs. ${(i.product.price * i.quantity).toLocaleString('en-PK')}`)
      .join('\n')}\n\n*Total Order Amount:* Rs. ${finalTotalAmount.toLocaleString('en-PK')}\n*Advance Paid (${paymentMethod === 'easypaisa' ? 'Easypaisa' : 'Bank Deposit'}):* Rs. ${ADVANCE_AMOUNT}\n*Remaining Balance on COD:* Rs. ${finalRemainingCod.toLocaleString('en-PK')}\n\n*Customer Name:* ${form.name}\n*Phone:* ${form.phone}\n*City:* ${city}\n*Delivery Address:* ${form.address}\n\n📸 *I am attaching my Rs. 500 advance payment screenshot (SS) below to confirm my order.*`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={step === 'complete' ? onClose : undefined}
      />
      <div className="relative z-10 w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-lg border border-[#dfd2d8] bg-[#fffdfb] p-6 sm:p-8 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#3f1731]/10">
          <div>
            <h2 className="font-serif text-2xl text-[#2a1722]">
              {step === 'complete' ? 'Send Rs. 500 Advance Screenshot' : 'Checkout'}
            </h2>
            {step !== 'complete' && (
              <p className="text-sm text-[#78636e] mt-0.5">
                Pay Rs. 500 advance via Easypaisa or Bank Deposit &amp; rest on Cash on Delivery (COD).
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#2a1722] hover:text-[#8b3e67] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar (if not complete) */}
        {step !== 'complete' && (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs font-medium text-[#705b66]">
              <span>
                {step === 'delivery'
                  ? '1. Delivery Details'
                  : step === 'payment'
                  ? '2. Rs. 500 Advance & COD'
                  : '3. Review & Submit'}
              </span>
              <span>
                {step === 'delivery' ? '1' : step === 'payment' ? '2' : '3'} of 3
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#f2ecea] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3f1731] transition-all duration-300"
                style={{
                  width:
                    step === 'delivery'
                      ? '33%'
                      : step === 'payment'
                      ? '66%'
                      : '100%',
                }}
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 text-xs border border-red-200">
            {errorMsg}
          </div>
        )}

        {/* Step 1: Delivery */}
        {step === 'delivery' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep('payment');
            }}
            className="mt-6 grid gap-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium text-[#2a1722]">
                Full name *
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-12 border border-[#3f1731]/15 bg-white px-3 font-normal outline-none focus:border-[#3f1731]"
                  placeholder="e.g. Fatima Ali"
                />
              </label>

              <label className="grid gap-1.5 text-sm font-medium text-[#2a1722]">
                WhatsApp / Mobile number *
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-12 border border-[#3f1731]/15 bg-white px-3 font-normal outline-none focus:border-[#3f1731]"
                  placeholder="0300 1234567"
                />
              </label>
            </div>

            <label className="grid gap-1.5 text-sm font-medium text-[#2a1722]">
              Email (optional)
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-12 border border-[#3f1731]/15 bg-white px-3 font-normal outline-none focus:border-[#3f1731]"
                placeholder="your.email@example.com"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-medium text-[#2a1722]">
              City *
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-12 border border-[#3f1731]/15 bg-white px-3 font-normal outline-none focus:border-[#3f1731]"
              >
                <option>Bahawalpur</option>
                <option>Lahore</option>
                <option>Karachi</option>
                <option>Islamabad / Rawalpindi</option>
                <option>Multan</option>
                <option>Faisalabad</option>
                <option>Peshawar</option>
                <option>Quetta</option>
                <option>Sialkot</option>
                <option>Gujranwala</option>
                <option>Other city</option>
              </select>
            </label>

            <label className="grid gap-1.5 text-sm font-medium text-[#2a1722]">
              Complete delivery address *
              <textarea
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="min-h-24 border border-[#3f1731]/15 bg-white p-3 font-normal outline-none focus:border-[#3f1731]"
                placeholder="House, street, area and a nearby landmark"
              />
            </label>

            <button
              type="submit"
              className="mt-3 flex h-12 items-center justify-center gap-2 rounded-none bg-[#3f1731] font-medium text-white transition hover:bg-[#2d1025]"
            >
              Continue to Payment <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* Step 2: Payment (Rs. 500 Advance via Easypaisa or Bank Deposit + Remaining on COD) */}
        {step === 'payment' && (
          <div className="mt-6 space-y-5">
            {/* Advance + COD Summary Banner */}
            <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50/90 p-3.5 text-xs text-amber-950">
              <AlertCircle size={18} className="text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="font-semibold block text-amber-950 text-sm">
                  Rs. 500 Advance Required · Remaining Balance on Cash on Delivery (COD)
                </strong>
                <p>
                  Pay only <strong>Rs. 500 advance</strong> now via <strong>Easypaisa</strong> or <strong>Bank Deposit</strong> and send the screenshot (SS) on WhatsApp (<strong>{EASYPAISA_NUMBER}</strong>). The remaining balance of{' '}
                  <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid on <strong>Cash on Delivery (COD)</strong> when your parcel arrives!
                </p>
              </div>
            </div>

            {/* Payment Method Selector: Easypaisa OR Bank Deposit */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div
                onClick={() => setPaymentMethod('easypaisa')}
                className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                  paymentMethod === 'easypaisa'
                    ? 'border-[#169b62] bg-[#f0fdf4]'
                    : 'border-[#3f1731]/15 bg-white hover:border-[#169b62]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#169b62] text-white">
                      <Smartphone size={18} />
                    </div>
                    <div>
                      <strong className="block text-sm font-bold text-[#14532d]">
                        Easypaisa (Rs. 500)
                      </strong>
                      <span className="text-[0.7rem] text-[#166534]">
                        + Rs. {remainingCodAmount.toLocaleString('en-PK')} on COD
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'easypaisa'}
                    onChange={() => setPaymentMethod('easypaisa')}
                    className="h-4 w-4 accent-[#169b62]"
                  />
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('bank')}
                className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                  paymentMethod === 'bank'
                    ? 'border-[#3f1731] bg-[#f8f0f3]'
                    : 'border-[#3f1731]/15 bg-white hover:border-[#3f1731]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#3f1731] text-white">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <strong className="block text-sm font-bold text-[#2a1722]">
                        Bank Deposit (Rs. 500)
                      </strong>
                      <span className="text-[0.7rem] text-[#705b66]">
                        + Rs. {remainingCodAmount.toLocaleString('en-PK')} on COD
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'bank'}
                    onChange={() => setPaymentMethod('bank')}
                    className="h-4 w-4 accent-[#3f1731]"
                  />
                </div>
              </div>
            </div>

            {/* Selected Method Details Card */}
            {paymentMethod === 'easypaisa' ? (
              <div
                onClick={handleOpenEasypaisa}
                className="group cursor-pointer rounded-xl border-2 border-[#169b62] bg-gradient-to-br from-[#f0fdf4] to-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-[#169b62] px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-white">
                      Easypaisa Advance Payment
                    </span>
                    <h3 className="mt-1 font-serif text-lg font-bold text-[#14532d]">
                      Send Rs. 500 Advance via Easypaisa
                    </h3>
                    <p className="text-xs text-[#166534]">
                      Click below to copy number &amp; open Easypaisa app
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 rounded-lg border border-[#169b62]/25 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="text-[0.7rem] uppercase tracking-wider text-[#705b66] block font-semibold">
                      Easypaisa Account &amp; WhatsApp Number
                    </span>
                    <span className="font-mono text-xl font-bold text-[#2a1722] tracking-wide">
                      {EASYPAISA_NUMBER}
                    </span>
                    <span className="block text-xs text-[#166534] font-medium mt-0.5">
                      Advance to Send Now: <strong>Rs. 500</strong> (Remaining Rs. {remainingCodAmount.toLocaleString('en-PK')} on COD)
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopyEasypaisa}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#169b62]/40 bg-[#f0fdf4] px-3 py-2 text-xs font-semibold text-[#14532d] hover:bg-[#dcfce7] transition"
                    >
                      {copiedNumber ? (
                        <>
                          <Check size={14} className="text-[#169b62]" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copy Number
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEasypaisa();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#169b62] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#138453] transition shadow-xs"
                    >
                      <span>Pay Rs. 500 on Easypaisa</span>
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>

                {easypaisaClicked && (
                  <p className="mt-2.5 text-xs font-medium text-[#166534] flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> Number <strong>{EASYPAISA_NUMBER}</strong> copied! Send Rs. 500 advance in your Easypaisa app and take a screenshot.
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border-2 border-[#3f1731] bg-[#f8f0f3] p-5 shadow-sm">
                <span className="inline-block rounded-full bg-[#3f1731] px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-white">
                  Bank Deposit Advance Payment
                </span>
                <h3 className="mt-1.5 font-serif text-lg font-bold text-[#2a1722]">
                  Send Rs. 500 Advance via Bank Deposit
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#2a1722]">
                  Transfer <strong>Rs. 500 advance</strong> via Bank Deposit or Easypaisa (<strong>{EASYPAISA_NUMBER}</strong>) and take a screenshot (SS). If you need bank account details, message us on WhatsApp at{' '}
                  <strong className="font-mono">{EASYPAISA_NUMBER}</strong> after placing your order. The remaining{' '}
                  <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid on Cash on Delivery (COD).
                </p>
              </div>
            )}

            {/* Clear Step-by-Step Instructions for Customer */}
            <div className="rounded-xl border border-[#3f1731]/15 bg-[#faf7f8] p-4 sm:p-5 text-xs leading-relaxed text-[#2a1722]">
              <h4 className="font-serif text-base font-bold text-[#3f1731] mb-2.5">
                Customer Payment &amp; Confirmation Instructions:
              </h4>
              <ol className="space-y-2 list-decimal list-inside text-[#2a1722]">
                <li>
                  Pay only <strong className="text-[#169b62]">Rs. 500 advance</strong> via <strong>Easypaisa ({EASYPAISA_NUMBER})</strong> or <strong>Bank Deposit</strong>.
                </li>
                <li>
                  The remaining balance of <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid via <strong>Cash on Delivery (COD)</strong> when your order is delivered to your address.
                </li>
                <li>
                  Take a <strong>screenshot (SS) of your Rs. 500 advance payment</strong> and send it to our WhatsApp: <strong className="font-mono underline">{EASYPAISA_NUMBER}</strong>.
                </li>
                <li>
                  Your order will be confirmed once you send the <strong>Rs. 500 screenshot</strong> and our admin <strong>accepts your order in the database</strong> — you will then receive an official <strong>Order Confirmed</strong> message on your WhatsApp!
                </li>
              </ol>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setStep('delivery')}
                className="flex h-12 items-center gap-1.5 border border-[#3f1731]/30 px-5 text-sm font-medium text-[#2a1722] hover:bg-neutral-100"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                onClick={() => setStep('review')}
                className="flex h-12 flex-1 items-center justify-center gap-2 bg-[#3f1731] text-sm font-medium text-white hover:bg-[#2d1025]"
              >
                Review Order <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 'review' && (
          <div className="mt-6">
            {/* Items */}
            <div className="grid gap-3 border-y border-[#3f1731]/10 py-4 max-h-48 overflow-y-auto">
              {items.map((it, idx) => (
                <div
                  key={`${it.product.id}-${it.size}-${idx}`}
                  className="flex justify-between text-sm"
                >
                  <span className="text-[#2a1722]">
                    {it.product.name} · {it.size} × {it.quantity}
                  </span>
                  <strong className="text-[#2a1722]">
                    Rs. {(it.product.price * it.quantity).toLocaleString('en-PK')}
                  </strong>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="grid gap-2 py-4 text-sm border-b border-[#3f1731]/10">
              <div className="flex justify-between text-[#705b66]">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-[#705b66]">
                <span>Delivery to {city}</span>
                <span>{deliveryFee === 0 ? 'Free' : `Rs. ${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-[#2a1722]">
                <span>Total Order Bill</span>
                <span>Rs. {totalAmount.toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#169b62]">
                <span>Advance Payment Now ({paymentMethod === 'easypaisa' ? 'Easypaisa' : 'Bank Deposit'})</span>
                <span>Rs. {ADVANCE_AMOUNT}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#3f1731]">
                <span>Remaining Balance on Cash on Delivery (COD)</span>
                <span>Rs. {remainingCodAmount.toLocaleString('en-PK')}</span>
              </div>
            </div>

            {/* Recipient & Payment summary */}
            <div className="mt-4 bg-[#f7eef1] p-4 text-xs leading-6 text-[#2a1722] rounded-lg border border-[#3f1731]/10">
              <div>
                <strong>Deliver to:</strong> {form.name}, {form.address}, {city} (WhatsApp/Phone: {form.phone})
              </div>
              <div className="mt-1">
                <strong>Payment Plan:</strong>{' '}
                <span className="text-[#169b62] font-bold">
                  Rs. 500 Advance ({paymentMethod === 'easypaisa' ? `Easypaisa ${EASYPAISA_NUMBER}` : 'Bank Deposit'})
                </span>{' '}
                + <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')} on Cash on Delivery (COD)</strong>
              </div>
              <div className="mt-1 text-[#8b3e67] font-medium">
                📸 Send screenshot (SS) of your <strong>Rs. 500 advance</strong> to WhatsApp <strong>{EASYPAISA_NUMBER}</strong> after placing order.
              </div>
            </div>

            {/* Order Note */}
            <label className="mt-4 grid gap-1.5 text-xs font-medium text-[#2a1722]">
              Order note / Transaction ID (optional)
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="min-h-16 border border-[#3f1731]/15 bg-white p-2.5 font-normal text-sm outline-none"
                placeholder="You can mention your Easypaisa / Bank Transaction ID or sizing notes here"
              />
            </label>

            {/* Mandatory acknowledgement */}
            <label className="mt-4 flex items-start gap-2.5 cursor-pointer text-xs text-[#2a1722] bg-[#f0fdf4] p-3 rounded-lg border border-[#169b62]/30">
              <input
                type="checkbox"
                checked={hasConfirmedPaymentRule}
                onChange={(e) => setHasConfirmedPaymentRule(e.target.checked)}
                className="mt-0.5 accent-[#169b62]"
              />
              <span>
                I understand that I need to pay <strong>Rs. 500 advance</strong> via Easypaisa or Bank Deposit and send the screenshot (SS) to WhatsApp <strong>{EASYPAISA_NUMBER}</strong> to confirm my order, and the remaining <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid on Cash on Delivery (COD).
              </span>
            </label>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setStep('payment')}
                className="flex h-12 items-center gap-1.5 border border-[#3f1731]/30 px-5 text-sm font-medium text-[#2a1722] hover:bg-neutral-100"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                disabled={isSubmitting || !hasConfirmedPaymentRule}
                onClick={handlePlaceOrder}
                className="h-12 flex-1 bg-[#3f1731] font-medium text-white hover:bg-[#2d1025] disabled:opacity-50 transition"
              >
                {isSubmitting ? 'Recording order...' : 'Place Order & Send Rs. 500 SS'}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Complete */}
        {step === 'complete' && placedOrder && (
          <div className="py-6 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#169b62] text-white shadow-md">
              <CheckCircle2 size={32} />
            </div>

            <h3 className="mt-5 font-serif text-3xl sm:text-4xl text-[#2a1722]">
              Order Recorded, {form.name.split(' ')[0] || 'lovely'}!
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#705b66]">
              Your Order ID is{' '}
              <strong className="text-[#3f1731] font-bold bg-[#f7eef1] px-2 py-0.5 rounded">
                {placedOrder.order_number}
              </strong>
              . Status: <strong className="text-amber-700">Awaiting Rs. 500 Advance Screenshot</strong>
            </p>

            {/* Final Step: Send Rs. 500 Screenshot to 03067854880 */}
            <div className="mt-5 rounded-xl border-2 border-[#169b62] bg-[#f0fdf4] p-4 sm:p-5 text-left text-xs leading-relaxed text-[#14532d]">
              <p className="font-bold text-sm text-[#14532d] flex items-center gap-1.5">
                <MessageCircle size={16} /> Final Step Required to Confirm Your Order:
              </p>
              <ol className="mt-2 space-y-1.5 list-decimal list-inside">
                <li>
                  Ensure you have sent <strong>Rs. 500 advance</strong> via <strong>Easypaisa (<span className="font-mono">{EASYPAISA_NUMBER}</span>)</strong> or <strong>Bank Deposit</strong>.
                </li>
                <li>
                  Your remaining balance of{' '}
                  <strong>Rs. {Math.max(0, placedOrder.total_amount - ADVANCE_AMOUNT).toLocaleString('en-PK')}</strong>{' '}
                  (out of total Rs. {placedOrder.total_amount.toLocaleString('en-PK')}) will be collected via <strong>Cash on Delivery (COD)</strong>.
                </li>
                <li>
                  Click the green button below to open WhatsApp (<strong>{EASYPAISA_NUMBER}</strong>) and <strong>send your Rs. 500 payment screenshot (SS)</strong>.
                </li>
                <li>
                  Once our admin verifies your Rs. 500 screenshot and <strong>Accepts</strong> your order in the database, you will receive a message on your WhatsApp that your <strong>order is confirmed</strong>!
                </li>
              </ol>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 py-2 px-3 rounded-sm border border-emerald-200 w-fit mx-auto">
              <ShieldCheck size={15} /> Recorded in database · Send Rs. 500 SS for Admin Approval
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`https://wa.me/${ADMIN_WHATSAPP}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#25D366] px-6 font-semibold text-white hover:bg-[#1EBE5D] transition shadow-sm"
              >
                <MessageCircle size={18} />
                Send Rs. 500 SS on WhatsApp ({EASYPAISA_NUMBER})
              </a>

              <button
                onClick={onClose}
                className="inline-flex h-12 items-center justify-center border border-[#3f1731]/30 px-6 font-medium text-[#2a1722] hover:bg-neutral-100"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
