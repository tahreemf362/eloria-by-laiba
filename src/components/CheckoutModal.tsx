import React, { useState, useEffect } from 'react';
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
  UserCheck,
  User,
} from 'lucide-react';
import { CartItem, Order, CustomerAccount } from '../types';
import { saveOrderToCloud } from '../services/orderService';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderCompleted: () => void;
  customerAccount: CustomerAccount | null;
  onOpenAccount: () => void;
}

type CheckoutStep = 'delivery' | 'payment' | 'review' | 'complete';

const EASYPAISA_NUMBER = '03067854880';
const ADMIN_WHATSAPP = '923067854880';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onOrderCompleted,
  customerAccount,
  onOpenAccount,
}) => {
  const [step, setStep] = useState<CheckoutStep>('delivery');
  const [checkoutAs, setCheckoutAs] = useState<'guest' | 'account'>('guest');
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

  // Auto-fill from signed-in CustomerAccount when available
  useEffect(() => {
    if (customerAccount) {
      setCheckoutAs('account');
      setForm((prev) => ({
        ...prev,
        name: prev.name || customerAccount.name || '',
        phone: prev.phone || customerAccount.phone || '',
        email: prev.email || customerAccount.email || '',
        address: prev.address || customerAccount.address || '',
      }));
      if (customerAccount.city) {
        setCity(customerAccount.city);
      }
    } else {
      setCheckoutAs('guest');
    }
  }, [customerAccount, isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = subtotal >= 10000 ? 0 : 250;
  const totalAmount = subtotal + deliveryFee;
  const advanceAmount = Math.round(totalAmount / 2);
  const remainingCodAmount = Math.max(0, totalAmount - advanceAmount);

  const paymentMethodLabel =
    paymentMethod === 'easypaisa'
      ? `Half Payment Advance (Rs. ${advanceAmount.toLocaleString('en-PK')}) via Easypaisa (${EASYPAISA_NUMBER}) + Rest COD`
      : `Half Payment Advance (Rs. ${advanceAmount.toLocaleString('en-PK')}) via Bank Deposit + Rest COD`;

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
      user_id: customerAccount?.uid || undefined,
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
          savedOrder = {
            ...data.order,
            ...(customerAccount?.uid ? { user_id: customerAccount.uid } : {}),
          };
        }
      } catch (e) {
        console.warn('Backend API unavailable, using local persistence', e);
      }

      if (!savedOrder) {
        savedOrder = {
          id: 'ord_loc_' + Date.now().toString(36),
          order_number: 'EL-' + Math.floor(100000 + Math.random() * 900000),
          user_id: customerAccount?.uid,
          customer_id: customerAccount?.uid || 'cust_loc_' + Date.now().toString(36),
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

  // WhatsApp message to Admin (03067854880) with order details + half payment advance & remaining COD
  const finalItems = placedOrder?.items?.length ? placedOrder.items : items;
  const finalTotalAmount = placedOrder ? placedOrder.total_amount : totalAmount;
  const finalAdvanceAmount = Math.round(finalTotalAmount / 2);
  const finalRemainingCod = Math.max(0, finalTotalAmount - finalAdvanceAmount);

  const waText = encodeURIComponent(
    `Assalam-o-Alaikum ELORIA by Laiba,\n\nI have placed Order *${placedOrder?.order_number || ''}*.\n\n*Order Items:*\n${finalItems
      .map((i) => `• ${i.product.name} (Size: ${i.size}) x${i.quantity} — Rs. ${(i.product.price * i.quantity).toLocaleString('en-PK')}`)
      .join('\n')}\n\n*Total Order Amount:* Rs. ${finalTotalAmount.toLocaleString('en-PK')}\n*Half Payment Advance Paid (${paymentMethod === 'easypaisa' ? 'Easypaisa' : 'Bank Deposit'}):* Rs. ${finalAdvanceAmount.toLocaleString('en-PK')}\n*Remaining Half on COD:* Rs. ${finalRemainingCod.toLocaleString('en-PK')}\n\n*Customer Name:* ${form.name}\n*Phone:* ${form.phone}\n*City:* ${city}\n*Delivery Address:* ${form.address}\n\n📸 *I am attaching my half payment advance screenshot (SS) below to confirm my order.*`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-white">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={step === 'complete' ? onClose : undefined}
      />
      <div className="relative z-10 w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-lg border border-white/25 bg-[#5c2f4a] p-6 sm:p-8 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/15">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-white">
              {step === 'complete' ? 'Send Half Payment Advance Screenshot' : 'Checkout'}
            </h2>
            {step !== 'complete' && (
              <p className="text-sm text-white/85 mt-0.5">
                Half payment advance is must via Easypaisa or Bank Deposit &amp; remaining half on Cash on Delivery (COD).
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white hover:opacity-80 transition-opacity"
          >
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar (if not complete) */}
        {step !== 'complete' && (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs font-medium text-white/85">
              <span>
                {step === 'delivery'
                  ? '1. Delivery Details'
                  : step === 'payment'
                  ? '2. Half Payment Advance & COD'
                  : '3. Review & Submit'}
              </span>
              <span>
                {step === 'delivery' ? '1' : step === 'payment' ? '2' : '3'} of 3
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-300"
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
          <div className="mt-4 p-3 bg-rose-800/80 text-white text-xs border border-white/25 rounded">
            {errorMsg}
          </div>
        )}

        {/* Step 1: Delivery (with Guest Checkout OR Account Sign In / Create Account) */}
        {step === 'delivery' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep('payment');
            }}
            className="mt-6 grid gap-4"
          >
            {/* Account vs Guest Choice Banner */}
            {customerAccount ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-white/25 bg-[#4d253d] p-3.5 text-xs">
                <div className="flex items-center gap-2.5">
                  <UserCheck size={18} className="text-white shrink-0" />
                  <div>
                    <strong className="block text-white">
                      Signed in as {customerAccount.name}
                    </strong>
                    <span className="text-white/80">{customerAccount.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="rounded border border-white/25 bg-[#5c2f4a] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#38152a]"
                >
                  Account
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-white/25 bg-[#4d253d] p-3.5 space-y-2.5">
                <p className="text-xs font-semibold text-white">
                  Choose how you want to check out:
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutAs('guest')}
                    className={`rounded-lg border p-2.5 text-left text-xs transition ${
                      checkoutAs === 'guest'
                        ? 'border-white bg-[#683854] text-white'
                        : 'border-white/20 bg-[#5c2f4a]/60 text-white/85 hover:border-white/50'
                    }`}
                  >
                    <strong className="block text-white">Guest Checkout</strong>
                    <span className="text-[0.7rem] text-white/80">Order quickly without registering</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAccount}
                    className="rounded-lg border border-white/25 bg-[#451d35] p-2.5 text-left text-xs text-white hover:bg-[#38152a] transition flex items-center gap-2"
                  >
                    <User size={16} className="shrink-0" />
                    <div>
                      <strong className="block text-white">Sign In / Create Account</strong>
                      <span className="text-[0.7rem] text-white/80">Save address &amp; track orders</span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium text-white">
                Full name *
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-12 border border-white/25 bg-[#4d253d] px-3 font-normal text-white placeholder:text-white/60 outline-none focus:border-white"
                  placeholder="e.g. Fatima Ali"
                />
              </label>

              <label className="grid gap-1.5 text-sm font-medium text-white">
                WhatsApp / Mobile number *
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-12 border border-white/25 bg-[#4d253d] px-3 font-normal text-white placeholder:text-white/60 outline-none focus:border-white"
                  placeholder="0300 1234567"
                />
              </label>
            </div>

            <label className="grid gap-1.5 text-sm font-medium text-white">
              Email (optional)
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-12 border border-white/25 bg-[#4d253d] px-3 font-normal text-white placeholder:text-white/60 outline-none focus:border-white"
                placeholder="your.email@example.com"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-medium text-white">
              City *
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-12 border border-white/25 bg-[#4d253d] px-3 font-normal text-white outline-none focus:border-white"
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

            <label className="grid gap-1.5 text-sm font-medium text-white">
              Complete delivery address *
              <textarea
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="min-h-24 border border-white/25 bg-[#4d253d] p-3 font-normal text-white placeholder:text-white/60 outline-none focus:border-white"
                placeholder="House, street, area and a nearby landmark"
              />
            </label>

            <button
              type="submit"
              className="mt-3 flex h-12 items-center justify-center gap-2 rounded-none bg-[#451d35] border border-white/30 font-medium text-white transition hover:bg-[#38152a]"
            >
              Continue to Payment <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* Step 2: Payment (Half Payment Advance via Easypaisa or Bank Deposit + Remaining Half on COD) */}
        {step === 'payment' && (
          <div className="mt-6 space-y-5">
            {/* Advance + COD Summary Banner */}
            <div className="flex items-start gap-3 rounded-lg border border-white/25 bg-[#4d253d] p-3.5 text-xs text-white">
              <AlertCircle size={18} className="text-white shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="font-semibold block text-white text-sm">
                  Half Payment Advance Must · Remaining Half on Cash on Delivery (COD)
                </strong>
                <p className="text-white/90">
                  Half payment advance is must (<strong>Rs. {advanceAmount.toLocaleString('en-PK')}</strong> out of Rs. {totalAmount.toLocaleString('en-PK')}) now via <strong>Easypaisa</strong> or <strong>Bank Deposit</strong> and send the screenshot (SS) on WhatsApp (<strong>{EASYPAISA_NUMBER}</strong>). The remaining half of{' '}
                  <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid on <strong>Cash on Delivery (COD)</strong> when your parcel arrives!
                </p>
              </div>
            </div>

            {/* Payment Method Selector: Easypaisa OR Bank Deposit */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div
                onClick={() => setPaymentMethod('easypaisa')}
                className={`cursor-pointer rounded-xl border-2 p-4 transition text-white ${
                  paymentMethod === 'easypaisa'
                    ? 'border-white bg-[#4d253d]'
                    : 'border-white/25 bg-[#683854]/60 hover:border-white/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#169b62] text-white">
                      <Smartphone size={18} />
                    </div>
                    <div>
                      <strong className="block text-sm font-bold text-white">
                        Easypaisa (Half Advance)
                      </strong>
                      <span className="text-[0.7rem] text-white/85">
                        Rs. {advanceAmount.toLocaleString('en-PK')} now · + Rs. {remainingCodAmount.toLocaleString('en-PK')} COD
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'easypaisa'}
                    onChange={() => setPaymentMethod('easypaisa')}
                    className="h-4 w-4 accent-white"
                  />
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('bank')}
                className={`cursor-pointer rounded-xl border-2 p-4 transition text-white ${
                  paymentMethod === 'bank'
                    ? 'border-white bg-[#4d253d]'
                    : 'border-white/25 bg-[#683854]/60 hover:border-white/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-[#451d35] border border-white/25 text-white">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <strong className="block text-sm font-bold text-white">
                        Bank Deposit (Half Advance)
                      </strong>
                      <span className="text-[0.7rem] text-white/85">
                        Rs. {advanceAmount.toLocaleString('en-PK')} now · + Rs. {remainingCodAmount.toLocaleString('en-PK')} COD
                      </span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'bank'}
                    onChange={() => setPaymentMethod('bank')}
                    className="h-4 w-4 accent-white"
                  />
                </div>
              </div>
            </div>

            {/* Selected Method Details Card */}
            {paymentMethod === 'easypaisa' ? (
              <div
                onClick={handleOpenEasypaisa}
                className="group cursor-pointer rounded-xl border-2 border-white/40 bg-[#4d253d] p-5 shadow-sm transition hover:border-white text-white"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-[#169b62] px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-white">
                      Easypaisa Half Advance Payment
                    </span>
                    <h3 className="mt-1 font-serif text-lg font-bold text-white">
                      Send Half Payment Advance via Easypaisa
                    </h3>
                    <p className="text-xs text-white/85">
                      Click below to copy number &amp; open Easypaisa app
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 rounded-lg border border-white/25 bg-[#5c2f4a] p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="text-[0.7rem] uppercase tracking-wider text-white/80 block font-semibold">
                      Easypaisa Account &amp; WhatsApp Number
                    </span>
                    <span className="font-mono text-xl font-bold text-white tracking-wide">
                      {EASYPAISA_NUMBER}
                    </span>
                    <span className="block text-xs text-white/90 font-medium mt-0.5">
                      Half Advance to Send Now: <strong>Rs. {advanceAmount.toLocaleString('en-PK')}</strong> (Remaining Rs. {remainingCodAmount.toLocaleString('en-PK')} on COD)
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopyEasypaisa}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-[#451d35] px-3 py-2 text-xs font-semibold text-white hover:bg-[#38152a] transition"
                    >
                      {copiedNumber ? (
                        <>
                          <Check size={14} className="text-white" /> Copied!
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
                      <span>Pay Rs. {advanceAmount.toLocaleString('en-PK')} on Easypaisa</span>
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>

                {easypaisaClicked && (
                  <p className="mt-2.5 text-xs font-medium text-white flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> Number <strong>{EASYPAISA_NUMBER}</strong> copied! Send half payment advance (Rs. {advanceAmount.toLocaleString('en-PK')}) in your Easypaisa app and take a screenshot.
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border-2 border-white/40 bg-[#4d253d] p-5 shadow-sm text-white">
                <span className="inline-block rounded-full bg-[#451d35] border border-white/30 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-white">
                  Bank Deposit Half Advance Payment
                </span>
                <h3 className="mt-1.5 font-serif text-lg font-bold text-white">
                  Send Half Payment Advance via Bank Deposit
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-white/90">
                  Transfer half payment advance (<strong>Rs. {advanceAmount.toLocaleString('en-PK')}</strong>) via Bank Deposit or Easypaisa (<strong>{EASYPAISA_NUMBER}</strong>) and take a screenshot (SS). If you need bank account details, message us on WhatsApp at{' '}
                  <strong className="font-mono">{EASYPAISA_NUMBER}</strong> after placing your order. The remaining{' '}
                  <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid on Cash on Delivery (COD).
                </p>
              </div>
            )}

            {/* Clear Step-by-Step Instructions for Customer */}
            <div className="rounded-xl border border-white/20 bg-[#4d253d] p-4 sm:p-5 text-xs leading-relaxed text-white">
              <h4 className="font-serif text-base font-bold text-white mb-2.5">
                Customer Payment &amp; Confirmation Instructions:
              </h4>
              <ol className="space-y-2 list-decimal list-inside text-white/90">
                <li>
                  <strong>Half payment advance is must</strong> — pay <strong>Rs. {advanceAmount.toLocaleString('en-PK')}</strong> (50% of your total) via <strong>Easypaisa ({EASYPAISA_NUMBER})</strong> or <strong>Bank Deposit</strong>.
                </li>
                <li>
                  The remaining half of <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid via <strong>Cash on Delivery (COD)</strong> when your order is delivered to your address.
                </li>
                <li>
                  Take a <strong>screenshot (SS) of your half payment advance</strong> and send it to our WhatsApp: <strong className="font-mono underline">{EASYPAISA_NUMBER}</strong>.
                </li>
                <li>
                  Your order will be confirmed once you send the <strong>half payment advance screenshot</strong> and our admin <strong>accepts your order in the database</strong> — you will then receive an official <strong>Order Confirmed</strong> message on your WhatsApp!
                </li>
              </ol>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setStep('delivery')}
                className="flex h-12 items-center gap-1.5 border border-white/30 bg-[#4d253d] px-5 text-sm font-medium text-white hover:bg-[#38152a]"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                onClick={() => setStep('review')}
                className="flex h-12 flex-1 items-center justify-center gap-2 bg-[#451d35] border border-white/30 text-sm font-medium text-white hover:bg-[#38152a]"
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
            <div className="grid gap-3 border-y border-white/15 py-4 max-h-48 overflow-y-auto">
              {items.map((it, idx) => (
                <div
                  key={`${it.product.id}-${it.size}-${idx}`}
                  className="flex justify-between text-sm text-white"
                >
                  <span>
                    {it.product.name} · {it.size} × {it.quantity}
                  </span>
                  <strong>
                    Rs. {(it.product.price * it.quantity).toLocaleString('en-PK')}
                  </strong>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="grid gap-2 py-4 text-sm border-b border-white/15 text-white">
              <div className="flex justify-between text-white/85">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-white/85">
                <span>Delivery to {city}</span>
                <span>{deliveryFee === 0 ? 'Free' : `Rs. ${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-white">
                <span>Total Order Bill</span>
                <span>Rs. {totalAmount.toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-white">
                <span>Half Payment Advance Now ({paymentMethod === 'easypaisa' ? 'Easypaisa' : 'Bank Deposit'})</span>
                <span>Rs. {advanceAmount.toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-white/90">
                <span>Remaining Half on Cash on Delivery (COD)</span>
                <span>Rs. {remainingCodAmount.toLocaleString('en-PK')}</span>
              </div>
            </div>

            {/* Recipient & Payment summary */}
            <div className="mt-4 bg-[#4d253d] p-4 text-xs leading-6 text-white rounded-lg border border-white/20">
              <div>
                <strong>Deliver to:</strong> {form.name}, {form.address}, {city} (WhatsApp/Phone: {form.phone})
              </div>
              <div className="mt-1">
                <strong>Payment Plan:</strong>{' '}
                <span className="font-bold">
                  Half Payment Advance Rs. {advanceAmount.toLocaleString('en-PK')} ({paymentMethod === 'easypaisa' ? `Easypaisa ${EASYPAISA_NUMBER}` : 'Bank Deposit'})
                </span>{' '}
                + <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')} on Cash on Delivery (COD)</strong>
              </div>
              <div className="mt-1 font-medium text-white/95">
                📸 Send screenshot (SS) of your <strong>half payment advance</strong> to WhatsApp <strong>{EASYPAISA_NUMBER}</strong> after placing order.
              </div>
            </div>

            {/* Order Note */}
            <label className="mt-4 grid gap-1.5 text-xs font-medium text-white">
              Order note / Transaction ID (optional)
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="min-h-16 border border-white/25 bg-[#4d253d] p-2.5 font-normal text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                placeholder="You can mention your Easypaisa / Bank Transaction ID or sizing notes here"
              />
            </label>

            {/* Mandatory acknowledgement */}
            <label className="mt-4 flex items-start gap-2.5 cursor-pointer text-xs text-white bg-[#4d253d] p-3 rounded-lg border border-white/25">
              <input
                type="checkbox"
                checked={hasConfirmedPaymentRule}
                onChange={(e) => setHasConfirmedPaymentRule(e.target.checked)}
                className="mt-0.5 accent-white"
              />
              <span>
                I understand that <strong>half payment advance (Rs. {advanceAmount.toLocaleString('en-PK')}) is must</strong> via Easypaisa or Bank Deposit and I will send the screenshot (SS) to WhatsApp <strong>{EASYPAISA_NUMBER}</strong> to confirm my order, and the remaining <strong>Rs. {remainingCodAmount.toLocaleString('en-PK')}</strong> will be paid on Cash on Delivery (COD).
              </span>
            </label>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setStep('payment')}
                className="flex h-12 items-center gap-1.5 border border-white/30 bg-[#4d253d] px-5 text-sm font-medium text-white hover:bg-[#38152a]"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                disabled={isSubmitting || !hasConfirmedPaymentRule}
                onClick={handlePlaceOrder}
                className="h-12 flex-1 bg-[#451d35] border border-white/30 font-medium text-white hover:bg-[#38152a] disabled:opacity-50 transition"
              >
                {isSubmitting ? 'Recording order...' : 'Place Order & Send Half Payment SS'}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Complete */}
        {step === 'complete' && placedOrder && (
          <div className="py-6 text-center text-white">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#169b62] text-white shadow-md">
              <CheckCircle2 size={32} />
            </div>

            <h3 className="mt-5 font-serif text-3xl sm:text-4xl font-semibold text-white">
              Order Recorded, {form.name.split(' ')[0] || 'lovely'}!
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/90">
              Your Order ID is{' '}
              <strong className="text-white font-bold bg-[#4d253d] border border-white/25 px-2 py-0.5 rounded">
                {placedOrder.order_number}
              </strong>
              . Status: <strong className="text-white">Awaiting Half Payment Advance Screenshot</strong>
            </p>

            {/* Final Step: Send Half Payment Screenshot to 03067854880 */}
            <div className="mt-5 rounded-xl border-2 border-white/35 bg-[#4d253d] p-4 sm:p-5 text-left text-xs leading-relaxed text-white">
              <p className="font-bold text-sm text-white flex items-center gap-1.5">
                <MessageCircle size={16} /> Final Step Required to Confirm Your Order:
              </p>
              <ol className="mt-2 space-y-1.5 list-decimal list-inside text-white/90">
                <li>
                  Ensure you have sent <strong>half payment advance (Rs. {finalAdvanceAmount.toLocaleString('en-PK')})</strong> via <strong>Easypaisa (<span className="font-mono">{EASYPAISA_NUMBER}</span>)</strong> or <strong>Bank Deposit</strong>.
                </li>
                <li>
                  Your remaining half balance of{' '}
                  <strong>Rs. {finalRemainingCod.toLocaleString('en-PK')}</strong>{' '}
                  (out of total Rs. {finalTotalAmount.toLocaleString('en-PK')}) will be collected via <strong>Cash on Delivery (COD)</strong>.
                </li>
                <li>
                  Click the green button below to open WhatsApp (<strong>{EASYPAISA_NUMBER}</strong>) and <strong>send your half payment screenshot (SS)</strong>.
                </li>
                <li>
                  Once our admin verifies your half payment screenshot and <strong>Accepts</strong> your order in the database, you will receive a message on your WhatsApp that your <strong>order is confirmed</strong>!
                </li>
              </ol>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-white bg-[#4d253d] py-2 px-3 rounded-sm border border-white/25 w-fit mx-auto">
              <ShieldCheck size={15} /> Recorded in database · Send Half Payment SS for Admin Approval
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`https://wa.me/${ADMIN_WHATSAPP}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#25D366] px-6 font-semibold text-white hover:bg-[#1EBE5D] transition shadow-sm"
              >
                <MessageCircle size={18} />
                Send Half Payment SS on WhatsApp ({EASYPAISA_NUMBER})
              </a>

              <button
                onClick={onClose}
                className="inline-flex h-12 items-center justify-center border border-white/30 bg-[#4d253d] px-6 font-medium text-white hover:bg-[#38152a]"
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
