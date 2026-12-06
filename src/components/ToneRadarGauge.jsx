import React from 'react';
import { Activity, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

export default function ToneRadarGauge({ tones = [], dominantTone, riskLevel }) {
  const getToneExplanation = (label) => {
    switch (label) {
      case 'Pasif-Agresif':
        return 'İğneleyici, imalı veya gizli sitem barındıran ifadeler.';
      case 'Suçlayıcı / Sert':
        return 'Karşı tarafı doğrudan hedef alan ve savunmaya zorlayan suçlayıcı ton.';
      case 'Emir Verici / Otoriter':
        return 'Hiyerarşik nezaketi çiğneyen buyurgan emir dili.';
      case 'Savunmacı':
        return 'Sorumluluk almaktan kaçınan veya karşı saldırıya geçen dirençli üslup.';
      case 'Profesyonel / Sakin':
        return 'Duygulardan arındırılmış, nesnel ve çözüm odaklı kurumsal dil.';
      default:
        return 'Metinde algılanan duygusal rezonans.';
    }
  };

  const isHighRisk = riskLevel === 'Yüksek Risk';

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-indigo-500" />
          <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
            Duygusal Ton Dağılımı
          </h3>
        </div>
        
        {/* Risk Badge */}
        <div
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            isHighRisk
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
          }`}
        >
          {isHighRisk ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle className="h-3.5 w-3.5" />}
          <span>{riskLevel || 'Analiz Edildi'}</span>
        </div>
      </div>

      {/* Tone Bars */}
      <div className="mt-4 space-y-3.5">
        {tones.map((tone, idx) => {
          const color = tone.color || '#6366f1';
          return (
            <div key={idx} className="group">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {tone.label}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  %{tone.percentage}
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${tone.percentage}%`,
                    backgroundColor: color,
                  }}
                />
              </div>

              {/* Subtle hover explanation */}
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 opacity-90">
                {getToneExplanation(tone.label)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
