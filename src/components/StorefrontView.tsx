import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  Star,
  Store,
  X,
} from 'lucide-react';
import type { Product, SellerStore } from '../types/marketplace';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface StorefrontViewProps {
  stores: SellerStore[];
  activeStoreId: string | 'all';
  products: Product[];
  wishlistIds: string[];
  onSelectStore: (storeId: string | 'all') => void;
  onBackHome: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenSellerChat: (sellerId: string, sellerName: string) => void;
}

export function StorefrontView({
  stores,
  activeStoreId,
  products,
  wishlistIds,
  onSelectStore,
  onBackHome,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onOpenSellerChat,
}: StorefrontViewProps) {
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'bestselling' | 'price-asc' | 'price-desc' | 'rating'>('bestselling');
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>([]);

  const approvedProducts = products.filter((p) => p.approvalStatus === 'Approved');
  const activeStore =
    activeStoreId === 'all' ? null : stores.find((s) => s.id === activeStoreId) || stores[0];

  const storeProducts = activeStore
    ? approvedProducts.filter((p) => p.sellerId === activeStore.id)
    : approvedProducts;

  const storeCategories = Array.from(new Set(storeProducts.map((p) => p.category)));

  const visibleProducts = storeProducts
    .filter((p) => selectedCategoryFilter === 'All' || p.category === selectedCategoryFilter)
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.pricePkr - b.pricePkr;
      if (sortBy === 'price-desc') return b.pricePkr - a.pricePkr;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.soldCount - a.soldCount;
    });

  const isFollowingStore = activeStore ? followedStoreIds.includes(activeStore.id) : false;
  const heroLeadProduct = storeProducts[0];

  return (
    <div className="min-h-screen bazaar-ambient-bg">
      {/* Sticky Minimal Subpage App Bar (No Marketplace Header/Footer) */}
      <div className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-white/70">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Go back"
              className="w-9 h-9 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-800 shrink-0 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-1.5">
              <span className="font-display text-sm sm:text-base font-bold text-zinc-900 truncate">
                {activeStore ? activeStore.name : 'Marketplace Stores'}
              </span>
              {activeStore?.verificationStatus === 'Verified' && (
                <BadgeCheck className="w-4 h-4 text-[#FF385C] shrink-0" />
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Switch store"
              value={activeStore ? activeStore.id : 'all'}
              onChange={(e) => {
                onSelectStore(e.target.value);
                setSelectedCategoryFilter('All');
              }}
              className="text-xs font-semibold bg-white/90 border border-zinc-200 rounded-full px-3 py-2 text-zinc-800 max-w-[150px] sm:max-w-xs"
            >
              <option value="all">All Stores ({stores.length})</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {activeStore && (
              <button
                type="button"
                onClick={() => onOpenSellerChat(activeStore.id, activeStore.name)}
                aria-label="Chat with store"
                className="w-9 h-9 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white flex items-center justify-center transition-colors shrink-0 shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">
        {/* Store Profile Banner or All-Stores Directory */}
        {activeStore ? (
          <section className="relative rounded-3xl overflow-hidden bg-zinc-950 text-white border border-zinc-800 shadow-sm">
            {heroLeadProduct && (
              <div className="absolute inset-0 opacity-35">
                <ProductVisual
                  imageUrl={heroLeadProduct.imageUrl}
                  visualType={heroLeadProduct.visualType}
                  title={activeStore.name}
                />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/95 via-zinc-950/80 to-rose-950/80" />

            <div className="relative z-10 p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-rose-400/70 shrink-0 shadow-md">
                  {heroLeadProduct ? (
                    <ProductVisual
                      imageUrl={heroLeadProduct.imageUrl}
                      visualType={heroLeadProduct.visualType}
                      title={activeStore.name}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-display text-xl font-bold text-white bg-[#FF385C]">
                      {activeStore.name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {activeStore.name}
                    </h1>
                    {activeStore.verificationStatus === 'Verified' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-300">
                        <BadgeCheck className="w-4 h-4" />
                        Verified Mall
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-300">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-400" />
                      {activeStore.city}, Pakistan
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {activeStore.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {activeStore.totalOrders.toLocaleString()} orders
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeStore.responseRate} reply rate</span>
                  </div>

                  <p className="text-xs text-zinc-400">
                    Specializing in {activeStore.categoryFocus} · {storeProducts.length} Live SKUs
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setFollowedStoreIds((prev) =>
                      prev.includes(activeStore.id)
                        ? prev.filter((id) => id !== activeStore.id)
                        : [...prev, activeStore.id]
                    )
                  }
                  className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    isFollowingStore
                      ? 'bg-white text-zinc-900'
                      : 'bg-[#FF385C] hover:bg-[#E11D48] text-white'
                  }`}
                >
                  {isFollowingStore ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Follow Store</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenSellerChat(activeStore.id, activeStore.name)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {stores.map((store) => {
              const storeItems = approvedProducts.filter((p) => p.sellerId === store.id);
              const cover = storeItems[0];
              return (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => onSelectStore(store.id)}
                  className="bg-white/90 backdrop-blur-md border border-white hover:border-rose-200 rounded-3xl overflow-hidden text-left transition-colors flex flex-col justify-between shadow-sm"
                >
                  <div className="relative h-24 w-full bg-zinc-100">
                    {cover && (
                      <ProductVisual
                        imageUrl={cover.imageUrl}
                        visualType={cover.visualType}
                        title={store.name}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <span className="absolute bottom-2 left-3 text-[11px] font-semibold text-white inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      {store.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-sm font-bold text-zinc-900 truncate">{store.name}</div>
                      <div className="text-xs text-zinc-500 truncate">
                        {store.city} · {store.categoryFocus}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                      <span className="text-zinc-600 tabular-nums">{storeItems.length} SKUs</span>
                      <span className="text-[#FF385C] font-semibold">Visit Shop</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </section>
        )}

        {/* Store Filter Bar + Daraz 2-Column Listed Products Grid */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter('All')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
                  selectedCategoryFilter === 'All'
                    ? 'bg-[#FF385C] text-white border-[#FF385C]'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                All Listed ({storeProducts.length})
              </button>
              {storeCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
                    selectedCategoryFilter === cat
                      ? 'bg-[#FF385C] text-white border-[#FF385C]'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <select
              aria-label="Sort store products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs font-semibold bg-white border border-zinc-200 rounded-xl px-3 py-2 text-zinc-900"
            >
              <option value="bestselling">Best Selling</option>
              <option value="rating">Top Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-2">
              <Package className="w-8 h-8 text-zinc-400 mx-auto" />
              <p className="text-sm font-semibold text-zinc-900">
                No listed products match this store filter yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onOpenProduct={onOpenProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------------- Cash Back Offer Modal ---------------- */
export interface CashBackOffer {
  id: string;
  storeName: string;
  rateLabel: string;
  title: string;
  subtitle: string;
  couponCode: string;
  terms: string;
}

interface CashBackModalProps {
  offer: CashBackOffer;
  onClose: () => void;
  onContinue: (offer: CashBackOffer) => void;
}

export function CashBackModal({ offer, onClose, onContinue }: CashBackModalProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={offer.title}
    >
      <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl">
        <div className="relative bg-gradient-to-br from-rose-50 via-pink-50 to-indigo-50 px-6 pt-8 pb-6 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/90 border border-zinc-200 text-zinc-600 hover:text-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-16 h-16 rounded-2xl bg-[#FF385C] text-white mx-auto flex flex-col items-center justify-center shadow-md mb-4">
            <Store className="w-6 h-6" />
          </div>

          <h2 className="font-display text-2xl font-bold text-zinc-900">{offer.rateLabel}</h2>
          <p className="text-sm font-medium text-zinc-600 mt-1">at {offer.storeName}</p>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-900">
              <span>Terms &amp; Exclusions</span>
              <span className="inline-flex items-center gap-1 text-[#FF385C]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Code: {offer.couponCode}
              </span>
            </div>
            <p className={`text-xs text-zinc-600 leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}>
              {offer.terms}
            </p>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="text-xs font-semibold text-[#FF385C] inline-flex items-center gap-1 hover:underline"
            >
              <span>{expanded ? 'Show Less' : 'See More'}</span>
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onContinue(offer)}
            className="w-full min-h-[48px] rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-sm font-semibold transition-colors"
          >
            Continue to {offer.storeName}
          </button>
        </div>
      </div>
    </div>
  );
}
