import { useState } from 'react';
import {
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  Smartphone,
  Tag,
  Trash2,
} from 'lucide-react';
import { PAKISTAN_CITIES } from '../data/marketplaceData';
import type {
  Address,
  CartItem,
  Coupon,
  PaymentMethod,
  Product,
} from '../types/marketplace';
import { formatPkr } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartCheckoutViewProps {
  cart: CartItem[];
  products: Product[];
  addresses: Address[];
  coupons: Coupon[];
  onUpdateQty: (productId: string, color: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string, size: string) => void;
  onAddAddress: (addr: Omit<Address, 'id'>) => Address;
  onPlaceOrder: (payload: {
    address: Address;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    discountPkr: number;
    shippingFeePkr: number;
  }) => void;
  onContinueShopping: () => void;
}

export function CartCheckoutView({
  cart,
  products,
  addresses,
  coupons,
  onUpdateQty,
  onRemoveItem,
  onAddAddress,
  onPlaceOrder,
  onContinueShopping,
}: CartCheckoutViewProps) {
  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || ''
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCity, setNewCity] = useState('Lahore');
  const [newArea, setNewArea] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newPostal, setNewPostal] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState<string>('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [walletMobile, setWalletMobile] = useState('0300-4819204');
  const [bankRef, setBankRef] = useState('Meezan Bank IBFT');

  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is CartItem & { product: Product } => Boolean(entry));

  const subtotalPkr = resolvedItems.reduce(
    (sum, item) => sum + item.product.pricePkr * item.quantity,
    0
  );

  const rawShipping = subtotalPkr === 0 || subtotalPkr >= 3000 ? 0 : 199;
  const couponDiscount = (() => {
    if (!appliedCoupon || subtotalPkr < appliedCoupon.minOrderPkr) return 0;
    if (appliedCoupon.discountType === 'percent') {
      return Math.round((subtotalPkr * appliedCoupon.value) / 100);
    }
    return appliedCoupon.value;
  })();

  const shippingFeePkr =
    appliedCoupon?.code === 'FREESHIP' ? 0 : rawShipping;
  const finalDiscountPkr =
    appliedCoupon?.code === 'FREESHIP' ? 0 : couponDiscount;
  const totalPkr = Math.max(0, subtotalPkr + shippingFeePkr - finalDiscountPkr);

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const match = coupons.find((c) => c.code === code && c.active);
    if (!match) {
      setAppliedCoupon(null);
      setCouponMessage('Invalid or expired coupon code. Try BAZAAR10, PK500, or FREESHIP.');
      return;
    }
    if (subtotalPkr < match.minOrderPkr) {
      setAppliedCoupon(null);
      setCouponMessage(`Minimum order of ${formatPkr(match.minOrderPkr)} required for ${match.code}.`);
      return;
    }
    setAppliedCoupon(match);
    setCouponMessage(`Applied ${match.code}: ${match.description}`);
  };

  if (resolvedItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-zinc-900">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-zinc-500">
          Add electronics, apparel, groceries, or home essentials to proceed to COD or digital checkout.
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-sm font-semibold transition-colors"
        >
          Explore Marketplace
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 pb-6 border-b border-zinc-200/70">
        Shopping Bag &amp; Checkout
      </h1>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Cart Items + Delivery Address + Payment Gateway */}
        <div className="lg:col-span-8 space-y-6">
          {/* Cart Items */}
          <section className="bg-white/90 backdrop-blur-md border border-white rounded-3xl divide-y divide-zinc-100 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
            {resolvedItems.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                className="p-4 sm:p-5 flex items-center gap-4"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                  <ProductVisual
                    imageUrl={item.product.imageUrl}
                    visualType={item.product.visualType}
                    title={item.product.title}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-sm font-semibold text-zinc-900 truncate">
                    {item.product.title}
                  </div>
                  <div className="text-xs text-zinc-500">
                    {item.selectedColor} · {item.selectedSize} · {item.product.sellerName}
                  </div>
                  <div className="text-sm font-bold text-zinc-900 tabular-nums pt-0.5">
                    {formatPkr(item.product.pricePkr * item.quantity)}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3 shrink-0">
                  <div className="inline-flex items-center border border-zinc-200 rounded-xl bg-zinc-50">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQty(item.productId, item.selectedColor, item.selectedSize, -1)
                      }
                      aria-label="Decrease quantity"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-600 hover:text-zinc-900"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQty(item.productId, item.selectedColor, item.selectedSize, 1)
                      }
                      aria-label="Increase quantity"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-600 hover:text-zinc-900"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onRemoveItem(item.productId, item.selectedColor, item.selectedSize)
                    }
                    aria-label="Remove item"
                    className="p-2 text-zinc-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* Delivery Address */}
          <section className="bg-white/90 backdrop-blur-md border border-white rounded-3xl p-5 space-y-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#FF385C]" />
                <h2 className="font-display text-base font-bold text-zinc-900">
                  1. Delivery Address
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewAddress(!showNewAddress)}
                className="text-xs font-semibold text-[#FF385C] hover:underline"
              >
                {showNewAddress ? 'Cancel' : '+ Add New Address'}
              </button>
            </div>

            {showNewAddress ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newName.trim() || !newPhone.trim() || !newStreet.trim()) return;
                  const created = onAddAddress({
                    label: newLabel,
                    recipientName: newName.trim(),
                    phone: newPhone.trim(),
                    city: newCity,
                    area: newArea.trim() || 'Main Sector',
                    streetAddress: newStreet.trim(),
                    postalCode: newPostal.trim() || '54000',
                    isDefault: false,
                  });
                  setSelectedAddressId(created.id);
                  setShowNewAddress(false);
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200"
              >
                <input
                  required
                  placeholder="Recipient Full Name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                />
                <input
                  required
                  placeholder="Mobile (e.g. 0300-1234567)"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                />
                <select
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Area / Phase (e.g. DHA Phase 6)"
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                />
                <input
                  required
                  placeholder="Street / House No."
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  className="sm:col-span-2 text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                />
                <input
                  placeholder="Postal Code (e.g. 54792)"
                  value={newPostal}
                  onChange={(e) => setNewPostal(e.target.value)}
                  className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                />
                <select
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                >
                  <option value="Home">Home</option>
                  <option value="Office">Office</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 min-h-[40px] rounded-xl bg-zinc-900 text-white text-xs font-semibold"
                >
                  Save &amp; Use Address
                </button>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const selected = addr.id === activeAddress?.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`text-left p-4 rounded-2xl border transition-colors ${
                        selected
                          ? 'border-[#FF385C] bg-rose-50/50'
                          : 'border-zinc-200 bg-white hover:bg-zinc-50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-zinc-900">
                        <span>
                          {addr.label} · {addr.recipientName}
                        </span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-[#FF385C]" />}
                      </div>
                      <p className="text-xs text-zinc-600 mt-1">
                        {addr.streetAddress}, {addr.area}, {addr.city} ({addr.postalCode})
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1 font-mono">{addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Payment Methods */}
          <section className="bg-white/90 backdrop-blur-md border border-white rounded-3xl p-5 space-y-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
            <h2 className="font-display text-base font-bold text-zinc-900">
              2. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'Cash on Delivery', icon: Banknote, sub: 'Pay rider in cash' },
                  { id: 'JazzCash', icon: Smartphone, sub: 'Instant mobile wallet' },
                  { id: 'Easypaisa', icon: Smartphone, sub: 'Telenor wallet' },
                  { id: 'Bank Transfer', icon: Building2, sub: 'IBFT / Raast' },
                  { id: 'Card Gateway', icon: CreditCard, sub: 'Visa / Mastercard' },
                ] as const
              ).map((pm) => {
                const Icon = pm.icon;
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-colors ${
                      active
                        ? 'border-[#FF385C] bg-rose-50/60'
                        : 'border-zinc-200 bg-white hover:bg-zinc-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                      <Icon className={`w-4 h-4 ${active ? 'text-[#FF385C]' : 'text-zinc-500'}`} />
                      <span>{pm.id}</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-1">{pm.sub}</div>
                  </button>
                );
              })}
            </div>

            {(paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa') && (
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-700 block mb-1">
                    {paymentMethod} Account Number
                  </label>
                  <input
                    type="tel"
                    value={walletMobile}
                    onChange={(e) => setWalletMobile(e.target.value)}
                    className="w-full text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="text-xs text-zinc-600 flex items-center">
                  An MPIN confirmation prompt will be verified upon placing your order.
                </div>
              </div>
            )}

            {paymentMethod === 'Bank Transfer' && (
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 space-y-1">
                <div className="font-semibold text-zinc-900">Raast / IBFT Escrow Account</div>
                <div>Bank: {bankRef} · IBAN: PK88MEZN0002140109920144</div>
                <input
                  type="text"
                  value={bankRef}
                  onChange={(e) => setBankRef(e.target.value)}
                  placeholder="Your bank name for instant matching"
                  className="mt-2 w-full sm:w-72 text-xs bg-white border border-zinc-200 rounded-lg px-3 py-2"
                />
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary & Coupon */}
        <aside className="lg:col-span-4 bg-white/90 backdrop-blur-md border border-white rounded-3xl p-5 space-y-5 sticky top-20 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
          <h2 className="font-display text-lg font-bold text-zinc-900">Order Summary</h2>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Promo Coupon</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="BAZAAR10 or PK500"
                className="flex-1 text-xs uppercase bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold whitespace-nowrap"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p className="text-[11px] text-zinc-600">{couponMessage}</p>
            )}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-zinc-100 text-xs">
            <div className="flex justify-between text-zinc-600 tabular-nums">
              <span>Items Subtotal ({resolvedItems.reduce((s, i) => s + i.quantity, 0)})</span>
              <span className="font-medium text-zinc-900">{formatPkr(subtotalPkr)}</span>
            </div>
            <div className="flex justify-between text-zinc-600 tabular-nums">
              <span>Shipping Charges</span>
              <span className="font-medium text-zinc-900">
                {shippingFeePkr === 0 ? 'Free' : formatPkr(shippingFeePkr)}
              </span>
            </div>
            {finalDiscountPkr > 0 && (
              <div className="flex justify-between text-[#FF385C] tabular-nums">
                <span>Coupon Discount ({appliedCoupon?.code})</span>
                <span className="font-semibold">-{formatPkr(finalDiscountPkr)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-zinc-900 pt-3 border-t border-zinc-200 tabular-nums">
              <span>Total Payable</span>
              <span>{formatPkr(totalPkr)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!activeAddress}
            onClick={() => {
              if (!activeAddress) return;
              onPlaceOrder({
                address: activeAddress,
                paymentMethod,
                couponCode: appliedCoupon?.code,
                discountPkr: finalDiscountPkr,
                shippingFeePkr,
              });
            }}
            className="w-full min-h-[48px] rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-sm font-semibold transition-colors disabled:opacity-40 shadow-[0_8px_20px_rgba(255,56,92,0.28)]"
          >
            Place Order · {formatPkr(totalPkr)}
          </button>

          <p className="text-[11px] text-zinc-500 text-center">
            Free delivery on orders above Rs. 3,000 · 7-Day Buyer Protection
          </p>
        </aside>
      </div>
    </div>
  );
}
