export type RoleMode = 'customer' | 'seller' | 'admin';

export type CustomerTab =
  | 'home'
  | 'categories'
  | 'reels'
  | 'storefront'
  | 'cart'
  | 'wishlist'
  | 'account'
  | 'orders';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned'
  | 'Refunded';

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'JazzCash'
  | 'Easypaisa'
  | 'Bank Transfer'
  | 'Card Gateway';

export interface CategoryInfo {
  id: string;
  name: string;
  subcategories: string[];
  brands: string[];
  commissionPct: number;
  iconKey: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
  photoVariant?: string;
  sellerReply?: string;
}

export interface ProductQA {
  id: string;
  question: string;
  askedBy: string;
  answer?: string;
  answeredBy?: string;
  date: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  brand: string;
  sellerId: string;
  sellerName: string;
  sellerCity: string;
  pricePkr: number;
  originalPricePkr: number;
  stock: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  imageUrl?: string;
  visualType:
    | 'headphones'
    | 'smartphone'
    | 'menswear'
    | 'womenswear'
    | 'appliance'
    | 'laptop'
    | 'watch'
    | 'skincare'
    | 'grocery'
    | 'fitness'
    | 'automotive'
    | 'baby'
    | 'books'
    | 'tools'
    | 'toys'
    | 'health';
  galleryAngles: string[];
  videoTitle?: string;
  videoDuration?: string;
  colors: Array<{ name: string; hex: string }>;
  sizes: string[];
  specs: Record<string, string>;
  deliveryDays: string;
  returnPolicy: string;
  frequentlyBoughtWith: string[];
  tags: string[];
  isFlashSale?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
  isSponsored?: boolean;
  approvalStatus: 'Approved' | 'Pending' | 'Flagged';
}

export interface SellerStore {
  id: string;
  name: string;
  ownerName: string;
  city: string;
  categoryFocus: string;
  rating: number;
  totalOrders: number;
  revenuePkr: number;
  availableBalancePkr: number;
  subscriptionTier: 'Standard' | 'Growth' | 'Mall Partner';
  verificationStatus: 'Verified' | 'Pending' | 'Suspended';
  joinedDate: string;
  responseRate: string;
  ntnNumber: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  city: string;
  area: string;
  streetAddress: string;
  postalCode: string;
  isDefault: boolean;
}

export interface OrderItem {
  productId: string;
  title: string;
  sellerId: string;
  sellerName: string;
  pricePkr: number;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
  imageUrl?: string;
  visualType: Product['visualType'];
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: Address;
  items: OrderItem[];
  subtotalPkr: number;
  shippingFeePkr: number;
  discountPkr: number;
  totalPkr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'COD Due' | 'Refunded';
  status: OrderStatus;
  courierName: string;
  trackingNumber: string;
  estimatedDelivery: string;
  refundStatus?: 'None' | 'Requested' | 'Approved' | 'Completed';
  refundReason?: string;
  fraudRiskScore?: 'Low' | 'Review';
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrderPkr: number;
  active: boolean;
}

export interface LiveStream {
  id: string;
  title: string;
  sellerId: string;
  sellerName: string;
  hostName: string;
  viewers: number;
  isLive: boolean;
  featuredProductIds: string[];
  scheduleLabel: string;
  category: string;
}

export interface ChatThread {
  id: string;
  sellerId: string;
  sellerName: string;
  customerName: string;
  productTitle?: string;
  messages: Array<{
    id: string;
    sender: 'buyer' | 'seller';
    text: string;
    time: string;
  }>;
}

export interface WithdrawalRequest {
  id: string;
  sellerId: string;
  sellerName: string;
  amountPkr: number;
  method: 'JazzCash' | 'Easypaisa' | 'Bank IBAN';
  accountTitle: string;
  accountNumber: string;
  status: 'Pending' | 'Approved' | 'Paid';
  requestedAt: string;
}

export interface SupportTicket {
  id: string;
  userName: string;
  role: 'Customer' | 'Seller';
  subject: string;
  orderId?: string;
  message: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface WalletTransaction {
  id: string;
  title: string;
  amountPkr: number;
  type: 'credit' | 'debit';
  date: string;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  walletBalancePkr: number;
  rewardPoints: number;
  referralCode: string;
  invitedCount: number;
  status: 'Active' | 'Suspended';
}
