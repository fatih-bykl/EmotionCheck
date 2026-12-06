import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ToneRadarGauge from '../components/ToneRadarGauge';
import RecipientPerception from '../components/RecipientPerception';
import SentenceFlagList from '../components/SentenceFlagList';
import OneClickRevisions from '../components/OneClickRevisions';
import {
  Sparkles,
  Send,
  Trash2,
  ClipboardPaste,
  ShieldAlert,
  ArrowRight,
  Flame,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export default function AnalyzerPage({ recipient, setRecipient, isWidgetMode }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Check URL query params for draft text from extension or external links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const draft = params.get('draft');
    if (draft) {
      setText(decodeURIComponent(draft));
    }
  }, []);

  const sampleScenarios = [
    {
      title: 'Öfkeli Patron Mesajı',
      recipientKey: 'patron',
      text: 'Bunu daha önce de defalarca konuştuk! Neden hala bitmedi ve bana haber verilmedi? Derhal durum raporu gönderin.',
    },
    {
      title: 'Pasif-Agresif WhatsApp (Eş/Partner)',
      recipientKey: 'es',
      text: 'Sen bilirsin, ben artık bir şey demiyorum. Her zamanki gibi yine beni en son düşünüyorsun zaten, sağ ol ya.',
    },
    {
      title: 'Geciken İş Şikayeti (Müşteri)',
      recipientKey: 'musteri',
      text: 'Bizim tarafımızda bir gecikme yok, sözleşmeyi doğru okusaydınız anlardınız. Neden hala bunu sorguluyorsunuz?',
    },
    {
      title: 'Hoca / Akademisyen E-postası',
      recipientKey: 'hoca',
      text: 'Hocam sınav notumu hala girmemişsiniz, mağdur oluyoruz. Notumu hemen sisteme girin lütfen.',
    },
  ];

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      setText(clipText);
    } catch {
      // Fallback
    }
  };

  const handleAnalyze = async (overrideText = null, overrideRecipient = null) => {
    const textToAnalyze = overrideText !== null ? overrideText : text;
    const targetRecipient = overrideRecipient !== null ? overrideRecipient : recipient;

    if (!textToAnalyze || textToAnalyze.trim().length === 0) {
      setError('Lütfen analiz edilecek bir mesaj yapıştırın veya yazın.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await api.analyzeMessage(textToAnalyze, targetRecipient, user);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Analiz sırasında bir problem oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyRevision = (revisedText) => {
    setText(revisedText);
    // Smoothly re-evaluate or show applied status
    handleAnalyze(revisedText, recipient);
  };

  const handleSelectScenario = (sc) => {
    setText(sc.text);
    setRecipient(sc.recipientKey);
    handleAnalyze(sc.text, sc.recipientKey);
  };

  return (
    <div className={`mx-auto ${isWidgetMode ? 'max-w-xl p-3' : 'max-w-7xl p-4 sm:p-6 lg:p-8'} space-y-6`}>
      
      {/* Intro Banner (Hidden in widget mode) */}
      {!isWidgetMode && (
        <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-white to-violet-50/50 p-6 sm:p-8 dark:border-indigo-900/30 dark:from-indigo-950/20 dark:via-slate-900 dark:to-violet-950/20 shadow-sm">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 mb-3">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Duygusal Filtreleme & İletişim Güvencesi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Öfke ve Stres Anında Yanlış Anlaşılmaları Önleyin.
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Patronunuza, eşinize, müşterinize veya hocanıza göndereceğiniz mesajı kutuya yapıştırın. Yapay zeka tonunu hesaplasın, karşı tarafın ne hissedeceğini öngörsün ve tek tuşla en yapıcı formata revize etsin.
            </p>

            {/* Quick Sample Chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                Örnek Senaryo Dene:
              </span>
              {sampleScenarios.map((sc, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectScenario(sc)}
                  className="rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-indigo-600 transition-all"
                >
                  {sc.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Input Workspace + Analysis Outcome */}
      <div className={`grid gap-6 ${isWidgetMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
        
        {/* Left Column: Input Panel */}
        <div className={isWidgetMode ? 'w-full' : 'lg:col-span-6'}>
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/90 dark:bg-slate-900 flex flex-col h-full">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Gönderilecek Mesaj veya E-Posta
              </label>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePaste}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                  title="Panodan yapıştır"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  <span>Yapıştır</span>
                </button>
                {text && (
                  <button
                    onClick={() => {
                      setText('');
                      setResult(null);
                    }}
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Temizle"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Textarea */}
            <div className="mt-3 relative flex-1">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Örn: 'Bunu daha önce kaç kez söyledim, neden hala yapılmadı? Gerçekten inanılmaz...'"
                rows={isWidgetMode ? 6 : 9}
                className="w-full h-full rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-950 transition-all resize-none leading-relaxed"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 p-2.5 rounded-lg border border-rose-200 dark:border-rose-900">
                {error}
              </div>
            )}

            {/* Actions Footer */}
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-400 dark:text-slate-500">
                {text.length} karakter • {text.trim() ? text.trim().split(/\s+/).length : 0} kelime
              </div>

              <button
                onClick={() => handleAnalyze()}
                disabled={loading || !text.trim()}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-indigo-500/20 hover:from-indigo-500 hover:to-violet-500 active:scale-95 disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Analiz Ediliyor...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Tonu Analiz Et</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis & One-Click Revisions */}
        <div className={isWidgetMode ? 'w-full' : 'lg:col-span-6'}>
          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 min-h-[380px]">
              <div className="relative flex h-16 w-16 items-center justify-center">
                <div className="absolute h-full w-full animate-ping rounded-full bg-indigo-400 opacity-20"></div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg">
                  <Sparkles className="h-6 w-6 animate-pulse" />
                </div>
              </div>
              <h3 className="mt-4 font-bold text-slate-900 dark:text-white text-base">
                Psikolojik Ton ve Algı İnceleniyor...
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                Hedef alıcı ({recipient}) psikolojisi, emir kipleri ve gizli pasif-agresif kalıplar filtreleniyor.
              </p>
            </div>
          ) : result ? (
            <div className="space-y-5 animate-slide-up">
              
              {/* Tone Distribution Breakdown */}
              <ToneRadarGauge
                tones={result.tones}
                dominantTone={result.dominantTone}
                riskLevel={result.riskLevel}
              />

              {/* Recipient Perception */}
              <RecipientPerception
                perception={result.perception}
                recipient={recipient}
              />

              {/* Trigger Phrases Flags (if any) */}
              <SentenceFlagList
                flaggedPhrases={result.flaggedPhrases}
              />

              {/* One-Click Revisions */}
              <OneClickRevisions
                revisions={result.revisions}
                onApplyRevision={handleApplyRevision}
              />

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center dark:border-slate-800 dark:bg-slate-900/40 min-h-[380px]">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 mb-3">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">
                Henüz Bir Metin Analiz Edilmedi
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                Sol tarafa şüphelendiğiniz e-posta veya mesajınızı yapıştırın ya da yukarıdaki örnek senaryolardan birini seçerek anında test edin.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
