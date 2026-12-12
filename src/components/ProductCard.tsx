import { Heart, Plus, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types/marketplace';
import { formatPkr, getDiscountPct } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const discount = getDiscountPct(product.pricePkr, product.originalPricePkr);
  const accentHex = product.colors[0]?.hex || '#FF385C';

  return (
    <article className="group bg-white/90 backdrop-blur-md border border-white rounded-3xl overflow-hidden flex flex-col shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.1)]">
      <div className="relative aspect-square sm:aspect-[4/3] bg-zinc-100 overflow-hidden m-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF385C]"
        >
          <ProductVisual
            imageUrl={product.imageUrl}
            visualType={product.visualType}
            title={product.title}
            accentHex={accentHex}
            className="transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </button>

        {discount > 0 && !product.isSponsored && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#FF385C] text-white text-[10px] font-bold tabular-nums shadow-xs">
            -{discount}%
          </span>
        )}

        <div className="absolute top-2 right-2">
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors shadow-xs ${
              isWishlisted
                ? 'bg-[#FF385C] text-white border-[#FF385C]'
                : 'bg-black/25 text-white border-white/30 hover:bg-black/45'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <div className="px-3 pb-3 pt-1.5 sm:px-3.5 sm:pb-3.5 flex flex-col flex-1 justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-zinc-500 mb-0.5">
            <span className="truncate uppercase tracking-wider font-semibold">
              {product.brand}
            </span>
            {product.isSponsored && (
              <span className="text-zinc-400 shrink-0">Ad</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            className="text-left w-full focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="text-xs sm:text-sm font-semibold text-zinc-900 leading-snug line-clamp-2 min-h-[34px] sm:min-h-[40px]">
              {product.title}
            </h3>
          </button>

          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-0.5 text-zinc-800 font-semibold tabular-nums">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              {product.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums truncate">{product.soldCount.toLocaleString()} sold</span>
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-bold text-[#FF385C] tabular-nums truncate">
              {formatPkr(product.pricePkr)}
            </div>
            {product.originalPricePkr > product.pricePkr && (
              <div className="text-[10px] sm:text-xs text-zinc-400 line-through tabular-nums">
                {formatPkr(product.originalPricePkr)}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={product.stock === 0}
            aria-label={product.stock > 0 ? `Add ${product.title} to bag` : 'Out of stock'}
            title={product.stock > 0 ? 'Add to bag' : 'Out of stock'}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-zinc-900 text-white flex items-center justify-center hover:bg-[#FF385C] transition-colors disabled:opacity-40 shrink-0 shadow-xs"
          >
            {product.stock > 0 ? (
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Plus className="w-3.5 h-3.5 rotate-45" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
