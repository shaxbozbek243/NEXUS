import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext.js';
import { useTheme } from '../context/ThemeContext.js';
import { useAuth } from '../context/AuthContext.js';
import { useApp } from '../context/AppContext.js';
import { Language } from '../types.js';
import {
  Search,
  PlusCircle,
  Bell,
  MessageSquare,
  Sun,
  Moon,
  Globe,
  User as UserIcon,
  Bookmark,
  Shield,
  Sparkles,
  Settings,
  LogOut,
  LogIn,
  Users,
  Hash,
  FileText,
  X,
  Menu
} from 'lucide-react';

export const Header: React.FC<{ onToggleMobileMenu?: () => void }> = ({ onToggleMobileMenu }) => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, logout, openAuthModal } = useAuth();
  const {
    currentView,
    setCurrentView,
    openCreatePost,
    openSettings,
    openPremium,
    notifications,
    unreadNotificationsCount,
    markNotificationsRead,
    openCommunity,
    openUserProfile,
    openPostDetail
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ posts: any[]; users: any[]; communities: any[] }>({ posts: [], users: [], communities: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setIsSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setIsNotifOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setIsUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live Search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ posts: [], users: [], communities: [] });
      setIsSearching(false);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const flags: Record<Language, string> = {
    en: '🇺🇸 EN',
    uz: '🇺🇿 UZ',
    ru: '🇷🇺 RU'
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left: Logo & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          <button
            onClick={() => setCurrentView('feed')}
            className="flex items-center gap-2 group text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              N
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
                NEXUS
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block -mt-1">
                FORUM
              </span>
            </div>
          </button>
        </div>

        {/* Center: Live Search Bar */}
        <div ref={searchRef} className="flex-1 max-w-md relative hidden md:block">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-10 pr-9 py-2 rounded-2xl bg-slate-100 dark:bg-slate-900/90 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown Results */}
          {isSearchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[70vh] overflow-y-auto z-50 p-3 space-y-3">
              {isSearching ? (
                <div className="p-4 text-center text-xs text-slate-400">Searching Nexus...</div>
              ) : (
                <>
                  {/* Communities match */}
                  {searchResults.communities.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1 flex items-center gap-1">
                        <Users className="w-3 h-3" /> Communities
                      </div>
                      <div className="space-y-1">
                        {searchResults.communities.map((c: any) => (
                          <button
                            key={c.id}
                            onClick={() => {
                              openCommunity(c.slug);
                              setIsSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="w-full flex items-center gap-3 p-2 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl text-left transition-colors"
                          >
                            <img src={c.logo} alt="" className="w-8 h-8 rounded-lg object-cover" />
                            <div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{c.name}</div>
                              <div className="text-xs text-slate-500">{c.membersCount} members</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Users match */}
                  {searchResults.users.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1 flex items-center gap-1">
                        <UserIcon className="w-3 h-3" /> Users
                      </div>
                      <div className="space-y-1">
                        {searchResults.users.map((u: any) => (
                          <button
                            key={u.id}
                            onClick={() => {
                              openUserProfile(u.id);
                              setIsSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="w-full flex items-center gap-3 p-2 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl text-left transition-colors"
                          >
                            <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                            <div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                                {u.displayName}
                                {u.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                              </div>
                              <div className="text-xs text-slate-500">@{u.username}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Posts match */}
                  {searchResults.posts.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1 flex items-center gap-1">
                        <FileText className="w-3 h-3" /> Posts
                      </div>
                      <div className="space-y-1">
                        {searchResults.posts.map((p: any) => (
                          <button
                            key={p.id}
                            onClick={() => {
                              openPostDetail(p.id);
                              setIsSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="w-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl text-left transition-colors"
                          >
                            <div className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-1">{p.title}</div>
                            <div className="text-xs text-slate-500 flex items-center gap-2">
                              <span>by @{p.author.username}</span>
                              <span>• {p.likesCount} likes</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.communities.length === 0 && searchResults.users.length === 0 && searchResults.posts.length === 0 && (
                    <div className="p-4 text-center text-xs text-slate-400">No results found for "{searchQuery}"</div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Right: Actions, Language, Theme, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Create Post Button */}
          <button
            onClick={() => {
              if (!user) openAuthModal();
              else openCreatePost();
            }}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white font-semibold text-xs shadow-md shadow-indigo-500/25 hover:opacity-95 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('createPost')}</span>
          </button>

          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              className="p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xs font-semibold flex items-center gap-1"
              title="Change Language"
            >
              <Globe className="w-4 h-4 text-indigo-500" />
              <span className="hidden sm:inline">{flags[language]}</span>
            </button>

            {isLangMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50 p-1">
                {(['en', 'uz', 'ru'] as Language[]).map(lang => (
                  <button
                    key={lang}
                    onClick={() => {
                      setLanguage(lang);
                      setIsLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-colors ${
                      language === lang
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{flags[lang]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          {/* Notifications Bell */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                if (!isNotifOpen) markNotificationsRead();
              }}
              className="relative p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-pink-500 rounded-full ring-2 ring-white dark:ring-slate-950 animate-pulse" />
              )}
            </button>

            {/* Notifications Popover */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 p-3 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                    {t('notifications')}
                  </span>
                  <button
                    onClick={markNotificationsRead}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {t('markAllRead')}
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto space-y-1.5">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">{t('noNotifications')}</div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (n.link) openPostDetail(n.link);
                          setIsNotifOpen(false);
                        }}
                        className={`p-2.5 rounded-xl text-xs cursor-pointer transition-colors ${
                          !n.isRead
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/40 text-slate-900 dark:text-slate-100'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{n.title}</div>
                        <div className="text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleTimeString()}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Messages */}
          <button
            onClick={() => setCurrentView('messages')}
            className={`p-2 rounded-xl transition-colors relative ${
              currentView === 'messages'
                ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Direct Messages"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* User Profile Menu */}
          <div ref={userMenuRef} className="relative">
            {user ? (
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="relative">
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/30"
                  />
                  {user.isPremium && (
                    <Sparkles className="w-3 h-3 text-amber-400 absolute -bottom-1 -right-1 drop-shadow" />
                  )}
                </div>
              </button>
            ) : (
              <button
                onClick={openAuthModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('login')}</span>
              </button>
            )}

            {/* Profile Dropdown */}
            {isUserMenuOpen && user && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 p-2 space-y-1">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1">
                    {user.displayName}
                    {user.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                  </div>
                  <div className="text-xs text-slate-500">@{user.username}</div>
                  <div className="mt-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full inline-block">
                    {user.role}
                  </div>
                </div>

                <button
                  onClick={() => {
                    openUserProfile(user.id);
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <UserIcon className="w-4 h-4 text-indigo-500" />
                  <span>{t('profile')}</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentView('bookmarks');
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Bookmark className="w-4 h-4 text-amber-500" />
                  <span>{t('bookmarks')}</span>
                </button>

                {/* Admin Panel Link for Admin roles */}
                {['Administrator', 'Super Administrator', 'Moderator'].includes(user.role) && (
                  <button
                    onClick={() => {
                      setCurrentView('admin');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors"
                  >
                    <Shield className="w-4 h-4" />
                    <span>{t('adminPanel')}</span>
                  </button>
                )}

                {!user.isPremium && (
                  <button
                    onClick={() => {
                      openPremium();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{t('upgradeToPremium')}</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    openSettings();
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span>{t('settings')}</span>
                </button>

                <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => {
                      logout();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t('logout')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
