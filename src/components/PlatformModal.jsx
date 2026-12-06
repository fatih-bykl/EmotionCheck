import React, { useState } from 'react';
import {
  X,
  Globe,
  Smartphone,
  Terminal,
  Laptop,
  Puzzle,
  Download,
  CheckCircle,
  Copy
} from 'lucide-react';

export default function PlatformModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('web');
  const [copiedCmd, setCopiedCmd] = useState(null);

  if (!isOpen) return null;

  const platforms = [
    { id: 'web', name: 'Web & PWA', icon: Globe },
    { id: 'android', name: 'Android', icon: Smartphone },
    { id: 'linux', name: 'Linux Masaüstü', icon: Terminal },
    { id: 'windows', name: 'Windows Masaüstü', icon: Laptop },
    { id: 'extension', name: 'Tarayıcı Eklentisi', icon: Puzzle },
  ];

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-2.5 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
            <Laptop className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              EmotionCheck Platform Desteği
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Web, Android, Linux, Windows ve Tarayıcı Eklentisi
            </p>
          </div>
        </div>

        {/* Platform Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto pb-1 mb-5">
          {platforms.map((p) => {
            const Icon = p.icon;
            const isActive = activeTab === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActiveTab(p.id)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg shrink-0 transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        {/* Content by Platform */}
        <div className="space-y-4 text-xs sm:text-sm">
          {activeTab === 'web' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-indigo-50/70 p-4 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-200 text-sm mb-1">
                  🌐 Modern Web ve PWA (Progressive Web App)
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                  EmotionCheck doğrudan modern web tarayıcınızda sıfır kurulumla çalışır. Ayrıca tarayıcınızın adres çubuğundaki "Yükle / Ana Ekrana Ekle" butonuna basarak bilgisayarınıza veya telefonunuza anında bağımsız uygulama olarak yükleyebilirsiniz.
                </p>
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-slate-800 dark:text-slate-200">Geliştirici Sunucusu:</p>
                <div className="flex items-center justify-between rounded-lg bg-slate-100 p-2.5 font-mono text-xs dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span>npm run app</span>
                  <button
                    onClick={() => handleCopy('npm run app', 'web')}
                    className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-sans font-semibold"
                  >
                    {copiedCmd === 'web' ? <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedCmd === 'web' ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'android' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-emerald-50/70 p-4 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50">
                <h4 className="font-bold text-emerald-900 dark:text-emerald-200 text-sm mb-1">
                  📱 Android Mobil Deneyimi (PWA & APK)
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                  1. <strong>Doğrudan PWA Yükleme:</strong> Android Chrome tarayıcısında EmotionCheck'i açın, sağ üstteki üç noktaya dokunup <em>"Uygulamayı Yükle"</em> veya <em>"Ana Ekrana Ekle"</em> deyin. Yerel uygulama gibi bildirimli ve tam ekran çalışır.
                </p>
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed mt-2">
                  2. <strong>Capacitor ile Yerel APK Derleme:</strong> Projede hazır Capacitor yapılandırması mevcuttur:
                </p>
              </div>
              <div className="rounded-lg bg-slate-100 p-2.5 font-mono text-xs dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <code>npx cap add android && npx cap open android</code>
              </div>
            </div>
          )}

          {activeTab === 'linux' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-violet-50/70 p-4 dark:bg-violet-950/40 border border-violet-100 dark:border-violet-900/50">
                <h4 className="font-bold text-violet-900 dark:text-violet-200 text-sm mb-1">
                  🐧 Linux Masaüstü Uygulaması (Electron & Widget)
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                  EmotionCheck masaüstünde Electron motoruyla yerel pencere olarak çalışır. Ayrıca tek tuşla <strong>"Mini Widget"</strong> moduna geçerek ekranın köşesinde WhatsApp Web veya Slack'in yanında sürekli açık kalabilir.
                </p>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-100 p-2.5 font-mono text-xs dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span>npm run electron</span>
                <button
                  onClick={() => handleCopy('npm run electron', 'linux')}
                  className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-sans font-semibold"
                >
                  {copiedCmd === 'linux' ? <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCmd === 'linux' ? 'Kopyalandı' : 'Kopyala'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'windows' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-sky-50/70 p-4 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/50">
                <h4 className="font-bold text-sky-900 dark:text-sky-200 text-sm mb-1">
                  🪟 Windows Masaüstü Uygulaması
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                  Windows 10 ve 11 için hem Electron masaüstü paketi hem de Microsoft Edge PWA kurulumu desteklenir. Sağ tık kısayolları ve sistem tepsisi (system tray) uyumludur.
                </p>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-100 p-2.5 font-mono text-xs dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span>npm run electron</span>
                <button
                  onClick={() => handleCopy('npm run electron', 'win')}
                  className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-sans font-semibold"
                >
                  {copiedCmd === 'win' ? <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCmd === 'win' ? 'Kopyalandı' : 'Kopyala'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'extension' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-amber-50/70 p-4 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50">
                <h4 className="font-bold text-amber-900 dark:text-amber-200 text-sm mb-1">
                  🧩 Tarayıcı Eklentisi (Chrome, Edge, Brave)
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                  Proje kökündeki <code>extension/</code> klasörü hazır Manifest V3 formatındadır:
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300 mt-2">
                  <li>Chrome veya Edge'de <code>chrome://extensions</code> sayfasına gidin.</li>
                  <li>Sağ üstteki <strong>"Geliştirici Modu" (Developer Mode)</strong> butonunu açın.</li>
                  <li><strong>"Paketlenmemiş Öğe Yükle" (Load unpacked)</strong> düğmesine basıp bu projedeki <code>extension</code> klasörünü seçin.</li>
                  <li>Artık WhatsApp Web veya Gmail açıkken tek tıkla mesajlarınızı denetleyebilirsiniz!</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
