import React, { useState, useEffect } from 'react';
import { Community, Post, ChatMessage } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { useApp } from '../context/AppContext.js';
import { PostCard } from './PostCard.js';
import {
  Users,
  MessageSquare,
  Calendar,
  FileText,
  Image as ImageIcon,
  Shield,
  Plus,
  Send,
  Lock,
  Globe,
  Bell,
  Sparkles
} from 'lucide-react';

export const CommunityDetail: React.FC<{ slug: string }> = ({ slug }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { openCreatePost } = useApp();

  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'posts' | 'chat' | 'events' | 'wiki' | 'gallery'>('posts');
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');

  const fetchCommunityData = async () => {
    try {
      const res = await fetch(`/api/communities/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setCommunity(data.community);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCommunityPosts = async () => {
    try {
      const res = await fetch(`/api/posts?communitySlug=${slug}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChatMessages = async () => {
    if (!community) return;
    try {
      const res = await fetch(`/api/messages?communityId=${community.id}`);
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data.messages || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCommunityData();
    fetchCommunityPosts();
  }, [slug]);

  useEffect(() => {
    if (activeTab === 'chat' && community) {
      fetchChatMessages();
      const interval = setInterval(fetchChatMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [activeTab, community]);

  const handleJoinToggle = async () => {
    if (!community) return;
    try {
      const res = await fetch(`/api/communities/${slug}/join`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setCommunity(prev => (prev ? { ...prev, isJoined: data.isJoined, membersCount: data.membersCount } : null));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !community || !user) return;

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          communityId: community.id,
          content: chatInput
        })
      });

      if (res.ok) {
        setChatInput('');
        fetchChatMessages();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!community) {
    return <div className="p-12 text-center text-slate-400">Loading community...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Banner & Header */}
      <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-44 sm:h-56 w-full relative overflow-hidden bg-slate-800">
          <img src={community.banner} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
        </div>

        {/* Info Content Overlay */}
        <div className="p-5 sm:p-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
            <div className="flex items-end gap-4">
              <img
                src={community.logo}
                alt=""
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-white dark:ring-slate-900 shadow-xl shrink-0"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  {community.name}
                  {community.isPrivate ? <Lock className="w-4 h-4 text-amber-500" /> : <Globe className="w-4 h-4 text-emerald-500" />}
                </h1>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                  <span className="font-semibold text-indigo-500">c/{community.slug}</span>
                  <span>•</span>
                  <span>{community.membersCount.toLocaleString()} {t('members')}</span>
                  <span>•</span>
                  <span>Category: {community.category}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={openCreatePost}
                className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Post in Community</span>
              </button>

              <button
                onClick={handleJoinToggle}
                className={`px-5 py-2 rounded-2xl text-xs font-bold transition-all ${
                  community.isJoined
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-rose-100 dark:hover:bg-rose-950 hover:text-rose-600'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
                }`}
              >
                {community.isJoined ? t('joined') : t('joinCommunity')}
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {community.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {community.tags.map(t => (
              <span key={t} className="text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded-full">
                #{t}
              </span>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-5 border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
          {[
            { id: 'posts', label: 'Posts', icon: FileText },
            { id: 'chat', label: t('communityChat'), icon: MessageSquare },
            { id: 'events', label: t('eventsAndAnnouncements'), icon: Calendar },
            { id: 'wiki', label: t('wikiGuidelines'), icon: Shield },
            { id: 'gallery', label: t('filesAndGallery'), icon: ImageIcon }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Views */}

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
              No posts in this community yet. Be the first to share something!
            </div>
          ) : (
            posts.map(post => <PostCard key={post.id} post={post} onUpdate={fetchCommunityPosts} />)
          )}
        </div>
      )}

      {/* Community Realtime Chat Tab */}
      {activeTab === 'chat' && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4 h-[500px] flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-500" />
              <span>c/{community.slug} Realtime Channel</span>
            </span>
            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {chatMessages.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">Welcome to community chat! Say hello!</div>
            ) : (
              chatMessages.map(msg => (
                <div key={msg.id} className="flex items-start gap-3">
                  <img src={msg.senderAvatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                  <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs max-w-lg space-y-1">
                    <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-4">
                      <span>{msg.senderName}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{msg.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Send Box */}
          <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Type a message in community chat..."
              className="flex-1 p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-indigo-600 text-white rounded-2xl text-xs font-bold flex items-center gap-1 shadow-md hover:bg-indigo-700 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Events Tab */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          {community.events.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-white/50 dark:bg-slate-900/50 rounded-3xl">
              No upcoming events scheduled.
            </div>
          ) : (
            community.events.map(e => (
              <div key={e.id} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">{e.title}</h3>
                  <span className="text-xs font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
                    {new Date(e.date).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{e.description}</p>
                <div className="text-[11px] text-slate-500 font-semibold pt-1">
                  📍 {e.location} • {e.attendeesCount} attendees
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Wiki Tab */}
      {activeTab === 'wiki' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Community Rules & Wiki</h3>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="font-bold uppercase text-slate-400 tracking-wider">Rules</div>
            <ol className="list-decimal list-inside space-y-1">
              {community.rules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ol>
          </div>
          <div>{community.wiki}</div>
        </div>
      )}

      {/* Gallery Tab */}
      {activeTab === 'gallery' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-400 text-xs">
          Community gallery contains {community.galleryCount} media items and {community.filesCount} shared attachments.
        </div>
      )}

    </div>
  );
};
