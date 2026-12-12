import { useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Smartphone,
  Store,
  User,
  X,
} from 'lucide-react';

interface LoginViewProps {
  defaultEmail?: string;
  onClose: () => void;
  onSuccess: (payload: {
    name: string;
    email: string;
    mode: 'signin' | 'join';
    accountRole: 'buyer' | 'seller';
  }) => void;
}

export function LoginView({ defaultEmail = '', onClose, onSuccess }: LoginViewProps) {
  const [mode, setMode] = useState<'signin' | 'join'>('signin');
  const [accountRole, setAccountRole] = useState<'buyer' | 'seller'>('buyer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedEmail = email.trim() || 'ayesha.siddiqui@bazaarpk.pk';
    const derivedName =
      fullName.trim() ||
      resolvedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    onSuccess({
      name: derivedName,
      email: resolvedEmail,
      mode,
      accountRole,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bazaarpk-auth-heading"
      className="fixed inset-0 z-50 bg-zinc-950/65 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl min-h-screen sm:min-h-0 bg-white sm:rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 grid grid-cols-1 md:grid-cols-12">
        {/* Left Editorial Panel — Fiverr-style Coral-Rose Split Hero */}
        <div className="hidden md:flex md:col-span-5 relative flex-col justify-between p-8 bg-gradient-to-br from-[#FF385C] via-rose-800 to-zinc-950 text-white overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="font-display text-xl font-bold tracking-tight">
              Bazaar<span className="text-rose-200">PK</span>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-display text-2xl lg:text-3xl font-bold leading-tight text-balance">
                Success starts here.
              </h2>
              <p className="text-xs text-rose-100/90 leading-relaxed">
                Pakistan&apos;s trusted multi-vendor marketplace for shoppers and online store owners.
              </p>
            </div>

            <ul className="space-y-3 text-xs text-rose-50/95 pt-2">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>Shop across 14+ categories from verified Pakistani stores</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>Pay securely via COD, JazzCash, Easypaisa, or IBFT</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>Launch your own Seller Hub in minutes with live order tracking</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 mt-8 rounded-2xl overflow-hidden border border-white/15 bg-black/30">
            <img
              src="/src/assets/images/hero_marketplace_banner_1796593605746.jpg"
              alt="BazaarPK curated marketplace showcase"
              referrerPolicy="no-referrer"
              className="w-full h-36 object-cover opacity-85"
            />
            <div className="p-3 bg-black/50 backdrop-blur-sm flex items-center justify-between text-[11px]">
              <span className="font-semibold text-white">Karachi · Lahore · Islamabad</span>
              <span className="text-rose-200 font-semibold">7-Day Shield</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel — Fiverr Sign In / Join Card */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="md:hidden font-display text-lg font-bold tracking-tight text-zinc-900">
                Bazaar<span className="text-[#FF385C]">PK</span>
              </span>
              <div className="ml-auto flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-900"
                >
                  Continue as guest
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close login"
                  className="w-9 h-9 rounded-full border border-zinc-200 hover:border-zinc-400 flex items-center justify-center text-zinc-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h1
                id="bazaarpk-auth-heading"
                className="font-display text-2xl font-bold text-zinc-900"
              >
                {mode === 'signin' ? 'Sign in to your account' : 'Create a new account'}
              </h1>
              <p className="text-xs text-zinc-600">
                {mode === 'signin' ? (
                  <>
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('join');
                        setForgotNotice(false);
                      }}
                      className="font-semibold text-[#FF385C] underline hover:text-[#E11D48]"
                    >
                      Join here
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setForgotNotice(false);
                      }}
                      className="font-semibold text-[#FF385C] underline hover:text-[#E11D48]"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </div>

            {/* Social Auth Buttons */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  onSuccess({
                    name: 'Ayesha Siddiqui',
                    email: 'ayesha.siddiqui@gmail.com',
                    mode,
                    accountRole,
                  })
                }
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 hover:border-zinc-400 bg-white text-xs font-semibold text-zinc-800 flex items-center justify-center gap-2.5 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.4c-.2 1.2-1.5 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-2H12z"
                  />
                  <path
                    fill="#34A853"
                    d="M3.2 7.3l3.2 2.3C7.3 7.4 9.5 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2 12 2 8.1 2 4.8 4.2 3.2 7.3z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12 22c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.5-1.9.9-3.3.9-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5C4.8 19.7 8.1 22 12 22z"
                  />
                  <path
                    fill="#4285F4"
                    d="M21.6 12.2c0-.7-.1-1.2-.2-2H12v3.9h5.4c-.3 1.3-1.1 2.4-2.1 3.1l2.9 2.4c1.7-1.6 3.4-4 3.4-7.4z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onSuccess({
                    name: 'Zain Raza',
                    email: '+92 300 4819204',
                    mode,
                    accountRole,
                  })
                }
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 hover:border-zinc-400 bg-white text-xs font-semibold text-zinc-800 flex items-center justify-center gap-2.5 transition-colors"
              >
                <Smartphone className="w-4 h-4 text-[#FF385C]" />
                <span>Continue with Pakistani Mobile OTP</span>
              </button>
            </div>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-zinc-200" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Or
              </span>
              <div className="h-px flex-1 bg-zinc-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'join' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAccountRole('buyer')}
                      className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        accountRole === 'buyer'
                          ? 'bg-rose-50 border-[#FF385C] text-[#FF385C]'
                          : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Buy Products</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountRole('seller')}
                      className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        accountRole === 'seller'
                          ? 'bg-rose-50 border-[#FF385C] text-[#FF385C]'
                          : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Sell Online</span>
                    </button>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Ayesha Siddiqui"
                        className="w-full text-xs border border-zinc-200 focus:border-[#FF385C] focus:outline-none rounded-xl pl-10 pr-3.5 py-2.5"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Email or Username
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full text-xs border border-zinc-200 focus:border-[#FF385C] focus:outline-none rounded-xl pl-10 pr-3.5 py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full text-xs border border-zinc-200 focus:border-[#FF385C] focus:outline-none rounded-xl pl-10 pr-10 py-2.5"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="inline-flex items-center gap-2 text-zinc-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-zinc-300 text-[#FF385C] focus:ring-[#FF385C]"
                  />
                  <span>Keep me signed in</span>
                </label>

                <button
                  type="button"
                  onClick={() => setForgotNotice(true)}
                  className="font-semibold text-[#FF385C] hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              {forgotNotice && (
                <p className="text-[11px] text-[#FF385C] bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  A verification code will be sent to your registered email or mobile number.
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E11D48] text-white text-xs font-bold transition-colors shadow-xs"
              >
                {mode === 'signin'
                  ? 'Continue'
                  : accountRole === 'seller'
                  ? 'Join & Open Seller Hub'
                  : 'Create Account'}
              </button>
            </form>
          </div>

          <p className="mt-6 text-[11px] text-zinc-400 leading-relaxed">
            By joining, you agree to BazaarPK&apos;s Marketplace Terms of Service and Buyer Protection
            Policy across Pakistan.
          </p>
        </div>
      </div>
    </div>
  );
}
