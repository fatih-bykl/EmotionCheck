import React from 'react';
import { Flag, AlertCircle } from 'lucide-react';

export default function SentenceFlagList({ flaggedPhrases = [] }) {
  if (!flaggedPhrases || flaggedPhrases.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <Flag className="h-4 w-4 text-rose-500" />
        <h3 className="font-bold text-slate-900 dark:text-white text-sm">
          Tetikleyici / Riskli İfadeler ({flaggedPhrases.length})
        </h3>
      </div>

      <div className="mt-3 space-y-2.5">
        {flaggedPhrases.map((item, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50/50 p-3 dark:border-rose-900/30 dark:bg-rose-950/20"
          >
            <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-rose-800 dark:text-rose-300 text-xs px-2 py-0.5 bg-rose-200/60 dark:bg-rose-900/40 rounded">
                  "{item.phrase}"
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  [{item.type}]
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.reason}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
