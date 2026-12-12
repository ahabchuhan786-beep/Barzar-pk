import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  Footprints,
  Gamepad2,
  Headphones,
  Heart,
  Laptop,
  LayoutGrid,
  MapPin,
  Megaphone,
  Pause,
  Play,
  Radio,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Tag,
  TrendingUp,
  Truck,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { PAKISTAN_CITIES } from '../data/marketplaceData';
import type { LiveStream, Product, SellerStore } from '../types/marketplace';
import { formatPkr, getDiscountPct } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';
import type { CashBackOffer } from './StorefrontView';

type CollectionFeed =
  | 'all'
  | 'deals'
  | 'bestsellers'
  | 'trending'
  | 'recommended'
  | 'new'
  | 'recent'
  | 'sponsored';

interface CustomerHomeProps {
  products: Product[];
  sellers: SellerStore[];
  liveStreams: LiveStream[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  selectedCity: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenCategoriesSearch: () => void;
  onChangeCity: (city: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectCategory: (categoryName: string, brand?: string) => void;
  onOpenStorefront: (storeId: string | 'all') => void;
  onOpenCashBackOffer: (offer: CashBackOffer) => void;
  onWatchLiveStream: (stream: LiveStream) => void;
  onOpenSellerPortal: () => void;
}

const CASHBACK_OFFERS: CashBackOffer[] = [
  {
    id: 'cb-1',
    storeName: 'Lahore Tech Collective',
    rateLabel: '13% Cash Back Activated',
    title: 'Up to 30% Off Studio Audio & Laptops',
    subtitle: 'Plus 13% Wallet Cash Back on JazzCash / Easypaisa checkout',
    couponCode: 'BAZAAR10',
    terms:
      'Cash Back is credited to your BazaarPK Wallet after order delivery across verified Pakistani cities (Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan). Valid on orders above Rs. 5,000 when paid via JazzCash, Easypaisa, or BazaarPK Wallet.',
  },
  {
    id: 'cb-2',
    storeName: 'Karachi Gourmet Pantry',
    rateLabel: '5% Cash Back on Pantry & Tea',
    title: '5% Cash Back on Pantry & Tea',
    subtitle: 'Tapal, Guard Basmati & Shan bundles delivered next day',
    couponCode: 'WELCOME250',
    terms:
      'Valid on all Grocery & Pantry orders placed inside BazaarPK. Instant 5% credit applies to orders delivered within 24 hours across major metro zones.',
  },
  {
    id: 'cb-3',
    storeName: 'Lyallpur Heritage Looms',
    rateLabel: '15% Winter Cash Back',
    title: '15% Off Lawn, Kurtas & Chappals',
    subtitle: 'Faisalabad cotton & handcrafted leather collection',
    couponCode: 'WINTER15',
    terms:
      'Applicable on Men’s & Women’s Fashion listings above Rs. 6,000. Includes free 14-day size exchange across Pakistan.',
  },
];

const QUICK_ICON_ITEMS = [
  { label: 'Trending', icon: Flame, actionType: 'feed' as const, value: 'trending' as CollectionFeed },
  { label: 'Best', icon: Sparkles, actionType: 'feed' as const, value: 'bestsellers' as CollectionFeed },
  { label: 'Deals', icon: Tag, actionType: 'feed' as const, value: 'deals' as CollectionFeed },
  { label: 'Mobiles', icon: Smartphone, actionType: 'category' as const, value: 'Mobiles & Accessories' },
  { label: 'Audio', icon: Headphones, actionType: 'category' as const, value: 'Electronics' },
  { label: 'Laptops', icon: Laptop, actionType: 'category' as const, value: 'Computers & Laptops' },
  { label: "Men's", icon: Shirt, actionType: 'category' as const, value: "Men's Fashion" },
  { label: "Women's", icon: ShoppingBag, actionType: 'category' as const, value: "Women's Fashion" },
  { label: 'Sports', icon: Footprints, actionType: 'category' as const, value: 'Sports & Fitness' },
  { label: 'Grocery', icon: Utensils, actionType: 'category' as const, value: 'Grocery' },
  { label: 'Beauty', icon: Sparkles, actionType: 'category' as const, value: 'Beauty & Personal Care' },
  { label: 'Toys', icon: Gamepad2, actionType: 'category' as const, value: 'Toys & Games' },
];

export function CustomerHome({
  products,
  sellers,
  liveStreams,
  wishlistIds,
  recentlyViewedIds,
  selectedCity,
  searchQuery,
  onSearchChange,
  onOpenCategoriesSearch,
  onChangeCity,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onSelectCategory,
  onOpenStorefront,
  onOpenCashBackOffer,
  onWatchLiveStream,
  onOpenSellerPortal,
}: CustomerHomeProps) {
  const [activeFeed, setActiveFeed] = useState<CollectionFeed>('trending');
  const [selectedTileLabel, setSelectedTileLabel] = useState<string>('Trending');
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [swipeExitDir, setSwipeExitDir] = useState<'left' | 'right' | null>(null);
  const swipePointerRef = useRef<{ startX: number; startY: number; active: boolean; moved: boolean }>({
    startX: 0,
    startY: 0,
    active: false,
    moved: false,
  });
  const [selectedStoreIdFilter, setSelectedStoreIdFilter] = useState<string>('all');
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [storyProgress, setStoryProgress] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const [viewedStoryIds, setViewedStoryIds] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const approvedProducts = useMemo(
    () => products.filter((p) => p.approvalStatus === 'Approved'),
    [products]
  );

  // Tinder-style Swipeable "Most Loved" Deck
  const heroProducts = useMemo(() => {
    const sorted = [...approvedProducts].sort((a, b) => b.rating * b.soldCount - a.rating * a.soldCount);
    return sorted.slice(0, 8);
  }, [approvedProducts]);

  const activeHeroIdx = heroProducts.length > 0 ? heroSlideIdx % heroProducts.length : 0;
  const nextHeroIdx = heroProducts.length > 0 ? (activeHeroIdx + 1) % heroProducts.length : 0;
  const activeHeroProduct = heroProducts[activeHeroIdx] || approvedProducts[0];
  const nextHeroProduct = heroProducts[nextHeroIdx] || activeHeroProduct;

  const triggerTinderSwipe = (direction: 'left' | 'right') => {
    if (!activeHeroProduct || swipeExitDir) return;
    setSwipeExitDir(direction);
    setDragX(direction === 'right' ? 420 : -420);
    setIsDraggingCard(false);

    if (direction === 'right' && !wishlistIds.includes(activeHeroProduct.id)) {
      onToggleWishlist(activeHeroProduct.id);
    }

    window.setTimeout(() => {
      setHeroSlideIdx((prev) => (prev + 1) % Math.max(1, heroProducts.length));
      setSwipeExitDir(null);
      setDragX(0);
    }, 220);
  };

  // "Discover nearby" showcase prioritized by selected city
  const discoverNearbyProducts = useMemo(() => {
    const cityMatches = approvedProducts.filter(
      (p) => p.sellerCity.toLowerCase() === selectedCity.toLowerCase()
    );
    const others = approvedProducts.filter(
      (p) => p.sellerCity.toLowerCase() !== selectedCity.toLowerCase()
    );
    return [...cityMatches, ...others].slice(0, 4);
  }, [approvedProducts, selectedCity]);

  // Real-time synced Search preview connected to Categories
  const exploreProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return approvedProducts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sellerName.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      )
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 6);
  }, [approvedProducts, searchQuery]);

  const flashDeals = useMemo(
    () => approvedProducts.filter((p) => p.isFlashSale).slice(0, 3),
    [approvedProducts]
  );

  const popularShopProducts = useMemo(
    () => approvedProducts.filter((p) => p.isBestSeller || p.imageUrl).slice(0, 4),
    [approvedProducts]
  );

  const storeListedProducts = useMemo(() => {
    if (selectedStoreIdFilter === 'all') return approvedProducts.slice(0, 8);
    return approvedProducts.filter((p) => p.sellerId === selectedStoreIdFilter);
  }, [approvedProducts, selectedStoreIdFilter]);

  const feedProducts = useMemo(() => {
    switch (activeFeed) {
      case 'deals':
        return approvedProducts.filter(
          (p) => p.isFlashSale || getDiscountPct(p.pricePkr, p.originalPricePkr) >= 15
        );
      case 'bestsellers':
        return approvedProducts.filter((p) => p.isBestSeller);
      case 'trending':
        return approvedProducts.filter((p) => p.isTrending);
      case 'new':
        return approvedProducts.filter((p) => p.isNewArrival);
      case 'sponsored':
        return approvedProducts.filter((p) => p.isSponsored);
      case 'recent': {
        const mapped = recentlyViewedIds
          .map((id) => approvedProducts.find((p) => p.id === id))
          .filter((p): p is Product => Boolean(p));
        return mapped.length > 0 ? mapped : approvedProducts.slice(0, 4);
      }
      case 'recommended':
        return [...approvedProducts].sort((a, b) => b.rating - a.rating).slice(0, 8);
      case 'all':
      default:
        return approvedProducts;
    }
  }, [activeFeed, approvedProducts, recentlyViewedIds]);

  // Curated Instagram-style Seller & Product Stories
  const stories = useMemo(() => {
    const storyItems = [
      {
        id: 'story-flash',
        label: 'Flash Drop',
        sellerName: 'BazaarPK Deals',
        city: selectedCity,
        timeAgo: '18m ago',
        headline: 'Up to 30% Off Studio Audio & Flagship Gear',
        product: approvedProducts.find((p) => p.id === 'prod-101') || approvedProducts[0],
      },
      ...sellers.slice(0, 7).map((seller, idx) => {
        const sellerProd =
          approvedProducts.find((p) => p.sellerId === seller.id) ||
          approvedProducts[idx % approvedProducts.length];
        return {
          id: `story-${seller.id}`,
          label: seller.name.split(' ')[0],
          sellerName: seller.name,
          city: seller.city,
          timeAgo: `${(idx + 1) * 25}m ago`,
          headline: `${sellerProd?.title || seller.categoryFocus} — Fresh Stock Live`,
          product: sellerProd,
        };
      }),
    ].filter((s) => Boolean(s.product));
    return storyItems;
  }, [approvedProducts, sellers, selectedCity]);

  const openStory = (idx: number) => {
    setActiveStoryIndex(idx);
    setStoryProgress(0);
    setStoryPaused(false);
    const id = stories[idx]?.id;
    if (id) {
      setViewedStoryIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  useEffect(() => {
    if (activeStoryIndex === null || storyPaused) return;
    const interval = window.setInterval(() => {
      setStoryProgress((prev) => {
        if (prev >= 100) {
          if (activeStoryIndex < stories.length - 1) {
            const nextIdx = activeStoryIndex + 1;
            setActiveStoryIndex(nextIdx);
            const nextId = stories[nextIdx]?.id;
            if (nextId) {
              setViewedStoryIds((v) => (v.includes(nextId) ? v : [...v, nextId]));
            }
            return 0;
          }
          setActiveStoryIndex(null);
          return 0;
        }
        return prev + 2.2;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [activeStoryIndex, storyPaused, stories]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-8 sm:py-5 space-y-6">
      {/* 1. Location Selector Above Empty Search Bar (Connected to Categories Search) */}
      <section className="space-y-3.5">
        <div className="space-y-2.5">
          {/* Location Above Search */}
          <div className="flex items-center justify-between px-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white shadow-[0_4px_14px_rgba(15,23,42,0.05)] text-xs">
              <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" />
              <label htmlFor="home-city-select" className="text-zinc-500 font-medium">
                Deliver to
              </label>
              <select
                id="home-city-select"
                aria-label="Deliver to city"
                value={selectedCity}
                onChange={(e) => onChangeCity(e.target.value)}
                className="bg-transparent font-bold text-zinc-900 focus:outline-none cursor-pointer"
              >
                {PAKISTAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Empty Home Search Bar (Only "Search" text) Connected to Categories */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onOpenCategoriesSearch();
            }}
            className="rounded-full bg-white/92 backdrop-blur-xl shadow-[0_14px_34px_rgba(15,23,42,0.08)] border border-white p-1.5 pl-4 flex items-center gap-2.5"
          >
            <Search className="w-4.5 h-4.5 text-zinc-600 shrink-0 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              aria-label="Search marketplace"
              className="flex-1 min-w-0 h-10 text-sm font-medium text-zinc-900 placeholder:text-zinc-500 bg-transparent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search in Categories"
              className="w-10 h-10 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(255,56,92,0.36)] transition-all active:scale-95"
            >
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </form>
        </div>

        {/* Live Search Preview Strip when typing on Home, with direct jump to Categories */}
        {searchQuery.trim().length > 0 && (
          <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-white shadow-[0_12px_30px_rgba(15,23,42,0.07)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-bold text-zinc-900">
                Matching Products ({exploreProducts.length})
              </span>
              <button
                type="button"
                onClick={onOpenCategoriesSearch}
                className="text-[#FF385C] font-semibold hover:underline inline-flex items-center gap-1"
              >
                <span>Open in Categories</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {exploreProducts.length === 0 ? (
                <div className="col-span-full py-6 text-center text-xs text-zinc-500">
                  No items match &quot;{searchQuery}&quot;.
                </div>
              ) : (
                exploreProducts.map((item) => (
                  <div
                    key={item.id}
                    className="group relative aspect-square rounded-2xl overflow-hidden bg-zinc-200 border border-white shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(item)}
                      aria-label={item.title}
                      className="w-full h-full block text-left"
                    >
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        visualType={item.visualType}
                        title={item.title}
                        className="transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <div className="absolute bottom-1.5 left-2 right-2 text-white">
                        <div className="text-[11px] font-bold tabular-nums leading-tight">
                          {formatPkr(item.pricePkr)}
                        </div>
                        <div className="text-[10px] text-zinc-200 truncate">{item.brand}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToCart(item)}
                      aria-label={`Quick add ${item.title}`}
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/95 text-zinc-900 hover:bg-[#FF385C] hover:text-white flex items-center justify-center shadow-xs transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 2. Frosted Rounded Category Tiles Strip */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 px-0.5">
          {QUICK_ICON_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = selectedTileLabel === item.label;
            return (
              <button
                key={item.label}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => {
                  setSelectedTileLabel(item.label);
                  if (item.actionType === 'feed') {
                    setActiveFeed(item.value);
                  } else {
                    onSelectCategory(item.value);
                  }
                }}
                className={`relative rounded-2xl px-3.5 py-2.5 min-w-[74px] flex flex-col items-center gap-1 shrink-0 transition-all backdrop-blur-md border ${
                  isActive
                    ? 'bg-white border-white shadow-[0_8px_20px_rgba(255,56,92,0.14)] text-[#FF385C]'
                    : 'bg-white/75 border-white/80 hover:bg-white text-zinc-600 hover:text-zinc-900 shadow-[0_4px_12px_rgba(15,23,42,0.04)]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.1 : 1.75} />
                <span className="text-[11px] font-semibold whitespace-nowrap">
                  {item.label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-7 h-[2.5px] rounded-full bg-[#FF385C]" />
                )}
              </button>
            );
          })}
        </div>

        {/* 3. Tinder-Style Swipeable "Most Loved" Card Deck (Right Swipe = Love, Left Swipe = Skip) */}
        {activeHeroProduct && (
          <div className="space-y-4">
            <div className="relative pt-1 pb-3">
              {/* Next Card Stacked Behind for Depth */}
              {nextHeroProduct && nextHeroProduct.id !== activeHeroProduct.id && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-3 top-3 bottom-0 rounded-[28px] overflow-hidden bg-zinc-800 border border-white/50 shadow-lg scale-[0.96] opacity-80 pointer-events-none"
                >
                  <ProductVisual
                    imageUrl={nextHeroProduct.imageUrl}
                    visualType={nextHeroProduct.visualType}
                    title={nextHeroProduct.title}
                  />
                  <div className="absolute inset-0 bg-black/35" />
                </div>
              )}

              {/* Active Swipeable Top Card */}
              <div
                onPointerDown={(e) => {
                  swipePointerRef.current = {
                    startX: e.clientX,
                    startY: e.clientY,
                    active: true,
                    moved: false,
                  };
                  setIsDraggingCard(true);
                }}
                onPointerMove={(e) => {
                  if (!swipePointerRef.current.active || swipeExitDir) return;
                  const dx = e.clientX - swipePointerRef.current.startX;
                  const dy = e.clientY - swipePointerRef.current.startY;
                  if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 0.8) {
                    swipePointerRef.current.moved = true;
                    setDragX(dx);
                  }
                }}
                onPointerUp={() => {
                  if (!swipePointerRef.current.active) return;
                  swipePointerRef.current.active = false;
                  setIsDraggingCard(false);
                  if (dragX > 85) {
                    triggerTinderSwipe('right');
                  } else if (dragX < -85) {
                    triggerTinderSwipe('left');
                  } else {
                    setDragX(0);
                  }
                }}
                onPointerCancel={() => {
                  swipePointerRef.current.active = false;
                  setIsDraggingCard(false);
                  setDragX(0);
                }}
                onPointerLeave={() => {
                  if (!swipePointerRef.current.active) return;
                  swipePointerRef.current.active = false;
                  setIsDraggingCard(false);
                  if (dragX > 85) {
                    triggerTinderSwipe('right');
                  } else if (dragX < -85) {
                    triggerTinderSwipe('left');
                  } else {
                    setDragX(0);
                  }
                }}
                style={{
                  touchAction: 'pan-y',
                  transform: `translateX(${dragX}px) rotate(${(dragX * 0.045).toFixed(2)}deg)`,
                  transition: isDraggingCard
                    ? 'none'
                    : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative z-10 rounded-[28px] overflow-hidden bg-zinc-900 shadow-[0_22px_52px_rgba(15,23,42,0.18)] border border-white/70 aspect-[16/11] sm:aspect-[16/8] lg:aspect-[21/9] select-none cursor-grab active:cursor-grabbing group"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (!swipePointerRef.current.moved) {
                      onOpenProduct(activeHeroProduct);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onOpenProduct(activeHeroProduct);
                  }}
                  className="w-full h-full block text-left"
                >
                  <ProductVisual
                    imageUrl={activeHeroProduct.imageUrl}
                    visualType={activeHeroProduct.visualType}
                    title={activeHeroProduct.title}
                    className="pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15 pointer-events-none" />
                </div>

                {/* Tinder Right-Swipe "LOVED" Stamp */}
                {dragX > 20 && (
                  <div
                    style={{ opacity: Math.min(1, (dragX - 20) / 80) }}
                    className="absolute top-14 left-6 z-20 px-4 py-1.5 rounded-2xl border-[3px] border-[#FF385C] bg-white/95 text-[#FF385C] font-display text-lg font-extrabold tracking-wider -rotate-12 shadow-lg pointer-events-none"
                  >
                    LOVED ♥
                  </div>
                )}

                {/* Tinder Left-Swipe "PASS" Stamp */}
                {dragX < -20 && (
                  <div
                    style={{ opacity: Math.min(1, (-dragX - 20) / 80) }}
                    className="absolute top-14 right-6 z-20 px-4 py-1.5 rounded-2xl border-[3px] border-zinc-800 bg-white/95 text-zinc-900 font-display text-lg font-extrabold tracking-wider rotate-12 shadow-lg pointer-events-none"
                  >
                    PASS
                  </div>
                )}

                {/* Top-left "Most Loved" Frosted Pill */}
                <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-md text-zinc-900 text-xs font-semibold shadow-sm">
                    <Flame className="w-3.5 h-3.5 text-[#FF385C] fill-[#FF385C]" />
                    <span>Most Loved</span>
                  </span>
                </div>

                {/* Top-right Circular Frosted Heart Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWishlist(activeHeroProduct.id);
                  }}
                  aria-label={
                    wishlistIds.includes(activeHeroProduct.id)
                      ? 'Remove from wishlist'
                      : 'Save to wishlist'
                  }
                  className={`absolute top-3.5 right-3.5 sm:top-5 sm:right-5 w-10 h-10 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors shadow-sm ${
                    wishlistIds.includes(activeHeroProduct.id)
                      ? 'bg-[#FF385C] border-[#FF385C] text-white'
                      : 'bg-black/30 hover:bg-black/45 border-white/30 text-white'
                  }`}
                >
                  <Heart
                    className="w-4.5 h-4.5"
                    fill={wishlistIds.includes(activeHeroProduct.id) ? 'currentColor' : 'none'}
                  />
                </button>

                {/* Bottom Metadata + Frosted Dark Price & Pink Arrow Pill */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-6 sm:right-6 flex items-end justify-between gap-3 pointer-events-none">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(activeHeroProduct)}
                    className="min-w-0 text-left space-y-0.5 pointer-events-auto"
                  >
                    <div className="flex items-center gap-1.5 text-white font-display text-base sm:text-xl font-bold drop-shadow-xs">
                      <MapPin className="w-4 h-4 text-[#FF385C] shrink-0" />
                      <span className="truncate">
                        {activeHeroProduct.sellerCity}, Pakistan
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-white/90 truncate max-w-[210px] sm:max-w-md font-medium">
                      {activeHeroProduct.title} · {activeHeroProduct.sellerName}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-white/90 pt-0.5 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="font-bold">{activeHeroProduct.rating.toFixed(2)}</span>
                      <span className="text-white/75">
                        ({activeHeroProduct.soldCount.toLocaleString()} sold)
                      </span>
                    </div>
                  </button>

                  <div className="pointer-events-auto rounded-full bg-black/55 backdrop-blur-md border border-white/20 p-1.5 pl-3.5 sm:pl-4 flex items-center gap-2.5 sm:gap-3 shrink-0 shadow-lg">
                    <div className="text-right tabular-nums leading-tight">
                      <div className="text-xs sm:text-sm font-bold text-white whitespace-nowrap">
                        {formatPkr(activeHeroProduct.pricePkr)}
                      </div>
                      <div className="text-[10px] text-white/70 whitespace-nowrap">
                        COD eligible
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(activeHeroProduct)}
                      aria-label={`View ${activeHeroProduct.title}`}
                      className="w-9 h-9 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(255,56,92,0.4)] transition-transform active:scale-95"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tinder Quick Controls: Left Swipe (Pass) · Dots · Right Swipe (Love) */}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => triggerTinderSwipe('left')}
                aria-label="Swipe left to skip"
                className="w-10 h-10 rounded-full bg-white/95 hover:bg-zinc-100 border border-white shadow-[0_6px_16px_rgba(15,23,42,0.08)] text-zinc-700 flex items-center justify-center transition-transform active:scale-90"
              >
                <X className="w-4.5 h-4.5" strokeWidth={2.5} />
              </button>

              <div className="flex items-center gap-1.5">
                {heroProducts.map((hp, idx) => {
                  const active = idx === activeHeroIdx;
                  return (
                    <button
                      key={hp.id}
                      type="button"
                      aria-label={`Show featured item ${idx + 1}`}
                      onClick={() => setHeroSlideIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        active ? 'w-5 bg-[#FF385C]' : 'w-1.5 bg-zinc-300 hover:bg-zinc-400'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => triggerTinderSwipe('right')}
                aria-label="Swipe right to love and save"
                className="w-10 h-10 rounded-full bg-[#FF385C] hover:bg-[#E11D48] border border-white shadow-[0_8px_20px_rgba(255,56,92,0.32)] text-white flex items-center justify-center transition-transform active:scale-90"
              >
                <Heart className="w-4.5 h-4.5 fill-white" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. "Discover in {City}" Showcase Strip (Matches "Discover nearby" in Screenshot) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900">
              Discover in {selectedCity}
            </h2>
            <Sparkles className="w-4 h-4 text-[#FF385C]" />
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-white shadow-[0_4px_12px_rgba(15,23,42,0.06)] text-xs font-semibold text-zinc-800 inline-flex items-center gap-1 transition-colors"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-flow-col auto-cols-[44%] sm:auto-cols-[31%] lg:grid-cols-4 lg:grid-flow-row gap-3 overflow-x-auto no-scrollbar pb-1">
          {discoverNearbyProducts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenProduct(item)}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-200 shadow-[0_8px_22px_rgba(15,23,42,0.08)] border border-white text-left"
            >
              <ProductVisual
                imageUrl={item.imageUrl}
                visualType={item.visualType}
                title={item.title}
                className="transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                <div className="min-w-0 text-white">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-white/90 truncate">
                    <MapPin className="w-3 h-3 text-[#FF385C] shrink-0" />
                    <span className="truncate">{item.sellerCity}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold tabular-nums leading-tight mt-0.5">
                    {formatPkr(item.pricePkr)}
                  </div>
                </div>
                <span className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shrink-0 group-hover:bg-[#FF385C] group-hover:border-[#FF385C] transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Instagram-Style Stories Ring Strip */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
            Live Store Stories
          </h2>
          <span className="text-xs font-semibold text-[#FF385C]">Tap to watch</span>
        </div>
        <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-1 px-0.5">
          {stories.map((story, idx) => {
            const isViewed = viewedStoryIds.includes(story.id);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => openStory(idx)}
                className="flex flex-col items-center gap-1.5 shrink-0 group w-[66px]"
              >
                <div
                  className={`w-16 h-16 rounded-full p-[2.5px] transition-transform group-hover:scale-105 ${
                    isViewed
                      ? 'bg-zinc-300'
                      : 'bg-gradient-to-tr from-[#FF385C] via-rose-400 to-amber-400'
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-white p-[2px] overflow-hidden">
                    <ProductVisual
                      imageUrl={story.product.imageUrl}
                      visualType={story.product.visualType}
                      title={story.sellerName}
                      className="rounded-full"
                    />
                  </div>
                </div>
                <span className="text-[11px] font-medium text-zinc-700 truncate w-full text-center">
                  {story.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Popular Stores Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#FF385C]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
              Popular Stores
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenStorefront('all')}
            className="text-xs font-semibold text-[#FF385C] hover:text-[#E11D48] inline-flex items-center gap-1"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {sellers
            .filter((s) => s.verificationStatus === 'Verified')
            .slice(0, 6)
            .map((seller) => {
              const skuCount = approvedProducts.filter((p) => p.sellerId === seller.id).length;
              const initials = seller.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('');
              return (
                <button
                  key={seller.id}
                  type="button"
                  onClick={() => onOpenStorefront(seller.id)}
                  className="bg-white/90 backdrop-blur-md border border-white hover:border-rose-200 rounded-2xl p-3.5 text-left flex flex-col justify-between gap-2 shadow-[0_6px_18px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-rose-50 text-[#FF385C] font-display text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                    <span className="text-[11px] font-semibold text-zinc-700 inline-flex items-center gap-0.5 tabular-nums">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      {seller.rating.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-900 truncate">{seller.name}</div>
                    <div className="text-[11px] text-zinc-500 tabular-nums">
                      {seller.city} · {skuCount} SKUs
                    </div>
                  </div>
                </button>
              );
            })}
        </div>
      </section>

      {/* 7. Deals You'll Love & Cash Back Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#FF385C]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
              Deals you&apos;ll love
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveFeed('deals')}
            className="text-xs font-semibold text-[#FF385C] hover:text-[#E11D48] inline-flex items-center gap-1"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Primary Coral-Rose Promo Card */}
          <div className="lg:col-span-6 rounded-3xl overflow-hidden bg-gradient-to-r from-[#FF385C] via-rose-500 to-pink-500 text-white p-5 sm:p-6 flex items-center justify-between gap-4 relative shadow-[0_14px_34px_rgba(255,56,92,0.22)]">
            <div className="space-y-2 max-w-xs z-10">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-100">
                <Store className="w-3.5 h-3.5" />
                BazaarPK Super Deals
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                Up to 35% off Flagship Audio &amp; Summer Lawn
              </h3>
              <p className="text-xs text-rose-50">
                Extra 13% Wallet Cash Back · Code BAZAAR10
              </p>
              <button
                type="button"
                onClick={() => onOpenCashBackOffer(CASHBACK_OFFERS[0])}
                className="mt-2 min-h-[38px] px-4 py-2 rounded-full bg-white text-zinc-900 hover:bg-rose-50 text-xs font-semibold transition-colors shadow-xs"
              >
                Shop Now
              </button>
            </div>
            <div className="w-32 sm:w-44 aspect-[4/3] rounded-2xl overflow-hidden bg-white/15 shrink-0 hidden sm:block border border-white/25">
              <img
                src="/src/assets/images/product_womens_fashion_1796593607889.jpg"
                alt="Deals showcase"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Cash Back Perks Cards */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
            {CASHBACK_OFFERS.slice(1).map((offer, idx) => (
              <div
                key={offer.id}
                className="bg-white/90 backdrop-blur-md border border-white rounded-3xl p-4 flex flex-col justify-between gap-3 shadow-[0_8px_22px_rgba(15,23,42,0.05)]"
              >
                <div>
                  <span className="text-xs font-bold text-[#FF385C] block">
                    {idx === 0 ? 'Get 5%' : 'Get 15%'}
                  </span>
                  <h3 className="font-display text-sm sm:text-base font-bold text-zinc-900 mt-0.5 line-clamp-2">
                    {offer.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-zinc-500 mt-1 line-clamp-2">
                    {offer.subtitle}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-100 gap-2">
                  <span className="text-[11px] text-zinc-500 truncate">{offer.storeName}</span>
                  <button
                    type="button"
                    onClick={() => onOpenCashBackOffer(offer)}
                    className="text-xs font-semibold text-[#FF385C] hover:underline whitespace-nowrap"
                  >
                    Activate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Popular Shop Visual Grid (2-up mobile Daraz style) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#FF385C]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
              Popular Shop
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenStorefront('all')}
            className="text-xs font-semibold text-[#FF385C] hover:text-[#E11D48] inline-flex items-center gap-1"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {popularShopProducts.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-[4/3] rounded-3xl overflow-hidden bg-zinc-200 border border-white shadow-[0_8px_24px_rgba(15,23,42,0.07)]"
            >
              <button
                type="button"
                onClick={() => onOpenProduct(item)}
                className="w-full h-full block text-left"
              >
                <ProductVisual
                  imageUrl={item.imageUrl}
                  visualType={item.visualType}
                  title={item.title}
                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="text-xs sm:text-sm font-bold tabular-nums">
                    {formatPkr(item.pricePkr)}
                  </div>
                  <div className="text-[11px] font-medium text-zinc-100 truncate">
                    {item.title}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onAddToCart(item)}
                aria-label={`Quick add ${item.title}`}
                className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-zinc-900 hover:bg-[#FF385C] hover:text-white flex items-center justify-center shadow-sm transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Daraz-Style 2-Column Marketplace Picks Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#FF385C]" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900">
              Marketplace Picks
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-white/85 backdrop-blur-md border border-white rounded-2xl shadow-xs overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'bestsellers', label: 'Best', icon: Flame },
                { id: 'deals', label: 'Deals', icon: Tag },
                { id: 'trending', label: 'Hot', icon: TrendingUp },
                { id: 'recommended', label: 'Top', icon: Sparkles },
                { id: 'new', label: 'New', icon: Clock },
                { id: 'recent', label: 'Seen', icon: Eye },
                { id: 'sponsored', label: 'Ads', icon: Megaphone },
                { id: 'all', label: 'All', icon: LayoutGrid },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  title={tab.label}
                  onClick={() => setActiveFeed(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors ${
                    activeFeed === tab.id
                      ? 'bg-[#FF385C] text-white shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {feedProducts.map((product) => (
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
      </section>

      {/* 10. Campaign Banner + Flash Sale Countdown Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden bg-zinc-900 min-h-[260px] sm:min-h-[300px] flex items-end shadow-[0_14px_34px_rgba(15,23,42,0.12)]">
          <img
            src="/src/assets/images/hero_marketplace_banner_1796593605746.jpg"
            alt="Curated Pakistani marketplace collection"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="relative z-10 p-6 sm:p-8 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-rose-300 mb-2">
              Verified Pakistani Sellers · Express Delivery to {selectedCity}
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Everyday essentials, flagship tech, and local craft in one marketplace.
            </h2>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveFeed('deals')}
                className="min-h-[42px] px-5 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-md"
              >
                <span>Shop Deals</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenSellerPortal}
                className="min-h-[42px] px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white border border-white/25 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Seller Central
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white/90 backdrop-blur-md border border-white rounded-3xl p-5 flex flex-col justify-between shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
              <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
                Flash Deals
              </h2>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#FF385C] bg-rose-50 px-2.5 py-1.5 rounded-full tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {hours}:{mins}:{secs}
                </span>
              </div>
            </div>

            <div className="mt-3 divide-y divide-zinc-100">
              {flashDeals.map((deal) => {
                const pct = getDiscountPct(deal.pricePkr, deal.originalPricePkr);
                return (
                  <button
                    key={deal.id}
                    type="button"
                    onClick={() => onOpenProduct(deal)}
                    className="w-full py-2.5 flex items-center gap-3 text-left hover:bg-rose-50/40 rounded-2xl px-1.5 transition-colors"
                  >
                    <div className="w-14 h-12 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                      <ProductVisual
                        imageUrl={deal.imageUrl}
                        visualType={deal.visualType}
                        title={deal.title}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-zinc-900 truncate">
                        {deal.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
                        {deal.sellerName} · {deal.stock} left
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                        <span className="text-sm font-bold text-[#FF385C]">
                          {formatPkr(deal.pricePkr)}
                        </span>
                        <span className="text-[11px] font-semibold text-rose-600">
                          -{pct}%
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 grid grid-cols-3 gap-2 text-center">
            <div className="py-1" title="Nationwide COD">
              <Truck className="w-4 h-4 text-[#FF385C] mx-auto mb-1" />
              <span className="text-[11px] font-medium text-zinc-600 block">COD</span>
            </div>
            <div className="py-1" title="JazzCash & Easypaisa">
              <Wallet className="w-4 h-4 text-[#FF385C] mx-auto mb-1" />
              <span className="text-[11px] font-medium text-zinc-600 block">Wallets</span>
            </div>
            <div className="py-1" title="Buyer Shield Protection">
              <ShieldCheck className="w-4 h-4 text-[#FF385C] mx-auto mb-1" />
              <span className="text-[11px] font-medium text-zinc-600 block">Shield</span>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Live Store Listed Products Directory */}
      <section className="bg-white/90 backdrop-blur-md border border-white rounded-3xl p-4 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#FF385C]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
              Store Listed Products
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Filter listed products by store"
              value={selectedStoreIdFilter}
              onChange={(e) => setSelectedStoreIdFilter(e.target.value)}
              className="text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-full px-3.5 py-2 text-zinc-900"
            >
              <option value="all">All Stores ({approvedProducts.length} SKUs)</option>
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.city})
                </option>
              ))}
            </select>
            {selectedStoreIdFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onOpenStorefront(selectedStoreIdFilter)}
                className="px-3.5 py-2 rounded-full bg-[#FF385C] text-white text-xs font-semibold whitespace-nowrap"
              >
                Open Store
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="py-2.5 pr-3 font-semibold">Product</th>
                <th className="py-2.5 px-3 font-semibold">Store</th>
                <th className="py-2.5 px-3 font-semibold text-right">Stock</th>
                <th className="py-2.5 px-3 font-semibold text-right">Rating</th>
                <th className="py-2.5 px-3 font-semibold text-right">Price</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Bag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {storeListedProducts.map((p) => (
                <tr key={p.id} className="hover:bg-rose-50/30">
                  <td className="py-3 pr-3">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(p)}
                      className="flex items-center gap-3 text-left group"
                    >
                      <div className="w-11 h-10 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                        <ProductVisual
                          imageUrl={p.imageUrl}
                          visualType={p.visualType}
                          title={p.title}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-zinc-900 group-hover:text-[#FF385C] truncate max-w-[200px]">
                          {p.title}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400">{p.sku}</div>
                      </div>
                    </button>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => onOpenStorefront(p.sellerId)}
                      className="font-medium text-zinc-800 hover:text-[#FF385C] hover:underline block"
                    >
                      {p.sellerName}
                    </button>
                    <span className="text-[11px] text-zinc-400">
                      {p.brand} · {p.sellerCity}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-medium text-[#FF385C]">
                    {p.stock}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-zinc-800">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {p.rating.toFixed(1)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-zinc-900 tabular-nums whitespace-nowrap">
                    {formatPkr(p.pricePkr)}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      aria-label={`Add ${p.title} to bag`}
                      className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-[#FF385C] text-white inline-flex items-center justify-center transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 12. Live Seller Shopping */}
      <section className="bg-white/90 backdrop-blur-md border border-white rounded-3xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#FF385C]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900">
              Live Seller Shopping
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#FF385C] tabular-nums">
            {liveStreams.filter((s) => s.isLive).length} Live
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {liveStreams.slice(0, 3).map((stream) => {
            const leadProduct = products.find((p) => p.id === stream.featuredProductIds[0]);
            return (
              <div
                key={stream.id}
                className="border border-zinc-200/80 rounded-2xl overflow-hidden flex flex-col justify-between bg-zinc-50"
              >
                <div className="relative aspect-[16/9] bg-zinc-900">
                  {leadProduct && (
                    <ProductVisual
                      imageUrl={leadProduct.imageUrl}
                      visualType={leadProduct.visualType}
                      title={stream.title}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white font-medium">
                    <span className="bg-[#FF385C] px-2.5 py-0.5 rounded-full font-semibold">
                      LIVE
                    </span>
                    <span className="tabular-nums bg-black/50 backdrop-blur-sm px-2.5 py-0.5 rounded-full">
                      {stream.viewers} watching
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <p className="text-xs font-semibold line-clamp-1">{stream.title}</p>
                    <p className="text-[11px] text-zinc-300 mt-0.5">{stream.sellerName}</p>
                  </div>
                </div>
                <div className="p-3 bg-white flex items-center justify-between gap-2">
                  <span className="text-xs text-zinc-500 truncate">
                    {stream.featuredProductIds.length} pinned
                  </span>
                  <button
                    type="button"
                    onClick={() => onWatchLiveStream(stream)}
                    className="min-h-[34px] px-3.5 py-1.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Watch</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full-Screen Instagram-Style Story Viewer */}
      {activeStoryIndex !== null && stories[activeStoryIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Seller Story Viewer"
          className="fixed inset-0 z-50 bg-black text-white flex items-center justify-center"
        >
          <div className="relative w-full h-full md:max-w-[430px] md:h-[92vh] md:rounded-3xl overflow-hidden bg-zinc-950 md:border md:border-zinc-800 flex flex-col justify-between">
            <div className="absolute inset-0">
              <ProductVisual
                imageUrl={stories[activeStoryIndex].product.imageUrl}
                visualType={stories[activeStoryIndex].product.visualType}
                title={stories[activeStoryIndex].product.title}
                className="opacity-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/25 to-black/75" />
            </div>

            <div className="absolute inset-0 z-10 grid grid-cols-2">
              <button
                type="button"
                aria-label="Previous story"
                onClick={() => {
                  if (activeStoryIndex > 0) {
                    openStory(activeStoryIndex - 1);
                  } else {
                    setStoryProgress(0);
                  }
                }}
                className="h-full w-full cursor-pointer"
              />
              <button
                type="button"
                aria-label="Next story"
                onClick={() => {
                  if (activeStoryIndex < stories.length - 1) {
                    openStory(activeStoryIndex + 1);
                  } else {
                    setActiveStoryIndex(null);
                  }
                }}
                className="h-full w-full cursor-pointer"
              />
            </div>

            <div className="relative z-20 pt-3 px-4 space-y-3">
              <div className="flex items-center gap-1">
                {stories.map((s, idx) => (
                  <div key={s.id} className="h-0.5 flex-1 bg-white/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white transition-[width] duration-100 ease-linear"
                      style={{
                        width:
                          idx < activeStoryIndex
                            ? '100%'
                            : idx === activeStoryIndex
                            ? `${storyProgress}%`
                            : '0%',
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const sid = stories[activeStoryIndex].product.sellerId;
                    setActiveStoryIndex(null);
                    onOpenStorefront(sid);
                  }}
                  className="flex items-center gap-2.5 text-left min-w-0"
                >
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-white/40 shrink-0">
                    <ProductVisual
                      imageUrl={stories[activeStoryIndex].product.imageUrl}
                      visualType={stories[activeStoryIndex].product.visualType}
                      title={stories[activeStoryIndex].sellerName}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-xs font-bold text-white truncate">
                      <span>{stories[activeStoryIndex].sellerName}</span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#FF385C] shrink-0" />
                    </div>
                    <div className="text-[11px] text-white/70">
                      {stories[activeStoryIndex].city} · {stories[activeStoryIndex].timeAgo}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setStoryPaused((p) => !p)}
                    aria-label={storyPaused ? 'Play story' : 'Pause story'}
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center"
                  >
                    {storyPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStoryIndex(null)}
                    aria-label="Close story"
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="relative z-20 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={activeStoryIndex === 0}
                  onClick={() => openStory(activeStoryIndex - 1)}
                  aria-label="Previous story button"
                  className="w-9 h-9 rounded-full bg-black/45 border border-white/15 flex items-center justify-center disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <p className="text-xs font-medium text-white/90 text-center line-clamp-2 flex-1">
                  {stories[activeStoryIndex].headline}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    activeStoryIndex < stories.length - 1
                      ? openStory(activeStoryIndex + 1)
                      : setActiveStoryIndex(null)
                  }
                  aria-label="Next story button"
                  className="w-9 h-9 rounded-full bg-black/45 border border-white/15 flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const p = stories[activeStoryIndex].product;
                    setActiveStoryIndex(null);
                    onOpenProduct(p);
                  }}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
                    <ProductVisual
                      imageUrl={stories[activeStoryIndex].product.imageUrl}
                      visualType={stories[activeStoryIndex].product.visualType}
                      title={stories[activeStoryIndex].product.title}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      {stories[activeStoryIndex].product.title}
                    </div>
                    <div className="text-xs font-bold text-rose-400 tabular-nums mt-0.5">
                      {formatPkr(stories[activeStoryIndex].product.pricePkr)}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onAddToCart(stories[activeStoryIndex].product)}
                  className="min-h-[38px] px-3.5 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Shop</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
