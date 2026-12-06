import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'emotioncheck_db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ToneCheck -> EmotionCheck: eski veritabanı dosyası varsa yeni ada taşı
const LEGACY_DB_FILE = path.join(DATA_DIR, 'tonecheck_db.json');
if (!fs.existsSync(DB_FILE) && fs.existsSync(LEGACY_DB_FILE)) {
  fs.renameSync(LEGACY_DB_FILE, DB_FILE);
}

const defaultData = {
  admin: {
    username: 'admin',
    password: 'admin', // İlk giriş bilgisi istenildiği gibi "admin" / "admin"
    updatedAt: new Date().toISOString(),
  },
  config: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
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
  },
  users: [
    {
      id: 'usr_google_default',
      name: 'Google Test Kullanıcısı',
      email: 'kullanici@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      provider: 'google',
      createdAt: new Date().toISOString(),
      analysisCount: 14,
      role: 'user',
      isBlocked: false,
    },
  ],
  logs: [
    {
      id: 'log_seed_1',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      recipient: 'patron',
      inputLength: 120,
      dominantTone: 'Pasif-Agresif (%75)',
      riskLevel: 'Yüksek Risk',
      sampleSnippet: 'Bunu daha önce konuşmuştuk, neden hala geri dönmediniz?',
      recipientPerception: 'Hesap sorucu ve ast-üst dengesini zedeleyici algılandı.',
    },
    {
      id: 'log_seed_2',
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      recipient: 'es',
      inputLength: 85,
      dominantTone: 'Sitemkar / Soğuk (%80)',
      riskLevel: 'Orta Risk',
      sampleSnippet: 'Sen bilirsin, ben artık bir şey demiyorum.',
      recipientPerception: 'Duygusal mesafe ve küskünlük sinyali veriyor.',
    },
    {
      id: 'log_seed_3',
      timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
      recipient: 'musteri',
      inputLength: 160,
      dominantTone: 'Savunmacı (%65)',
      riskLevel: 'Orta Risk',
      sampleSnippet: 'Bizim tarafımızda bir gecikme yok, sözleşmeyi okusaydınız...',
      recipientPerception: 'Müşteriyi yetersiz ve haksız hissettirebilir.',
    },
  ],
  stats: {
    totalAnalyses: 48,
    mitigatedRisks: 39,
    activeSessions: 7,
  },
};

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
      return defaultData;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Storage read error:', err);
    return defaultData;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Storage write error:', err);
  }
}

export const storage = {
  getAdmin() {
    return readDb().admin;
  },
  updateAdminPassword(newPassword) {
    const db = readDb();
    db.admin.password = newPassword;
    db.admin.updatedAt = new Date().toISOString();
    writeDb(db);
    return true;
  },
  getConfig() {
    return readDb().config;
  },
  updateConfig(newConfig) {
    const db = readDb();
    db.config = { ...db.config, ...newConfig };
    writeDb(db);
    return db.config;
  },
  getUsers() {
    return readDb().users;
  },
  upsertUser(user) {
    const db = readDb();
    const existingIndex = db.users.findIndex((u) => u.email === user.email);
    if (existingIndex >= 0) {
      db.users[existingIndex] = { ...db.users[existingIndex], ...user };
    } else {
      db.users.push(user);
    }
    writeDb(db);
    return user;
  },
  toggleUserBan(userId) {
    const db = readDb();
    const user = db.users.find((u) => u.id === userId);
    if (user) {
      user.isBlocked = !user.isBlocked;
      writeDb(db);
      return user;
    }
    return null;
  },
  getLogs() {
    return readDb().logs;
  },
  addLog(entry) {
    const db = readDb();
    db.logs.unshift(entry);
    if (db.logs.length > 200) db.logs.pop(); // keep last 200 logs
    db.stats.totalAnalyses = (db.stats.totalAnalyses || 0) + 1;
    if (entry.riskLevel !== 'Düşük Risk') {
      db.stats.mitigatedRisks = (db.stats.mitigatedRisks || 0) + 1;
    }
    writeDb(db);
  },
  getStats() {
    const db = readDb();
    const logs = db.logs || [];
    
    // Tone distribution calculation
    const toneCounts = {
      'Pasif-Agresif': 0,
      'Sert / Suçlayıcı': 0,
      'Emir Verici': 0,
      'Savunmacı': 0,
      'Profesyonel / Sakin': 0,
    };

    logs.forEach((log) => {
      const tone = log.dominantTone || '';
      if (tone.includes('Pasif')) toneCounts['Pasif-Agresif']++;
      else if (tone.includes('Suçlayıcı') || tone.includes('Sert')) toneCounts['Sert / Suçlayıcı']++;
      else if (tone.includes('Emir') || tone.includes('Otoriter')) toneCounts['Emir Verici']++;
      else if (tone.includes('Savunmacı')) toneCounts['Savunmacı']++;
      else toneCounts['Profesyonel / Sakin']++;
    });

    return {
      ...db.stats,
      totalUsers: db.users.length,
      recentLogs: logs.slice(0, 10),
      toneDistribution: toneCounts,
    };
  },
};
