import { analyzeToneClient } from './localAnalyzer';

const LOCAL_STORAGE_KEY_CONFIG = 'emotioncheck_admin_config';
const LOCAL_STORAGE_KEY_LOGS = 'emotioncheck_audit_logs';
const LOCAL_STORAGE_KEY_ADMIN = 'emotioncheck_admin_creds';

function getApiUrl(action) {
  // If running locally in Vite dev server with Node proxy
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return `/api/${action}`;
  }

  // In hosting/production (e.g. https://www.internetsihirbazi.com/emotioncheck/):
  // Resolve EmotionCheck subfolder path dynamically
  const pathname = window.location.pathname;
  let base = '';
  if (pathname.includes('/emotioncheck')) {
    base = '/emotioncheck';
  } else {
    // If installed in another subfolder, take first path segment
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length > 0 && !parts[0].includes('.')) {
      base = '/' + parts[0];
    }
  }

  return `${base}/api.php?action=${action}`;
}

function getLocalConfig() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_CONFIG);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    geminiApiKey: '',
    model: 'gemini-3.8-flash',
    temperature: 0.2,
    filterSensitivity: 'high',
    customRules: [
      { id: '1', phrase: 'bunu daha önce de konuştuk', tone: 'Pasif-Agresif', weight: 85 },
      { id: '2', phrase: 'sen bilirsin', tone: 'Pasif-Agresif', weight: 80 },
      { id: '3', phrase: 'saçmalık', tone: 'Sert / Suçlayıcı', weight: 95 },
      { id: '4', phrase: 'derhal', tone: 'Emir Verici / Otoriter', weight: 90 },
      { id: '5', phrase: 'ben sana demiştim', tone: 'Üstten Bakıcı', weight: 85 },
    ],
  };
}

function saveLocalConfig(config) {
  localStorage.setItem(LOCAL_STORAGE_KEY_CONFIG, JSON.stringify(config));
}

function addLocalLog(entry) {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_LOGS);
    const logs = raw ? JSON.parse(raw) : [];
    logs.unshift(entry);
    localStorage.setItem(LOCAL_STORAGE_KEY_LOGS, JSON.stringify(logs.slice(0, 50)));
  } catch {}
}

export const api = {
  // 1. Analyze Message
  async analyzeMessage(text, recipient = 'patron', user = null) {
    const url = getApiUrl('analyze');
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, recipient, user }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && (data.tones || data.dominantTone)) {
          return data;
        }
      }
    } catch (err) {
      console.warn('API bağlantısı kurulamadı, yerel motor kullanılıyor:', err);
    }

    // Fallback: In-Browser Client-Side Engine
    const config = getLocalConfig();
    const result = analyzeToneClient(text, recipient, config.customRules);

    addLocalLog({
      id: 'log_local_' + Date.now(),
      timestamp: new Date().toISOString(),
      recipient,
      dominantTone: result.dominantTone,
      riskLevel: result.riskLevel,
      sampleSnippet: text.slice(0, 75) + '...',
      recipientPerception: result.perception,
      userEmail: user?.email || 'Yerel Kullanıcı',
    });

    return result;
  },

  // 2. Admin Authentication
  async loginAdmin(username, password) {
    const url = getApiUrl('admin-login');
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok && data && data.success && data.admin) {
        localStorage.setItem(LOCAL_STORAGE_KEY_ADMIN, password);
        return data.admin;
      }

      if (data && data.error) {
        throw new Error(data.error);
      }
    } catch (err) {
      if (err.message && err.message.includes('Hatalı')) {
        throw err;
      }
      console.warn('API erişilemedi, yerel admin denetleniyor:', err);
    }

    // Local Admin Fallback (defaults to admin / admin)
    const savedPass = localStorage.getItem(LOCAL_STORAGE_KEY_ADMIN) || 'admin';
    if (username === 'admin' && password === savedPass) {
      return {
        username: 'admin',
        role: 'super_admin',
        mode: 'client_storage',
      };
    }

    throw new Error('Hatalı kullanıcı adı veya şifre! (İlk giriş bilgisi: admin / admin)');
  },

  // 3. Admin Stats
  async getAdminStats() {
    const url = getApiUrl('stats');
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data && data.totalAnalyses !== undefined) return data;
      }
    } catch {}

    const rawLogs = localStorage.getItem(LOCAL_STORAGE_KEY_LOGS);
    const logs = rawLogs ? JSON.parse(rawLogs) : [];
    return {
      totalAnalyses: 35 + logs.length,
      mitigatedRisks: 28 + Math.round(logs.length * 0.8),
      totalUsers: 1,
      toneDistribution: {
        'Pasif-Agresif': 14,
        'Sert / Suçlayıcı': 9,
        'Emir Verici': 6,
        'Savunmacı': 4,
        'Profesyonel / Sakin': 8,
      },
      recentLogs: logs.slice(0, 10),
    };
  },

  // 4. Admin Logs
  async getAdminLogs() {
    const url = getApiUrl('logs');
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) return data;
      }
    } catch {}

    const rawLogs = localStorage.getItem(LOCAL_STORAGE_KEY_LOGS);
    return rawLogs ? JSON.parse(rawLogs) : [];
  },

  // 5. Admin Config
  async getAdminConfig() {
    const url = getApiUrl('config');
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data && data.model) return data;
      }
    } catch {}

    return getLocalConfig();
  },

  async saveAdminConfig(config) {
    saveLocalConfig(config);
    const url = getApiUrl('config');

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.config) return data;
      }
    } catch {}

    return { success: true, config };
  },

  // 6. Change Password
  async changeAdminPassword(currentPassword, newPassword) {
    const url = getApiUrl('change-password');
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem(LOCAL_STORAGE_KEY_ADMIN, newPassword);
        return data;
      }
      if (data && data.error) {
        throw new Error(data.error);
      }
    } catch (err) {
      if (err.message && err.message.includes('Mevcut')) throw err;
    }

    const savedPass = localStorage.getItem(LOCAL_STORAGE_KEY_ADMIN) || 'admin';
    if (currentPassword !== savedPass) {
      throw new Error('Mevcut şifreniz hatalı.');
    }
    localStorage.setItem(LOCAL_STORAGE_KEY_ADMIN, newPassword);
    return { success: true, message: 'Şifre başarıyla güncellendi.' };
  },

  // 7. Users
  async getAdminUsers() {
    const url = getApiUrl('users');
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) return data;
      }
    } catch {}

    return [
      {
        id: 'usr_default',
        name: 'Google Kullanıcısı',
        email: 'kullanici@gmail.com',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
        provider: 'google',
        analysisCount: 14,
        isBlocked: false,
      },
    ];
  },

  async toggleUserBan(userId) {
    const url = getApiUrl('toggle-ban') + `&id=${userId}`;
    try {
      const res = await fetch(url, { method: 'POST' });
      if (res.ok) return await res.json();
    } catch {}

    return { success: true };
  },
};
