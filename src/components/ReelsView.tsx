import { useEffect, useMemo, useRef, useState, type MouseEvent, type TouchEvent } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Heart,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Send,
  Share2,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Product } from '../types/marketplace';
import { formatPkr, getDiscountPct } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ReelComment {
  id: string;
  author: string;
  city: string;
  text: string;
  time: string;
}

interface ReelEntry {
  id: string;
  product: Product;
  handle: string;
  caption: string;
  audioLabel: string;
  initialLikes: number;
  initialComments: ReelComment[];
  gradientClass: string;
}

interface ReelsViewProps {
  products: Product[];
  wishlistIds: string[];
  accountName: string;
  selectedCity: string;
  onBack: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenStorefront: (sellerId: string) => void;
  onShareToast: (msg: string) => void;
}

const REEL_META: Array<{
  handle: string;
  caption: string;
  audioLabel: string;
  likes: number;
  gradientClass: string;
  comments: ReelComment[];
}> = [
  {
    handle: 'lahoretechhub',
    caption: 'Unboxing the ANC Studio Pro — crystal clear call mic for Lahore traffic & studio sessions.',
    audioLabel: 'Original Audio · Lahore Tech Hub',
    likes: 4820,
    gradientClass: 'from-rose-950/80 via-zinc-950/70 to-black',
    comments: [
      { id: 'rc-1', author: 'Hamza Tariq', city: 'Lahore', text: 'Battery easily lasts 4 days on my commute!', time: '2h' },
      { id: 'rc-2', author: 'Zainab Ali', city: 'Islamabad', text: 'Cash on delivery arrived next morning.', time: '5h' },
    ],
  },
  {
    handle: 'karachimobilemart',
    caption: 'Hands-on camera test in Clifton golden hour — flagship 120Hz AMOLED & fast Pakistani warranty.',
    audioLabel: 'Clifton Sunset Beat · MobileMart PK',
    likes: 7310,
    gradientClass: 'from-zinc-900 via-rose-950/60 to-black',
    comments: [
      { id: 'rc-3', author: 'Bilal Sheikh', city: 'Karachi', text: 'PTA approved seal checked, 100% genuine.', time: '1h' },
    ],
  },
  {
    handle: 'gulbergmenswear',
    caption: '3 reasons our breathable Egyptian cotton kurta set sells out before every Friday.',
    audioLabel: 'Sufi Lo-Fi Instrumental · Gulberg Tailors',
    likes: 3190,
    gradientClass: 'from-stone-900 via-zinc-950 to-black',
    comments: [
      { id: 'rc-4', author: 'Saad Mahmood', city: 'Rawalpindi', text: 'Stitching finish and collar stiffness are top notch.', time: '3h' },
    ],
  },
  {
    handle: 'sanaatelierpk',
    caption: 'Festive embroidered pret 3-piece — close-up fabric drape and organza dupatta detailing.',
    audioLabel: 'Atelier Runway Edit · Sana Studio',
    likes: 6490,
    gradientClass: 'from-rose-950/90 via-stone-950 to-black',
    comments: [
      { id: 'rc-5', author: 'Hira Siddiqui', city: 'Lahore', text: 'Colors match the reel lighting accurately.', time: '4h' },
    ],
  },
  {
    handle: 'islamabadappliances',
    caption: 'Morning espresso & smart kitchen workflow — silent motor built for Pakistani voltage.',
    audioLabel: 'Morning Brew Acoustic · ISB Living',
    likes: 2875,
    gradientClass: 'from-zinc-950 via-rose-950/50 to-black',
    comments: [
      { id: 'rc-6', author: 'Usman Raza', city: 'Islamabad', text: 'Works smoothly even on UPS backup.', time: '6h' },
    ],
  },
  {
    handle: 'punjabfitnessgear',
    caption: '5-second weight shift at home — compact adjustable setup for apartment gyms.',
    audioLabel: 'Workout Pulse 124 BPM · FitGear PK',
    likes: 3940,
    gradientClass: 'from-zinc-900 via-zinc-950 to-black',
    comments: [
      { id: 'rc-7', author: 'Fawad Khan', city: 'Multan', text: 'Solid steel locking plates, zero rattle.', time: '8h' },
    ],
  },
];

export function ReelsView({
  products,
  wishlistIds,
  accountName,
  selectedCity,
  onBack,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  onOpenStorefront,
  onShareToast,
}: ReelsViewProps) {
  const reels: ReelEntry[] = useMemo(() => {
    const picked = products.slice(0, 8);
    return picked.map((product, idx) => {
      const meta = REEL_META[idx % REEL_META.length];
      return {
        id: `reel-${product.id}`,
        product,
        handle:
          idx < REEL_META.length
            ? meta.handle
            : product.sellerName.toLowerCase().replace(/[^a-z0-9]/g, ''),
        caption:
          idx < REEL_META.length
            ? meta.caption
            : `${product.title} — ${product.description}`,
        audioLabel:
          idx < REEL_META.length
            ? meta.audioLabel
            : `Original Audio · ${product.sellerName}`,
        initialLikes: meta.likes + idx * 140,
        initialComments: meta.comments,
        gradientClass: meta.gradientClass,
      };
    });
  }, [products]);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [followedHandles, setFollowedHandles] = useState<string[]>([]);
  const [commentsByReel, setCommentsByReel] = useState<Record<string, ReelComment[]>>(() => {
    const map: Record<string, ReelComment[]> = {};
    reels.forEach((r) => {
      map[r.id] = r.initialComments;
    });
    return map;
  });
  const [activeCommentsReelId, setActiveCommentsReelId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [heartBurstReelId, setHeartBurstReelId] = useState<string | null>(null);
  const lastTapRef = useRef<number>(0);

  // Horizontal swipe-right-to-go-back state (Touch + Mouse)
  const [dragX, setDragX] = useState(0);
  const [isDraggingBack, setIsDraggingBack] = useState(false);
  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lockedDirection: 'none' | 'horizontal' | 'vertical';
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lockedDirection: 'none',
  });

  // Escape key exits Reels
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeCommentsReelId) {
          setActiveCommentsReelId(null);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCommentsReelId, onBack]);

  // Simulated reel playback progress loop
  useEffect(() => {
    if (isPaused || activeCommentsReelId) return;
    const interval = window.setInterval(() => {
      setProgressPct((prev) => (prev >= 100 ? 0 : prev + 1.25));
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPaused, activeIndex, activeCommentsReelId]);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientHeight === 0) return;
    const nextIdx = Math.round(el.scrollTop / el.clientHeight);
    if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < reels.length) {
      setActiveIndex(nextIdx);
      setProgressPct(0);
      setIsPaused(false);
    }
  };

  // Touch swipe-right detection
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (activeCommentsReelId) return;
    const touch = e.touches[0];
    gestureRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      lockedDirection: 'none',
    };
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active || activeCommentsReelId) return;
    const touch = e.touches[0];
    const dx = touch.clientX - g.startX;
    const dy = touch.clientY - g.startY;

    if (g.lockedDirection === 'none') {
      if (Math.abs(dx) > 12 && dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        g.lockedDirection = 'horizontal';
        setIsDraggingBack(true);
      } else if (Math.abs(dy) > 12) {
        g.lockedDirection = 'vertical';
      }
    }

    if (g.lockedDirection === 'horizontal') {
      setDragX(Math.max(0, Math.min(dx, 260)));
    }
  };

  const finishSwipe = () => {
    const wasHorizontal = gestureRef.current.lockedDirection === 'horizontal';
    gestureRef.current.active = false;
    gestureRef.current.lockedDirection = 'none';
    setIsDraggingBack(false);

    if (wasHorizontal && dragX > 75) {
      onBack();
      return;
    }
    setDragX(0);
  };

  // Mouse drag swipe-right support for desktop browser testing
  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (activeCommentsReelId) return;
    if ((e.target as HTMLElement).closest('button, input, a')) return;
    gestureRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lockedDirection: 'none',
    };
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active || activeCommentsReelId) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (g.lockedDirection === 'none') {
      if (dx > 16 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        g.lockedDirection = 'horizontal';
        setIsDraggingBack(true);
      } else if (Math.abs(dy) > 16) {
        g.lockedDirection = 'vertical';
      }
    }

    if (g.lockedDirection === 'horizontal') {
      setDragX(Math.max(0, Math.min(dx, 260)));
    }
  };

  const toggleLike = (reelId: string) => {
    setLikedIds((prev) =>
      prev.includes(reelId) ? prev.filter((id) => id !== reelId) : [...prev, reelId]
    );
  };

  const handleStageTap = (reelId: string) => {
    if (dragX > 8) return;
    const now = Date.now();
    if (now - lastTapRef.current < 260) {
      if (!likedIds.includes(reelId)) {
        setLikedIds((prev) => [...prev, reelId]);
      }
      setHeartBurstReelId(reelId);
      window.setTimeout(() => {
        setHeartBurstReelId((curr) => (curr === reelId ? null : curr));
      }, 650);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    setIsPaused((p) => !p);
  };

  const activeCommentsReel = reels.find((r) => r.id === activeCommentsReelId) || null;
  const activeReelComments = activeCommentsReel
    ? commentsByReel[activeCommentsReel.id] || activeCommentsReel.initialComments
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black text-white select-none overflow-hidden flex items-center justify-center"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={finishSwipe}
      onTouchCancel={finishSwipe}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={finishSwipe}
      onMouseLeave={finishSwipe}
    >
      {/* Left Swipe-Back Visual Reveal Indicator */}
      {dragX > 10 && (
        <div
          className="fixed left-4 top-1/2 -translate-y-1/2 z-40 pointer-events-none flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold text-white"
          style={{ opacity: Math.min(1, dragX / 80) }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{dragX > 75 ? 'Release to exit' : 'Swipe right'}</span>
        </div>
      )}

      {/* Main Reel Viewport Container (Edge-to-edge on mobile, crisp vertical 9:16 stage on desktop) */}
      <div
        className={`relative w-full h-full md:max-w-[430px] md:h-[94vh] md:rounded-3xl overflow-hidden bg-zinc-950 md:border md:border-zinc-800 shadow-2xl ${
          isDraggingBack ? '' : 'transition-transform duration-200 ease-out'
        }`}
        style={{
          transform: dragX > 0 ? `translateX(${dragX}px) scale(${1 - dragX / 2400})` : undefined,
        }}
      >
        {/* Minimal Instagram Top Overlay */}
        <div className="absolute top-0 left-0 right-0 z-30 pt-3 px-4 pb-6 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none">
          {/* Progress Bar */}
          <div className="h-0.5 w-full bg-white/25 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-[#FF385C] transition-[width] duration-100 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-colors"
              >
                <ArrowLeft className="w-4.5 h-4.5" />
              </button>
              <span className="font-display text-base font-bold tracking-tight">Reels</span>
              <span className="text-[11px] text-white/65 tabular-nums">
                {activeIndex + 1}/{reels.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Vertical Snap-Scrolling Feed */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
          style={{ touchAction: 'pan-y' }}
        >
          {reels.map((reel, idx) => {
            const p = reel.product;
            const isLiked = likedIds.includes(reel.id);
            const isSaved = wishlistIds.includes(p.id);
            const isFollowed = followedHandles.includes(reel.handle);
            const likeCount = reel.initialLikes + (isLiked ? 1 : 0);
            const commentsCount =
              (commentsByReel[reel.id] || reel.initialComments).length;
            const discount = getDiscountPct(p.pricePkr, p.originalPricePkr);

            return (
              <section
                key={reel.id}
                aria-label={`Reel for ${p.title}`}
                className="relative h-full w-full snap-start snap-always flex flex-col justify-end overflow-hidden bg-zinc-950"
              >
                {/* Full-bleed Visual Stage */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => handleStageTap(reel.id)}
                  onKeyDown={(e) => {
                    if (e.key === ' ') {
                      e.preventDefault();
                      setIsPaused((prev) => !prev);
                    }
                  }}
                  className={`absolute inset-0 bg-gradient-to-b ${reel.gradientClass} cursor-pointer`}
                >
                  <div
                    className={`w-full h-full transition-transform duration-700 ${
                      idx === activeIndex && !isPaused ? 'scale-[1.03]' : 'scale-100'
                    }`}
                  >
                    <ProductVisual
                      imageUrl={p.imageUrl}
                      visualType={p.visualType}
                      title={p.title}
                      className="opacity-90"
                    />
                  </div>

                  {/* Measured Bottom & Side Contrast Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/35 to-black/25 pointer-events-none" />

                  {/* Pause / Play Center Indicator */}
                  {isPaused && idx === activeIndex && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md flex items-center justify-center border border-white/20">
                        <Play className="w-7 h-7 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                  )}

                  {/* Double-tap Heart Burst */}
                  {heartBurstReelId === reel.id && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-ping">
                      <Heart className="w-20 h-20 text-[#FF385C] fill-[#FF385C]" />
                    </div>
                  )}
                </div>

                {/* Right-Side Instagram Vertical Action Rail */}
                <div className="absolute right-3 bottom-28 z-20 flex flex-col items-center gap-4">
                  <button
                    type="button"
                    onClick={() => toggleLike(reel.id)}
                    className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center"
                    aria-label="Like reel"
                  >
                    <Heart
                      className={`w-7 h-7 transition-transform active:scale-125 ${
                        isLiked ? 'text-[#FF385C] fill-[#FF385C]' : 'text-white'
                      }`}
                    />
                    <span className="text-[11px] font-semibold tabular-nums">
                      {likeCount.toLocaleString()}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCommentsReelId(reel.id)}
                    className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center"
                    aria-label="Comments"
                  >
                    <MessageCircle className="w-7 h-7 text-white" />
                    <span className="text-[11px] font-semibold tabular-nums">
                      {commentsCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleWishlist(p.id)}
                    className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center"
                    aria-label="Save product"
                  >
                    <Bookmark
                      className={`w-7 h-7 transition-transform active:scale-110 ${
                        isSaved ? 'text-[#FF385C] fill-[#FF385C]' : 'text-white'
                      }`}
                    />
                    <span className="text-[11px] font-semibold">
                      {isSaved ? 'Saved' : 'Save'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href);
                      onShareToast(`Copied reel link for ${p.title}`);
                    }}
                    className="flex flex-col items-center gap-1 min-w-[44px] min-h-[44px] justify-center"
                    aria-label="Share reel"
                  >
                    <Share2 className="w-6 h-6 text-white" />
                    <span className="text-[11px] font-semibold">Share</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={isPaused ? 'Resume reel' : 'Pause reel'}
                    className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center"
                  >
                    {isPaused ? (
                      <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                    ) : (
                      <Pause className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>

                {/* Bottom Seller Details, Caption & Shoppable Product Card */}
                <div className="relative z-20 px-4 pb-5 pr-16 space-y-3 pointer-events-none">
                  <div className="space-y-1.5 pointer-events-auto">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenStorefront(p.sellerId)}
                        className="flex items-center gap-1.5 text-xs font-bold text-white hover:underline"
                      >
                        <span className="w-7 h-7 rounded-full bg-[#FF385C] text-white text-[11px] font-bold flex items-center justify-center uppercase">
                          {reel.handle.slice(0, 2)}
                        </span>
                        <span>@{reel.handle}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF385C]" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setFollowedHandles((prev) =>
                            prev.includes(reel.handle)
                              ? prev.filter((h) => h !== reel.handle)
                              : [...prev, reel.handle]
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          isFollowed
                            ? 'bg-white text-zinc-900 border-white'
                            : 'bg-transparent text-white border-white/45 hover:bg-white/15'
                        }`}
                      >
                        {isFollowed ? 'Following' : 'Follow'}
                      </button>
                    </div>

                    <p className="text-xs text-white/90 leading-relaxed line-clamp-2">
                      {reel.caption}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11px] text-white/75">
                      <Music2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span className="truncate">{reel.audioLabel}</span>
                    </div>
                  </div>

                  {/* Shoppable Product Bar */}
                  <div className="pointer-events-auto p-2.5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(p)}
                      className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                    >
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
                        <ProductVisual
                          imageUrl={p.imageUrl}
                          visualType={p.visualType}
                          title={p.title}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {p.title}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] tabular-nums mt-0.5">
                          <span className="font-bold text-rose-400">
                            {formatPkr(p.pricePkr)}
                          </span>
                          {discount > 0 && (
                            <span className="text-white/55">-{discount}%</span>
                          )}
                          <span aria-hidden="true" className="text-white/40">·</span>
                          <span className="text-white/70 truncate">{p.sellerCity}</span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onAddToCart(p)}
                        className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(p)}
                        aria-label="View product details"
                        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom Swipe-Back Gesture Hint */}
        <div className="hidden md:block absolute bottom-1.5 left-1/2 -translate-x-1/2 pointer-events-none text-[10px] text-white/40">
          Swipe right or Esc to exit Reels
        </div>

        {/* Comments Bottom Sheet */}
        {activeCommentsReel && (
          <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-[2px] flex flex-col justify-end">
            <div className="bg-zinc-900 border-t border-zinc-800 rounded-t-3xl p-4 max-h-[65%] flex flex-col">
              <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-3" />
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h3 className="text-sm font-bold text-white">
                  Comments ({activeReelComments.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveCommentsReelId(null)}
                  aria-label="Close comments"
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-3 space-y-3">
                {activeReelComments.map((c) => (
                  <div key={c.id} className="text-xs space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{c.author}</span>
                      <span className="text-zinc-500">
                        {c.city} · {c.time}
                      </span>
                    </div>
                    <p className="text-zinc-300">{c.text}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!commentInput.trim() || !activeCommentsReel) return;
                  const newComment: ReelComment = {
                    id: `rc-${Date.now()}`,
                    author: accountName,
                    city: selectedCity,
                    text: commentInput.trim(),
                    time: 'Now',
                  };
                  setCommentsByReel((prev) => ({
                    ...prev,
                    [activeCommentsReel.id]: [
                      newComment,
                      ...(prev[activeCommentsReel.id] || activeCommentsReel.initialComments),
                    ],
                  }));
                  setCommentInput('');
                }}
                className="pt-2 border-t border-zinc-800 flex items-center gap-2"
              >
                <input
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Ask about sizing, COD, or warranty..."
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF385C]"
                />
                <button
                  type="submit"
                  aria-label="Post comment"
                  className="w-10 h-10 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white flex items-center justify-center shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
