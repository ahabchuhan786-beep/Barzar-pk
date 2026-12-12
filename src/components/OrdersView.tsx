import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Package,
  RefreshCw,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import type { Order, OrderStatus } from '../types/marketplace';
import { formatPkr } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface OrdersViewProps {
  orders: Order[];
  onBack?: () => void;
  onReorder: (order: Order) => void;
  onCancelOrder: (orderId: string) => void;
  onRequestRefund: (orderId: string, reason: string) => void;
}

const TRACKING_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const STATUS_FILTERS: Array<'All' | OrderStatus | 'Refund Status'> = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Returned',
  'Refund Status',
];

export function OrdersView({
  orders,
  onBack,
  onReorder,
  onCancelOrder,
  onRequestRefund,
}: OrdersViewProps) {
  const [filter, setFilter] = useState<'All' | OrderStatus | 'Refund Status'>('All');
  const [refundModalOrderId, setRefundModalOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState('Item damaged / mismatch on arrival');

  const filteredOrders = useMemo(() => {
    if (filter === 'All') return orders;
    if (filter === 'Refund Status') {
      return orders.filter((o) => o.refundStatus && o.refundStatus !== 'None');
    }
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const handleDownloadInvoice = (order: Order) => {
    const lines = [
      `BAZAARPK TAX & ORDER INVOICE`,
      `========================================`,
      `Order ID: ${order.id}`,
      `Date: ${order.createdAt}`,
      `Customer: ${order.customerName} (${order.customerPhone})`,
      `Delivery Address: ${order.shippingAddress.streetAddress}, ${order.shippingAddress.area}, ${order.shippingAddress.city} ${order.shippingAddress.postalCode}`,
      `Payment Method: ${order.paymentMethod} (${order.paymentStatus})`,
      `Courier & Tracking: ${order.courierName} — ${order.trackingNumber}`,
      ``,
      `ITEMS:`,
      ...order.items.map(
        (i) =>
          `- ${i.title} (${i.selectedColor}, ${i.selectedSize}) x${i.quantity} = ${formatPkr(
            i.pricePkr * i.quantity
          )} [${i.sellerName}]`
      ),
      ``,
      `Subtotal: ${formatPkr(order.subtotalPkr)}`,
      `Shipping: ${formatPkr(order.shippingFeePkr)}`,
      `Discount: -${formatPkr(order.discountPkr)}`,
      `TOTAL: ${formatPkr(order.totalPkr)}`,
      `========================================`,
      `Thank you for shopping on BazaarPK.`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice-${order.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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
              My Orders &amp; Live Tracking
            </h1>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {!onBack && (
          <div className="pb-4 border-b border-zinc-200">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              My Orders &amp; Live Tracking
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Track shipments across TCS, Leopards, and Trax, download invoices, reorder, or initiate returns.
            </p>
          </div>
        )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
              filter === st
                ? 'bg-zinc-900 text-white border-zinc-900'
                : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-zinc-900">No orders in &quot;{filter}&quot;.</p>
          <p className="text-xs text-zinc-500 mt-1">
            Switch to All Orders to view your full marketplace purchase history.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const currentStepIdx = TRACKING_STEPS.indexOf(order.status);
            const isClosed =
              order.status === 'Cancelled' ||
              order.status === 'Returned' ||
              order.status === 'Refunded';

            return (
              <article
                key={order.id}
                className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-zinc-900">#{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-zinc-500 tabular-nums">{order.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#FF385C]">{order.status}</span>
                      {order.refundStatus && order.refundStatus !== 'None' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-amber-700">
                            Refund: {order.refundStatus}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">
                      {order.courierName} · Tracking{' '}
                      <span className="font-mono text-zinc-800">{order.trackingNumber}</span> · ETA{' '}
                      <span className="font-medium text-zinc-800">{order.estimatedDelivery}</span>
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-base font-bold text-zinc-900 tabular-nums">
                      {formatPkr(order.totalPkr)}
                    </div>
                    <div className="text-xs text-zinc-500">
                      {order.paymentMethod} ({order.paymentStatus})
                    </div>
                  </div>
                </div>

                {/* Live Tracking Progress */}
                {!isClosed && (
                  <div className="py-2">
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {TRACKING_STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIdx;
                        const active = idx === currentStepIdx;
                        return (
                          <div key={step} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                completed ? 'bg-[#FF385C]' : 'bg-zinc-200'
                              }`}
                            />
                            <div
                              className={`text-[11px] flex items-center gap-1 ${
                                active
                                  ? 'font-bold text-zinc-900'
                                  : completed
                                  ? 'font-medium text-zinc-700'
                                  : 'text-zinc-400'
                              }`}
                            >
                              {completed ? (
                                <CheckCircle2 className="w-3 h-3 text-[#FF385C] shrink-0" />
                              ) : (
                                <Package className="w-3 h-3 text-zinc-300 shrink-0" />
                              )}
                              <span className="truncate">{step}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Order Items */}
                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${idx}`}
                      className="flex items-center gap-3.5 p-3 rounded-xl bg-zinc-50 border border-zinc-200/80"
                    >
                      <div className="w-14 h-12 rounded-lg overflow-hidden bg-white shrink-0">
                        <ProductVisual
                          imageUrl={item.imageUrl}
                          visualType={item.visualType}
                          title={item.title}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-zinc-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {item.selectedColor} · {item.selectedSize} · Qty {item.quantity} ·{' '}
                          {item.sellerName}
                        </div>
                      </div>
                      <div className="text-xs font-bold text-zinc-900 tabular-nums shrink-0">
                        {formatPkr(item.pricePkr * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action Footer */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-zinc-500" />
                    <span>
                      Delivering to {order.shippingAddress.area}, {order.shippingAddress.city}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadInvoice(order)}
                      className="min-h-[38px] px-3.5 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Invoice</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onReorder(order)}
                      className="min-h-[38px] px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#FF385C] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reorder</span>
                    </button>

                    {(order.status === 'Pending' || order.status === 'Confirmed') && (
                      <button
                        type="button"
                        onClick={() => onCancelOrder(order.id)}
                        className="min-h-[38px] px-3.5 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}

                    {order.status === 'Delivered' &&
                      (!order.refundStatus || order.refundStatus === 'None') && (
                        <button
                          type="button"
                          onClick={() => setRefundModalOrderId(order.id)}
                          className="min-h-[38px] px-3.5 py-2 rounded-xl border border-amber-200 text-amber-800 hover:bg-amber-50 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Return / Refund</span>
                        </button>
                      )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {refundModalOrderId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-4 shadow-xl">
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Request Return &amp; Refund ({refundModalOrderId})
            </h2>
            <p className="text-xs text-zinc-500">
              Courier pickup is scheduled within 24 hours. Refunds credit to JazzCash, Easypaisa, or BazaarPK Wallet.
            </p>
            <textarea
              rows={3}
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 p-3 text-xs text-zinc-900"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundModalOrderId(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRequestRefund(refundModalOrderId, refundReason);
                  setRefundModalOrderId(null);
                }}
                className="px-4 py-2 rounded-full bg-[#FF385C] text-white text-xs font-semibold"
              >
                Submit Return Request
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
