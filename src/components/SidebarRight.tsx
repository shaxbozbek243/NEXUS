import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.js';
import { useApp } from '../context/AppContext.js';
import { useAuth } from '../context/AuthContext.js';
import { Community, User } from '../types.js';
import { AdCard } from './AdCard.js';
import { Users, TrendingUp, UserPlus, Flame } from 'lucide-react';

export const SidebarRight: React.FC = () => {
  const { t } = useLanguage();
  const { openCommunity, openUserProfile, ads, refreshPostsSignal } = useApp();
  const { user: currentUser } = useAuth();

  const [popularCommunities, setPopularCommunities] = useState<Community[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);

  useEffect(() => {
    fetch('/api/communities')
      .then(r => r.json())
      .then(data => {
        if (data.communities) setPopularCommunities(data.communities.slice(0, 4));
      })
      .catch(console.error);

    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(data => {
        if (data.users) {
          setSuggestedUsers(data.users.filter((u: User) => u.id !== currentUser?.id).slice(0, 3));
        }
      })
      .catch(console.error);
  }, [currentUser, refreshPostsSignal]);

  const handleJoinToggle = async (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/communities/${slug}/join`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setPopularCommunities(prev =>
          prev.map(c => (c.slug === slug ? { ...c, isJoined: data.isJoined, membersCount: data.membersCount } : c))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFollowUser = async (e: React.MouseEvent, userId: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/users/${userId}/follow`, { method: 'POST' });
      if (res.ok) {
        setSuggestedUsers(prev => prev.filter(u => u.id !== userId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const trendingTags = [
    { tag: 'react19', count: '14.2k posts' },
    { tag: 'ai_breakthroughs', count: '9.8k posts' },
    { tag: 'ui_design', count: '6.4k posts' },
    { tag: 'fullstack', count: '4.1k posts' }
  ];

  return (
    <aside className="w-full lg:w-72 shrink-0 space-y-6 hidden xl:block">
      
      {/* Popular Communities Card */}
      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Users className="w-4 h-4 text-indigo-500" />
          <span>Popular Communities</span>
        </div>

        <div className="space-y-2.5">
          {popularCommunities.map(c => (
            <div
              key={c.id}
              onClick={() => openCommunity(c.slug)}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={c.logo} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{c.name}</div>
                  <div className="text-[11px] text-slate-500">{c.membersCount.toLocaleString()} {t('members')}</div>
                </div>
              </div>

              <button
                onClick={e => handleJoinToggle(e, c.slug)}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all shrink-0 ${
                  c.isJoined
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-100 dark:hover:bg-rose-950 hover:text-rose-600'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                }`}
              >
                {c.isJoined ? t('joined') : t('joinCommunity')}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Topics & Tags */}
      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Flame className="w-4 h-4 text-amber-500" />
          <span>Trending Topics</span>
        </div>

        <div className="space-y-2">
          {trendingTags.map(item => (
            <div
              key={item.tag}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">#{item.tag}</div>
                <div className="text-[10px] text-slate-500">{item.count}</div>
              </div>
              <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Users */}
      {suggestedUsers.length > 0 && (
        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <UserPlus className="w-4 h-4 text-emerald-500" />
            <span>Suggested Creators</span>
          </div>

          <div className="space-y-2.5">
            {suggestedUsers.map(u => (
              <div
                key={u.id}
                onClick={() => openUserProfile(u.id)}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1">
                      {u.displayName}
                      {u.isVerified && <span className="text-blue-500 text-[10px]">✓</span>}
                    </div>
                    <div className="text-[10px] text-slate-500">@{u.username}</div>
                  </div>
                </div>

                <button
                  onClick={e => handleFollowUser(e, u.id)}
                  className="p-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-colors shrink-0"
                  title="Follow"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Sponsored Advertisement Card */}
      {ads.length > 0 && <AdCard ad={ads[0]} />}

    </aside>
  );
};
