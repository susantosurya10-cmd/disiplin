import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { authenticateUser } from '../utils/habitLogic';
import type { SessionUser } from '../utils/storage';
import sanctuaryImage from '../assets/images/login_focus_sanctuary_1798785425606.jpg';

const SANCTUARY_IMAGE = sanctuaryImage;

interface LoginViewProps {
  onSuccess: (user: SessionUser) => void;
}

export function LoginView({ onSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [imageError, setImageError] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Mohon masukkan username dan kata sandi terlebih dahulu.');
      setShakeKey((k) => k + 1);
      return;
    }

    const user = authenticateUser(username, password);
    if (!user) {
      setError('Username atau kata sandi tidak sesuai. Silakan coba lagi.');
      setShakeKey((k) => k + 1);
      return;
    }

    setError(null);
    setIsExiting(true);
    window.setTimeout(() => {
      onSuccess(user);
    }, 420);
  }

  return (
    <div
      className={`min-h-screen w-full bg-[#0B0D10] text-[#F1F3F5] grid lg:grid-cols-[1.08fr_1fr] transition-opacity ${
        isExiting ? 'animate-login-exit pointer-events-none' : ''
      }`}
    >
      {/* Left editorial panel (desktop) */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden bg-[#0E1116] border-r border-[#20252E]">
        {!imageError ? (
          <img
            src={SANCTUARY_IMAGE}
            alt="Ruang kerja tenang saat fajar dengan buku catatan terbuka"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01] opacity-85"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(16,185,129,0.14),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(217,119,6,0.08),transparent_50%)]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0D10]/95 via-[#0B0D10]/35 to-[#0B0D10]/45"
        />

        <div className="relative z-10 flex items-center gap-2.5 animate-fade-up">
          <span className="h-7 w-7 rounded-lg bg-[#F1F3F5] text-[#0B0D10] flex items-center justify-center text-sm font-bold tracking-tight">
            R
          </span>
          <span className="text-lg font-semibold tracking-tight text-[#F1F3F5]">
            Ritme
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-4 animate-fade-up">
          <blockquote className="text-2xl font-medium leading-snug tracking-tight text-[#F1F3F5] text-balance">
            Konsistensi bukan soal kesempurnaan sesaat, melainkan kembali pada tujuan kecil setiap hari.
          </blockquote>
          <p className="text-sm text-[#B8C0CC]">
            Ruang catatan pribadi · Tersimpan lokal di perangkat Anda
          </p>
        </div>
      </div>

      {/* Right login form */}
      <main className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="w-full max-w-[380px] mx-auto animate-fade-scale">
          {/* Mobile brand mark */}
          <div className="flex lg:hidden items-center gap-2.5 mb-10">
            <span className="h-7 w-7 rounded-lg bg-[#F1F3F5] text-[#0B0D10] flex items-center justify-center text-sm font-bold tracking-tight">
              R
            </span>
            <span className="text-lg font-semibold tracking-tight text-[#F1F3F5]">
              Ritme
            </span>
          </div>

          <div className="mb-8 space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-[#F1F3F5] text-balance">
              Selamat datang kembali
            </h1>
            <p className="text-sm leading-relaxed text-[#98A1AE]">
              Masuk untuk melanjutkan checklist harian, meninjau tujuan, dan memantau grafik pencapaian Anda.
            </p>
          </div>

          <form
            key={shakeKey}
            onSubmit={handleSubmit}
            noValidate
            className={`space-y-5 ${shakeKey > 0 && error ? 'animate-shake' : ''}`}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="login-username"
                className="block text-sm font-medium text-[#D6DCE5]"
              >
                Username
              </label>
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Masukkan username"
                className="w-full rounded-lg bg-[#12151A] border border-[#252B36] px-3.5 py-2.5 text-sm text-[#F1F3F5] placeholder-[#687282] focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#D6DCE5]"
              >
                Kata sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-lg bg-[#12151A] border border-[#252B36] px-3.5 py-2.5 pr-11 text-sm text-[#F1F3F5] placeholder-[#687282] focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-md text-[#8590A0] hover:text-[#F1F3F5] hover:bg-[#1C212A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-sm text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isExiting}
              className="group w-full flex items-center justify-center gap-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] px-4 py-2.5 text-sm font-semibold hover:bg-white active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D10] transition-all cursor-pointer disabled:opacity-75"
            >
              <span>{isExiting ? 'Membuka ruang...' : 'Masuk'}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#20252E] flex items-center gap-2.5 text-xs text-[#7E8796]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#7E8796]" />
            <span>Seluruh data tersimpan secara lokal di browser ini.</span>
          </div>
        </div>
      </main>
    </div>
  );
}
