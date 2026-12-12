import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Boxes,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  ExternalLink,
  Gift,
  HeadphonesIcon,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Package,
  RotateCcw,
  Settings,
  Star,
  Store,
  User,
  Wallet,
} from 'lucide-react';
import { PAKISTAN_CITIES } from '../data/marketplaceData';
import type {
  Address,
  Coupon,
  CustomerAccount,
  CustomerTab,
  NotificationItem,
  Order,
  Product,
  ProductReview,
  RoleMode,
  SellerStore,
  SupportTicket,
  WalletTransaction,
} from '../types/marketplace';
import { formatPkr, getDiscountPct } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export type AccountSection =
  | 'profile'
  | 'listings'
  | 'addresses'
  | 'wallet'
  | 'payments'
  | 'rewards'
  | 'reviews'
  | 'notifications'
  | 'support'
  | 'returns'
  | 'settings';

const SECTION_TITLES: Record<AccountSection, string> = {
  profile: 'My Profile',
  listings: 'My Listed Products',
  addresses: 'My Addresses',
  wallet: 'My Wallet',
  payments: 'Payment Methods',
  rewards: 'Coupons & Rewards',
  reviews: 'My Reviews',
  notifications: 'Notifications',
  support: 'Customer Support',
  returns: 'Return & Refund Requests',
  settings: 'Settings & Portals',
};

interface AccountViewProps {
  account: CustomerAccount;
  addresses: Address[];
  orders: Order[];
  products: Product[];
  sellers: SellerStore[];
  activeSellerId: string;
  wishlistCount: number;
  coupons: Coupon[];
  notifications: NotificationItem[];
  walletTxns: WalletTransaction[];
  tickets: SupportTicket[];
  userReviews: ProductReview[];
  selectedCity: string;
  activeSection: AccountSection | null;
  isSignedIn?: boolean;
  onSelectSection: (section: AccountSection | null) => void;
  onOpenLogin?: () => void;
  onSignOut?: () => void;
  onUpdateProfile: (name: string, phone: string, city: string) => void;
  onTopUpWallet: (amountPkr: number) => void;
  onRedeemPoints: () => void;
  onMarkAllRead: () => void;
  onSubmitTicket: (subject: string, orderId: string, message: string) => void;
  onSetDefaultAddress: (id: string) => void;
  onNavigateTab: (tab: CustomerTab) => void;
  onSwitchRole: (role: RoleMode) => void;
  onOpenProduct: (product: Product) => void;
  onOpenStorefront: (storeId: string | 'all') => void;
}

export function AccountView({
  account,
  addresses,
  orders,
  products,
  sellers,
  activeSellerId,
  wishlistCount,
  coupons,
  notifications,
  walletTxns,
  tickets,
  userReviews,
  selectedCity,
  activeSection,
  isSignedIn = false,
  onSelectSection,
  onOpenLogin,
  onSignOut,
  onUpdateProfile,
  onTopUpWallet,
  onRedeemPoints,
  onMarkAllRead,
  onSubmitTicket,
  onSetDefaultAddress,
  onNavigateTab,
  onSwitchRole,
  onOpenProduct,
  onOpenStorefront,
}: AccountViewProps) {
  const [selectedStoreId, setSelectedStoreId] = useState<string>(activeSellerId || sellers[0]?.id || 'all');
  const [listingFilter, setListingFilter] = useState<'All' | 'Approved' | 'Pending' | 'LowStock'>('All');
  const [editName, setEditName] = useState(account.name);
  const [editPhone, setEditPhone] = useState(account.phone);
  const [editCity, setEditCity] = useState(selectedCity);
  const [savedNotice, setSavedNotice] = useState(false);

  const [copiedCode, setCopiedCode] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketOrderId, setTicketOrderId] = useState(orders[0]?.id || '');
  const [ticketMessage, setTicketMessage] = useState('');

  const refundOrders = orders.filter(
    (o) => o.status === 'Returned' || (o.refundStatus && o.refundStatus !== 'None')
  );

  const storeListings = useMemo(() => {
    const base =
      selectedStoreId === 'all'
        ? products
        : products.filter((p) => p.sellerId === selectedStoreId);
    if (listingFilter === 'Approved') return base.filter((p) => p.approvalStatus === 'Approved');
    if (listingFilter === 'Pending') return base.filter((p) => p.approvalStatus === 'Pending');
    if (listingFilter === 'LowStock') return base.filter((p) => p.stock < 15);
    return base;
  }, [products, selectedStoreId, listingFilter]);

  const activeStore = sellers.find((s) => s.id === selectedStoreId) || sellers[0];
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  type MenuRow = {
    id: string;
    label: string;
    icon: typeof User;
    badge?: string;
    tone?: 'default' | 'accent' | 'danger';
    onClick: () => void;
  };

  const primaryMenuRows: MenuRow[] = [
    {
      id: 'profile',
      label: 'My Profile',
      icon: User,
      onClick: () => onSelectSection('profile'),
    },
    {
      id: 'addresses',
      label: 'My Addresses',
      icon: MapPin,
      badge: `${addresses.length}`,
      onClick: () => onSelectSection('addresses'),
    },
    {
      id: 'wallet',
      label: 'My Wallet',
      icon: Wallet,
      badge: formatPkr(account.walletBalancePkr),
      onClick: () => onSelectSection('wallet'),
    },
    {
      id: 'payments',
      label: 'Payment Methods',
      icon: CreditCard,
      onClick: () => onSelectSection('payments'),
    },
    // Directly below Payment Methods: Listed Products, My Orders, My Wishlist, Sign Out
    {
      id: 'listings',
      label: 'My Listed Products',
      icon: Boxes,
      badge: `${storeListings.length}`,
      onClick: () => onSelectSection('listings'),
    },
    {
      id: 'orders',
      label: 'My Orders',
      icon: Package,
      badge: `${orders.length}`,
      onClick: () => onNavigateTab('orders'),
    },
    {
      id: 'wishlist',
      label: 'My Wishlist',
      icon: Heart,
      badge: `${wishlistCount}`,
      onClick: () => onNavigateTab('wishlist'),
    },
    ...(onOpenLogin
      ? [
          {
            id: 'auth-action',
            label: isSignedIn ? 'Sign Out' : 'Sign In / Join',
            icon: isSignedIn ? LogOut : LogIn,
            tone: (isSignedIn ? 'danger' : 'accent') as 'danger' | 'accent',
            onClick: isSignedIn && onSignOut ? onSignOut : onOpenLogin,
          },
        ]
      : []),
  ];

  const secondaryMenuRows: MenuRow[] = [
    {
      id: 'rewards',
      label: 'Coupons & Rewards',
      icon: Gift,
      badge: `${coupons.filter((c) => c.active).length} active`,
      onClick: () => onSelectSection('rewards'),
    },
    {
      id: 'reviews',
      label: 'My Reviews',
      icon: Star,
      badge: `${userReviews.length}`,
      onClick: () => onSelectSection('reviews'),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifications > 0 ? `${unreadNotifications} new` : undefined,
      onClick: () => onSelectSection('notifications'),
    },
    {
      id: 'returns',
      label: 'Return & Refund Requests',
      icon: RotateCcw,
      onClick: () => onSelectSection('returns'),
    },
    {
      id: 'support',
      label: 'Customer Support',
      icon: HeadphonesIcon,
      onClick: () => onSelectSection('support'),
    },
    {
      id: 'settings',
      label: 'Settings & Portals',
      icon: Settings,
      onClick: () => onSelectSection('settings'),
    },
  ];

  // 1. Account Hub View (when activeSection === null)
  if (activeSection === null) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="pb-4 border-b border-zinc-200/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF385C] to-[#FB7185] text-white font-display text-lg font-bold flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(255,56,92,0.28)]">
              {account.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              {account.name}
            </h1>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-md border border-white rounded-3xl divide-y divide-zinc-100 overflow-hidden shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          {primaryMenuRows.map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.id}
                type="button"
                onClick={row.onClick}
                className="w-full min-h-[54px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-rose-50/40 transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      row.tone === 'danger'
                        ? 'bg-red-50 text-red-600'
                        : row.tone === 'accent'
                        ? 'bg-rose-50 text-[#FF385C]'
                        : 'bg-zinc-100 text-zinc-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className={`text-sm font-semibold truncate ${
                      row.tone === 'danger'
                        ? 'text-red-600'
                        : row.tone === 'accent'
                        ? 'text-[#FF385C]'
                        : 'text-zinc-900'
                    }`}
                  >
                    {row.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {row.badge && (
                    <span className="text-xs font-semibold text-zinc-500 tabular-nums">
                      {row.badge}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-zinc-400" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white/90 backdrop-blur-md border border-white rounded-3xl divide-y divide-zinc-100 overflow-hidden shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          {secondaryMenuRows.map((row) => {
            const Icon = row.icon;
            return (
              <button
                key={row.id}
                type="button"
                onClick={row.onClick}
                className="w-full min-h-[52px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-rose-50/40 transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-900 truncate">
                    {row.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {row.badge && (
                    <span className="text-xs font-semibold text-[#FF385C] tabular-nums">
                      {row.badge}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-zinc-400" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Full-Page Section Detail View (No Marketplace Header / No Footer / No Bottom Nav)
  return (
    <div className="min-h-screen bazaar-ambient-bg">
      <div className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-white/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectSection(null)}
            aria-label="Back to Account"
            className="w-9 h-9 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-800 shrink-0 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-base sm:text-lg font-bold text-zinc-900">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white/90 backdrop-blur-md border border-white rounded-3xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          {activeSection === 'profile' && (
            <div className="space-y-8">
              <div className="space-y-5 max-w-xl">
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Full Name
                    </label>
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full text-sm border border-zinc-200 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Email Address
                    </label>
                    <input
                      readOnly
                      value={account.email}
                      className="w-full text-sm border border-zinc-200 bg-zinc-50 text-zinc-600 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Mobile Number
                    </label>
                    <input
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full text-sm border border-zinc-200 rounded-xl px-3.5 py-2.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Default Delivery City
                    </label>
                    <select
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      className="w-full text-sm border border-zinc-200 rounded-xl px-3.5 py-2.5 bg-white"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProfile(editName, editPhone, editCity);
                      setSavedNotice(true);
                      window.setTimeout(() => setSavedNotice(false), 2000);
                    }}
                    className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold transition-colors"
                  >
                    {savedNotice ? 'Profile Updated' : 'Save Changes'}
                  </button>
                </div>
              </div>

              {/* Store Listed Products Preview inside Profile */}
              <div className="pt-6 border-t border-zinc-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-zinc-900">
                      My Store Listed Products — {activeStore?.name}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Live catalog listings, pricing, stock levels, and performance
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectSection('listings')}
                      className="px-3.5 py-1.5 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-800 hover:border-[#FF385C]"
                    >
                      View All ({storeListings.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchRole('seller')}
                      className="px-3.5 py-1.5 rounded-full bg-zinc-900 hover:bg-[#FF385C] text-white text-xs font-semibold transition-colors"
                    >
                      Manage in Seller Hub
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {storeListings.slice(0, 4).map((p) => {
                    const discount = getDiscountPct(p.pricePkr, p.originalPricePkr);
                    return (
                      <div
                        key={p.id}
                        className="p-3 rounded-2xl border border-zinc-200 hover:border-[#FF385C] flex items-center gap-3 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenProduct(p)}
                          className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-100 shrink-0"
                        >
                          <ProductVisual
                            imageUrl={p.imageUrl}
                            visualType={p.visualType}
                            title={p.title}
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(p)}
                            className="text-xs font-semibold text-zinc-900 hover:text-[#FF385C] truncate block text-left w-full"
                          >
                            {p.title}
                          </button>
                          <div className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
                            SKU {p.sku} · {p.stock} in stock · {p.soldCount} sold
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2 tabular-nums">
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xs font-bold text-zinc-900">
                                {formatPkr(p.pricePkr)}
                              </span>
                              {discount > 0 && (
                                <span className="text-[11px] font-semibold text-[#FF385C]">
                                  -{discount}%
                                </span>
                              )}
                            </div>
                            <span
                              className={`text-[11px] font-semibold ${
                                p.approvalStatus === 'Approved' ? 'text-[#FF385C]' : 'text-amber-700'
                              }`}
                            >
                              {p.approvalStatus === 'Approved' ? 'Live' : p.approvalStatus}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'listings' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                <div>
                  <h2 className="font-display text-lg font-bold text-zinc-900">
                    Listed Products ({storeListings.length})
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Manage active Daraz &amp; Amazon-style storefront catalog, pricing, and stock
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Select store listings"
                    value={selectedStoreId}
                    onChange={(e) => setSelectedStoreId(e.target.value)}
                    className="text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-full px-3.5 py-2 text-zinc-900"
                  >
                    <option value="all">All Marketplace Stores ({products.length})</option>
                    {sellers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.city})
                      </option>
                    ))}
                  </select>

                  {selectedStoreId !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onOpenStorefront(selectedStoreId)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 hover:border-[#FF385C]"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#FF385C]" />
                      <span>Storefront</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onSwitchRole('seller')}
                    className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Seller Center
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'All', label: 'All Listings' },
                    { id: 'Approved', label: 'Active / Live' },
                    { id: 'Pending', label: 'Pending Review' },
                    { id: 'LowStock', label: 'Low Stock (< 15)' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setListingFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-colors ${
                      listingFilter === f.id
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {storeListings.length === 0 ? (
                <div className="p-8 rounded-2xl border border-zinc-200 bg-zinc-50 text-center text-xs text-zinc-500">
                  No listed products match this filter.
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-2xl overflow-hidden">
                  {storeListings.map((p) => {
                    const discount = getDiscountPct(p.pricePkr, p.originalPricePkr);
                    return (
                      <div
                        key={p.id}
                        className="p-4 bg-white hover:bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(p)}
                            className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0"
                          >
                            <ProductVisual
                              imageUrl={p.imageUrl}
                              visualType={p.visualType}
                              title={p.title}
                            />
                          </button>
                          <div className="min-w-0 space-y-1">
                            <button
                              type="button"
                              onClick={() => onOpenProduct(p)}
                              className="text-sm font-semibold text-zinc-900 hover:text-[#FF385C] truncate block text-left max-w-md"
                            >
                              {p.title}
                            </button>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                              <span className="font-mono">{p.sku}</span>
                              <span aria-hidden="true">·</span>
                              <span>{p.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{p.brand}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 font-semibold text-zinc-700 tabular-nums">
                                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                {p.rating.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-4 sm:gap-6 shrink-0">
                          <div className="text-left sm:text-right tabular-nums">
                            <div className="text-sm font-bold text-zinc-900">
                              {formatPkr(p.pricePkr)}
                            </div>
                            {p.originalPricePkr > p.pricePkr && (
                              <div className="text-[11px] text-zinc-400">
                                <span className="line-through">{formatPkr(p.originalPricePkr)}</span>{' '}
                                <span className="text-[#FF385C] font-semibold">-{discount}%</span>
                              </div>
                            )}
                          </div>

                          <div className="text-left sm:text-right tabular-nums text-xs">
                            <div
                              className={`font-semibold ${
                                p.stock < 15 ? 'text-amber-700' : 'text-[#FF385C]'
                              }`}
                            >
                              {p.stock} in stock
                            </div>
                            <div className="text-[11px] text-zinc-500">
                              {p.soldCount.toLocaleString()} sold
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                                p.approvalStatus === 'Approved'
                                  ? 'bg-rose-50 text-[#FF385C]'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {p.approvalStatus === 'Approved' ? 'Live' : p.approvalStatus}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenProduct(p)}
                              className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-zinc-900 text-xs font-semibold text-zinc-800 whitespace-nowrap"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeSection === 'addresses' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="p-4 rounded-xl border border-zinc-200 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-zinc-900">
                      <span>
                        {addr.label} · {addr.recipientName}
                      </span>
                      {addr.isDefault ? (
                        <span className="text-[#FF385C]">Default</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSetDefaultAddress(addr.id)}
                          className="text-zinc-500 hover:text-zinc-900 underline"
                        >
                          Set Default
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-zinc-600">
                      {addr.streetAddress}, {addr.area}, {addr.city} ({addr.postalCode})
                    </p>
                    <p className="text-[11px] font-mono text-zinc-500">{addr.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'wallet' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-zinc-900 text-white">
                <div>
                  <span className="text-xs text-zinc-400">BazaarPK Wallet Balance</span>
                  <div className="font-display text-3xl font-bold tabular-nums mt-1">
                    {formatPkr(account.walletBalancePkr)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {[2000, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => onTopUpWallet(amt)}
                      className="min-h-[40px] px-4 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-xs font-semibold tabular-nums"
                    >
                      + Top Up {formatPkr(amt)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Recent Transactions
                </h3>
                <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl">
                  {walletTxns.map((tx) => (
                    <div key={tx.id} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-zinc-900">{tx.title}</div>
                        <div className="text-zinc-400 tabular-nums">{tx.date}</div>
                      </div>
                      <span
                        className={`font-bold tabular-nums ${
                          tx.type === 'credit' ? 'text-[#FF385C]' : 'text-zinc-900'
                        }`}
                      >
                        {tx.type === 'credit' ? '+' : '-'}
                        {formatPkr(tx.amountPkr)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'payments' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  { name: 'JazzCash Mobile Account', detail: '0300-4819204 · Linked' },
                  { name: 'Easypaisa Wallet', detail: '0345-4819204 · Linked' },
                  { name: 'Meezan Bank IBFT', detail: 'PK88MEZN•••••9102 · Verified' },
                  { name: 'Cash on Delivery (COD)', detail: 'Enabled nationwide up to Rs. 350,000' },
                ].map((pm) => (
                  <div key={pm.name} className="p-4 rounded-xl border border-zinc-200">
                    <div className="font-semibold text-zinc-900">{pm.name}</div>
                    <div className="text-zinc-500 mt-1">{pm.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'rewards' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl border border-rose-200 bg-rose-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-zinc-900">
                    Invite Friends &amp; Earn Rs. 500 Per Referral
                  </h2>
                  <p className="text-xs text-zinc-600 mt-1">
                    {account.invitedCount} friends joined · You have{' '}
                    <strong className="tabular-nums">{account.rewardPoints}</strong> redeemable
                    points.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(account.referralCode);
                      setCopiedCode(true);
                      window.setTimeout(() => setCopiedCode(false), 1800);
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-mono font-bold text-zinc-900 inline-flex items-center gap-2"
                  >
                    <span>{account.referralCode}</span>
                    {copiedCode ? (
                      <Check className="w-3.5 h-3.5 text-[#FF385C]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-zinc-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={account.rewardPoints < 500}
                    onClick={onRedeemPoints}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#FF385C] text-white text-xs font-semibold disabled:opacity-40"
                  >
                    Redeem 500 pts → Rs. 500
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Available Coupons
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {coupons.map((c) => (
                    <div key={c.code} className="p-4 rounded-xl border border-zinc-200 space-y-1">
                      <div className="font-mono text-sm font-bold text-[#FF385C]">{c.code}</div>
                      <div className="text-xs text-zinc-700">{c.description}</div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">
                        Min spend: {formatPkr(c.minOrderPkr)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'reviews' && (
            <div className="space-y-4">
              {userReviews.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  Reviews you write on products will appear here.
                </p>
              ) : (
                <div className="space-y-3">
                  {userReviews.map((r) => (
                    <div key={r.id} className="p-4 rounded-xl border border-zinc-200 text-xs space-y-1">
                      <div className="font-semibold text-zinc-900">
                        {r.rating}.0 ★ · {r.date}
                      </div>
                      <p className="text-zinc-700">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-xs font-semibold text-[#FF385C] hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 text-xs ${n.read ? 'bg-white' : 'bg-rose-50/40'}`}
                  >
                    <div className="flex justify-between font-semibold text-zinc-900">
                      <span>{n.title}</span>
                      <span className="text-zinc-400 font-normal">{n.time}</span>
                    </div>
                    <p className="text-zinc-600 mt-1">{n.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'returns' && (
            <div className="space-y-4">
              {refundOrders.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No active return or refund requests. You can initiate a return from any delivered order in My Orders.
                </p>
              ) : (
                <div className="space-y-3">
                  {refundOrders.map((o) => (
                    <div key={o.id} className="p-4 rounded-xl border border-zinc-200 text-xs space-y-1">
                      <div className="flex justify-between font-semibold text-zinc-900">
                        <span className="font-mono">Order #{o.id}</span>
                        <span className="text-amber-700">{o.refundStatus || o.status}</span>
                      </div>
                      <p className="text-zinc-600">
                        {o.refundReason || 'Return initiated'} · {formatPkr(o.totalPkr)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'support' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!ticketSubject.trim() || !ticketMessage.trim()) return;
                  onSubmitTicket(ticketSubject.trim(), ticketOrderId.trim(), ticketMessage.trim());
                  setTicketSubject('');
                  setTicketMessage('');
                }}
                className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Issue subject (e.g. Courier delay)"
                    className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5"
                  />
                  <input
                    value={ticketOrderId}
                    onChange={(e) => setTicketOrderId(e.target.value)}
                    placeholder="Order ID (optional)"
                    className="text-xs bg-white border border-zinc-200 rounded-xl px-3 py-2.5 font-mono"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe how our Lahore/Karachi support desk can help..."
                  className="w-full text-xs bg-white border border-zinc-200 rounded-xl p-3"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
                >
                  Submit Support Ticket
                </button>
              </form>

              <div className="space-y-2.5">
                {tickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-xl border border-zinc-200 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-zinc-900">
                      <span>{t.subject}</span>
                      <span className="text-[#FF385C]">{t.status}</span>
                    </div>
                    <p className="text-zinc-600">{t.message}</p>
                    <p className="text-zinc-400 tabular-nums">
                      Ticket #{t.id} · {t.createdAt}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="space-y-5">
              <p className="text-xs text-zinc-500">
                Switch seamlessly between Customer Shopping, Seller Central (manage your online shop),
                and Admin Control Panel.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onSwitchRole('seller')}
                  className="p-5 rounded-2xl border border-zinc-200 hover:border-[#FF385C] text-left space-y-1.5 transition-colors"
                >
                  <div className="flex items-center gap-2 font-display text-base font-bold text-zinc-900">
                    <Store className="w-4 h-4 text-[#FF385C]" />
                    <span>Open Seller Central</span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Manage inventory, bulk upload products, ship orders, host live shopping, and withdraw PKR earnings.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchRole('admin')}
                  className="p-5 rounded-2xl border border-zinc-200 hover:border-zinc-900 text-left space-y-1.5 transition-colors"
                >
                  <div className="flex items-center gap-2 font-display text-base font-bold text-zinc-900">
                    <Settings className="w-4 h-4 text-zinc-900" />
                    <span>Open Admin Control</span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Verify sellers, approve products, adjust category commissions, inspect fraud flags, and approve payouts.
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
