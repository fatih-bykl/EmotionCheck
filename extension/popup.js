document.addEventListener('DOMContentLoaded', () => {
  const textInput = document.getElementById('textInput');
  const recipientSelect = document.getElementById('recipient');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const loading = document.getElementById('loading');
  const results = document.getElementById('results');
  const toneBars = document.getElementById('toneBars');
  const perceptionText = document.getElementById('perceptionText');
  const revisionContent = document.getElementById('revisionContent');
  const copyBtn = document.getElementById('copyBtn');
  const revTabs = document.querySelectorAll('.rev-tab');

  let currentAnalysis = null;
  let activeTabType = 'polite';

  analyzeBtn.addEventListener('click', async () => {
    const text = textInput.value.trim();
    if (!text) {
      alert('Lütfen analiz edilecek bir mesaj yazın.');
      return;
    }

    loading.classList.remove('hidden');
    results.classList.add('hidden');

    try {
      const response = await fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          recipient: recipientSelect.value,
        }),
      });

      if (!response.ok) {
        throw new Error('API Hatası');
      }

      const data = await response.json();
      currentAnalysis = data;
      renderResults(data);
    } catch (err) {
      console.warn('API ulaşılamadı, yerel motor kullanılıyor:', err);
      // Fallback local heuristic analysis
      const fallback = getFallbackAnalysis(text, recipientSelect.value);
      currentAnalysis = fallback;
      renderResults(fallback);
    } finally {
      loading.classList.add('hidden');
      results.classList.remove('hidden');
    }
  });

  function renderResults(data) {
    // Render tone bars
    toneBars.innerHTML = '';
    const tones = data.tones || [];
    tones.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'tone-row';
      const color = t.color || '#6366f1';
      row.innerHTML = `
        <div class="tone-meta">
          <span>${t.label}</span>
          <strong>%${t.percentage}</strong>
        </div>
        <div class="tone-track">
          <div class="tone-fill" style="width: ${t.percentage}%; background-color: ${color}"></div>
        </div>
      `;
      toneBars.appendChild(row);
    });

    // Perception
    perceptionText.textContent = data.perception || 'Analiz tamamlandı.';

    // Revision
    updateRevisionTab();
  }

  function updateRevisionTab() {
    if (!currentAnalysis || !currentAnalysis.revisions) return;
    const rev = currentAnalysis.revisions[activeTabType] || '';
    revisionContent.textContent = rev;
  }

  revTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      revTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeTabType = tab.getAttribute('data-type');
      updateRevisionTab();
    });
  });

  copyBtn.addEventListener('click', () => {
    const txt = revisionContent.textContent;
    if (txt) {
      navigator.clipboard.writeText(txt).then(() => {
        copyBtn.textContent = '✅ Kopyalandı!';
        setTimeout(() => (copyBtn.textContent = '📋 Kopyala'), 1500);
      });
    }
  });

  function getFallbackAnalysis(text, recipient) {
    const isExclamation = text.includes('!');
    const isQuestion = text.includes('?');
    const lower = text.toLowerCase();

    let passive = 35;
    let aggressive = 25;
    let corporate = 40;

    if (lower.includes('neden') || lower.includes('hala') || lower.includes('yine')) {
      passive += 30;
      aggressive += 20;
      corporate = 15;
    }

    return {
      tones: [
        { label: 'Pasif-Agresif', percentage: Math.min(passive, 85), color: '#f59e0b' },
        { label: 'Suçlayıcı / Sert', percentage: Math.min(aggressive, 75), color: '#ef4444' },
        { label: 'Profesyonel', percentage: Math.max(10, 100 - passive - aggressive), color: '#3b82f6' },
      ],
      perception: `Bu ifade seçilen alıcı (${recipient}) nezdinde hesap sorucu ve baskıcı algılanabilir. Savunmaya geçme eğilimini tetikleyebilir.`,
      revisions: {
        polite: `Merhaba, bu konudaki güncel durumu rica etsem kontrol edebilir miyiz? Desteğiniz için teşekkür ederim.`,
        assertive: `Süreç planlanan tarihin gerisinde görünüyor. İlerleyebilmemiz için durum güncellemesini saat 16:00'ya kadar bekliyorum.`,
        corporate: `İlgili konunun takibi ve teslimatı hususunda son durum hakkında bilgi vermenizi rica eder, iyi çalışmalar dilerim.`,
      },
    };
  }
});
