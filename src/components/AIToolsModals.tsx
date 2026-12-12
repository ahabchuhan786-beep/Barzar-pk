import { useState } from 'react';
import { Play, Radio, X } from 'lucide-react';
import type { ChatThread, LiveStream, Product } from '../types/marketplace';
import { formatPkr } from '../utils/format';

/* ---------------- 1. Live Shopping Stream Modal ---------------- */
interface LiveStreamModalProps {
  stream: LiveStream;
  products: Product[];
  onClose: () => void;
  onAddToCart: (p: Product) => void;
}

export function LiveStreamModal({
  stream,
  products,
  onClose,
  onAddToCart,
}: LiveStreamModalProps) {
  const [liveComment, setLiveComment] = useState('');
  const [comments, setComments] = useState([
    { user: 'Hira K.', text: 'Is Cash on Delivery available for Islamabad?' },
    { user: 'Usman (Host)', text: 'Yes! Next-day TCS COD is active on all pinned stream deals.' },
  ]);

  const pinned = stream.featuredProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={stream.title}
    >
      <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh]">
        <div className="md:col-span-7 bg-zinc-950 text-white p-6 flex flex-col justify-between min-h-[280px] relative">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 bg-[#FF385C] px-2.5 py-1 rounded-full font-semibold">
              <Radio className="w-3.5 h-3.5" />
              <span>LIVE · {stream.viewers} watching</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg bg-white/15"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-auto text-center py-8">
            <div className="w-16 h-16 rounded-full bg-[#FF385C] mx-auto flex items-center justify-center mb-3 shadow-lg">
              <Play className="w-7 h-7 ml-0.5" fill="currentColor" />
            </div>
            <h2 className="font-display text-lg font-bold">{stream.title}</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Hosted by {stream.hostName} · {stream.sellerName}
            </p>
          </div>

          <div className="space-y-2">
            {pinned.map((p) => (
              <div
                key={p.id}
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{p.title}</div>
                  <div className="text-xs text-rose-300 font-bold tabular-nums">
                    {formatPkr(p.pricePkr)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAddToCart(p)}
                  className="px-3.5 py-2 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-xs font-semibold shrink-0"
                >
                  Buy Live
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col bg-white max-h-[440px] md:max-h-full">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-900">Live Stream Q&amp;A</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live stream"
              className="hidden md:flex p-1.5 rounded-lg border border-zinc-200 text-zinc-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-xs">
            {comments.map((c, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-100">
                <span className="font-semibold text-zinc-900">{c.user}: </span>
                <span className="text-zinc-700">{c.text}</span>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!liveComment.trim()) return;
              setComments((prev) => [...prev, { user: 'You', text: liveComment.trim() }]);
              setLiveComment('');
            }}
            className="p-3 border-t border-zinc-200 flex gap-2"
          >
            <input
              value={liveComment}
              onChange={(e) => setLiveComment(e.target.value)}
              placeholder="Ask the seller live..."
              className="flex-1 text-xs border border-zinc-200 rounded-xl px-3 py-2"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3. Buyer-Seller Chat Modal ---------------- */
interface SellerChatModalProps {
  thread: ChatThread;
  onClose: () => void;
  onSendMessage: (threadId: string, text: string) => void;
}

export function SellerChatModal({
  thread,
  onClose,
  onSendMessage,
}: SellerChatModalProps) {
  const [text, setText] = useState('');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Chat with ${thread.sellerName}`}
    >
      <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
        <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-zinc-900">
              {thread.sellerName}
            </h2>
            {thread.productTitle && (
              <p className="text-[11px] text-zinc-500 truncate max-w-[260px]">
                Re: {thread.productTitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-zinc-50">
          {thread.messages.map((m) => (
            <div
              key={m.id}
              className={`p-3 rounded-2xl text-xs max-w-[82%] ${
                m.sender === 'buyer'
                  ? 'bg-[#FF385C] text-white ml-auto'
                  : 'bg-white border border-zinc-200 text-zinc-800'
              }`}
            >
              <p>{m.text}</p>
              <span
                className={`text-[10px] mt-1 block ${
                  m.sender === 'buyer' ? 'text-rose-100' : 'text-zinc-400'
                }`}
              >
                {m.time}
              </span>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            onSendMessage(thread.id, text.trim());
            setText('');
          }}
          className="p-3 border-t border-zinc-200 flex gap-2 bg-white"
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message seller about delivery or specs..."
            className="flex-1 text-xs border border-zinc-200 rounded-xl px-3 py-2"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
