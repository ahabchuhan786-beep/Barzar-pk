import { useMemo, useState } from 'react';
import {
  BarChart3,
  Boxes,
  Check,
  ExternalLink,
  FileSpreadsheet,
  MessageSquare,
  PackageCheck,
  Plus,
  Radio,
  Star,
  Store,
  Tag,
  Wallet,
} from 'lucide-react';
import { CATEGORIES, PAKISTAN_CITIES } from '../data/marketplaceData';
import type {
  ChatThread,
  LiveStream,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  SellerStore,
  WithdrawalRequest,
} from '../types/marketplace';
import { formatPkr } from '../utils/format';
import { ProductVisual } from './ProductVisual';

type SellerTab =
  | 'analytics'
  | 'store'
  | 'inventory'
  | 'add-product'
  | 'orders'
  | 'earnings'
  | 'promotions'
  | 'live'
  | 'messages';

interface SellerDashboardProps {
  sellers: SellerStore[];
  activeSellerId: string;
  products: Product[];
  orders: Order[];
  withdrawals: WithdrawalRequest[];
  chats: ChatThread[];
  reviewsByProduct: Record<string, ProductReview[]>;
  onSelectSeller: (sellerId: string) => void;
  onRegisterSeller: (seller: Omit<SellerStore, 'id' | 'rating' | 'totalOrders' | 'revenuePkr' | 'availableBalancePkr' | 'verificationStatus' | 'joinedDate' | 'responseRate'>) => void;
  onUpdateStoreProfile: (sellerId: string, name: string, city: string, tier: SellerStore['subscriptionTier']) => void;
  onAddProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'soldCount'>) => void;
  onBulkUploadProducts: (items: Array<{ title: string; category: string; brand: string; pricePkr: number; stock: number }>) => void;
  onUpdateProductStock: (productId: string, stock: number) => void;
  onUpdateProductPrice?: (productId: string, pricePkr: number) => void;
  onToggleFlashPromo: (productId: string, discountPct: number) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, trackingNumber?: string) => void;
  onRequestWithdrawal: (req: Omit<WithdrawalRequest, 'id' | 'status' | 'requestedAt'>) => void;
  onReplyChat: (threadId: string, text: string) => void;
  onReplyReview: (productId: string, reviewId: string, reply: string) => void;
  onLaunchLiveStream: (stream: Omit<LiveStream, 'id' | 'viewers' | 'isLive'>) => void;
  onPreviewStorefront?: (sellerId: string) => void;
}

export function SellerDashboard({
  sellers,
  activeSellerId,
  products,
  orders,
  withdrawals,
  chats,
  reviewsByProduct,
  onSelectSeller,
  onRegisterSeller,
  onUpdateStoreProfile,
  onAddProduct,
  onBulkUploadProducts,
  onUpdateProductStock,
  onUpdateProductPrice,
  onToggleFlashPromo,
  onUpdateOrderStatus,
  onRequestWithdrawal,
  onReplyChat,
  onReplyReview,
  onLaunchLiveStream,
  onPreviewStorefront,
}: SellerDashboardProps) {
  const [tab, setTab] = useState<SellerTab>('inventory');
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState<
    'All' | 'Approved' | 'Pending' | 'LowStock'
  >('All');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<string>('All');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const activeSeller =
    sellers.find((s) => s.id === activeSellerId) || sellers[0];

  const sellerProducts = useMemo(
    () => products.filter((p) => p.sellerId === activeSeller.id),
    [products, activeSeller.id]
  );

  const sellerOrders = useMemo(
    () =>
      orders.filter((o) =>
        o.items.some((item) => item.sellerId === activeSeller.id)
      ),
    [orders, activeSeller.id]
  );

  const sellerWithdrawals = useMemo(
    () => withdrawals.filter((w) => w.sellerId === activeSeller.id),
    [withdrawals, activeSeller.id]
  );

  // Registration form state
  const [regStoreName, setRegStoreName] = useState('');
  const [regOwner, setRegOwner] = useState('');
  const [regCity, setRegCity] = useState('Lahore');
  const [regCategory, setRegCategory] = useState(CATEGORIES[0].name);
  const [regNtn, setRegNtn] = useState('');

  // Store editor state
  const [editStoreName, setEditStoreName] = useState(activeSeller.name);
  const [editStoreCity, setEditStoreCity] = useState(activeSeller.city);
  const [editTier, setEditTier] = useState<SellerStore['subscriptionTier']>(
    activeSeller.subscriptionTier
  );

  // Add Product state
  const [pTitle, setPTitle] = useState('');
  const [pCategory, setPCategory] = useState(CATEGORIES[0].name);
  const [pBrand, setPBrand] = useState('');
  const [pPrice, setPPrice] = useState('4500');
  const [pOriginal, setPOriginal] = useState('5500');
  const [pStock, setPStock] = useState('25');
  const [pBarcode, setPBarcode] = useState('8961000099012');
  const [pDesc, setPDesc] = useState('');

  // Bulk CSV state
  const [bulkText, setBulkText] = useState(
    'Anker 20W Nano Charger,Mobiles & Accessories,Anker,3200,40\nBaseus Braided USB-C Cable,Mobiles & Accessories,Baseus,1150,85'
  );
  const [bulkStatus, setBulkStatus] = useState('');

  // Withdrawal state
  const [wdAmount, setWdAmount] = useState('50000');
  const [wdMethod, setWdMethod] = useState<WithdrawalRequest['method']>('JazzCash');
  const [wdTitle, setWdTitle] = useState(activeSeller.ownerName);
  const [wdAccount, setWdAccount] = useState('0300-4819204');

  // Live stream state
  const [liveTitle, setLiveTitle] = useState('Evening Studio Unboxing & Flash Deals');
  const [liveProductId, setLiveProductId] = useState(sellerProducts[0]?.id || products[0]?.id || '');

  // Chat & Review reply state
  const [chatReplyMap, setChatReplyMap] = useState<Record<string, string>>({});
  const [reviewReplyMap, setReviewReplyMap] = useState<Record<string, string>>({});

  const monthlySeries = [
    { label: 'Jul', value: 620000 },
    { label: 'Aug', value: 780000 },
    { label: 'Sep', value: 710000 },
    { label: 'Oct', value: 940000 },
    { label: 'Nov', value: 1280000 },
    { label: 'Dec', value: 1450000 },
  ];
  const maxSeries = Math.max(...monthlySeries.map((d) => d.value));

  const sellerReviews = useMemo(() => {
    const out: Array<{ product: Product; review: ProductReview }> = [];
    sellerProducts.forEach((p) => {
      (reviewsByProduct[p.id] || []).forEach((r) => out.push({ product: p, review: r }));
    });
    return out;
  }, [sellerProducts, reviewsByProduct]);

  const sellerCategories = useMemo(
    () => Array.from(new Set(sellerProducts.map((p) => p.category))),
    [sellerProducts]
  );

  const filteredSellerProducts = useMemo(() => {
    return sellerProducts.filter((p) => {
      if (inventoryCategoryFilter !== 'All' && p.category !== inventoryCategoryFilter) {
        return false;
      }
      if (inventoryStatusFilter === 'Approved') return p.approvalStatus === 'Approved';
      if (inventoryStatusFilter === 'Pending') return p.approvalStatus === 'Pending';
      if (inventoryStatusFilter === 'LowStock') return p.stock < 15;
      return true;
    });
  }, [sellerProducts, inventoryCategoryFilter, inventoryStatusFilter]);

  const lowStockCount = useMemo(
    () => sellerProducts.filter((p) => p.stock < 15).length,
    [sellerProducts]
  );

  const totalUnitsListed = useMemo(
    () => sellerProducts.reduce((sum, p) => sum + p.stock, 0),
    [sellerProducts]
  );

  const navItems: Array<{ id: SellerTab; label: string; icon: typeof BarChart3 }> = [
    { id: 'inventory', label: 'Manage Inventory & Products', icon: Boxes },
    { id: 'analytics', label: 'Sales Analytics', icon: BarChart3 },
    { id: 'add-product', label: 'Add & Bulk Upload', icon: Plus },
    { id: 'orders', label: 'Orders & Shipping', icon: PackageCheck },
    { id: 'store', label: 'My Store & KYC', icon: Store },
    { id: 'earnings', label: 'Earnings & Payouts', icon: Wallet },
    { id: 'promotions', label: 'Promotions & Deals', icon: Tag },
    { id: 'live', label: 'Live Shopping Studio', icon: Radio },
    { id: 'messages', label: 'Customer Chat & Reviews', icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Seller Top Workspace Bar */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.12)] rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span>Seller Central</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-zinc-900">{activeSeller.name}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-semibold ${
                activeSeller.verificationStatus === 'Verified'
                  ? 'text-[#FF385C]'
                  : 'text-amber-700'
              }`}
            >
              {activeSeller.verificationStatus}
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 mt-1">
            {activeSeller.name} — {activeSeller.city}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Switch Seller Store"
            value={activeSeller.id}
            onChange={(e) => {
              onSelectSeller(e.target.value);
              const next = sellers.find((s) => s.id === e.target.value);
              if (next) {
                setEditStoreName(next.name);
                setEditStoreCity(next.city);
                setEditTier(next.subscriptionTier);
              }
            }}
            className="text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900"
          >
            {sellers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.verificationStatus})
              </option>
            ))}
          </select>

          {onPreviewStorefront && (
            <button
              type="button"
              onClick={() => onPreviewStorefront(activeSeller.id)}
              className="min-h-[38px] px-3.5 py-2 rounded-full border border-zinc-200 hover:border-[#FF385C] bg-white text-zinc-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>View Storefront</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowRegisterForm(!showRegisterForm)}
            className="min-h-[38px] px-4 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold whitespace-nowrap shadow-sm shadow-[#FF385C]/25 transition-colors"
          >
            {showRegisterForm ? 'Close Registration' : '+ Register New Seller'}
          </button>
        </div>
      </div>

      {/* Amazon Seller Central KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl px-4 py-3.5">
          <span className="text-[11px] text-zinc-500">Active Listed SKUs</span>
          <div className="font-display text-lg font-bold text-zinc-900 tabular-nums mt-0.5">
            {sellerProducts.filter((p) => p.approvalStatus === 'Approved').length} / {sellerProducts.length}
          </div>
        </div>
        <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl px-4 py-3.5">
          <span className="text-[11px] text-zinc-500">Total Units in Stock</span>
          <div className="font-display text-lg font-bold text-zinc-900 tabular-nums mt-0.5">
            {totalUnitsListed.toLocaleString()} units
          </div>
        </div>
        <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl px-4 py-3.5">
          <span className="text-[11px] text-zinc-500">Low Stock Alerts (&lt; 15)</span>
          <div
            className={`font-display text-lg font-bold tabular-nums mt-0.5 ${
              lowStockCount > 0 ? 'text-amber-700' : 'text-[#FF385C]'
            }`}
          >
            {lowStockCount} SKUs
          </div>
        </div>
        <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl px-4 py-3.5">
          <span className="text-[11px] text-zinc-500">30-Day Store Sales</span>
          <div className="font-display text-lg font-bold text-[#FF385C] tabular-nums mt-0.5">
            {formatPkr(activeSeller.revenuePkr)}
          </div>
        </div>
      </div>

      {showRegisterForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!regStoreName.trim() || !regOwner.trim()) return;
            onRegisterSeller({
              name: regStoreName.trim(),
              ownerName: regOwner.trim(),
              city: regCity,
              categoryFocus: regCategory,
              subscriptionTier: 'Standard',
              ntnNumber: regNtn.trim() || 'NTN-PENDING',
            });
            setRegStoreName('');
            setRegOwner('');
            setRegNtn('');
            setShowRegisterForm(false);
          }}
          className="bg-white/90 backdrop-blur-xl border border-rose-200 rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 shadow-sm"
        >
          <input
            required
            value={regStoreName}
            onChange={(e) => setRegStoreName(e.target.value)}
            placeholder="New Shop Name (e.g. Multan Craft Hub)"
            className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5"
          />
          <input
            required
            value={regOwner}
            onChange={(e) => setRegOwner(e.target.value)}
            placeholder="Owner Full Name"
            className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5"
          />
          <select
            value={regCity}
            onChange={(e) => setRegCity(e.target.value)}
            className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 bg-white"
          >
            {PAKISTAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={regCategory}
            onChange={(e) => setRegCategory(e.target.value)}
            className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 bg-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="min-h-[40px] rounded-xl bg-zinc-900 text-white text-xs font-semibold"
          >
            Create Shop Account
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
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

        {/* Main Content Viewport */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Gross Revenue</span>
                  <div className="font-display text-xl font-bold text-zinc-900 tabular-nums mt-1">
                    {formatPkr(activeSeller.revenuePkr)}
                  </div>
                </div>
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Available Payout</span>
                  <div className="font-display text-xl font-bold text-[#FF385C] tabular-nums mt-1">
                    {formatPkr(activeSeller.availableBalancePkr)}
                  </div>
                </div>
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Total Orders</span>
                  <div className="font-display text-xl font-bold text-zinc-900 tabular-nums mt-1">
                    {activeSeller.totalOrders.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-4">
                  <span className="text-xs text-zinc-500">Active SKUs</span>
                  <div className="font-display text-xl font-bold text-zinc-900 tabular-nums mt-1">
                    {sellerProducts.length}
                  </div>
                </div>
              </div>

              <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-zinc-900">
                      Monthly Sales Performance (PKR)
                    </h2>
                    <p className="text-xs text-zinc-500">
                      6-month settlement trend across Cash on Delivery and digital wallets
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-zinc-600 tabular-nums">
                    Response Rate: {activeSeller.responseRate}
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
                  {monthlySeries.map((bar) => {
                    const heightPct = Math.round((bar.value / maxSeries) * 100);
                    return (
                      <div key={bar.label} className="flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                          {Math.round(bar.value / 1000)}k
                        </span>
                        <div className="w-full max-w-[44px] bg-rose-50 rounded-t-xl h-full flex items-end overflow-hidden">
                          <div
                            className="w-full bg-[#FF385C] rounded-t-xl transition-all"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-zinc-700">{bar.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'store' && (
            <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-6 space-y-5 max-w-2xl">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                My Store Profile &amp; Subscription Plan
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Store Name</label>
                  <input
                    value={editStoreName}
                    onChange={(e) => setEditStoreName(e.target.value)}
                    className="w-full border border-zinc-200 rounded-xl px-3 py-2.5 bg-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Dispatch City</label>
                  <select
                    value={editStoreCity}
                    onChange={(e) => setEditStoreCity(e.target.value)}
                    className="w-full border border-zinc-200 rounded-xl px-3 py-2.5 bg-white"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Subscription Plan</label>
                  <select
                    value={editTier}
                    onChange={(e) => setEditTier(e.target.value as SellerStore['subscriptionTier'])}
                    className="w-full border border-zinc-200 rounded-xl px-3 py-2.5 bg-white"
                  >
                    <option value="Standard">Standard (Rs. 0/mo · Base Commission)</option>
                    <option value="Growth">Growth (Rs. 4,500/mo · Analytics + Promos)</option>
                    <option value="Mall Partner">Mall Partner (Rs. 12,000/mo · Verified Mall Badge)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Tax / NTN ID</label>
                  <input
                    disabled
                    value={activeSeller.ntnNumber}
                    className="w-full border border-zinc-200 bg-zinc-50 rounded-xl px-3 py-2.5 font-mono text-zinc-500"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateStoreProfile(activeSeller.id, editStoreName, editStoreCity, editTier)
                }
                className="min-h-[42px] px-5 py-2 rounded-full bg-zinc-900 hover:bg-[#FF385C] text-white text-xs font-semibold transition-colors"
              >
                Save Store Settings
              </button>
            </div>
          )}

          {tab === 'inventory' && (
            <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                <div>
                  <h2 className="font-display text-lg font-bold text-zinc-900">
                    Manage Inventory &amp; Listed Products ({filteredSellerProducts.length})
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Update listing prices, adjust warehouse stock inline, or launch flash promotions
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('add-product')}
                    className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm shadow-[#FF385C]/25"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Listing</span>
                  </button>
                </div>
              </div>

              {/* Filter Tabs & Category Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'All', label: `All Listed (${sellerProducts.length})` },
                      {
                        id: 'Approved',
                        label: `Active (${sellerProducts.filter((p) => p.approvalStatus === 'Approved').length})`,
                      },
                      {
                        id: 'Pending',
                        label: `Pending (${sellerProducts.filter((p) => p.approvalStatus === 'Pending').length})`,
                      },
                      { id: 'LowStock', label: `Low Stock (${lowStockCount})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setInventoryStatusFilter(f.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition-colors ${
                        inventoryStatusFilter === f.id
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Filter inventory by category"
                  value={inventoryCategoryFilter}
                  onChange={(e) => setInventoryCategoryFilter(e.target.value)}
                  className="text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-1.5 text-zinc-800"
                >
                  <option value="All">All Categories</option>
                  {sellerCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-500">
                      <th className="py-2.5 pr-3 font-semibold">Product &amp; SKU</th>
                      <th className="py-2.5 px-3 font-semibold">Category</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Price (PKR)</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Available Stock</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Units Sold / Est. Rev</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Status</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredSellerProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-zinc-500">
                          No listed products match the selected filter.
                        </td>
                      </tr>
                    ) : (
                      filteredSellerProducts.map((p) => {
                        const draftVal = priceDrafts[p.id] ?? String(p.pricePkr);
                        const parsedDraft = Number(draftVal);
                        const hasPriceChange =
                          Boolean(onUpdateProductPrice) &&
                          !Number.isNaN(parsedDraft) &&
                          parsedDraft > 0 &&
                          parsedDraft !== p.pricePkr;
                        const skuRevenue = p.pricePkr * p.soldCount;

                        return (
                          <tr key={p.id} className="hover:bg-zinc-50 align-middle">
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-10 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                                  <ProductVisual
                                    imageUrl={p.imageUrl}
                                    visualType={p.visualType}
                                    title={p.title}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-zinc-900 max-w-[220px] truncate">
                                    {p.title}
                                  </div>
                                  <div className="text-[11px] font-mono text-zinc-500">
                                    {p.sku} · {p.barcode}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-zinc-600 whitespace-nowrap">
                              <div className="font-medium text-zinc-800">{p.category}</div>
                              <div className="text-[11px] text-zinc-400">{p.brand}</div>
                            </td>
                            <td className="py-3 px-3 text-right tabular-nums">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <input
                                  type="number"
                                  aria-label={`Price for ${p.title}`}
                                  value={draftVal}
                                  onChange={(e) =>
                                    setPriceDrafts((prev) => ({
                                      ...prev,
                                      [p.id]: e.target.value,
                                    }))
                                  }
                                  className="w-24 text-right font-semibold border border-zinc-200 rounded-lg px-2 py-1 bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                                />
                                {hasPriceChange && onUpdateProductPrice && (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateProductPrice(p.id, parsedDraft)}
                                    title="Save new price"
                                    className="w-7 h-7 rounded-lg bg-[#FF385C] hover:bg-[#E11D48] text-white inline-flex items-center justify-center"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              {p.originalPricePkr > p.pricePkr && (
                                <div className="text-[11px] text-zinc-400 line-through mt-0.5">
                                  MRP {formatPkr(p.originalPricePkr)}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right tabular-nums">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onUpdateProductStock(p.id, Math.max(0, p.stock - 1))}
                                  className="w-6 h-6 rounded border border-zinc-200 hover:bg-zinc-100"
                                >
                                  -
                                </button>
                                <span
                                  className={`w-9 text-center font-bold ${
                                    p.stock < 15 ? 'text-amber-700' : 'text-zinc-900'
                                  }`}
                                >
                                  {p.stock}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateProductStock(p.id, p.stock + 5)}
                                  className="w-6 h-6 rounded border border-zinc-200 hover:bg-zinc-100"
                                >
                                  +5
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-zinc-900">
                                {p.soldCount.toLocaleString()} sold
                              </div>
                              <div className="text-[11px] text-zinc-500">
                                {formatPkr(skuRevenue)}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right">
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
                            </td>
                            <td className="py-3 pl-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onToggleFlashPromo(p.id, 10)}
                                className={`px-3 py-1 rounded-full font-semibold transition-colors ${
                                  p.isFlashSale
                                    ? 'bg-[#FF385C] text-white shadow-sm'
                                    : 'border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                                }`}
                              >
                                {p.isFlashSale ? 'Flash Active' : '10% Deal'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'add-product' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!pTitle.trim() || !pBrand.trim()) return;
                  const cat = CATEGORIES.find((c) => c.name === pCategory) || CATEGORIES[0];
                  onAddProduct({
                    sku: `BPK-${Math.floor(1000 + Math.random() * 9000)}`,
                    barcode: pBarcode.trim() || '8961000099012',
                    title: pTitle.trim(),
                    description:
                      pDesc.trim() ||
                      `Official ${pBrand.trim()} product fulfilled by ${activeSeller.name}.`,
                    category: cat.name,
                    subcategory: cat.subcategories[0] || 'General',
                    brand: pBrand.trim(),
                    sellerId: activeSeller.id,
                    sellerName: activeSeller.name,
                    sellerCity: activeSeller.city,
                    pricePkr: Number(pPrice) || 2500,
                    originalPricePkr: Number(pOriginal) || 3200,
                    stock: Number(pStock) || 20,
                    visualType: 'electronics' in cat ? 'headphones' : 'appliance',
                    galleryAngles: ['Studio View', 'In-Box View'],
                    colors: [{ name: 'Standard', hex: '#FF385C' }],
                    sizes: ['Standard'],
                    specs: { Seller: activeSeller.name, Origin: activeSeller.city },
                    deliveryDays: '2-3 Days Standard',
                    returnPolicy: '7 Days Replacement',
                    frequentlyBoughtWith: ['prod-101'],
                    tags: [pBrand.toLowerCase(), cat.name.toLowerCase()],
                    isNewArrival: true,
                    approvalStatus: 'Pending',
                  });
                  setPTitle('');
                  setPBrand('');
                  setPDesc('');
                  setTab('inventory');
                }}
                className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3"
              >
                <h2 className="font-display text-lg font-bold text-zinc-900">Add Single Product</h2>
                <input
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="Product Title"
                  className="w-full text-xs border border-zinc-200 rounded-xl px-3 py-2.5"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    placeholder="Brand (e.g. Audionic)"
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5"
                  />
                  <input
                    type="number"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="Sale Price (PKR)"
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 tabular-nums"
                  />
                  <input
                    type="number"
                    value={pOriginal}
                    onChange={(e) => setPOriginal(e.target.value)}
                    placeholder="MRP / Original (PKR)"
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 tabular-nums"
                  />
                  <input
                    type="number"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    placeholder="Initial Stock"
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 tabular-nums"
                  />
                  <input
                    value={pBarcode}
                    onChange={(e) => setPBarcode(e.target.value)}
                    placeholder="EAN-13 Barcode"
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 font-mono"
                  />
                </div>
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Key specifications & warranty details..."
                  className="w-full text-xs border border-zinc-200 rounded-xl p-3"
                />
                <button
                  type="submit"
                  className="w-full min-h-[42px] rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold shadow-sm shadow-[#FF385C]/25 transition-colors"
                >
                  Submit Product (Queues for Admin Approval)
                </button>
              </form>

              <div className="bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm rounded-3xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[#FF385C]" />
                  <h2 className="font-display text-lg font-bold text-zinc-900">
                    Bulk CSV Product Upload
                  </h2>
                </div>
                <p className="text-xs text-zinc-500">
                  Format one SKU per line: <code className="font-mono">Title,Category,Brand,PricePKR,Stock</code>
                </p>
                <textarea
                  rows={6}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  className="w-full text-xs font-mono border border-zinc-200 rounded-xl p-3 bg-zinc-50"
                />
                <button
                  type="button"
                  onClick={() => {
                    const parsed = bulkText
                      .split('\n')
                      .map((line) => line.split(',').map((s) => s.trim()))
                      .filter((parts) => parts.length >= 4 && parts[0])
                      .map((parts) => ({
                        title: parts[0],
                        category: parts[1] || 'Electronics',
                        brand: parts[2] || 'Generic',
                        pricePkr: Number(parts[3]) || 1990,
                        stock: Number(parts[4]) || 20,
                      }));
                    if (parsed.length > 0) {
                      onBulkUploadProducts(parsed);
                      setBulkStatus(`Imported ${parsed.length} SKUs to inventory.`);
                    }
                  }}
                  className="w-full min-h-[42px] rounded-full bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold"
                >
                  Import Bulk SKUs
                </button>
                {bulkStatus && <p className="text-xs text-[#FF385C] font-medium">{bulkStatus}</p>}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Customer Orders &amp; Fulfillment ({sellerOrders.length})
              </h2>
              {sellerOrders.length === 0 ? (
                <p className="text-xs text-zinc-500">No orders routed to this store yet.</p>
              ) : (
                <div className="space-y-3">
                  {sellerOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-mono font-bold text-zinc-900">
                          #{order.id} · {order.customerName} ({order.shippingAddress.city})
                        </div>
                        <div className="text-zinc-600">
                          {order.items.map((i) => `${i.title} x${i.quantity}`).join(', ')}
                        </div>
                        <div className="text-zinc-500">
                          {order.courierName} · {order.trackingNumber} · {formatPkr(order.totalPkr)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="border border-zinc-200 rounded-xl px-3 py-2 font-semibold text-zinc-900 bg-zinc-50"
                        >
                          {[
                            'Pending',
                            'Confirmed',
                            'Processing',
                            'Shipped',
                            'Out for Delivery',
                            'Delivered',
                          ].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'earnings' && (
            <div className="space-y-6">
              <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-zinc-900">
                      Withdraw PKR Earnings
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Available balance:{' '}
                      <strong className="text-zinc-900 tabular-nums">
                        {formatPkr(activeSeller.availableBalancePkr)}
                      </strong>
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Number(wdAmount);
                    if (!amt || amt <= 0 || amt > activeSeller.availableBalancePkr) return;
                    onRequestWithdrawal({
                      sellerId: activeSeller.id,
                      sellerName: activeSeller.name,
                      amountPkr: amt,
                      method: wdMethod,
                      accountTitle: wdTitle.trim() || activeSeller.ownerName,
                      accountNumber: wdAccount.trim(),
                    });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    type="number"
                    value={wdAmount}
                    onChange={(e) => setWdAmount(e.target.value)}
                    placeholder="Amount PKR"
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 tabular-nums"
                  />
                  <select
                    value={wdMethod}
                    onChange={(e) =>
                      setWdMethod(e.target.value as WithdrawalRequest['method'])
                    }
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 bg-white"
                  >
                    <option value="JazzCash">JazzCash</option>
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="Bank IBAN">Bank IBAN</option>
                  </select>
                  <input
                    value={wdAccount}
                    onChange={(e) => setWdAccount(e.target.value)}
                    placeholder="Mobile or IBAN"
                    className="text-xs border border-zinc-200 rounded-xl px-3 py-2.5 font-mono"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold shadow-sm shadow-[#FF385C]/25 transition-colors"
                  >
                    Request Withdrawal
                  </button>
                </form>

                <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-2xl bg-white/70">
                  {sellerWithdrawals.map((w) => (
                    <div key={w.id} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-zinc-900">
                          {w.method} · {w.accountNumber}
                        </div>
                        <div className="text-zinc-400 tabular-nums">{w.requestedAt}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-zinc-900 tabular-nums">
                          {formatPkr(w.amountPkr)}
                        </div>
                        <div className="text-[#FF385C] font-semibold">{w.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'promotions' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Store Deals &amp; Flash Sale Campaigns
              </h2>
              <div className="space-y-3">
                {sellerProducts.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl border border-zinc-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-zinc-900 truncate">{p.title}</div>
                      <div className="text-zinc-500 tabular-nums">
                        Current: {formatPkr(p.pricePkr)} · MRP: {formatPkr(p.originalPricePkr)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFlashPromo(p.id, 10)}
                      className={`px-3.5 py-2 rounded-full font-semibold whitespace-nowrap transition-colors ${
                        p.isFlashSale
                          ? 'bg-[#FF385C] text-white shadow-sm'
                          : 'border border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                      }`}
                    >
                      {p.isFlashSale ? 'In Flash Sale (Click to End)' : 'Apply 10% Flash Deal'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'live' && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 max-w-xl">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Go Live — Seller Video Shopping Studio
              </h2>
              <p className="text-xs text-zinc-500">
                Broadcast a live product demonstration to shoppers on the BazaarPK home feed.
              </p>
              <input
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                placeholder="Live Stream Title"
                className="w-full text-xs border border-zinc-200 rounded-xl px-3.5 py-2.5"
              />
              <select
                value={liveProductId}
                onChange={(e) => setLiveProductId(e.target.value)}
                className="w-full text-xs border border-zinc-200 rounded-xl px-3.5 py-2.5 bg-white"
              >
                {sellerProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    Pin: {p.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  onLaunchLiveStream({
                    title: liveTitle,
                    sellerId: activeSeller.id,
                    sellerName: activeSeller.name,
                    hostName: activeSeller.ownerName,
                    featuredProductIds: liveProductId ? [liveProductId] : [],
                    scheduleLabel: 'Live Now',
                    category: activeSeller.categoryFocus,
                  })
                }
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm shadow-[#FF385C]/25 transition-colors"
              >
                <Radio className="w-4 h-4" />
                <span>Start Live Stream on Home Feed</span>
              </button>
            </div>
          )}

          {tab === 'messages' && (
            <div className="space-y-6">
              <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-zinc-900">Buyer Chat Inbox</h2>
                {chats.map((thread) => (
                  <div key={thread.id} className="p-4 rounded-xl border border-zinc-200 space-y-3">
                    <div className="text-xs font-semibold text-zinc-900">
                      {thread.customerName} ·{' '}
                      <span className="font-normal text-zinc-500">{thread.productTitle}</span>
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {thread.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`text-xs p-2.5 rounded-xl max-w-md ${
                            m.sender === 'seller'
                              ? 'bg-zinc-900 text-white ml-auto'
                              : 'bg-zinc-100 text-zinc-800'
                          }`}
                        >
                          {m.text}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={chatReplyMap[thread.id] || ''}
                        onChange={(e) =>
                          setChatReplyMap((prev) => ({ ...prev, [thread.id]: e.target.value }))
                        }
                        placeholder="Reply to customer..."
                        className="flex-1 text-xs border border-zinc-200 rounded-xl px-3 py-2"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const txt = (chatReplyMap[thread.id] || '').trim();
                          if (!txt) return;
                          onReplyChat(thread.id, txt);
                          setChatReplyMap((prev) => ({ ...prev, [thread.id]: '' }));
                        }}
                        className="px-4 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold transition-colors"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-zinc-900">Customer Reviews</h2>
                {sellerReviews.length === 0 ? (
                  <p className="text-xs text-zinc-500">No reviews yet for this store.</p>
                ) : (
                  <div className="space-y-3">
                    {sellerReviews.map(({ product, review }) => (
                      <div key={review.id} className="p-4 rounded-xl border border-zinc-200 text-xs space-y-2">
                        <div className="flex items-center justify-between font-semibold text-zinc-900">
                          <span>
                            {product.title} — {review.author}
                          </span>
                          <span className="inline-flex items-center gap-1 text-amber-500 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-500" />
                            {review.rating}
                          </span>
                        </div>
                        <p className="text-zinc-600">{review.comment}</p>
                        {review.sellerReply ? (
                          <div className="p-2 rounded-lg bg-zinc-50 text-zinc-700">
                            <strong>Your Reply:</strong> {review.sellerReply}
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <input
                              value={reviewReplyMap[review.id] || ''}
                              onChange={(e) =>
                                setReviewReplyMap((prev) => ({
                                  ...prev,
                                  [review.id]: e.target.value,
                                }))
                              }
                              placeholder="Write public seller response..."
                              className="flex-1 text-xs border border-zinc-200 rounded-lg px-3 py-1.5"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const txt = (reviewReplyMap[review.id] || '').trim();
                                if (!txt) return;
                                onReplyReview(product.id, review.id, txt);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
                            >
                              Reply
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
