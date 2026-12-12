import {
  Clapperboard,
  Grid2X2,
  Home,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
} from 'lucide-react';
import type { CustomerTab, RoleMode } from '../types/marketplace';

interface TopHeaderProps {
  roleMode: RoleMode;
  customerTab: CustomerTab;
  cartCount: number;
  isSignedIn: boolean;
  userName: string;
  onNavigateCustomer: (tab: CustomerTab) => void;
  onSwitchRole: (role: RoleMode) => void;
  onOpenLogin: () => void;
}

export function TopHeader({
  roleMode,
  customerTab,
  cartCount,
  isSignedIn,
  userName,
  onNavigateCustomer,
  onSwitchRole,
  onOpenLogin,
}: TopHeaderProps) {
  const isActive = (target: 'home' | 'categories' | 'reels' | 'orders' | 'seller' | 'admin') => {
    if (target === 'seller') return roleMode === 'seller';
    if (target === 'admin') return roleMode === 'admin';
    return roleMode === 'customer' && customerTab === target;
  };

  const initials = userName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 bg-white/60 backdrop-blur-xl border-b border-white/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-15 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            onSwitchRole('customer');
            onNavigateCustomer('home');
          }}
          className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold tracking-tight text-[#FF385C] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF385C] rounded-lg"
        >
          <span className="w-7 h-7 rounded-xl bg-[#FF385C] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(255,56,92,0.32)]">
            <ShoppingBag className="w-4 h-4" strokeWidth={2.2} />
          </span>
          <span>
            bazaar<span className="text-zinc-900">pk</span>
          </span>
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5 text-xs sm:text-sm font-medium text-zinc-600"
        >
          <button
            type="button"
            onClick={() => {
              onSwitchRole('customer');
              onNavigateCustomer('home');
            }}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 inline-flex items-center gap-1.5 transition-colors ${
              isActive('home')
                ? 'border-[#FF385C] text-[#FF385C] font-semibold'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchRole('customer');
              onNavigateCustomer('categories');
            }}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 inline-flex items-center gap-1.5 transition-colors ${
              isActive('categories')
                ? 'border-[#FF385C] text-[#FF385C] font-semibold'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <Grid2X2 className="w-3.5 h-3.5" />
            <span>Categories</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchRole('customer');
              onNavigateCustomer('reels');
            }}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 inline-flex items-center gap-1.5 transition-colors ${
              isActive('reels')
                ? 'border-[#FF385C] text-[#FF385C] font-semibold'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <Clapperboard className="w-3.5 h-3.5" />
            <span>Reels</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchRole('customer');
              onNavigateCustomer('orders');
            }}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 inline-flex items-center gap-1.5 transition-colors ${
              isActive('orders')
                ? 'border-[#FF385C] text-[#FF385C] font-semibold'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Orders</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchRole('seller')}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 inline-flex items-center gap-1.5 transition-colors ${
              isActive('seller')
                ? 'border-[#FF385C] text-[#FF385C] font-semibold'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Seller Hub</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchRole('admin')}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 inline-flex items-center gap-1.5 transition-colors ${
              isActive('admin')
                ? 'border-[#FF385C] text-[#FF385C] font-semibold'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isSignedIn) {
                onSwitchRole('customer');
                onNavigateCustomer('account');
              } else {
                onOpenLogin();
              }
            }}
            aria-label={isSignedIn ? `${userName} Account` : 'Sign in'}
            title={isSignedIn ? `${userName} Account` : 'Sign in'}
            className="relative h-10 px-1.5 sm:px-2.5 rounded-full bg-white/90 hover:bg-white border border-white shadow-[0_4px_14px_rgba(15,23,42,0.08)] inline-flex items-center gap-2 transition-all"
          >
            <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#FF385C] to-[#FB7185] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              {isSignedIn ? initials : <User className="w-3.5 h-3.5" />}
            </span>
            <span className="hidden sm:inline text-xs font-semibold text-zinc-800 pr-1 max-w-[90px] truncate">
              {isSignedIn ? userName.split(' ')[0] : 'Sign in'}
            </span>
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FF385C] border-2 border-white"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              onSwitchRole('customer');
              onNavigateCustomer('cart');
            }}
            aria-label={`Shopping Bag (${cartCount} items)`}
            title={`Shopping Bag (${cartCount})`}
            className="relative w-10 h-10 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white flex items-center justify-center transition-colors shrink-0 shadow-[0_6px_18px_rgba(255,56,92,0.34)]"
          >
            <ShoppingBag className="w-4.5 h-4.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center tabular-nums border-2 border-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
