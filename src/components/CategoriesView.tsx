import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Baby,
  BookOpen,
  Car,
  Dumbbell,
  Gamepad2,
  Headphones,
  HeartPulse,
  Laptop,
  LayoutGrid,
  RotateCcw,
  Search,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/marketplaceData';
import type { Product } from '../types/marketplace';
import { ProductCard } from './ProductCard';

interface CategoriesViewProps {
  products: Product[];
  selectedCategory: string;
  selectedBrand: string;
  searchQuery: string;
  focusSearchSignal?: number;
  wishlistIds: string[];
  onBackHome?: () => void;
  onSearchChange: (query: string) => void;
  onChangeCategory: (category: string) => void;
  onChangeBrand: (brand: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const CATEGORY_ICON_MAP: Record<string, typeof Headphones> = {
  headphones: Headphones,
  smartphone: Smartphone,
  laptop: Laptop,
  shirt: Shirt,
  'shopping-bag': ShoppingBag,
  utensils: Utensils,
  sparkles: Sparkles,
  'heart-pulse': HeartPulse,
  dumbbell: Dumbbell,
  car: Car,
  baby: Baby,
  book: BookOpen,
  wrench: Wrench,
  gamepad: Gamepad2,
};

const SHORT_CATEGORY_LABEL: Record<string, string> = {
  Electronics: 'Electronics',
  'Mobiles & Accessories': 'Mobiles',
  'Computers & Laptops': 'Laptops',
  "Men's Fashion": "Men's",
  "Women's Fashion": "Women's",
  Grocery: 'Grocery',
  'Beauty & Personal Care': 'Beauty',
  'Health & Medical': 'Health',
  'Sports & Fitness': 'Sports',
  Automotive: 'Auto',
  'Baby Products': 'Baby',
  'Books & Stationery': 'Books',
  'Tools & Hardware': 'Tools',
  'Toys & Games': 'Toys',
};

export function CategoriesView({
  products,
  selectedCategory,
  selectedBrand,
  searchQuery,
  focusSearchSignal,
  wishlistIds,
  onBackHome,
  onSearchChange,
  onChangeCategory,
  onChangeBrand,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
}: CategoriesViewProps) {
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(350000);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [showFilters, setShowFilters] = useState(false);
  const productsSectionRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const filterPopoverRef = useRef<HTMLDivElement | null>(null);

  const jumpToProducts = () => {
    window.requestAnimationFrame(() => {
      productsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  useEffect(() => {
    if (selectedCategory !== 'All') {
      jumpToProducts();
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (focusSearchSignal && focusSearchSignal > 0) {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
    }
  }, [focusSearchSignal]);

  useEffect(() => {
    if (!showFilters) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterPopoverRef.current && !filterPopoverRef.current.contains(e.target as Node)) {
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showFilters]);

  const activeCategoryMeta = useMemo(
    () => CATEGORIES.find((c) => c.name === selectedCategory),
    [selectedCategory]
  );

  const availableBrands = useMemo(() => {
    if (activeCategoryMeta) return activeCategoryMeta.brands;
    return Array.from(new Set(products.map((p) => p.brand)));
  }, [activeCategoryMeta, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products
      .filter((p) => p.approvalStatus === 'Approved')
      .filter((p) => selectedCategory === 'All' || p.category === selectedCategory)
      .filter((p) => selectedSubcategory === 'All' || p.subcategory === selectedSubcategory)
      .filter((p) => !selectedBrand || selectedBrand === 'All' || p.brand === selectedBrand)
      .filter((p) => p.pricePkr <= maxPrice)
      .filter((p) => p.rating >= minRating)
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.pricePkr - b.pricePkr;
      if (sortBy === 'price-desc') return b.pricePkr - a.pricePkr;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.soldCount - a.soldCount;
    });
  }, [
    products,
    selectedCategory,
    selectedSubcategory,
    selectedBrand,
    maxPrice,
    minRating,
    searchQuery,
    sortBy,
  ]);

  const activeFilterCount =
    (selectedBrand ? 1 : 0) +
    (maxPrice < 350000 ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (selectedSubcategory !== 'All' ? 1 : 0) +
    (sortBy !== 'popular' ? 1 : 0);

  const hasAnyFilterOrQuery =
    activeFilterCount > 0 || selectedCategory !== 'All' || Boolean(searchQuery);

  const resetAllFilters = () => {
    onChangeCategory('All');
    setSelectedSubcategory('All');
    onChangeBrand('');
    onSearchChange('');
    setMaxPrice(350000);
    setMinRating(0);
    setSortBy('popular');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-6 sm:py-5 space-y-4">
      {/* Instagram-Style Search Bar with Filter Logo Popover in Right Corner (No Header Above) */}
      <div ref={filterPopoverRef} className="relative z-30">
        <div className="flex items-center gap-2">
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to Home"
              className="hidden md:inline-flex w-10 h-10 rounded-full bg-white/85 hover:bg-white border border-white shadow-[0_6px_18px_rgba(15,23,42,0.06)] items-center justify-center text-zinc-800 shrink-0 transition-colors"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
          )}

          <div className="flex-1 h-11 rounded-2xl bg-zinc-200/75 backdrop-blur-xl border border-white/80 shadow-[0_6px_20px_rgba(15,23,42,0.05)] pl-3.5 pr-1.5 flex items-center gap-2">
            <Search className="w-4 h-4 text-zinc-500 shrink-0 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              aria-label="Search products"
              className="w-full min-w-0 h-full text-sm font-normal bg-transparent text-zinc-900 placeholder:text-zinc-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="w-6 h-6 rounded-full bg-zinc-400/40 hover:bg-zinc-400/60 text-zinc-800 flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-label="Open filters, brand, budget and sort options"
              aria-expanded={showFilters}
              className={`relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                showFilters || activeFilterCount > 0
                  ? 'bg-[#FF385C] text-white shadow-xs'
                  : 'bg-white/90 hover:bg-white text-zinc-700'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-zinc-900 text-white text-[9px] font-bold flex items-center justify-center border border-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filter Popover Panel (Brand, Budget, Best Selling / Sort, Subcategory, Rating) */}
        {showFilters && (
          <div className="mt-2 rounded-3xl bg-white/95 backdrop-blur-2xl border border-white shadow-[0_20px_48px_rgba(15,23,42,0.14)] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FF385C]" />
                <span className="font-display text-sm font-bold text-zinc-900">
                  Filters &amp; Sort
                </span>
              </div>
              <div className="flex items-center gap-2">
                {hasAnyFilterOrQuery && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-xs font-semibold text-[#FF385C] hover:underline inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  aria-label="Close filters"
                  className="w-7 h-7 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Best Selling / Sort By */}
              <div className="space-y-1">
                <label
                  htmlFor="category-sort"
                  className="text-[11px] font-semibold text-zinc-500 block"
                >
                  Sort By
                </label>
                <select
                  id="category-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-2xl px-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                >
                  <option value="popular">Best Selling</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              {/* Brand */}
              <div className="space-y-1">
                <label
                  htmlFor="category-brand"
                  className="text-[11px] font-semibold text-zinc-500 block"
                >
                  Brand
                </label>
                <select
                  id="category-brand"
                  value={selectedBrand || 'All'}
                  onChange={(e) =>
                    onChangeBrand(e.target.value === 'All' ? '' : e.target.value)
                  }
                  className="w-full text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-2xl px-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                >
                  <option value="All">All Brands</option>
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget */}
              <div className="space-y-1">
                <label
                  htmlFor="category-budget"
                  className="text-[11px] font-semibold text-zinc-500 block"
                >
                  Budget (PKR)
                </label>
                <select
                  id="category-budget"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-2xl px-3 py-2.5 text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                >
                  <option value={350000}>Any Budget</option>
                  <option value={5000}>Under Rs. 5,000</option>
                  <option value={15000}>Under Rs. 15,000</option>
                  <option value={50000}>Under Rs. 50,000</option>
                  <option value={150000}>Under Rs. 150,000</option>
                </select>
              </div>

              {/* Minimum Rating */}
              <div className="space-y-1">
                <label
                  htmlFor="category-rating"
                  className="text-[11px] font-semibold text-zinc-500 block"
                >
                  Customer Rating
                </label>
                <select
                  id="category-rating"
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="w-full text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-2xl px-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                >
                  <option value={0}>Any Rating</option>
                  <option value={4.5}>4.5+ ★</option>
                  <option value={4.8}>4.8+ ★</option>
                </select>
              </div>

              {activeCategoryMeta && (
                <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                  <label
                    htmlFor="category-subcategory"
                    className="text-[11px] font-semibold text-zinc-500 block"
                  >
                    Subcategory ({activeCategoryMeta.name})
                  </label>
                  <select
                    id="category-subcategory"
                    value={selectedSubcategory}
                    onChange={(e) => setSelectedSubcategory(e.target.value)}
                    className="w-full text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-2xl px-3 py-2.5 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                  >
                    <option value="All">All Subcategories</option>
                    {activeCategoryMeta.subcategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-zinc-500 tabular-nums">
                Showing {filteredProducts.length} matching items
              </span>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="px-5 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold shadow-sm transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Frosted Rounded Category Tile Strip */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 px-0.5">
        <button
          type="button"
          title="All Departments"
          onClick={() => {
            onChangeCategory('All');
            setSelectedSubcategory('All');
            onChangeBrand('');
            jumpToProducts();
          }}
          className={`relative rounded-2xl px-3.5 py-2.5 min-w-[68px] flex flex-col items-center gap-1 shrink-0 transition-all backdrop-blur-md border ${
            selectedCategory === 'All'
              ? 'bg-white border-white shadow-[0_8px_20px_rgba(255,56,92,0.14)] text-[#FF385C]'
              : 'bg-white/75 border-white/80 hover:bg-white text-zinc-600 shadow-[0_4px_12px_rgba(15,23,42,0.04)]'
          }`}
        >
          <LayoutGrid className="w-5 h-5" strokeWidth={selectedCategory === 'All' ? 2.1 : 1.75} />
          <span className="text-[11px] font-semibold whitespace-nowrap">All</span>
          {selectedCategory === 'All' && (
            <span className="absolute bottom-1 w-6 h-[2.5px] rounded-full bg-[#FF385C]" />
          )}
        </button>

        {CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICON_MAP[cat.iconKey] || LayoutGrid;
          const active = selectedCategory === cat.name;
          return (
            <button
              key={cat.id}
              type="button"
              title={cat.name}
              aria-label={cat.name}
              onClick={() => {
                onChangeCategory(cat.name);
                setSelectedSubcategory('All');
                onChangeBrand('');
                jumpToProducts();
              }}
              className={`relative rounded-2xl px-3.5 py-2.5 min-w-[68px] flex flex-col items-center gap-1 shrink-0 transition-all backdrop-blur-md border ${
                active
                  ? 'bg-white border-white shadow-[0_8px_20px_rgba(255,56,92,0.14)] text-[#FF385C]'
                  : 'bg-white/75 border-white/80 hover:bg-white text-zinc-600 shadow-[0_4px_12px_rgba(15,23,42,0.04)]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.1 : 1.75} />
              <span className="text-[11px] font-semibold whitespace-nowrap">
                {SHORT_CATEGORY_LABEL[cat.name] || cat.name}
              </span>
              {active && (
                <span className="absolute bottom-1 w-6 h-[2.5px] rounded-full bg-[#FF385C]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Daraz-Style 2-Column Product Grid */}
      <div ref={productsSectionRef} className="space-y-4 scroll-mt-16">
        {filteredProducts.length === 0 ? (
          <div className="bg-white/90 border border-white rounded-3xl p-12 text-center shadow-sm space-y-3">
            <p className="text-sm font-semibold text-zinc-900">
              No items match the current search or filters.
            </p>
            <p className="text-xs text-zinc-500">
              Try clearing your search, expanding the budget, or switching categories.
            </p>
            {hasAnyFilterOrQuery && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 rounded-full bg-[#FF385C] text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredProducts.map((product) => (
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
      </div>
    </div>
  );
}
