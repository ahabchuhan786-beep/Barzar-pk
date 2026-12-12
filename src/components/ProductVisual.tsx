import { useEffect, useState } from 'react';
import {
  Baby,
  BookOpen,
  Car,
  Coffee,
  Dumbbell,
  Gamepad2,
  Headphones,
  HeartPulse,
  Laptop,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Utensils,
  Watch,
  Wrench,
} from 'lucide-react';
import type { Product } from '../types/marketplace';

interface ProductVisualProps {
  imageUrl?: string;
  visualType: Product['visualType'];
  title: string;
  accentHex?: string;
  className?: string;
}

function getIllustrationIcon(visualType: Product['visualType']) {
  switch (visualType) {
    case 'headphones':
      return Headphones;
    case 'smartphone':
      return Smartphone;
    case 'laptop':
      return Laptop;
    case 'watch':
      return Watch;
    case 'skincare':
      return Sparkles;
    case 'grocery':
      return Utensils;
    case 'fitness':
      return Dumbbell;
    case 'automotive':
      return Car;
    case 'baby':
      return Baby;
    case 'books':
      return BookOpen;
    case 'tools':
      return Wrench;
    case 'toys':
      return Gamepad2;
    case 'health':
      return HeartPulse;
    case 'appliance':
      return Coffee;
    case 'menswear':
    case 'womenswear':
    default:
      return ShoppingBag;
  }
}

export function ProductVisual({
  imageUrl,
  visualType,
  title,
  accentHex = '#FF385C',
  className = '',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const Icon = getIllustrationIcon(visualType);

  return (
    <div
      className={`w-full h-full relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-stone-100 via-zinc-100 to-stone-200 ${className}`}
      aria-label={title}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        viewBox="0 0 240 180"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="195" cy="36" r="46" stroke="#D4D4D8" strokeWidth="1" />
        <rect x="24" y="124" width="192" height="28" rx="6" fill="#E4E4E7" />
        <line x1="24" y1="124" x2="216" y2="124" stroke="#D4D4D8" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center">
        <div
          className="w-14 h-14 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center shadow-sm mb-2.5"
          style={{ color: accentHex }}
        >
          <Icon className="w-7 h-7" strokeWidth={1.6} />
        </div>
        <span className="text-[11px] font-medium tracking-wide uppercase text-zinc-500 line-clamp-1">
          {visualType}
        </span>
      </div>
    </div>
  );
}
