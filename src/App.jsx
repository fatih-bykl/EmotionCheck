import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AnalyzerPage from './pages/AnalyzerPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';
import PlatformModal from './components/PlatformModal';
import GoogleAuthModal from './components/GoogleAuthModal';

export default function App() {
  const { admin, logoutAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState(() => {
    if (window.location.pathname.includes('/admin') || window.location.hash.includes('admin')) {
      return 'admin';
    }
    return 'analyzer';
  });
  const [recipient, setRecipient] = useState('patron');
  const [isPlatformModalOpen, setIsPlatformModalOpen] = useState(false);
  const [isWidgetMode, setIsWidgetMode] = useState(false);

  // Check both React state and localStorage directly for zero-latency auth state
  const effectiveAdmin = admin || (() => {
    try {
      const s = localStorage.getItem('emotioncheck_admin');
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  })();

  const renderCurrentPage = () => {
    if (currentPage === 'admin' || currentPage === 'admin-login') {
      if (!effectiveAdmin) {
        return (
          <AdminLoginPage
            onBack={() => setCurrentPage('analyzer')}
            onLoginSuccess={() => setCurrentPage('admin')}
          />
        );
      }
      return (
        <AdminDashboard
          onLogoutAdmin={() => {
            logoutAdmin();
            setCurrentPage('analyzer');
          }}
        />
      );
    }

    return (
      <AnalyzerPage
        recipient={recipient}
        setRecipient={setRecipient}
        isWidgetMode={isWidgetMode}
      />
    );
  };

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]`}>
      
      {/* Navbar */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        recipient={recipient}
        setRecipient={setRecipient}
        onOpenPlatformModal={() => setIsPlatformModalOpen(true)}
        isWidgetMode={isWidgetMode}
        setIsWidgetMode={setIsWidgetMode}
      />

      {/* Main Content */}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>

      {/* Footer */}
      {!isWidgetMode && (
        <footer className="border-t border-slate-200/80 bg-white/50 py-6 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/50">
          <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="font-medium">
              🛡️ EmotionCheck • Duygusal Ton ve İletişim Güvencesi Filtresi
            </p>
            <div className="flex items-center gap-4 text-[11px]">
              <button
                onClick={() => setIsPlatformModalOpen(true)}
                className="hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Web • Android • Linux • Windows • Eklenti
              </button>
              <span>•</span>
              <button
                onClick={() => setCurrentPage(admin ? 'admin' : 'admin-login')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold"
              >
                Yönetici Paneli (admin / admin)
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Modals */}
      <PlatformModal
        isOpen={isPlatformModalOpen}
        onClose={() => setIsPlatformModalOpen(false)}
      />

      <GoogleAuthModal />

    </div>
  );
}
