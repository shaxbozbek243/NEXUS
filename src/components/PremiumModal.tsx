import React from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useApp } from '../context/AppContext.js';
import { X, Sparkles, CheckCircle2, Zap, Shield, Image as ImageIcon, Flame } from 'lucide-react';

export const PremiumModal: React.FC = () => {
  const { t } = useLanguage();
  const { upgradePremium } = useAuth();
  const { closePremium } = useApp();

  const handleUpgrade = async () => {
    await upgradePremium();
    alert('Congratulations! You are now a NEXUS Premium member ⭐');
    closePremium();
  };

  const perks = [
    { title: 'Zero Ads Across Platform', desc: 'Browse feeds and communities with zero banners or sponsored popups.' },
    { title: '⭐ Exclusive Premium Halo & Badge', desc: 'Display a gold verified halo on your avatar across all comments and chat.' },
    { title: 'Animated Banner & Avatar', desc: 'Upload high resolution GIFs and custom animated header banners.' },
    { title: '10GB Storage for Media', desc: 'Share high definition 4K images and long video attachments.' },
    { title: 'Exclusive Dark Glassmorphism Themes', desc: 'Unlock custom cyberpunk and neon twilight theme presets.' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden p-6 text-white space-y-6">
        
        {/* Close */}
        <button
          onClick={closePremium}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-pink-500 mx-auto flex items-center justify-center text-slate-950 font-black text-2xl shadow-xl shadow-amber-500/25 animate-pulse">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-amber-300 via-pink-300 to-indigo-200 bg-clip-text text-transparent">
            {t('nexusPremium')}
          </h2>
          <p className="text-xs text-slate-300 max-w-sm mx-auto">
            Elevate your community experience with ultra-fast speed, exclusive styling, and zero distractions.
          </p>
        </div>

        {/* Perks List */}
        <div className="space-y-3 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
          {perks.map((perk, i) => (
            <div key={i} className="flex items-start gap-3 text-xs">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-100">{perk.title}</div>
                <div className="text-[11px] text-slate-400 leading-normal">{perk.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Price & CTA */}
        <div className="space-y-2 pt-2">
          <div className="text-center">
            <span className="text-3xl font-black text-amber-400">$4.99</span>
            <span className="text-xs text-slate-400"> / month (or free instant tier for trial)</span>
          </div>

          <button
            onClick={handleUpgrade}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/30 hover:opacity-95 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Unlock Premium Membership</span>
          </button>
        </div>

      </div>
    </div>
  );
};
