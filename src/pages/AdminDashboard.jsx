import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  BarChart3,
  Bot,
  Sliders,
  Users,
  ScrollText,
  Key,
  Save,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Plus,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Sparkles
} from 'lucide-react';

export default function AdminDashboard({ onLogoutAdmin }) {
  const { admin } = useAuth();
  const [activeTab, setActiveTab] = useState('stats');

  // Stats state
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Config state
  const [config, setConfig] = useState({
    geminiApiKey: '',
    model: 'gemini-3.8-flash',
    temperature: 0.2,
    filterSensitivity: 'high',
    customRules: [],
  });
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSuccess, setConfigSuccess] = useState(null);

  // Users state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Logs state
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logFilter, setLogFilter] = useState('all');

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState(null);

  // New rule form
  const [newPhrase, setNewPhrase] = useState('');
  const [newTone, setNewTone] = useState('Pasif-Agresif');
  const [newWeight, setNewWeight] = useState(80);

  useEffect(() => {
    loadStats();
    loadConfig();
    loadUsers();
    loadLogs();
  }, []);

  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const data = await api.getAdminStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadConfig = async () => {
    try {
      const data = await api.getAdminConfig();
      setConfig(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await api.getAdminUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadLogs = async () => {
    setLoadingLogs(true);
    try {
      const data = await api.getAdminLogs();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSuccess(null);
    try {
      await api.saveAdminConfig(config);
      setConfigSuccess('Yapılandırma ayarları başarıyla kaydedildi!');
      setTimeout(() => setConfigSuccess(null), 3000);
    } catch (err) {
      alert(err.message || 'Kayıt başarısız.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleToggleBan = async (userId) => {
    try {
      await api.toggleUserBan(userId);
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    if (!newPhrase.trim()) return;

    const newRule = {
      id: 'rule_' + Date.now(),
      phrase: newPhrase.trim().toLowerCase(),
      tone: newTone,
      weight: Number(newWeight),
    };

    const updatedRules = [...(config.customRules || []), newRule];
    setConfig({ ...config, customRules: updatedRules });
    setNewPhrase('');
  };

  const handleRemoveRule = (id) => {
    const updated = (config.customRules || []).filter((r) => r.id !== id);
    setConfig({ ...config, customRules: updated });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);
    try {
      await api.changeAdminPassword(currentPassword, newPassword);
      setPasswordMsg({ type: 'success', text: 'Yönetici şifresi güncellendi!' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message || 'Şifre değiştirilemedi.' });
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (logFilter === 'all') return true;
    if (logFilter === 'high') return log.riskLevel === 'Yüksek Risk';
    if (logFilter === 'patron') return log.recipient === 'patron';
    if (logFilter === 'es') return log.recipient === 'es';
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md">
            <Lock className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                EmotionCheck Kontrol & Yönetim Paneli
              </h1>
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
                Yetkili: {admin?.username || 'admin'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Yapay Zeka Modelleri, Psikolinguistik Filtreler, Kullanıcılar ve Canlı Loglar
            </p>
          </div>
        </div>

        <button
          onClick={onLogoutAdmin}
          className="flex items-center gap-1.5 self-start sm:self-center rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Admin Çıkışı</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto pb-1">
        {[
          { id: 'stats', label: 'Genel Bakış & Metrikler', icon: BarChart3 },
          { id: 'ai', label: 'Yapay Zeka & Gemini Ayarları', icon: Bot },
          { id: 'rules', label: 'Tetikleyici Filtre Kuralları', icon: Sliders },
          { id: 'users', label: 'Kullanıcı Yönetimi', icon: Users },
          { id: 'logs', label: 'Denetim Günlükleri', icon: ScrollText },
          { id: 'security', label: 'Şifre & Güvenlik', icon: Key },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl shrink-0 transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STATS & OVERVIEW */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Toplam Analiz Edilen Mesaj
              </span>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                {stats?.totalAnalyses || 0}
              </p>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                ↑ %18 Bu Hafta Artış
              </span>
            </div>

            <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5 shadow-sm dark:border-rose-900/40 dark:bg-rose-950/20">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Engellenen İletişim Kazası
              </span>
              <p className="mt-2 text-2xl font-extrabold text-rose-700 dark:text-rose-300">
                {stats?.mitigatedRisks || 0}
              </p>
              <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                Yüksek riskli ton düzeltildi
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Kayıtlı Kullanıcı Sayısı
              </span>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                {stats?.totalUsers || 0}
              </p>
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                Google & Misafir Hesapları
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                En Sık Tespit Edilen Risk
              </span>
              <p className="mt-2 text-lg font-bold text-amber-600 dark:text-amber-400">
                %70 Pasif-Agresif
              </p>
              <span className="text-[11px] text-slate-500 font-medium">
                Özellikle WhatsApp & E-posta
              </span>
            </div>

          </div>

          {/* Tone Distribution Chart / Bars */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-4">
              Sistem Genelinde Tespit Edilen Duygu ve Ton Dağılımı
            </h3>
            <div className="space-y-4">
              {stats?.toneDistribution &&
                Object.entries(stats.toneDistribution).map(([label, count], i) => {
                  const total = stats.totalAnalyses || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        <span>{label}</span>
                        <span>{count} Kez ({pct}%)</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AI & GEMINI SETTINGS */}
      {activeTab === 'ai' && (
        <form onSubmit={handleSaveConfig} className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
            
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Bot className="h-5 w-5 text-indigo-500" />
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Google Gemini API Yapılandırması
              </h3>
            </div>

            {/* API Key */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Gemini API Key (Google AI Studio)
              </label>
              <input
                type="password"
                placeholder={config.maskedApiKey ? `Mevcut: ${config.maskedApiKey}` : 'AIzaSy... API anahtarınızı girin'}
                value={config.geminiApiKey || ''}
                onChange={(e) => setConfig({ ...config, geminiApiKey: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Boş bırakılırsa EmotionCheck dahili psikolinguistik kural motorunu (offline fallback) kesintisiz kullanır.
              </p>
            </div>

            {/* Model Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Yapay Zeka Modeli (Güncel Google SDK)
                </label>
                <select
                  value={config.model || 'gemini-3.8-flash'}
                  onChange={(e) => setConfig({ ...config, model: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                >
                  <option value="gemini-3.8-flash">⚡ gemini-3.8-flash (Önerilen - Hızlı ve Yüksek Sezgi)</option>
                  <option value="gemini-3.5-flash-lite">🚀 gemini-3.5-flash-lite (Ultra Hızlı)</option>
                  <option value="gemini-4-argon">🧠 gemini-4-argon (En Gelişmiş Muhakeme)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Sıcaklık (Creativity / Temperature): {config.temperature}
                </label>
                <input
                  type="range"
                  min="0.0"
                  max="0.8"
                  step="0.05"
                  value={config.temperature || 0.2}
                  onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-600 mt-2"
                />
                <span className="text-[11px] text-slate-400">
                  Düşük sıcaklık (0.1 - 0.2) tutarlı ve nesnel psikolojik analiz sağlar.
                </span>
              </div>
            </div>

            {configSuccess && (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>{configSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingConfig}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-indigo-500 transition-all"
            >
              <Save className="h-4 w-4" />
              <span>{savingConfig ? 'Kaydediliyor...' : 'Ayarları Kaydet'}</span>
            </button>

          </div>
        </form>
      )}

      {/* TAB 3: CUSTOM TRIGGER RULES */}
      {activeTab === 'rules' && (
        <div className="space-y-6">
          {/* Add New Rule */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-3">
              Yeni Tetikleyici İfade Ekle
            </h3>
            <form onSubmit={handleAddRule} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Örn: 'sen bilirsin', 'ilgilenirsiniz artık'"
                value={newPhrase}
                onChange={(e) => setNewPhrase(e.target.value)}
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
              <select
                value={newTone}
                onChange={(e) => setNewTone(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                <option value="Pasif-Agresif">Pasif-Agresif</option>
                <option value="Sert / Suçlayıcı">Sert / Suçlayıcı</option>
                <option value="Emir Verici / Otoriter">Emir Verici / Otoriter</option>
                <option value="Savunmacı">Savunmacı</option>
              </select>
              <button
                type="submit"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>Kural Ekle</span>
              </button>
            </form>
          </div>

          {/* Rules List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Aktif Tetikleyici Kelime & Kalıp Listesi ({config.customRules?.length || 0})
              </h3>
              <button
                onClick={handleSaveConfig}
                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Kuralları Sisteme Kaydet</span>
              </button>
            </div>

            <div className="space-y-2">
              {config.customRules?.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                      "{rule.phrase}"
                    </span>
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      {rule.tone}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveRule(rule.id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: USERS MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Aktif Kullanıcılar ({users.length})
            </h3>
            <button
              onClick={loadUsers}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Yenile
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-400 dark:border-slate-800">
                <tr>
                  <th className="py-2.5">Kullanıcı</th>
                  <th>E-Posta</th>
                  <th>Sağlayıcı</th>
                  <th>Analiz Sayısı</th>
                  <th>Durum</th>
                  <th className="text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <img
                        src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop'}
                        alt=""
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <span>{u.name}</span>
                    </td>
                    <td className="text-slate-500 dark:text-slate-400">{u.email}</td>
                    <td>
                      <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {u.provider}
                      </span>
                    </td>
                    <td className="font-bold">{u.analysisCount || 0}</td>
                    <td>
                      {u.isBlocked ? (
                        <span className="text-rose-500 font-semibold">Engelli</span>
                      ) : (
                        <span className="text-emerald-500 font-semibold">Aktif</span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleToggleBan(u.id)}
                        className={`rounded px-2.5 py-1 text-[11px] font-bold ${
                          u.isBlocked
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950'
                        }`}
                      >
                        {u.isBlocked ? 'Engeli Kaldır' : 'Engelle'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: AUDIT LOGS */}
      {activeTab === 'logs' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Analiz Denetim Günlüğü ({filteredLogs.length})
            </h3>
            
            <div className="flex gap-2">
              {['all', 'high', 'patron', 'es'].map((f) => (
                <button
                  key={f}
                  onClick={() => setLogFilter(f)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    logFilter === f
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400'
                  }`}
                >
                  {f === 'all' ? 'Tümü' : f === 'high' ? 'Yüksek Risk' : f === 'patron' ? 'Patron' : 'Eş'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Alıcı: {log.recipient}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {log.dominantTone}
                    </span>
                  </div>
                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                      log.riskLevel === 'Yüksek Risk'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    {log.riskLevel}
                  </span>
                </div>
                <p className="font-mono text-slate-600 dark:text-slate-300 italic">
                  "{log.sampleSnippet}"
                </p>
                <p className="text-[11px] text-slate-500">
                  Algı: {log.recipientPerception}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SECURITY & PASSWORD */}
      {activeTab === 'security' && (
        <form onSubmit={handleChangePassword} className="space-y-6 max-w-xl">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Yönetici Şifresini Değiştir
            </h3>
            <p className="text-xs text-slate-500">
              Varsayılan "admin" şifrenizi daha güçlü bir şifreyle güncelleyebilirsiniz.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mevcut Şifre
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Mevcut şifreniz (varsayılan: admin)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Yeni Güvenli Şifre
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Yeni şifrenizi girin"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>

            {passwordMsg && (
              <div
                className={`rounded-xl p-3 text-xs font-semibold ${
                  passwordMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {passwordMsg.text}
              </div>
            )}

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-indigo-500 transition-all"
            >
              Şifreyi Güncelle
            </button>
          </div>
        </form>
      )}

    </div>
  );
}
