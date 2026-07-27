import React from 'react';
import { AdUnit } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useApp } from '../context/AppContext.js';
import { Sparkles, ExternalLink } from 'lucide-react';

export const AdCard: React.FC<{ ad?: AdUnit }> = ({ ad }) => {
  const { t } = useLanguage();
  const { openPremium } = useApp();

  if (!ad) return null;

  return (
    <div className="relative group overflow-hidden rounded-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 p-4 transition-all hover:border-indigo-500/50 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800/50">
          {t('sponsored')} • {ad.sponsor}
        </span>
        <button
          onClick={openPremium}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 flex items-center gap-1 transition-colors"
          title="Remove Ads"
        >
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span className="text-[11px]">{t('nexusPremium')}</span>
        </button>
      </div>

      <a
        href={ad.targetUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block space-y-2 group-hover:opacity-95"
      >
        {ad.imageUrl && (
          <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src={ad.imageUrl}
              alt={ad.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
            {ad.title}
          </h4>
          <ExternalLink className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        </div>
      </a>
    </div>
  );
};
