import { GoogleGenAI } from '@google/genai';
import { storage } from './storage.js';
import { analyzeToneWithRules } from './ruleEngine.js';

export async function analyzeTone(text, recipient = 'patron') {
  const config = storage.getConfig();
  const apiKey = config.geminiApiKey || process.env.GEMINI_API_KEY;

  // Fallback if no API key is provided
  if (!apiKey || apiKey.trim() === '') {
    console.log('[EmotionCheck] API anahtarı girilmedi, gelişmiş kural motoru devrede.');
    return analyzeToneWithRules(text, recipient);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = config.model || 'gemini-3.8-flash';

    const prompt = `
Aşağıdaki metin bir kullanıcı tarafından "${recipient}" kişisine gönderilmek üzere hazırlanmıştır.
Kullanıcı öfkeli, stresli, gergin veya aceleci olabilir.

Lütfen metni derinlemesine bir iletişim psikoloğu gözüyle analiz et ve SADECE ve YALNIZCA geçerli bir JSON nesnesi döndür.
Hiçbir markdown formatı (\`\`\`json veya \`\`\`) veya açıklama metni ekleme. Sadece saf JSON döndür.

JSON Şeması:
{
  "tones": [
    { "label": "Pasif-Agresif", "percentage": 70, "color": "#f59e0b" },
    { "label": "Sert / Suçlayıcı", "percentage": 20, "color": "#ef4444" },
    { "label": "Profesyonel / Sakin", "percentage": 10, "color": "#3b82f6" }
  ],
  "perception": "Karşı tarafın (ör: ${recipient}) bu mesajı okuduğunda hissedeceği duyguyu ve psikolojik tepkiyi açıkla (ör: 'Bu cümle hiyerarşik olarak emir verici görünüyor ve ast-üst dengesini zedeliyor').",
  "dominantTone": "Pasif-Agresif (%70)",
  "riskLevel": "Yüksek Risk",
  "flaggedPhrases": [
    {
      "phrase": "sorunlu kelime veya öbek",
      "type": "Pasif-Agresif / Emir Verici",
      "reason": "Neden karşı tarafta direnç uyandırdığı"
    }
  ],
  "revisions": {
    "polite": {
      "title": "Daha Nazik & Empatik",
      "text": "Empati barındıran, yumuşak ve saygılı revizyon metni",
      "explanation": "Neler yumuşatıldı ve değiştirildi",
      "icon": "HeartHandshake"
    },
    "assertive": {
      "title": "Daha Net & Asertif",
      "text": "Kaba olmadan açık, net sınırlı ve hedef odaklı revizyon metni",
      "explanation": "Netlik ve sınırlar nasıl kuruldu",
      "icon": "Target"
    },
    "corporate": {
      "title": "Kurumsal & Resmi",
      "text": "Resmi e-posta standartlarına uygun kurumsal revizyon metni",
      "explanation": "Yazışma etiğine nasıl uyarlandı",
      "icon": "Building2"
    },
    "friendly": {
      "title": "Dostane & Sıcak",
      "text": "Samimi ve ilişkiyi kuvvetlendirici revizyon metni",
      "explanation": "Gerilimi düşürme tarzı",
      "icon": "Smile"
    }
  }
}

İncelenecek Metin:
"""
${text}
"""
`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: config.temperature || 0.2,
      },
    });

    const responseText = response.text || '';
    // Clean potential markdown fences
    const cleaned = responseText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/g, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    return parsed;
  } catch (error) {
    console.error('[EmotionCheck] Gemini API çağrısında hata oluştu, kural motoruna yönlendiriliyor:', error.message);
    return analyzeToneWithRules(text, recipient);
  }
}
