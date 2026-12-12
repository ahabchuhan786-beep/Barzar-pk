import { Clapperboard, Grid2X2, Home, ShoppingBag, User } from 'lucide-react';
import type { CustomerTab, RoleMode } from '../types/marketplace';

interface MobileBottomNavProps {
  roleMode: RoleMode;
  activeTab: CustomerTab;
  cartCount: number;
  onSelectTab: (tab: CustomerTab) => void;
}

export function MobileBottomNav({
  roleMode,
  activeTab,
  cartCount,
  onSelectTab,
}: MobileBottomNavProps) {
  const leftTabs: Array<{ id: CustomerTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Explore', icon: Home },
    { id: 'categories', label: 'Categories', icon: Grid2X2 },
  ];

  const rightTabs: Array<{ id: CustomerTab; label: string; icon: typeof Home; count?: number }> = [
    { id: 'cart', label: 'Cart', icon: ShoppingBag, count: cartCount },
    { id: 'account', label: 'Account', icon: User },
  ];

  const isReelsActive = roleMode === 'customer' && activeTab === 'reels';

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-3 left-3 right-3 z-40 h-16 rounded-[28px] bg-white/92 backdrop-blur-xl border border-white shadow-[0_14px_38px_rgba(15,23,42,0.16)] px-2"
    >
      <div className="grid grid-cols-5 h-full items-center">
        {leftTabs.map((tab) => {
          const Icon = tab.icon;
          const active = roleMode === 'customer' && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center relative transition-colors ${
                active ? 'text-[#FF385C]' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} />
              <span className="text-[10px] font-semibold tracking-tight mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}

        {/* Center Elevated Floating Coral Circle (Reels) */}
        <div className="flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={() => onSelectTab('reels')}
            aria-label="Reels"
            title="Shoppable Reels"
            className={`-mt-7 w-14 h-14 rounded-full bg-gradient-to-tr from-[#FF385C] to-[#FB7185] text-white border-[3.5px] border-white shadow-[0_10px_24px_rgba(255,56,92,0.45)] flex items-center justify-center transition-transform active:scale-95 ${
              isReelsActive ? 'scale-105' : ''
            }`}
          >
            <Clapperboard className="w-6 h-6" strokeWidth={2.1} />
          </button>
        </div>

        {rightTabs.map((tab) => {
          const Icon = tab.icon;
          const active = roleMode === 'customer' && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center relative transition-colors ${
                active ? 'text-[#FF385C]' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} />
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF385C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums border border-white">
                    {tab.count}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold tracking-tight mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
