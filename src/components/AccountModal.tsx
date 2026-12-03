import React, { useState, useEffect } from 'react';
import { X, User, LogIn, UserPlus, LogOut, Package, Check, ShieldCheck } from 'lucide-react';
import { CustomerAccount, Order } from '../types';
import {
  signInWithGoogleCustomer,
  signInWithEmailCustomer,
  registerWithEmailCustomer,
  saveCustomerAccountProfile,
  signOutCustomer,
  formatAuthErrorMessage,
} from '../services/authService';
import { fetchOrdersForUserFromCloud } from '../services/orderService';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerAccount: CustomerAccount | null;
  onAccountUpdated: (account: CustomerAccount | null) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  customerAccount,
  onAccountUpdated,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [signedInTab, setSignedInTab] = useState<'profile' | 'orders'>('profile');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bahawalpur');
  const [address, setAddress] = useState('');

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    city: 'Bahawalpur',
    address: '',
  });
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [isBusy, setIsBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (customerAccount) {
      setProfileForm({
        name: customerAccount.name || '',
        phone: customerAccount.phone || '',
        city: customerAccount.city || 'Bahawalpur',
        address: customerAccount.address || '',
      });
    }
  }, [customerAccount]);

  useEffect(() => {
    if (isOpen && customerAccount && signedInTab === 'orders') {
      setLoadingOrders(true);
      fetchOrdersForUserFromCloud(customerAccount.uid)
        .then((cloudOrders) => {
          let merged = [...cloudOrders];
          try {
            const localOrders: Order[] = JSON.parse(localStorage.getItem('eloria_local_orders') || '[]');
            localOrders.forEach((lo) => {
              if (
                (lo.user_id === customerAccount.uid ||
                  (customerAccount.email && lo.customer_email === customerAccount.email)) &&
                !merged.some((m) => m.order_number === lo.order_number)
              ) {
                merged.push(lo);
              }
            });
          } catch {}
          merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          setMyOrders(merged);
        })
        .catch(() => {})
        .finally(() => setLoadingOrders(false));
    }
  }, [isOpen, customerAccount, signedInTab]);

  if (!isOpen) return null;

  const handleGoogleAuth = async () => {
    setIsBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const account = await signInWithGoogleCustomer();
      onAccountUpdated(account);
      setSuccessMsg(`Welcome, ${account.name}!`);
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const account = await signInWithEmailCustomer(email, password);
      onAccountUpdated(account);
      setSuccessMsg(`Signed in as ${account.name}!`);
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const account = await registerWithEmailCustomer({
        name,
        email,
        password,
        phone,
        city,
        address,
      });
      onAccountUpdated(account);
      setSuccessMsg('Account created successfully!');
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerAccount) return;
    setIsBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await saveCustomerAccountProfile({
        ...customerAccount,
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        city: profileForm.city,
        address: profileForm.address.trim(),
        updated_at: new Date().toISOString(),
      });
      onAccountUpdated(updated);
      setSuccessMsg('Your delivery details have been saved!');
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSignOut = async () => {
    setIsBusy(true);
    try {
      await signOutCustomer();
      onAccountUpdated(null);
      setSuccessMsg(null);
      setErrorMsg(null);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-white">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-lg border border-white/25 bg-[#5c2f4a] p-6 sm:p-8 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#4a2239] border border-white/25 text-white">
              <User size={18} />
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-white">
                {customerAccount ? 'My ELORIA Account' : 'Customer Account'}
              </h2>
              <p className="text-xs text-white/80">
                {customerAccount
                  ? customerAccount.email
                  : 'Sign in or create an account to save delivery info & track orders'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white hover:opacity-80 transition-opacity"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded border border-white/25 bg-rose-800/80 p-3 text-xs text-white">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mt-4 rounded border border-white/25 bg-emerald-700/80 p-3 text-xs text-white flex items-center gap-2">
            <Check size={15} /> {successMsg}
          </div>
        )}

        {/* LOGGED OUT VIEW */}
        {!customerAccount ? (
          <div className="mt-5 space-y-5">
            {/* 1-Click Google Auth */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isBusy}
              className="w-full h-11 rounded bg-[#451d35] border border-white/35 hover:bg-[#38152a] text-white text-sm font-medium flex items-center justify-center gap-2.5 transition disabled:opacity-50"
            >
              <ShieldCheck size={16} />
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center justify-center text-xs text-white/75">
              <span className="border-t border-white/20 w-full" />
              <span className="px-3 bg-[#5c2f4a] shrink-0">or with email</span>
              <span className="border-t border-white/20 w-full" />
            </div>

            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#4d253d] p-1 border border-white/15">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  authMode === 'signin'
                    ? 'bg-[#683854] border border-white/30 text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <LogIn size={14} /> Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  authMode === 'signup'
                    ? 'bg-[#683854] border border-white/30 text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <UserPlus size={14} /> Create Account
              </button>
            </div>

            {authMode === 'signin' ? (
              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <label className="grid gap-1.5 text-xs font-medium text-white">
                  Email Address *
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-medium text-white">
                  Password *
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full h-11 bg-[#451d35] border border-white/30 hover:bg-[#38152a] text-white text-sm font-medium transition disabled:opacity-50"
                >
                  {isBusy ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailSignUp} className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs font-medium text-white">
                    Full Name *
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Fatima Ali"
                      className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                    />
                  </label>

                  <label className="grid gap-1 text-xs font-medium text-white">
                    WhatsApp / Mobile *
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300 1234567"
                      className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                    />
                  </label>
                </div>

                <label className="grid gap-1 text-xs font-medium text-white">
                  Email Address *
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                  />
                </label>

                <label className="grid gap-1 text-xs font-medium text-white">
                  Password (min 6 chars) *
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a password"
                    className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs font-medium text-white">
                    City *
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white outline-none focus:border-white"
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

                  <label className="grid gap-1 text-xs font-medium text-white">
                    Delivery Address *
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, street, area"
                      className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full h-11 bg-[#451d35] border border-white/30 hover:bg-[#38152a] text-white text-sm font-medium transition disabled:opacity-50"
                >
                  {isBusy ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            )}

            <p className="text-center text-xs text-white/80 pt-2 border-t border-white/15">
              Prefer not to register? You can always choose <strong>Guest Checkout</strong> inside your Shopping Bag!
            </p>
          </div>
        ) : (
          /* SIGNED IN VIEW */
          <div className="mt-5 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSignedInTab('profile')}
                  className={`px-4 py-2 rounded text-xs font-semibold transition ${
                    signedInTab === 'profile'
                      ? 'bg-[#451d35] border border-white/35 text-white'
                      : 'bg-[#4d253d] text-white/80 hover:text-white'
                  }`}
                >
                  Saved Details
                </button>
                <button
                  type="button"
                  onClick={() => setSignedInTab('orders')}
                  className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition ${
                    signedInTab === 'orders'
                      ? 'bg-[#451d35] border border-white/35 text-white'
                      : 'bg-[#4d253d] text-white/80 hover:text-white'
                  }`}
                >
                  <Package size={14} /> My Orders
                </button>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-rose-800/80 px-3 py-2 text-xs font-medium text-white hover:bg-rose-800 transition"
              >
                <LogOut size={13} /> Sign Out
              </button>
            </div>

            {signedInTab === 'profile' ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <label className="grid gap-1 text-xs font-medium text-white">
                  Full Name *
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white outline-none focus:border-white"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs font-medium text-white">
                    WhatsApp / Mobile Number
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="0300 1234567"
                      className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                    />
                  </label>

                  <label className="grid gap-1 text-xs font-medium text-white">
                    Default City
                    <select
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      className="h-11 border border-white/25 bg-[#4d253d] px-3 text-sm text-white outline-none focus:border-white"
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
                </div>

                <label className="grid gap-1 text-xs font-medium text-white">
                  Default Delivery Address
                  <textarea
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    placeholder="House, street, area and nearby landmark"
                    className="min-h-20 border border-white/25 bg-[#4d253d] p-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full h-11 bg-[#451d35] border border-white/30 hover:bg-[#38152a] text-white text-sm font-medium transition disabled:opacity-50"
                >
                  {isBusy ? 'Saving...' : 'Save Delivery Details'}
                </button>
              </form>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {loadingOrders ? (
                  <p className="py-8 text-center text-xs text-white/80">Loading your orders...</p>
                ) : myOrders.length === 0 ? (
                  <div className="py-10 text-center text-xs text-white/80 border border-white/15 rounded-lg bg-[#4d253d]">
                    You have not placed any orders with this account yet.
                  </div>
                ) : (
                  myOrders.map((ord) => {
                    const halfAdv = Math.round((Number(ord.total_amount) || 0) / 2);
                    return (
                      <div
                        key={ord.id}
                        className="rounded-lg border border-white/20 bg-[#4d253d] p-4 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-sm text-white">
                            {ord.order_number}
                          </span>
                          <span className="rounded-full bg-[#451d35] border border-white/25 px-2.5 py-0.5 text-[0.7rem] font-semibold text-white">
                            {ord.status}
                          </span>
                        </div>
                        <div className="text-white/85">
                          {ord.items?.map((it) => `${it.product.name} (${it.size} × ${it.quantity})`).join(', ')}
                        </div>
                        <div className="flex justify-between pt-2 border-t border-white/15 font-medium text-white">
                          <span>Total: Rs. {ord.total_amount.toLocaleString('en-PK')}</span>
                          <span>Half Advance: Rs. {halfAdv.toLocaleString('en-PK')}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
