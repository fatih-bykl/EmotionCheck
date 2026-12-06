import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { storage } from './storage.js';
import { analyzeTone } from './geminiService.js';

import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static build from dist if available
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Request logger
app.use((req, res, next) => {
  console.log(`[EmotionCheck API] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// 1. Analyze Tone & Emotion
app.post('/api/analyze', async (req, res) => {
  try {
    const { text, recipient, user } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Lütfen incelenecek bir metin girin.' });
    }

    const targetRecipient = recipient || 'patron';
    const result = await analyzeTone(text, targetRecipient);

    // Save audit log
    const logEntry = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      recipient: targetRecipient,
      inputLength: text.length,
      dominantTone: result.dominantTone || (result.tones && result.tones[0] ? `${result.tones[0].label} (%${result.tones[0].percentage})` : 'Belirsiz'),
      riskLevel: result.riskLevel || 'Orta Risk',
      sampleSnippet: text.slice(0, 80) + (text.length > 80 ? '...' : ''),
      recipientPerception: result.perception || '',
      userEmail: user?.email || 'Anonim / Misafir',
    };
    storage.addLog(logEntry);

    // Update user stats if logged in
    if (user && user.email) {
      storage.upsertUser({
        ...user,
        analysisCount: (user.analysisCount || 0) + 1,
        lastActive: new Date().toISOString(),
      });
    }

    res.json(result);
  } catch (error) {
    console.error('Error in /api/analyze:', error);
    res.status(500).json({ error: 'Analiz sırasında sunucu hatası oluştu.' });
  }
});

// 2. Google Authentication (Support for both real OAuth and quick testing)
app.post('/api/auth/google', (req, res) => {
  try {
    const { profile, credential } = req.body;

    const email = profile?.email || 'kullanici@gmail.com';
    const name = profile?.name || 'Google Kullanıcısı';
    const avatar = profile?.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces';

    const user = {
      id: 'usr_' + Buffer.from(email).toString('hex').slice(0, 10),
      name,
      email,
      avatar,
      provider: 'google',
      role: 'user',
      isBlocked: false,
      lastLogin: new Date().toISOString(),
    };

    const savedUser = storage.upsertUser(user);

    if (savedUser.isBlocked) {
      return res.status(403).json({ error: 'Hesabınız yönetici tarafından engellenmiştir.' });
    }

    res.json({
      success: true,
      token: 'jwt_google_tok_' + Date.now(),
      user: savedUser,
    });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ error: 'Google girişi sırasında hata oluştu.' });
  }
});

// 3. Admin Authentication ("admin" / "admin")
app.post('/api/auth/admin-login', (req, res) => {
  const { username, password } = req.body;
  const admin = storage.getAdmin();

  if (username === admin.username && password === admin.password) {
    return res.json({
      success: true,
      token: 'adm_token_' + Date.now(),
      admin: {
        username: admin.username,
        role: 'super_admin',
        lastLogin: new Date().toISOString(),
      },
    });
  }

  return res.status(401).json({
    success: false,
    error: 'Hatalı kullanıcı adı veya şifre! (İlk giriş için "admin" ve "admin" deneyin)',
  });
});

// 4. Admin Management Routes
app.get('/api/admin/stats', (req, res) => {
  res.json(storage.getStats());
});

app.get('/api/admin/logs', (req, res) => {
  res.json(storage.getLogs());
});

app.get('/api/admin/config', (req, res) => {
  const config = storage.getConfig();
  // Mask API key for security in response
  const maskedKey = config.geminiApiKey
    ? `${config.geminiApiKey.slice(0, 4)}...${config.geminiApiKey.slice(-4)}`
    : '';

  res.json({
    ...config,
    hasApiKey: Boolean(config.geminiApiKey && config.geminiApiKey.length > 5),
    maskedApiKey: maskedKey,
  });
});

app.post('/api/admin/config', (req, res) => {
  try {
    const { geminiApiKey, model, temperature, filterSensitivity, customRules } = req.body;
    const current = storage.getConfig();

    const updated = storage.updateConfig({
      geminiApiKey: geminiApiKey !== undefined && geminiApiKey !== current.geminiApiKey ? geminiApiKey : current.geminiApiKey,
      model: model || current.model,
      temperature: temperature !== undefined ? Number(temperature) : current.temperature,
      filterSensitivity: filterSensitivity || current.filterSensitivity,
      customRules: customRules || current.customRules,
    });

    res.json({ success: true, config: updated });
  } catch (error) {
    res.status(500).json({ error: 'Ayar kaydedilemedi.' });
  }
});

app.post('/api/admin/change-password', (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = storage.getAdmin();

  if (currentPassword !== admin.password) {
    return res.status(400).json({ error: 'Mevcut şifreniz hatalı.' });
  }

  if (!newPassword || newPassword.length < 3) {
    return res.status(400).json({ error: 'Yeni şifre en az 3 karakter olmalıdır.' });
  }

  storage.updateAdminPassword(newPassword);
  res.json({ success: true, message: 'Yönetici şifresi başarıyla güncellendi.' });
});

app.get('/api/admin/users', (req, res) => {
  res.json(storage.getUsers());
});

app.post('/api/admin/users/:id/toggle-ban', (req, res) => {
  const user = storage.toggleUserBan(req.params.id);
  if (!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  res.json({ success: true, user });
});

// SPA wildcard fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🛡️  EmotionCheck API Servisi Başlatıldı!`);
  console.log(`📍 Port: http://localhost:${PORT}`);
  console.log(`👤 Admin Paneli Girişi: admin / admin`);
  console.log(`===============================================`);
});
