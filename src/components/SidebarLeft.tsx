import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { useApp } from '../context/AppContext.js';
import { Community } from '../types.js';
import {
  Home,
  TrendingUp,
  Clock,
  Users,
  Compass,
  MessageSquare,
  Bookmark,
  Shield,
  Sparkles,
  Plus,
  Flame,
  ChevronRight,
  Hash
} from 'lucide-react';

export const SidebarLeft: React.FC<{ onCloseMobile?: () => void }> = ({ onCloseMobile }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const {
    currentView,
    setCurrentView,
    activeFeedTab,
    setActiveFeedTab,
    openCommunity,
    openCreateCommunity,
    openPremium,
    selectedCommunitySlug,
    refreshPostsSignal
  } = useApp();

  const [joinedCommunities, setJoinedCommunities] = useState<Community[]>([]);

  useEffect(() => {
    fetch('/api/communities')
      .then(res => res.json())
      .then(data => {
        if (data.communities) {
          setJoinedCommunities(data.communities.filter((c: Community) => c.isJoined));
        }
      })
      .catch(err => console.error(err));
  }, [refreshPostsSignal]);

  const handleFeedClick = (tab: 'trending' | 'latest' | 'following' | 'recommended') => {
    setActiveFeedTab(tab);
    setCurrentView('feed');
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-6">
      
      {/* Navigation Feed Section */}
      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-3 shadow-sm space-y-1">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
          Feeds
        </div>

        <button
          onClick={() => handleFeedClick('trending')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            currentView === 'feed' && activeFeedTab === 'trending'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Flame className="w-4 h-4 text-amber-400" />
          <span>{t('trending')}</span>
        </button>

        <button
          onClick={() => handleFeedClick('latest')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            currentView === 'feed' && activeFeedTab === 'latest'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{t('latest')}</span>
        </button>

        <button
          onClick={() => handleFeedClick('following')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            currentView === 'feed' && activeFeedTab === 'following'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-500" />
          <span>{t('following')}</span>
        </button>

        <button
          onClick={() => {
            setCurrentView('explore');
            if (onCloseMobile) onCloseMobile();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            currentView === 'explore'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Compass className="w-4 h-4 text-purple-500" />
          <span>{t('explore')}</span>
        </button>
      </div>

      {/* Communities Section */}
      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-3 shadow-sm space-y-2">
        <div className="flex items-center justify-between px-3 pt-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t('communities')}
          </span>
          <button
            onClick={() => {
              openCreateCommunity();
              if (onCloseMobile) onCloseMobile();
            }}
            className="p-1 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors"
            title="Create Community"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          {joinedCommunities.map(c => (
            <button
              key={c.id}
              onClick={() => {
                openCommunity(c.slug);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-medium transition-all ${
                currentView === 'community' && selectedCommunitySlug === c.slug
                  ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <img src={c.logo} alt="" className="w-6 h-6 rounded-lg object-cover shrink-0" />
                <span className="truncate">{c.name}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Direct Messages & Bookmarks */}
      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-3 shadow-sm space-y-1">
        <button
          onClick={() => {
            setCurrentView('messages');
            if (onCloseMobile) onCloseMobile();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            currentView === 'messages'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-cyan-500" />
          <span>{t('messages')}</span>
        </button>

        <button
          onClick={() => {
            setCurrentView('bookmarks');
            if (onCloseMobile) onCloseMobile();
          }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            currentView === 'bookmarks'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Bookmark className="w-4 h-4 text-amber-500" />
          <span>{t('bookmarks')}</span>
        </button>

        {user && ['Administrator', 'Super Administrator', 'Moderator'].includes(user.role) && (
          <button
            onClick={() => {
              setCurrentView('admin');
              if (onCloseMobile) onCloseMobile();
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              currentView === 'admin'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25'
                : 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/60'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>{t('adminPanel')}</span>
          </button>
        )}
      </div>

      {/* NEXUS Premium CTA Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 p-4 text-white shadow-xl border border-indigo-500/30">
        <Sparkles className="w-6 h-6 text-amber-400 mb-2 animate-pulse" />
        <h4 className="font-bold text-sm bg-gradient-to-r from-amber-300 via-pink-300 to-indigo-200 bg-clip-text text-transparent">
          {t('nexusPremium')}
        </h4>
        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
          Zero ads, exclusive profile badges, custom animated banners, and unlimited media storage.
        </p>
        <button
          onClick={openPremium}
          className="mt-3 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-bold text-xs hover:opacity-95 transition-all shadow-md shadow-amber-500/20"
        >
          {t('upgradeToPremium')}
        </button>
      </div>

    </aside>
  );
};
