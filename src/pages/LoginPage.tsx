import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ArrowLeft, ShieldCheck, Loader2 } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/hooks/useAuth';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await signIn(email, password);
      if (authError) {
        if (authError.message.includes('Invalid login')) {
          setError('Email atau kata sandi salah.');
        } else {
          setError(authError.message);
        }
      } else {
        window.location.hash = '/admin';
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Branding side */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-navy-800 via-navy-700 to-navy-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-32 top-1/4 h-80 w-80 rounded-full bg-white blur-3xl" />
          <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-accent-400 blur-3xl" />
        </div>
        <Logo theme="dark" />
        <div className="relative max-w-md">
          <h2 className="font-display text-3xl font-bold leading-tight text-white">
            Portal Administrasi Akademik
          </h2>
          <p className="mt-4 text-navy-100">
            Kelola jadwal ujian sarjana, seminar proposal, data mahasiswa, dan
            dosen dalam satu sistem terintegrasi.
          </p>
          <div className="mt-8 space-y-3">
            {[
              'Manajemen jadwal tugas akhir terpusat',
              'Unduhan undangan dan template siap pakai',
              'Pengiriman notifikasi WhatsApp otomatis',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-3 text-sm text-navy-100">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                  <ShieldCheck className="h-3.5 w-3.5 text-white" />
                </div>
                {feat}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-navy-300">
          &copy; 2026 SIJTA — Sistem Informasi Jadwal Tugas Akhir
        </p>
      </div>

      {/* Form side */}
      <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-10 sm:px-6 lg:min-h-0 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <a
              href="#/"
              className="btn-ghost -ml-3 text-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
            </a>
            <div className="lg:hidden">
              <Logo variant="compact" theme="light" />
            </div>
          </div>

          <div className="card p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-navy-900">Masuk ke SIJTA</h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Silakan masuk menggunakan akun administrasi akademik Anda.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="label-base">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@universitas.ac.id"
                    className="input-base pl-9"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="label-base">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-base pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-navy-600"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-navy-600 focus:ring-navy-400"
                  />
                  Ingat saya
                </label>
                <a href="#" className="font-medium text-navy-600 hover:text-navy-800">
                  Lupa kata sandi?
                </a>
              </div>

              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Memproses...
                  </>
                ) : (
                  'Masuk'
                )}
              </button>
            </form>

            <p className="mt-6 rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-500">
              Akses terbatas untuk staf administrasi akademik yang terdaftar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
