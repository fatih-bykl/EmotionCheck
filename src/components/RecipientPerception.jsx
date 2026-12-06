import React from 'react';
import { Eye, HelpCircle, BrainCircuit, MessageSquareWarning } from 'lucide-react';

export default function RecipientPerception({ perception, recipient }) {
  const getRecipientTitle = (key) => {
    switch (key) {
      case 'patron':
        return 'Patron / Yönetici Algısı';
      case 'musteri':
        return 'Müşteri / İş Ortağı Algısı';
      case 'es':
        return 'Eş / Partner / Aile Algısı';
      case 'hoca':
        return 'Hoca / Akademisyen Algısı';
      case 'arkadas':
        return 'İş Arkadaşı / Ekip Algısı';
      default:
        return 'Muhatap / Karşı Taraf Algısı';
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-amber-50/30 p-5 shadow-sm dark:border-amber-900/40 dark:from-amber-950/20 dark:via-slate-900 dark:to-amber-950/10">
      <div className="flex items-center justify-between pb-3 border-b border-amber-100 dark:border-amber-900/30">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400">
            <BrainCircuit className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              Karşı Taraf Ne Hisseder?
            </h3>
            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
              {getRecipientTitle(recipient)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-950/80 px-2 py-0.5 rounded-md">
          <Eye className="h-3 w-3" />
          <span>Psikolojik Yansıma</span>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-3">
        <MessageSquareWarning className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
            "{perception || 'Metin karşı tarafta nötr bir algı uyandırıyor.'}"
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
            💡 İpuçları: Karşı taraf mesajı okuduğunda savunmaya geçebilir veya otoritesinin/emeğinin hiçe sayıldığını hissedebilir. Bu durum iletişim kazalarına veya gecikmelere sebep olabilir.
          </p>
        </div>
      </div>
    </div>
  );
}
