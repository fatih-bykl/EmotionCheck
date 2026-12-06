import React, { useState } from 'react';
import {
  HeartHandshake,
  Target,
  Building2,
  Smile,
  Copy,
  Check,
  ArrowRightLeft,
  Sparkles,
  Info
} from 'lucide-react';

export default function OneClickRevisions({ revisions = {}, onApplyRevision }) {
  const [activeTab, setActiveTab] = useState('polite');
  const [copiedKey, setCopiedKey] = useState(null);

  const tabs = [
    { key: 'polite', label: 'Daha Nazik & Empatik', icon: HeartHandshake, color: 'text-emerald-500', activeClass: 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30' },
    { key: 'assertive', label: 'Daha Net & Asertif', icon: Target, color: 'text-violet-500', activeClass: 'border-violet-500 text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-950/30' },
    { key: 'corporate', label: 'Kurumsal & Resmi', icon: Building2, color: 'text-blue-500', activeClass: 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30' },
    { key: 'friendly', label: 'Dostane & Sıcak', icon: Smile, color: 'text-pink-500', activeClass: 'border-pink-500 text-pink-600 dark:text-pink-400 bg-pink-50/50 dark:bg-pink-950/30' },
  ];

  const currentRevision = revisions[activeTab] || {
    title: 'Revizyon',
    text: 'Hazırlanıyor...',
    explanation: 'Metin optimize ediliyor.',
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-500" />
          <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
            Tek Tuşla Revize Seçenekleri
          </h3>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          4 Farklı İletişim Formu
        </span>
      </div>

      {/* Tabs */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                isActive
                  ? `${tab.activeClass} shadow-sm border-b-2`
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50'
              }`}
            >
              <Icon className={`h-4 w-4 ${tab.color}`} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Revision Box */}
      <div className="mt-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        
        {/* Revision Text */}
        <div className="relative">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed select-all whitespace-pre-wrap">
            {currentRevision.text}
          </p>
        </div>

        {/* Change explanation */}
        {currentRevision.explanation && (
          <div className="mt-3 flex items-start gap-2 pt-3 border-t border-slate-200/60 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
            <Info className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <span>{currentRevision.explanation}</span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            onClick={() => handleCopy(currentRevision.text, activeTab)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-all"
          >
            {copiedKey === activeTab ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Kopyalandı!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Kopyala</span>
              </>
            )}
          </button>

          {onApplyRevision && (
            <button
              onClick={() => onApplyRevision(currentRevision.text)}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 active:scale-95 transition-all"
              title="Bu metni ana metin kutusuna aktar"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span>Metne Uygula</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
