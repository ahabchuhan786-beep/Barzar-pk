import { useState } from 'react';
import {
  Camera,
  Check,
  Heart,
  MessageCircle,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
  X,
} from 'lucide-react';
import type { Product, ProductQA, ProductReview } from '../types/marketplace';
import { formatPkr, getDiscountPct } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product;
  allProducts: Product[];
  reviews: ProductReview[];
  qas: ProductQA[];
  selectedCity: string;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, color: string, size: string) => void;
  onBuyNow: (product: Product, color: string, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onSubmitReview: (productId: string, rating: number, comment: string, photoVariant?: string) => void;
  onAskQuestion: (productId: string, question: string) => void;
  onOpenSellerChat: (sellerId: string, sellerName: string, productTitle: string) => void;
  onOpenProduct: (product: Product) => void;
  onOpenStorefront?: (sellerId: string) => void;
}

export function ProductDetailModal({
  product,
  allProducts,
  reviews,
  qas,
  selectedCity,
  isWishlisted,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onSubmitReview,
  onAskQuestion,
  onOpenSellerChat,
  onOpenProduct,
  onOpenStorefront,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Standard');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Standard');
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews' | 'qa'>('specs');

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [newPhotoLabel, setNewPhotoLabel] = useState('');
  const [newQuestion, setNewQuestion] = useState('');

  const discount = getDiscountPct(product.pricePkr, product.originalPricePkr);
  const fbtProducts = product.frequentlyBoughtWith
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const [bundleChecked, setBundleChecked] = useState<string[]>(
    fbtProducts.map((p) => p.id)
  );

  const selectedColorHex =
    product.colors.find((c) => c.name === selectedColor)?.hex || '#FF385C';

  const bundleTotal =
    product.pricePkr +
    fbtProducts
      .filter((p) => bundleChecked.includes(p.id))
      .reduce((sum, p) => sum + p.pricePkr, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
    >
      <div className="bg-white w-full max-w-5xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-screen sm:max-h-[92vh] flex flex-col">
        <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between gap-4 bg-white shrink-0">
          <div className="text-xs text-zinc-500 truncate">
            {product.category} / {product.subcategory} /{' '}
            <span className="font-semibold text-zinc-900">{product.brand}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200">
                {showVideoPreview ? (
                  <div className="w-full h-full bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center relative">
                    <div className="w-16 h-16 rounded-full bg-[#FF385C] flex items-center justify-center mb-3">
                      <Play className="w-7 h-7 ml-0.5" fill="currentColor" />
                    </div>
                    <p className="font-display text-base font-semibold">
                      {product.videoTitle || `${product.title} — Product Tour`}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1 tabular-nums">
                      Seller Studio Reel · {product.videoDuration || '01:15'} · Verified Seller Demo
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowVideoPreview(false)}
                      className="mt-4 px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium"
                    >
                      Back to Product Photos
                    </button>
                  </div>
                ) : (
                  <>
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      visualType={product.visualType}
                      title={product.title}
                      accentHex={selectedColorHex}
                    />
                    <div className="absolute bottom-3 left-3 bg-black/65 text-white text-[11px] font-medium px-2.5 py-1 rounded-lg">
                      View {activeAngleIdx + 1}: {product.galleryAngles[activeAngleIdx] || 'Front'}
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {product.galleryAngles.map((angle, idx) => (
                  <button
                    key={angle}
                    type="button"
                    onClick={() => {
                      setShowVideoPreview(false);
                      setActiveAngleIdx(idx);
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      !showVideoPreview && activeAngleIdx === idx
                        ? 'border-[#FF385C] bg-rose-50 text-[#FF385C] font-semibold'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    {angle}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowVideoPreview(true)}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    showVideoPreview
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 text-[#FF385C]" />
                  <span>Product Video</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
                  <span className="font-semibold text-zinc-800">{product.brand}</span>
                  <span aria-hidden="true">·</span>
                  <span>SKU {product.sku}</span>
                  <span aria-hidden="true">·</span>
                  <span className={product.stock > 0 ? 'text-[#FF385C] font-medium' : 'text-red-600 font-medium'}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </span>
                </div>

                <h1 className="font-display text-2xl font-bold text-zinc-900 leading-snug">
                  {product.title}
                </h1>

                <div className="mt-2 flex items-center gap-3 text-xs text-zinc-600">
                  <span className="inline-flex items-center gap-1 font-semibold text-zinc-900 tabular-nums">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="tabular-nums">{reviews.length + product.reviewCount} ratings</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{product.soldCount.toLocaleString()} sold</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-baseline justify-between gap-4">
                <div>
                  <div className="text-2xl font-bold text-zinc-900 tabular-nums">
                    {formatPkr(product.pricePkr)}
                  </div>
                  {product.originalPricePkr > product.pricePkr && (
                    <div className="flex items-center gap-2 mt-0.5 text-xs tabular-nums">
                      <span className="text-zinc-400 line-through">
                        {formatPkr(product.originalPricePkr)}
                      </span>
                      <span className="text-[#FF385C] font-semibold">Save {discount}%</span>
                    </div>
                  )}
                </div>
                <span className="text-xs font-medium text-zinc-600">
                  COD &amp; JazzCash Eligible
                </span>
              </div>

              <p className="text-sm text-zinc-600 leading-relaxed">{product.description}</p>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-800">
                  Color: <span className="font-normal text-zinc-600">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors ${
                        selectedColor === c.name
                          ? 'border-[#FF385C] bg-rose-50 text-[#FF385C] font-semibold'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-800">Variant / Size</div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                        selectedSize === size
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => onAddToCart(product, selectedColor, selectedSize)}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => onBuyNow(product, selectedColor, selectedSize)}
                  className="min-h-[48px] px-5 py-3 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-sm font-semibold transition-colors disabled:opacity-40"
                >
                  Buy Now
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-zinc-200 text-xs text-zinc-700 hover:text-[#FF385C] inline-flex items-center gap-1.5 font-medium"
                >
                  <Heart
                    className="w-4 h-4"
                    fill={isWishlisted ? '#FF385C' : 'none'}
                    color={isWishlisted ? '#FF385C' : 'currentColor'}
                  />
                  <span>{isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>
              </div>

              <div className="border border-zinc-200 rounded-2xl divide-y divide-zinc-100 text-xs">
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-zinc-700">
                    <Truck className="w-4 h-4 text-[#FF385C] shrink-0" />
                    <span>
                      Delivery to <strong>{selectedCity}</strong>: {product.deliveryDays}
                    </span>
                  </div>
                  <span className="font-semibold text-[#FF385C]">Insured</span>
                </div>
                <div className="p-3.5 flex items-center gap-2.5 text-zinc-700">
                  <RotateCcw className="w-4 h-4 text-zinc-600 shrink-0" />
                  <span>Return Policy: {product.returnPolicy}</span>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-zinc-700">
                    <Store className="w-4 h-4 text-zinc-600 shrink-0" />
                    <span>
                      Sold by{' '}
                      {onOpenStorefront ? (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenStorefront(product.sellerId);
                            onClose();
                          }}
                          className="font-bold text-zinc-900 hover:text-[#FF385C] hover:underline"
                        >
                          {product.sellerName}
                        </button>
                      ) : (
                        <strong>{product.sellerName}</strong>
                      )}{' '}
                      ({product.sellerCity})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenSellerChat(product.sellerId, product.sellerName, product.title)
                    }
                    className="text-[#FF385C] font-semibold hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Chat Seller</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {fbtProducts.length > 0 && (
            <section className="border border-zinc-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-zinc-900">
                    Frequently Bought Together
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Bundle items together for one combined delivery
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-zinc-900 tabular-nums">
                    Total: {formatPkr(bundleTotal)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(product, selectedColor, selectedSize);
                      fbtProducts
                        .filter((p) => bundleChecked.includes(p.id))
                        .forEach((p) =>
                          onAddToCart(p, p.colors[0]?.name || 'Standard', p.sizes[0] || 'Standard')
                        );
                    }}
                    className="min-h-[38px] px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#FF385C] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Add Selected Bundle
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {fbtProducts.map((item) => {
                  const checked = bundleChecked.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200"
                    >
                      <label className="flex items-center gap-3 cursor-pointer min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setBundleChecked((prev) =>
                              checked ? prev.filter((id) => id !== item.id) : [...prev, item.id]
                            )
                          }
                          className="w-4 h-4 accent-[#FF385C] rounded"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-zinc-900 truncate">
                            {item.title}
                          </div>
                          <div className="text-xs font-bold text-zinc-700 tabular-nums">
                            {formatPkr(item.pricePkr)}
                          </div>
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(item)}
                        className="text-xs font-semibold text-[#FF385C] hover:underline shrink-0"
                      >
                        View
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-200">
              {(
                [
                  { id: 'specs', label: 'Specifications' },
                  { id: 'reviews', label: `Reviews (${reviews.length})` },
                  { id: 'qa', label: `Questions & Answers (${qas.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-[#FF385C] text-zinc-900'
                      : 'border-transparent text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                  >
                    <span className="text-zinc-500 font-medium">{key}</span>
                    <span className="font-semibold text-zinc-900 text-right">{value}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                  <span className="text-zinc-500 font-medium">EAN-13 Barcode</span>
                  <span className="font-mono font-semibold text-zinc-900">{product.barcode}</span>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newComment.trim()) return;
                    onSubmitReview(
                      product.id,
                      newRating,
                      newComment.trim(),
                      newPhotoLabel.trim() || undefined
                    );
                    setNewComment('');
                    setNewPhotoLabel('');
                  }}
                  className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900">Write a Verified Review</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="p-0.5"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= newRating ? 'text-amber-500 fill-amber-500' : 'text-zinc-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share build quality, delivery speed, or sizing feedback..."
                    className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1">
                      <Camera className="w-4 h-4 text-zinc-400 shrink-0" />
                      <input
                        type="text"
                        value={newPhotoLabel}
                        onChange={(e) => setNewPhotoLabel(e.target.value)}
                        placeholder="Optional photo caption (e.g., Unboxing on desk)"
                        className="w-full text-xs bg-white border border-zinc-200 rounded-lg px-3 py-2"
                      />
                    </div>
                    <button
                      type="submit"
                      className="min-h-[38px] px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#FF385C] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Post Review
                    </button>
                  </div>
                </form>

                {reviews.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No written reviews yet. Be the first verified shopper to review this item.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 rounded-2xl border border-zinc-200 bg-white space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="font-semibold text-zinc-900">
                            {rev.author} · <span className="font-normal text-zinc-500">{rev.city}</span>
                          </div>
                          <span className="text-zinc-400 tabular-nums">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold tabular-nums">
                            {rev.rating}.0 ★
                          </span>
                          {rev.verifiedPurchase && (
                            <span className="inline-flex items-center gap-1 text-[#FF385C] font-medium">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-700 leading-relaxed">{rev.comment}</p>
                        {rev.photoVariant && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-lg">
                            <Camera className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Customer Photo: {rev.photoVariant}</span>
                          </div>
                        )}
                        {rev.sellerReply && (
                          <div className="mt-2 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700">
                            <span className="font-semibold text-zinc-900">Seller Reply: </span>
                            {rev.sellerReply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'qa' && (
              <div className="space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newQuestion.trim()) return;
                    onAskQuestion(product.id, newQuestion.trim());
                    setNewQuestion('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Ask the seller about warranty, compatibility, or sizing..."
                    className="flex-1 text-xs bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF385C]"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#FF385C] text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Ask Question
                  </button>
                </form>

                {qas.length === 0 ? (
                  <p className="text-xs text-zinc-500">No questions asked yet.</p>
                ) : (
                  <div className="space-y-3">
                    {qas.map((qa) => (
                      <div key={qa.id} className="p-4 rounded-2xl border border-zinc-200 space-y-2">
                        <div className="text-xs font-semibold text-zinc-900">
                          Q: {qa.question}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Asked by {qa.askedBy} · {qa.date}
                        </div>
                        {qa.answer ? (
                          <div className="text-xs text-zinc-700 pt-1 border-t border-zinc-100 flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#FF385C] shrink-0 mt-0.5" />
                            <span>
                              <strong>{qa.answeredBy}:</strong> {qa.answer}
                            </span>
                          </div>
                        ) : (
                          <div className="text-[11px] text-amber-600 font-medium">
                            Waiting for seller response
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
