import React, { useState, useEffect } from 'react';
import { Community, User } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useApp } from '../context/AppContext.js';
import { Compass, Users, Sparkles, TrendingUp, Flame, Hash } from 'lucide-react';

export const ExploreView: React.FC = () => {
  const { t } = useLanguage();
  const { openCommunity, openUserProfile } = useApp();

  const [communities, setCommunities] = useState<Community[]>([]);
  const [creators, setCreators] = useState<User[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    fetch('/api/communities')
      .then(res => res.json())
      .then(data => {
        if (data.communities) setCommunities(data.communities);
      });

    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        if (data.users) setCreators(data.users);
      });
  }, []);

  const categories = ['All', 'Technology', 'Design', 'Gaming', 'Research', 'General'];

  const filteredCommunities = selectedCategory === 'All'
    ? communities
    : communities.filter(c => c.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white shadow-xl relative overflow-hidden border border-indigo-500/30">
        <Compass className="w-8 h-8 text-indigo-400 mb-2 animate-bounce" />
        <h1 className="text-2xl font-black bg-gradient-to-r from-white via-indigo-200 to-pink-200 bg-clip-text text-transparent">
          Explore Nexus Communities
        </h1>
        <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
          Discover new groups, follow top AI researchers, UI designers, and developer communities around the world.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'bg-white/60 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured Communities Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wider">
          <Users className="w-4 h-4 text-indigo-500" />
          <span>Popular Communities</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCommunities.map(c => (
            <div
              key={c.id}
              onClick={() => openCommunity(c.slug)}
              className="p-4 rounded-3xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500 transition-all cursor-pointer space-y-3 shadow-sm group"
            >
              <div className="flex items-center gap-3">
                <img src={c.logo} alt="" className="w-12 h-12 rounded-2xl object-cover shrink-0 group-hover:scale-105 transition-transform" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {c.name}
                  </h3>
                  <div className="text-[11px] text-slate-500">c/{c.slug} • {c.membersCount.toLocaleString()} {t('members')}</div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {c.description}
              </p>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full">
                  {c.category}
                </span>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                  Visit Hub →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Creators Spotlight */}
      <div className="space-y-3 pt-4">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Top Creators & Leaders</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {creators.map(creator => (
            <div
              key={creator.id}
              onClick={() => openUserProfile(creator.id)}
              className="p-4 rounded-3xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500 transition-all cursor-pointer flex items-center gap-3 shadow-sm"
            >
              <img src={creator.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1">
                  {creator.displayName}
                  {creator.isVerified && <span className="text-blue-500 text-[10px]">✓</span>}
                </div>
                <div className="text-[10px] text-slate-500">@{creator.username}</div>
                <div className="text-[10px] text-indigo-500 font-semibold mt-0.5">{creator.followersCount} followers</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
