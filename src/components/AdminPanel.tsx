import { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Layers,
  Package,
  ShieldAlert,
  Store,
  Tag,
  Users,
  XCircle,
} from 'lucide-react';
import type {
  CategoryInfo,
  Coupon,
  CustomerAccount,
  Order,
  Product,
  SellerStore,
  SupportTicket,
  WithdrawalRequest,
} from '../types/marketplace';
import { formatPkr } from '../utils/format';

type AdminTab =
  | 'overview'
  | 'sellers'
  | 'products'
  | 'orders'
  | 'customers'
  | 'commissions'
  | 'finance'
  | 'tickets';

interface AdminPanelProps {
  sellers: SellerStore[];
  products: Product[];
  orders: Order[];
  customers: CustomerAccount[];
  categories: CategoryInfo[];
  coupons: Coupon[];
  withdrawals: WithdrawalRequest[];
  tickets: SupportTicket[];
  onVerifySeller: (sellerId: string, status: SellerStore['verificationStatus']) => void;
  onApproveProduct: (productId: string, status: Product['approvalStatus']) => void;
  onToggleCustomerStatus: (customerId: string) => void;
  onUpdateCategoryCommission: (categoryId: string, pct: number) => void;
  onProcessWithdrawal: (id: string, status: WithdrawalRequest['status']) => void;
  onApproveRefund: (orderId: string) => void;
  onClearFraudFlag: (orderId: string) => void;
  onCreateCoupon: (coupon: Coupon) => void;
  onToggleCoupon: (code: string) => void;
  onUpdateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
}

export function AdminPanel({
  sellers,
  products,
  orders,
  customers,
  categories,
  coupons,
  withdrawals,
  tickets,
  onVerifySeller,
  onApproveProduct,
  onToggleCustomerStatus,
  onUpdateCategoryCommission,
  onProcessWithdrawal,
  onApproveRefund,
  onClearFraudFlag,
  onCreateCoupon,
  onToggleCoupon,
  onUpdateTicketStatus,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState('15');

  const totalGmv = orders.reduce((s, o) => s + o.totalPkr, 0);
  const commissionRevenue = Math.round(totalGmv * 0.085);
  const subscriptionRevenue = sellers.reduce(
    (s, sel) =>
      s + (sel.subscriptionTier === 'Mall Partner' ? 12000 : sel.subscriptionTier === 'Growth' ? 4500 : 0),
    0
  );
  const sponsoredRevenue = products.filter((p) => p.isSponsored).length * 18500;
  const pendingSellers = sellers.filter((s) => s.verificationStatus === 'Pending').length;
  const pendingProducts = products.filter((p) => p.approvalStatus === 'Pending').length;
  const flaggedOrders = orders.filter((o) => o.fraudRiskScore === 'Review');

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof BarChart3 }> = [
    { id: 'overview', label: 'Analytics & Revenue', icon: BarChart3 },
    { id: 'sellers', label: `Seller Verification (${pendingSellers})`, icon: Store },
    { id: 'products', label: `Product Approvals (${pendingProducts})`, icon: Package },
    { id: 'orders', label: 'Orders & Fraud Control', icon: ShieldAlert },
    { id: 'customers', label: 'Customer Management', icon: Users },
    { id: 'commissions', label: 'Categories & Commissions', icon: Layers },
    { id: 'finance', label: 'Withdrawals, Refunds & Promos', icon: CreditCard },
    { id: 'tickets', label: 'Complaints & Support', icon: AlertTriangle },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="bg-zinc-900 text-white rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_14px_32px_-12px_rgba(15,23,42,0.28)]">
        <div>
          <span className="text-xs text-zinc-400">Marketplace Governance Console</span>
          <h1 className="font-display text-xl sm:text-2xl font-bold mt-0.5">
            BazaarPK Admin Control
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums">
          <div>
            <span className="text-zinc-400 block">Marketplace GMV</span>
            <span className="font-bold text-base">{formatPkr(totalGmv)}</span>
          </div>
          <div>
            <span className="text-zinc-400 block">Pending Verifications</span>
            <span className="font-bold text-base text-[#FF385C]">
              {pendingSellers + pendingProducts}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-2.5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full min-h-[42px] px-3 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                  active ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-rose-50/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#FF385C]' : 'text-zinc-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Commission Revenue</span>
                  <div className="font-display text-xl font-bold text-zinc-900 tabular-nums mt-1">
                    {formatPkr(commissionRevenue)}
                  </div>
                </div>
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Seller Subscriptions</span>
                  <div className="font-display text-xl font-bold text-zinc-900 tabular-nums mt-1">
                    {formatPkr(subscriptionRevenue)}
                  </div>
                </div>
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Sponsored Ads</span>
                  <div className="font-display text-xl font-bold text-zinc-900 tabular-nums mt-1">
                    {formatPkr(sponsoredRevenue)}
                  </div>
                </div>
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Fraud Review Flags</span>
                  <div className="font-display text-xl font-bold text-amber-700 tabular-nums mt-1">
                    {flaggedOrders.length}
                  </div>
                </div>
              </div>

              <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-5 space-y-3">
                <h2 className="font-display text-base font-bold text-zinc-900">
                  Platform Revenue Streams
                </h2>
                <div className="space-y-3 text-xs">
                  {[
                    { label: 'Category Sales Commissions (4%–14%)', amount: commissionRevenue },
                    { label: 'Sponsored Listings & Featured Stores', amount: sponsoredRevenue },
                    { label: 'Seller Growth & Mall Subscriptions', amount: subscriptionRevenue },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between font-medium text-zinc-800 tabular-nums">
                        <span>{row.label}</span>
                        <span className="font-bold">{formatPkr(row.amount)}</span>
                      </div>
                      <div className="h-2 bg-rose-50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#FF385C] rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(12, Math.round((row.amount / (commissionRevenue + 1)) * 75))
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'sellers' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Seller KYC &amp; Store Verification ({sellers.length})
              </h2>
              <div className="space-y-3">
                {sellers.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-zinc-900">
                        {s.name} · <span className="text-zinc-500">{s.city}</span>
                      </div>
                      <div className="text-zinc-500 mt-0.5">
                        Owner: {s.ownerName} · {s.ntnNumber} · Plan: {s.subscriptionTier}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold px-2.5 py-1 rounded-full ${
                          s.verificationStatus === 'Verified'
                            ? 'bg-rose-50 text-[#FF385C]'
                            : s.verificationStatus === 'Pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {s.verificationStatus}
                      </span>
                      {s.verificationStatus !== 'Verified' && (
                        <button
                          type="button"
                          onClick={() => onVerifySeller(s.id, 'Verified')}
                          className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white font-semibold"
                        >
                          Approve
                        </button>
                      )}
                      {s.verificationStatus !== 'Suspended' && (
                        <button
                          type="button"
                          onClick={() => onVerifySeller(s.id, 'Suspended')}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 font-semibold"
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Product Quality &amp; Listing Approvals
              </h2>
              <div className="space-y-3">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-zinc-900 truncate">{p.title}</div>
                      <div className="text-zinc-500 tabular-nums">
                        {p.sellerName} · {p.category} · {formatPkr(p.pricePkr)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-semibold ${
                          p.approvalStatus === 'Approved'
                            ? 'text-[#FF385C]'
                            : p.approvalStatus === 'Pending'
                            ? 'text-amber-700'
                            : 'text-red-700'
                        }`}
                      >
                        {p.approvalStatus}
                      </span>
                      <button
                        type="button"
                        onClick={() => onApproveProduct(p.id, 'Approved')}
                        aria-label={`Approve ${p.title}`}
                        className="p-1.5 rounded-lg border border-zinc-200 text-[#FF385C] hover:bg-rose-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onApproveProduct(p.id, 'Flagged')}
                        aria-label={`Flag ${p.title}`}
                        className="p-1.5 rounded-lg border border-zinc-200 text-red-700 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Order Monitoring &amp; COD Fraud Detection
              </h2>
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-4 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-mono font-bold text-zinc-900">
                        #{o.id} · {o.customerName} ({o.shippingAddress.city})
                      </div>
                      <div className="text-zinc-500 mt-0.5 tabular-nums">
                        {formatPkr(o.totalPkr)} · {o.paymentMethod} · {o.status}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {o.fraudRiskScore === 'Review' ? (
                        <>
                          <span className="text-red-700 font-semibold">
                            High-Value COD Review
                          </span>
                          <button
                            type="button"
                            onClick={() => onClearFraudFlag(o.id)}
                            className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white font-semibold"
                          >
                            Verify &amp; Clear
                          </button>
                        </>
                      ) : (
                        <span className="text-[#FF385C] font-semibold">Risk: Low</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'customers' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Registered Customers ({customers.length})
              </h2>
              <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl">
                {customers.map((c) => (
                  <div key={c.id} className="p-4 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-zinc-900">
                        {c.name} · {c.city}
                      </div>
                      <div className="text-zinc-500 tabular-nums">
                        {c.email} · Wallet {formatPkr(c.walletBalancePkr)} · {c.rewardPoints} pts
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleCustomerStatus(c.id)}
                      className={`px-3 py-1.5 rounded-lg font-semibold ${
                        c.status === 'Active'
                          ? 'border border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {c.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'commissions' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                {categories.length} Categories &amp; Seller Commission Rates
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-xl border border-zinc-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-zinc-900">{cat.name}</div>
                      <div className="text-zinc-500">{cat.subcategories.slice(0, 2).join(', ')}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={cat.commissionPct}
                        onChange={(e) =>
                          onUpdateCategoryCommission(cat.id, Number(e.target.value) || 5)
                        }
                        className="w-14 text-right font-mono font-bold border border-zinc-200 rounded-lg px-2 py-1 tabular-nums"
                      />
                      <span className="text-zinc-500">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'finance' && (
            <div className="space-y-6">
              <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-zinc-900">
                  Seller Payout Requests
                </h2>
                <div className="space-y-2.5">
                  {withdrawals.map((w) => (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-xl border border-zinc-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-zinc-900">
                          {w.sellerName} · {w.method} ({w.accountNumber})
                        </div>
                        <div className="text-zinc-500 tabular-nums">
                          {formatPkr(w.amountPkr)} · Requested {w.requestedAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#FF385C]">{w.status}</span>
                        {w.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => onProcessWithdrawal(w.id, 'Paid')}
                            className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white font-semibold"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-zinc-900">Refund Queue</h2>
                {orders.filter((o) => o.refundStatus === 'Requested').length === 0 ? (
                  <p className="text-xs text-zinc-500">No pending customer refund requests.</p>
                ) : (
                  orders
                    .filter((o) => o.refundStatus === 'Requested')
                    .map((o) => (
                      <div
                        key={o.id}
                        className="p-3.5 rounded-xl border border-zinc-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-mono font-bold">
                            #{o.id} · {formatPkr(o.totalPkr)}
                          </div>
                          <div className="text-zinc-500">{o.refundReason}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onApproveRefund(o.id)}
                          className="px-3.5 py-1.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white font-semibold"
                        >
                          Approve Refund
                        </button>
                      </div>
                    ))
                )}
              </div>

              <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#FF385C]" />
                  <h2 className="font-display text-lg font-bold text-zinc-900">
                    Marketplace Coupons
                  </h2>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCouponCode.trim()) return;
                    onCreateCoupon({
                      code: newCouponCode.trim().toUpperCase(),
                      description: `${newCouponValue}% Admin Campaign Discount`,
                      discountType: 'percent',
                      value: Number(newCouponValue) || 10,
                      minOrderPkr: 3000,
                      active: true,
                    });
                    setNewCouponCode('');
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    placeholder="Coupon Code (e.g. EID15)"
                    className="text-xs uppercase border border-zinc-200 rounded-xl px-3 py-2"
                  />
                  <input
                    type="number"
                    value={newCouponValue}
                    onChange={(e) => setNewCouponValue(e.target.value)}
                    placeholder="% Off"
                    className="w-24 text-xs border border-zinc-200 rounded-xl px-3 py-2 tabular-nums"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
                  >
                    Create Coupon
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {coupons.map((c) => (
                    <div key={c.code} className="p-3 rounded-xl border border-zinc-200 text-xs flex items-center justify-between">
                      <div>
                        <div className="font-mono font-bold text-zinc-900">{c.code}</div>
                        <div className="text-zinc-500">{c.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleCoupon(c.code)}
                        className={`px-2.5 py-1 rounded-full font-semibold ${
                          c.active ? 'bg-rose-50 text-[#FF385C]' : 'bg-zinc-100 text-zinc-500'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'tickets' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Customer &amp; Seller Complaints
              </h2>
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-zinc-900">
                        [{t.role}] {t.subject} — {t.userName}
                      </div>
                      <p className="text-zinc-600 mt-1">{t.message}</p>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) =>
                        onUpdateTicketStatus(t.id, e.target.value as SupportTicket['status'])
                      }
                      className="border border-zinc-200 rounded-xl px-3 py-2 font-semibold bg-zinc-50"
                    >
                      <option value="Open">Open</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
