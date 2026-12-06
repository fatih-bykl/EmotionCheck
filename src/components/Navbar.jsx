import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  Sun,
  Moon,
  Laptop,
  LogIn,
  LogOut,
  Settings,
  Sparkles,
  Layers,
  Minimize2,
  Maximize2
} from 'lucide-react';

export default function Navbar({
  currentPage,
  setCurrentPage,
  recipient,
  setRecipient,
  onOpenPlatformModal,
  isWidgetMode,
  setIsWidgetMode,
}) {
  const { theme, toggleTheme } = useTheme();
  const { user, admin, logoutGoogle, logoutAdmin, setIsGoogleModalOpen } = useAuth();

  const recipientLabels = {
    patron: '👔 Patron / Yönetici',
    musteri: '💼 Müşteri / Ortak',
    es: '❤️ Eş / Aile',
    hoca: '🎓 Hoca / Akademisyen',
    arkadas: '🤝 İş Arkadaşı',
    diger: '👥 Genel',
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentPage('analyzer')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <ShieldCheck className="h-6 w-6" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Emotion<span className="text-indigo-600 dark:text-indigo-400">Check</span>
                </span>
                <span className="hidden sm:inline-block rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  AI Filtresi
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden md:block">
                Duygusal Ton & İletişim Güvencesi
              </p>
            </div>
          </button>
        </div>

        {/* Center: Recipient Target Selector */}
        {currentPage === 'analyzer' && (
          <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-slate-100 p-1 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60">
            {Object.entries(recipientLabels).map(([key, label]) => {
              const isActive = recipient === key;
              return (
                <button
                  key={key}
                  onClick={() => setRecipient(key)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white text-indigo-700 shadow-sm font-semibold dark:bg-indigo-600 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Platforms / Downloads */}
          <button
            onClick={onOpenPlatformModal}
            className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            title="Web, Android, Linux, Windows ve Eklenti versiyonları"
          >
            <Laptop className="h-4 w-4 text-indigo-500" />
            <span>Platformlar</span>
          </button>

          {/* Widget Mode Toggle */}
          <button
            onClick={() => setIsWidgetMode(!isWidgetMode)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              isWidgetMode
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700 dark:bg-indigo-950/60 dark:border-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title="Masaüstü/WhatsApp yanında kompakt mini pencere modu"
          >
            {isWidgetMode ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{isWidgetMode ? 'Genişlet' : 'Widget Modu'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            title={theme === 'dark' ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          {/* Admin Control Panel Switch */}
          {admin ? (
            <button
              onClick={() => setCurrentPage(currentPage === 'admin' ? 'analyzer' : 'admin')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm transition-all ${
                currentPage === 'admin'
                  ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>{currentPage === 'admin' ? 'Analizöre Dön' : 'Kontrol Paneli'}</span>
            </button>
          ) : (
            <button
              onClick={() => setCurrentPage(currentPage === 'admin-login' ? 'analyzer' : 'admin-login')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              title="Admin Kontrol Paneli Girişi (admin / admin)"
            >
              <Settings className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Admin Girişi</span>
            </button>
          )}

          {/* Google Sign In / User Profile */}
          {user ? (
            <div className="flex items-center gap-2 pl-1 border-l border-slate-200 dark:border-slate-800">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop'}
                alt={user.name}
                className="h-8 w-8 rounded-full border border-indigo-400 object-cover"
                title={user.email}
              />
              <button
                onClick={logoutGoogle}
                className="text-slate-400 hover:text-red-500 transition-colors"
                title="Çıkış Yap"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsGoogleModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 active:scale-95 transition-all"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Google ile Giriş</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
