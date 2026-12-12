import { useEffect, useMemo, useState } from 'react';
import {
  CATEGORIES,
  INITIAL_ADDRESSES,
  INITIAL_CHATS,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_LIVE_STREAMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_QAS,
  INITIAL_REVIEWS,
  INITIAL_SELLERS,
  INITIAL_TICKETS,
  INITIAL_WALLET_TXNS,
  INITIAL_WITHDRAWALS,
} from './data/marketplaceData';
import type {
  Address,
  CartItem,
  CategoryInfo,
  ChatThread,
  Coupon,
  CustomerAccount,
  CustomerTab,
  LiveStream,
  NotificationItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductQA,
  ProductReview,
  RoleMode,
  SellerStore,
  SupportTicket,
  WalletTransaction,
  WithdrawalRequest,
} from './types/marketplace';
import { TopHeader } from './components/TopHeader';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CustomerHome } from './components/CustomerHome';
import { CategoriesView } from './components/CategoriesView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartCheckoutView } from './components/CartCheckoutView';
import { OrdersView } from './components/OrdersView';
import { WishlistView } from './components/WishlistView';
import { AccountView, type AccountSection } from './components/AccountView';
import { SellerDashboard } from './components/SellerDashboard';
import { AdminPanel } from './components/AdminPanel';
import {
  CashBackModal,
  StorefrontView,
  type CashBackOffer,
} from './components/StorefrontView';
import {
  LiveStreamModal,
  SellerChatModal,
} from './components/AIToolsModals';
import { ReelsView } from './components/ReelsView';
import { LoginView } from './components/LoginView';

export default function App() {
  const [roleMode, setRoleMode] = useState<RoleMode>('customer');
  const [customerTab, setCustomerTab] = useState<CustomerTab>('home');
  const [lastNonReelsTab, setLastNonReelsTab] = useState<CustomerTab>('home');
  const [previousTab, setPreviousTab] = useState<CustomerTab>('home');
  const [accountSection, setAccountSection] = useState<AccountSection | null>(null);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  const navigateCustomerTab = (tab: CustomerTab) => {
    setPreviousTab(customerTab);
    if (tab !== 'reels') {
      setLastNonReelsTab(tab);
    }
    if (tab === 'account') {
      setAccountSection(null);
    }
    setRoleMode('customer');
    setCustomerTab(tab);
  };

  // Marketplace entities
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [sellers, setSellers] = useState<SellerStore[]>(INITIAL_SELLERS);
  const [activeSellerId, setActiveSellerId] = useState<string>(INITIAL_SELLERS[0].id);
  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORIES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>(INITIAL_LIVE_STREAMS);
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>(INITIAL_WITHDRAWALS);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [customers, setCustomers] = useState<CustomerAccount[]>(INITIAL_CUSTOMERS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [walletTxns, setWalletTxns] = useState<WalletTransaction[]>(INITIAL_WALLET_TXNS);
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [reviewsByProduct, setReviewsByProduct] =
    useState<Record<string, ProductReview[]>>(INITIAL_REVIEWS);
  const [qasByProduct, setQasByProduct] = useState<Record<string, ProductQA[]>>(INITIAL_QAS);

  // Customer shopping state
  const [selectedCity, setSelectedCity] = useState<string>('Lahore');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFocusNonce, setSearchFocusNonce] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([
    {
      productId: 'prod-101',
      quantity: 1,
      selectedColor: 'Matte Charcoal',
      selectedSize: 'One Size',
    },
  ]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(['prod-102', 'prod-104', 'prod-121']);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([
    'prod-101',
    'prod-103',
    'prod-117',
  ]);

  // Modals & Drawers
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeStorefrontId, setActiveStorefrontId] = useState<string | 'all'>('all');
  const [activeCashBackOffer, setActiveCashBackOffer] = useState<CashBackOffer | null>(null);
  const [activeStream, setActiveStream] = useState<LiveStream | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? '' : curr));
    }, 2600);
  };

  // Real-time marketplace ticker: keeps live stream viewers and order pulse fresh
  useEffect(() => {
    const interval = window.setInterval(() => {
      setLiveStreams((prev) =>
        prev.map((s) =>
          s.isLive
            ? {
                ...s,
                viewers: Math.max(45, s.viewers + Math.floor(Math.random() * 7) - 3),
              }
            : s
        )
      );
    }, 4500);
    return () => window.clearInterval(interval);
  }, []);

  const activeAccount = customers[0];
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleOpenProduct = (product: Product) => {
    setActiveProduct(product);
    setRecentlyViewedIds((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8)
    );
  };

  const handleAddToCart = (
    product: Product,
    color?: string,
    size?: string
  ) => {
    const chosenColor = color || product.colors[0]?.name || 'Standard';
    const chosenSize = size || product.sizes[0] || 'Standard';

    setCart((prev) => {
      const existing = prev.find(
        (i) =>
          i.productId === product.id &&
          i.selectedColor === chosenColor &&
          i.selectedSize === chosenSize
      );
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: 1,
          selectedColor: chosenColor,
          selectedSize: chosenSize,
        },
      ];
    });
    showToast(`Added "${product.title}" to your bag`);
  };

  const handleBuyNow = (product: Product, color: string, size: string) => {
    handleAddToCart(product, color, size);
    setActiveProduct(null);
    setRoleMode('customer');
    setCustomerTab('cart');
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handlePlaceOrder = ({
    address,
    paymentMethod,
    discountPkr,
    shippingFeePkr,
  }: {
    address: Address;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    discountPkr: number;
    shippingFeePkr: number;
  }) => {
    const orderItems = cart
      .map((item) => {
        const p = products.find((prod) => prod.id === item.productId);
        if (!p) return null;
        return {
          productId: p.id,
          title: p.title,
          sellerId: p.sellerId,
          sellerName: p.sellerName,
          pricePkr: p.pricePkr,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
          imageUrl: p.imageUrl,
          visualType: p.visualType,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (orderItems.length === 0) return;

    const subtotalPkr = orderItems.reduce(
      (s, i) => s + i.pricePkr * i.quantity,
      0
    );
    const totalPkr = Math.max(0, subtotalPkr + shippingFeePkr - discountPkr);
    const newId = `BPK-${Math.floor(90500 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: newId,
      createdAt: '2026-12-07 Just now',
      customerName: address.recipientName,
      customerPhone: address.phone,
      shippingAddress: address,
      items: orderItems,
      subtotalPkr,
      shippingFeePkr,
      discountPkr,
      totalPkr,
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'COD Due' : 'Paid',
      status: 'Confirmed',
      courierName: 'TCS Express',
      trackingNumber: `TCS-${Math.floor(10000000 + Math.random() * 89999999)}-PK`,
      estimatedDelivery: `1-3 Days to ${address.city}`,
      refundStatus: 'None',
      fraudRiskScore:
        paymentMethod === 'Cash on Delivery' && totalPkr >= 150000 ? 'Review' : 'Low',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const orderedQty = orderItems
          .filter((oi) => oi.productId === p.id)
          .reduce((s, oi) => s + oi.quantity, 0);
        return orderedQty > 0
          ? {
              ...p,
              stock: Math.max(0, p.stock - orderedQty),
              soldCount: p.soldCount + orderedQty,
            }
          : p;
      })
    );
    setSellers((prev) =>
      prev.map((s) => {
        const sellerSum = orderItems
          .filter((oi) => oi.sellerId === s.id)
          .reduce((sum, oi) => sum + oi.pricePkr * oi.quantity, 0);
        return sellerSum > 0
          ? {
              ...s,
              totalOrders: s.totalOrders + 1,
              revenuePkr: s.revenuePkr + sellerSum,
              availableBalancePkr: s.availableBalancePkr + Math.round(sellerSum * 0.91),
            }
          : s;
      })
    );
    setCart([]);
    setCustomerTab('orders');
    showToast(`Order #${newId} confirmed!`);
  };

  const handleOpenSellerChat = (
    sellerId: string,
    sellerName: string,
    productTitle: string
  ) => {
    const existing = chats.find((c) => c.sellerId === sellerId);
    if (existing) {
      setActiveChatId(existing.id);
      return;
    }
    const created: ChatThread = {
      id: `chat-${Date.now()}`,
      sellerId,
      sellerName,
      customerName: activeAccount.name,
      productTitle,
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'seller',
          text: `Assalam o Alaikum! Welcome to ${sellerName}. How can we help with ${productTitle}?`,
          time: 'Now',
        },
      ],
    };
    setChats((prev) => [created, ...prev]);
    setActiveChatId(created.id);
  };

  const activeChatThread = chats.find((c) => c.id === activeChatId) || null;
  const userReviews = useMemo(
    () =>
      Object.values(reviewsByProduct)
        .flat()
        .filter((r) => r.author === activeAccount.name),
    [reviewsByProduct, activeAccount.name]
  );

  const isReelsMode = roleMode === 'customer' && customerTab === 'reels';
  const isFullPageMode =
    roleMode === 'customer' &&
    (customerTab === 'reels' ||
      customerTab === 'storefront' ||
      customerTab === 'orders' ||
      customerTab === 'wishlist' ||
      (customerTab === 'account' && accountSection !== null));
  const hideTopHeader =
    isFullPageMode || (roleMode === 'customer' && customerTab === 'categories');

  return (
    <div className="min-h-screen flex flex-col bazaar-ambient-bg text-[#111827]">
      {!hideTopHeader && (
        <TopHeader
          roleMode={roleMode}
          customerTab={customerTab}
          cartCount={cartCount}
          isSignedIn={isSignedIn}
          userName={activeAccount.name}
          onNavigateCustomer={(tab) => navigateCustomerTab(tab)}
          onSwitchRole={(role) => setRoleMode(role)}
          onOpenLogin={() => setShowLoginModal(true)}
        />
      )}

      <main className={isFullPageMode ? 'flex-1 pb-0' : 'flex-1 pb-28 md:pb-12'}>
        {roleMode === 'customer' && customerTab === 'home' && (
          <CustomerHome
            products={products}
            sellers={sellers}
            liveStreams={liveStreams}
            wishlistIds={wishlistIds}
            recentlyViewedIds={recentlyViewedIds}
            selectedCity={selectedCity}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenCategoriesSearch={() => {
              setSearchFocusNonce((n) => n + 1);
              navigateCustomerTab('categories');
            }}
            onChangeCity={(city) => {
              setSelectedCity(city);
              showToast(`Delivery location updated to ${city}`);
            }}
            onOpenProduct={handleOpenProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onSelectCategory={(catName, brand) => {
              setSelectedCategory(catName);
              setSelectedBrand(brand || '');
              navigateCustomerTab('categories');
            }}
            onOpenStorefront={(storeId) => {
              setActiveStorefrontId(storeId);
              navigateCustomerTab('storefront');
            }}
            onOpenCashBackOffer={(offer) => setActiveCashBackOffer(offer)}
            onWatchLiveStream={(stream) => setActiveStream(stream)}
            onOpenSellerPortal={() => setRoleMode('seller')}
          />
        )}

        {roleMode === 'customer' && customerTab === 'storefront' && (
          <StorefrontView
            stores={sellers}
            activeStoreId={activeStorefrontId}
            products={products}
            wishlistIds={wishlistIds}
            onSelectStore={setActiveStorefrontId}
            onBackHome={() =>
              navigateCustomerTab(
                previousTab && previousTab !== 'storefront' ? previousTab : 'home'
              )
            }
            onOpenProduct={handleOpenProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onOpenSellerChat={(sellerId, sellerName) =>
              handleOpenSellerChat(sellerId, sellerName, `${sellerName} Storefront Inquiry`)
            }
          />
        )}

        {roleMode === 'customer' && customerTab === 'categories' && (
          <CategoriesView
            products={products}
            selectedCategory={selectedCategory}
            selectedBrand={selectedBrand}
            searchQuery={searchQuery}
            focusSearchSignal={searchFocusNonce}
            wishlistIds={wishlistIds}
            onBackHome={() => navigateCustomerTab('home')}
            onSearchChange={setSearchQuery}
            onChangeCategory={setSelectedCategory}
            onChangeBrand={setSelectedBrand}
            onOpenProduct={handleOpenProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {isReelsMode && (
          <ReelsView
            products={products}
            wishlistIds={wishlistIds}
            accountName={activeAccount.name}
            selectedCity={selectedCity}
            onBack={() => navigateCustomerTab(lastNonReelsTab || 'home')}
            onOpenProduct={handleOpenProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onOpenStorefront={(sellerId) => {
              setActiveStorefrontId(sellerId);
              navigateCustomerTab('storefront');
            }}
            onShareToast={showToast}
          />
        )}

        {roleMode === 'customer' && customerTab === 'cart' && (
          <CartCheckoutView
            cart={cart}
            products={products}
            addresses={addresses}
            coupons={coupons}
            onUpdateQty={(productId, color, size, delta) => {
              setCart((prev) =>
                prev
                  .map((item) =>
                    item.productId === productId &&
                    item.selectedColor === color &&
                    item.selectedSize === size
                      ? { ...item, quantity: item.quantity + delta }
                      : item
                  )
                  .filter((item) => item.quantity > 0)
              );
            }}
            onRemoveItem={(productId, color, size) => {
              setCart((prev) =>
                prev.filter(
                  (item) =>
                    !(
                      item.productId === productId &&
                      item.selectedColor === color &&
                      item.selectedSize === size
                    )
                )
              );
            }}
            onAddAddress={(addrInput) => {
              const created: Address = { ...addrInput, id: `addr-${Date.now()}` };
              setAddresses((prev) => [...prev, created]);
              return created;
            }}
            onPlaceOrder={handlePlaceOrder}
            onContinueShopping={() => setCustomerTab('home')}
          />
        )}

        {roleMode === 'customer' && customerTab === 'orders' && (
          <OrdersView
            orders={orders}
            onBack={() =>
              navigateCustomerTab(
                previousTab && previousTab !== 'orders' ? previousTab : 'account'
              )
            }
            onReorder={(order) => {
              order.items.forEach((item) => {
                const prod = products.find((p) => p.id === item.productId);
                if (prod) {
                  handleAddToCart(prod, item.selectedColor, item.selectedSize);
                }
              });
              navigateCustomerTab('cart');
            }}
            onCancelOrder={(orderId) => {
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === orderId ? { ...o, status: 'Cancelled' } : o
                )
              );
              showToast(`Order #${orderId} cancelled`);
            }}
            onRequestRefund={(orderId, reason) => {
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === orderId
                    ? {
                        ...o,
                        status: 'Returned',
                        refundStatus: 'Requested',
                        refundReason: reason,
                      }
                    : o
                )
              );
              showToast(`Return & refund requested for #${orderId}`);
            }}
          />
        )}

        {roleMode === 'customer' && customerTab === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            onBack={() =>
              navigateCustomerTab(
                previousTab && previousTab !== 'wishlist' ? previousTab : 'account'
              )
            }
            onOpenProduct={handleOpenProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onExploreMarketplace={() => navigateCustomerTab('home')}
          />
        )}

        {roleMode === 'customer' && customerTab === 'account' && (
          <AccountView
            account={activeAccount}
            addresses={addresses}
            orders={orders}
            products={products}
            sellers={sellers}
            activeSellerId={activeSellerId}
            wishlistCount={wishlistIds.length}
            coupons={coupons}
            notifications={notifications}
            walletTxns={walletTxns}
            tickets={tickets}
            userReviews={userReviews}
            selectedCity={selectedCity}
            activeSection={accountSection}
            onSelectSection={setAccountSection}
            isSignedIn={isSignedIn}
            onOpenLogin={() => setShowLoginModal(true)}
            onSignOut={() => {
              setIsSignedIn(false);
              showToast('Signed out of BazaarPK');
            }}
            onUpdateProfile={(name, phone, city) => {
              setSelectedCity(city);
              setCustomers((prev) =>
                prev.map((c, idx) =>
                  idx === 0 ? { ...c, name, phone, city } : c
                )
              );
              showToast('Profile settings saved');
            }}
            onTopUpWallet={(amountPkr) => {
              setCustomers((prev) =>
                prev.map((c, idx) =>
                  idx === 0
                    ? { ...c, walletBalancePkr: c.walletBalancePkr + amountPkr }
                    : c
                )
              );
              setWalletTxns((prev) => [
                {
                  id: `wtx-${Date.now()}`,
                  title: 'Instant Wallet Top-Up',
                  amountPkr,
                  type: 'credit',
                  date: '2026-12-07',
                },
                ...prev,
              ]);
              showToast(`Added Rs. ${amountPkr.toLocaleString('en-PK')} to Wallet`);
            }}
            onRedeemPoints={() => {
              setCustomers((prev) =>
                prev.map((c, idx) =>
                  idx === 0 && c.rewardPoints >= 500
                    ? {
                        ...c,
                        rewardPoints: c.rewardPoints - 500,
                        walletBalancePkr: c.walletBalancePkr + 500,
                      }
                    : c
                )
              );
              showToast('Redeemed 500 points for Rs. 500 Wallet credit');
            }}
            onMarkAllRead={() => {
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            }}
            onSubmitTicket={(subject, orderId, message) => {
              setTickets((prev) => [
                {
                  id: `tkt-${Math.floor(500 + Math.random() * 400)}`,
                  userName: activeAccount.name,
                  role: 'Customer',
                  subject,
                  orderId: orderId || undefined,
                  message,
                  status: 'Open',
                  createdAt: '2026-12-07',
                },
                ...prev,
              ]);
              showToast('Support ticket submitted');
            }}
            onSetDefaultAddress={(id) => {
              setAddresses((prev) =>
                prev.map((a) => ({ ...a, isDefault: a.id === id }))
              );
            }}
            onNavigateTab={(tab) => navigateCustomerTab(tab)}
            onSwitchRole={setRoleMode}
            onOpenProduct={handleOpenProduct}
            onOpenStorefront={(storeId) => {
              setActiveStorefrontId(storeId);
              navigateCustomerTab('storefront');
            }}
          />
        )}

        {roleMode === 'seller' && (
          <SellerDashboard
            sellers={sellers}
            activeSellerId={activeSellerId}
            products={products}
            orders={orders}
            withdrawals={withdrawals}
            chats={chats}
            reviewsByProduct={reviewsByProduct}
            onSelectSeller={setActiveSellerId}
            onRegisterSeller={(newSel) => {
              const created: SellerStore = {
                ...newSel,
                id: `sel-${Date.now()}`,
                rating: 5.0,
                totalOrders: 0,
                revenuePkr: 0,
                availableBalancePkr: 0,
                verificationStatus: 'Pending',
                joinedDate: '2026-12-07',
                responseRate: '100%',
              };
              setSellers((prev) => [...prev, created]);
              setActiveSellerId(created.id);
              showToast(`Shop "${created.name}" registered and queued for Admin KYC`);
            }}
            onUpdateStoreProfile={(sellerId, name, city, tier) => {
              setSellers((prev) =>
                prev.map((s) =>
                  s.id === sellerId
                    ? { ...s, name, city, subscriptionTier: tier }
                    : s
                )
              );
              showToast('Store settings updated');
            }}
            onAddProduct={(newProd) => {
              const created: Product = {
                ...newProd,
                id: `prod-${Date.now()}`,
                rating: 5.0,
                reviewCount: 0,
                soldCount: 0,
              };
              setProducts((prev) => [created, ...prev]);
              showToast(`Listed "${created.title}" (queued for Admin approval)`);
            }}
            onBulkUploadProducts={(items) => {
              const activeSeller =
                sellers.find((s) => s.id === activeSellerId) || sellers[0];
              const createdList: Product[] = items.map((item, idx) => ({
                id: `prod-bulk-${Date.now()}-${idx}`,
                sku: `BPK-BLK-${Math.floor(100 + Math.random() * 899)}`,
                barcode: `8961000${Math.floor(100000 + Math.random() * 899999)}`,
                title: item.title,
                description: `Bulk imported ${item.brand} listing from ${activeSeller.name}.`,
                category: item.category,
                subcategory: 'General',
                brand: item.brand,
                sellerId: activeSeller.id,
                sellerName: activeSeller.name,
                sellerCity: activeSeller.city,
                pricePkr: item.pricePkr,
                originalPricePkr: Math.round(item.pricePkr * 1.15),
                stock: item.stock,
                rating: 4.8,
                reviewCount: 0,
                soldCount: 0,
                visualType: 'headphones',
                galleryAngles: ['Studio View'],
                colors: [{ name: 'Standard', hex: '#FF385C' }],
                sizes: ['Standard'],
                specs: { Brand: item.brand },
                deliveryDays: '2-3 Days Standard',
                returnPolicy: '7 Days Return',
                frequentlyBoughtWith: [],
                tags: [item.brand.toLowerCase()],
                isNewArrival: true,
                approvalStatus: 'Approved',
              }));
              setProducts((prev) => [...createdList, ...prev]);
              showToast(`Imported ${createdList.length} products`);
            }}
            onUpdateProductStock={(productId, stock) => {
              setProducts((prev) =>
                prev.map((p) => (p.id === productId ? { ...p, stock } : p))
              );
              showToast('Stock updated');
            }}
            onUpdateProductPrice={(productId, pricePkr) => {
              setProducts((prev) =>
                prev.map((p) => (p.id === productId ? { ...p, pricePkr } : p))
              );
              showToast(`Updated listing price to Rs. ${pricePkr.toLocaleString('en-PK')}`);
            }}
            onToggleFlashPromo={(productId, discountPct) => {
              setProducts((prev) =>
                prev.map((p) => {
                  if (p.id !== productId) return p;
                  if (p.isFlashSale) {
                    return { ...p, isFlashSale: false, pricePkr: p.originalPricePkr };
                  }
                  return {
                    ...p,
                    isFlashSale: true,
                    pricePkr: Math.round(p.pricePkr * (1 - discountPct / 100)),
                  };
                })
              );
              showToast('Flash deal promotion updated');
            }}
            onUpdateOrderStatus={(orderId, status: OrderStatus) => {
              setOrders((prev) =>
                prev.map((o) => (o.id === orderId ? { ...o, status } : o))
              );
              showToast(`Order #${orderId} updated to ${status}`);
            }}
            onRequestWithdrawal={(req) => {
              setWithdrawals((prev) => [
                {
                  ...req,
                  id: `wd-${Date.now()}`,
                  status: 'Pending',
                  requestedAt: '2026-12-07',
                },
                ...prev,
              ]);
              setSellers((prev) =>
                prev.map((s) =>
                  s.id === req.sellerId
                    ? {
                        ...s,
                        availableBalancePkr: Math.max(
                          0,
                          s.availableBalancePkr - req.amountPkr
                        ),
                      }
                    : s
                )
              );
              showToast('Withdrawal request submitted to Admin');
            }}
            onReplyChat={(threadId, text) => {
              setChats((prev) =>
                prev.map((t) =>
                  t.id === threadId
                    ? {
                        ...t,
                        messages: [
                          ...t.messages,
                          {
                            id: `m-${Date.now()}`,
                            sender: 'seller',
                            text,
                            time: 'Just now',
                          },
                        ],
                      }
                    : t
                )
              );
            }}
            onReplyReview={(productId, reviewId, reply) => {
              setReviewsByProduct((prev) => ({
                ...prev,
                [productId]: (prev[productId] || []).map((r) =>
                  r.id === reviewId ? { ...r, sellerReply: reply } : r
                ),
              }));
            }}
            onLaunchLiveStream={(stream) => {
              setLiveStreams((prev) => [
                {
                  ...stream,
                  id: `live-${Date.now()}`,
                  viewers: 124,
                  isLive: true,
                },
                ...prev,
              ]);
              showToast('Live Shopping stream is now broadcasting on Home!');
            }}
            onPreviewStorefront={(sellerId) => {
              setActiveStorefrontId(sellerId);
              setRoleMode('customer');
              setCustomerTab('storefront');
            }}
          />
        )}

        {roleMode === 'admin' && (
          <AdminPanel
            sellers={sellers}
            products={products}
            orders={orders}
            customers={customers}
            categories={categories}
            coupons={coupons}
            withdrawals={withdrawals}
            tickets={tickets}
            onVerifySeller={(sellerId, status) => {
              setSellers((prev) =>
                prev.map((s) =>
                  s.id === sellerId ? { ...s, verificationStatus: status } : s
                )
              );
              showToast(`Seller status updated to ${status}`);
            }}
            onApproveProduct={(productId, status) => {
              setProducts((prev) =>
                prev.map((p) =>
                  p.id === productId ? { ...p, approvalStatus: status } : p
                )
              );
              showToast(`Product marked ${status}`);
            }}
            onToggleCustomerStatus={(customerId) => {
              setCustomers((prev) =>
                prev.map((c) =>
                  c.id === customerId
                    ? { ...c, status: c.status === 'Active' ? 'Suspended' : 'Active' }
                    : c
                )
              );
            }}
            onUpdateCategoryCommission={(categoryId, pct) => {
              setCategories((prev) =>
                prev.map((c) =>
                  c.id === categoryId ? { ...c, commissionPct: pct } : c
                )
              );
            }}
            onProcessWithdrawal={(id, status) => {
              setWithdrawals((prev) =>
                prev.map((w) => (w.id === id ? { ...w, status } : w))
              );
              showToast('Seller withdrawal marked Paid');
            }}
            onApproveRefund={(orderId) => {
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === orderId
                    ? {
                        ...o,
                        status: 'Refunded',
                        paymentStatus: 'Refunded',
                        refundStatus: 'Completed',
                      }
                    : o
                )
              );
              showToast(`Refund completed for #${orderId}`);
            }}
            onClearFraudFlag={(orderId) => {
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === orderId
                    ? { ...o, fraudRiskScore: 'Low', status: 'Confirmed' }
                    : o
                )
              );
              showToast(`COD Order #${orderId} verified & confirmed`);
            }}
            onCreateCoupon={(coupon) => {
              setCoupons((prev) => [coupon, ...prev]);
              showToast(`Coupon ${coupon.code} created`);
            }}
            onToggleCoupon={(code) => {
              setCoupons((prev) =>
                prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c))
              );
            }}
            onUpdateTicketStatus={(ticketId, status) => {
              setTickets((prev) =>
                prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
              );
            }}
          />
        )}
      </main>

      {!isFullPageMode && (
        <>
          <footer className="border-t border-zinc-200 bg-white hidden md:block">
            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
              <div>
                <span className="font-display font-bold text-zinc-900">BazaarPK</span> · Pakistan
                Multi-Vendor Marketplace (Karachi · Lahore · Islamabad)
              </div>
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => navigateCustomerTab('categories')}
                  className="hover:text-zinc-900"
                >
                  {categories.length} Categories
                </button>
                <button
                  type="button"
                  onClick={() => navigateCustomerTab('reels')}
                  className="hover:text-zinc-900"
                >
                  Shoppable Reels
                </button>
                <button
                  type="button"
                  onClick={() => setRoleMode('seller')}
                  className="hover:text-zinc-900"
                >
                  Sell on BazaarPK
                </button>
                <button
                  type="button"
                  onClick={() => navigateCustomerTab('orders')}
                  className="hover:text-zinc-900"
                >
                  Track Orders
                </button>
                <button
                  type="button"
                  onClick={() => setRoleMode('admin')}
                  className="hover:text-zinc-900"
                >
                  Admin Console
                </button>
              </div>
            </div>
          </footer>

          <MobileBottomNav
            roleMode={roleMode}
            activeTab={customerTab}
            cartCount={cartCount}
            onSelectTab={(tab) => navigateCustomerTab(tab)}
          />
        </>
      )}

      {showLoginModal && (
        <LoginView
          defaultEmail={activeAccount.email}
          onClose={() => setShowLoginModal(false)}
          onSuccess={({ name, email, mode, accountRole }) => {
            setCustomers((prev) =>
              prev.map((c, idx) => (idx === 0 ? { ...c, name, email } : c))
            );
            setIsSignedIn(true);
            setShowLoginModal(false);
            if (mode === 'join' && accountRole === 'seller') {
              setRoleMode('seller');
              showToast(`Welcome ${name}! Your Seller Hub is ready.`);
            } else {
              showToast(`Signed in as ${name}`);
            }
          }}
        />
      )}

      {activeProduct && (
        <ProductDetailModal
          product={activeProduct}
          allProducts={products}
          reviews={reviewsByProduct[activeProduct.id] || []}
          qas={qasByProduct[activeProduct.id] || []}
          selectedCity={selectedCity}
          isWishlisted={wishlistIds.includes(activeProduct.id)}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onToggleWishlist={handleToggleWishlist}
          onSubmitReview={(productId, rating, comment, photoVariant) => {
            const newRev: ProductReview = {
              id: `rev-${Date.now()}`,
              author: activeAccount.name,
              city: selectedCity,
              rating,
              date: '2026-12-07',
              comment,
              verifiedPurchase: true,
              photoVariant,
            };
            setReviewsByProduct((prev) => ({
              ...prev,
              [productId]: [newRev, ...(prev[productId] || [])],
            }));
            showToast('Review posted');
          }}
          onAskQuestion={(productId, question) => {
            const newQa: ProductQA = {
              id: `qa-${Date.now()}`,
              question,
              askedBy: activeAccount.name,
              date: '2026-12-07',
            };
            setQasByProduct((prev) => ({
              ...prev,
              [productId]: [newQa, ...(prev[productId] || [])],
            }));
            showToast('Question sent to seller');
          }}
          onOpenSellerChat={handleOpenSellerChat}
          onOpenProduct={handleOpenProduct}
          onOpenStorefront={(sellerId) => {
            setActiveStorefrontId(sellerId);
            setRoleMode('customer');
            setCustomerTab('storefront');
          }}
        />
      )}

      {activeCashBackOffer && (
        <CashBackModal
          offer={activeCashBackOffer}
          onClose={() => setActiveCashBackOffer(null)}
          onContinue={(offer) => {
            const matchedStore = sellers.find((s) => s.name === offer.storeName);
            setActiveStorefrontId(matchedStore ? matchedStore.id : 'all');
            setRoleMode('customer');
            setCustomerTab('storefront');
            setActiveCashBackOffer(null);
            showToast(`Activated ${offer.rateLabel} — Use code ${offer.couponCode} at checkout`);
          }}
        />
      )}

      {activeStream && (
        <LiveStreamModal
          stream={activeStream}
          products={products}
          onClose={() => setActiveStream(null)}
          onAddToCart={(p) => handleAddToCart(p)}
        />
      )}

      {activeChatThread && (
        <SellerChatModal
          thread={activeChatThread}
          onClose={() => setActiveChatId(null)}
          onSendMessage={(threadId, text) => {
            setChats((prev) =>
              prev.map((t) =>
                t.id === threadId
                  ? {
                      ...t,
                      messages: [
                        ...t.messages,
                        {
                          id: `m-${Date.now()}`,
                          sender: 'buyer',
                          text,
                          time: 'Just now',
                        },
                      ],
                    }
                  : t
              )
            );
          }}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 right-4 sm:right-6 z-50 bg-zinc-900/95 backdrop-blur-md text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border border-white/15"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
