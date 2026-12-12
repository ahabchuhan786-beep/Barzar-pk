import { ArrowLeft } from 'lucide-react';
import type { Product } from '../types/marketplace';
import { ProductCard } from './ProductCard';

interface WishlistViewProps {
  products: Product[];
  wishlistIds: string[];
  onBack?: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onExploreMarketplace: () => void;
}

export function WishlistView({
  products,
  wishlistIds,
  onBack,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onExploreMarketplace,
}: WishlistViewProps) {
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="min-h-screen bazaar-ambient-bg">
      {onBack && (
        <div className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-white/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-9 h-9 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-800 shrink-0 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-display text-base sm:text-lg font-bold text-zinc-900">
              Saved Wishlist ({savedProducts.length})
            </h1>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {!onBack && (
          <div className="pb-4 border-b border-zinc-200">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              Saved Wishlist ({savedProducts.length})
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Monitor price drops and restocks across your saved marketplace items.
            </p>
          </div>
        )}

      {savedProducts.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-zinc-900">Your wishlist is empty.</p>
          <p className="text-xs text-zinc-500">
            Tap the heart icon on any product to save it here for quick checkout later.
          </p>
          <button
            type="button"
            onClick={onExploreMarketplace}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold transition-colors"
          >
            Browse Deals
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={true}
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
