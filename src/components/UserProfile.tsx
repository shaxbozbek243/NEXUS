import React, { useState, useEffect } from 'react';
import { User, Post } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { useApp } from '../context/AppContext.js';
import { PostCard } from './PostCard.js';
import {
  ShieldCheck,
  Sparkles,
  MapPin,
  Globe,
  Calendar,
  UserPlus,
  Settings,
  Edit,
  FileText,
  Heart,
  Bookmark
} from 'lucide-react';

export const UserProfile: React.FC<{ userId: string }> = ({ userId }) => {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const { openSettings } = useApp();

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'posts' | 'liked' | 'saved'>('posts');
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        if (data.users) {
          const found = data.users.find((u: User) => u.id === userId);
          if (found) setProfileUser(found);
        }
      })
      .catch(console.error);

    fetch('/api/posts')
      .then(res => res.json())
      .then(data => {
        if (data.posts) {
          setUserPosts(data.posts.filter((p: Post) => p.authorId === userId));
        }
      })
      .catch(console.error);
  }, [userId]);

  const handleFollowToggle = async () => {
    if (!profileUser) return;
    try {
      const res = await fetch(`/api/users/${profileUser.id}/follow`, { method: 'POST' });
      if (res.ok) {
        setIsFollowing(!isFollowing);
        setProfileUser(prev => prev ? { ...prev, followersCount: prev.followersCount + (isFollowing ? -1 : 1) } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!profileUser) return <div className="p-12 text-center text-slate-400">Loading user profile...</div>;

  const isSelf = currentUser?.id === profileUser.id;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header Banner & Avatar */}
      <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-44 sm:h-56 w-full relative overflow-hidden bg-slate-800">
          <img src={profileUser.banner} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
        </div>

        <div className="p-5 sm:p-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
            
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={profileUser.avatar}
                  alt=""
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-white dark:ring-slate-900 shadow-xl shrink-0"
                />
                {profileUser.isPremium && (
                  <Sparkles className="w-6 h-6 text-amber-400 absolute -bottom-1 -right-1 drop-shadow" />
                )}
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  {profileUser.displayName}
                  {profileUser.isVerified && <ShieldCheck className="w-5 h-5 text-blue-500" />}
                </h1>
                <div className="text-xs text-slate-500">@{profileUser.username}</div>
                <div className="mt-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full inline-block">
                  {profileUser.role}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {isSelf ? (
                <button
                  onClick={openSettings}
                  className="flex-1 sm:flex-none px-5 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>{t('editProfile')}</span>
                </button>
              ) : (
                <button
                  onClick={handleFollowToggle}
                  className={`flex-1 sm:flex-none px-6 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    isFollowing
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isFollowing ? 'Following' : 'Follow'}</span>
                </button>
              )}
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {profileUser.bio}
          </p>

          {/* User Badges */}
          {profileUser.badges && profileUser.badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {profileUser.badges.map((b, idx) => (
                <span key={idx} className="text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-800 px-2.5 py-0.5 rounded-full">
                  {b}
                </span>
              ))}
            </div>
          )}

          {/* Stats & Meta */}
          <div className="flex items-center gap-6 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 flex-wrap">
            <div>
              <span className="font-extrabold text-slate-900 dark:text-slate-100">{profileUser.followersCount}</span>{' '}
              {t('followers')}
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-slate-100">{profileUser.followingCount}</span>{' '}
              {t('followingCount')}
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-slate-100">{profileUser.postsCount}</span>{' '}
              {t('postsCount')}
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-slate-100">{profileUser.likesReceived}</span>{' '}
              {t('likesReceived')}
            </div>
            {profileUser.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" /> {profileUser.location}
              </div>
            )}
            {profileUser.website && (
              <a href={profileUser.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-indigo-500 hover:underline">
                <Globe className="w-3.5 h-3.5" /> Website
              </a>
            )}
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="flex items-center gap-2 px-6 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'posts'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Posts ({userPosts.length})</span>
          </button>
        </div>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {userPosts.length === 0 ? (
          <div className="p-12 text-center text-slate-400 bg-white/50 dark:bg-slate-900/50 rounded-3xl">
            No posts created by this user yet.
          </div>
        ) : (
          userPosts.map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>

    </div>
  );
};
