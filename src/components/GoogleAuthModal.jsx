import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, ShieldCheck, CheckCircle2, UserCheck } from 'lucide-react';

export default function GoogleAuthModal() {
  const { isGoogleModalOpen, setIsGoogleModalOpen, loginGoogle } = useAuth();
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isGoogleModalOpen) return null;

  const quickGoogleUsers = [
    {
      name: 'Fatih Yılmaz',
      email: 'fatih.yilmaz@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces',
      roleTitle: 'Yazılım Geliştirici & Kullanıcı',
    },
    {
      name: 'Ayşe Demir',
      email: 'ayse.demir@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
      roleTitle: 'İletişim & Proje Yöneticisi',
    },
    {
      name: 'Mehmet Kaya',
      email: 'mehmet.kaya@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop&crop=faces',
      roleTitle: 'Girişimci',
    },
  ];

  const handleSelectQuickUser = async (u) => {
    setLoading(true);
    await loginGoogle({
      name: u.name,
      email: u.email,
      picture: u.avatar,
    });
    setLoading(false);
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    if (!customEmail) return;
    setLoading(true);
    await loginGoogle({
      name: customName || customEmail.split('@')[0],
      email: customEmail,
      picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        
        {/* Close Button */}
        <button
          onClick={() => setIsGoogleModalOpen(false)}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-3">
            <svg className="h-6 w-6" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Google ile Giriş Yap
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            EmotionCheck analiz geçmişinizi ve kişisel tercihlerinizi eşitleyin.
          </p>
        </div>

        {/* Quick select test google accounts */}
        <div className="space-y-2 mb-4">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Hızlı Seçim (Test Hesapları)
          </label>
          <div className="space-y-1.5">
            {quickGoogleUsers.map((u, i) => (
              <button
                key={i}
                onClick={() => handleSelectQuickUser(u)}
                disabled={loading}
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200/90 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-indigo-950/40 text-left transition-all group"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="h-8 w-8 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {u.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {u.email}
                    </p>
                  </div>
                </div>
                <UserCheck className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Custom Google account login */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <form onSubmit={handleCustomSubmit} className="space-y-2.5">
            <div>
              <input
                type="text"
                placeholder="Adınız Soyadınız (İsteğe bağlı)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <input
                type="email"
                placeholder="ornek@gmail.com"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !customEmail}
              className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 transition-all"
            >
              {loading ? 'Giriş Yapılıyor...' : 'Bu Google Hesabıyla Giriş Yap'}
            </button>
          </form>
        </div>

        {/* Privacy Note */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>Verileriniz şifreli tutulur ve gizliliğiniz korunur.</span>
        </div>
      </div>
    </div>
  );
}
