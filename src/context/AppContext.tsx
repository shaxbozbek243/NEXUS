import React, { createContext, useContext, useState, useEffect } from 'react';
import { Community, Post, NotificationItem, AdUnit } from '../types.js';

export type MainView = 'feed' | 'community' | 'profile' | 'messages' | 'explore' | 'admin' | 'bookmarks' | 'post-detail';

interface AppContextType {
  currentView: MainView;
  setCurrentView: (view: MainView) => void;
  activeFeedTab: 'trending' | 'latest' | 'following' | 'recommended';
  setActiveFeedTab: (tab: 'trending' | 'latest' | 'following' | 'recommended') => void;
  selectedCommunitySlug: string | null;
  openCommunity: (slug: string) => void;
  selectedUserId: string | null;
  openUserProfile: (userId: string) => void;
  selectedPostId: string | null;
  openPostDetail: (postId: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedTag: string | null;
  setSelectedTag: (tag: string | null) => void;
  
  // Modals & Panels
  isCreatePostOpen: boolean;
  openCreatePost: () => void;
  closeCreatePost: () => void;
  isCreateCommunityOpen: boolean;
  openCreateCommunity: () => void;
  closeCreateCommunity: () => void;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  isPremiumOpen: boolean;
  openPremium: () => void;
  closePremium: () => void;
  
  // Data State
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationsRead: () => void;
  ads: AdUnit[];
  refreshPostsSignal: number;
  triggerRefreshPosts: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<MainView>('feed');
  const [activeFeedTab, setActiveFeedTab] = useState<'trending' | 'latest' | 'following' | 'recommended'>('trending');
  const [selectedCommunitySlug, setSelectedCommunitySlug] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isCreateCommunityOpen, setIsCreateCommunityOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [ads, setAds] = useState<AdUnit[]>([]);
  const [refreshPostsSignal, setRefreshPostsSignal] = useState(0);

  const triggerRefreshPosts = () => setRefreshPostsSignal(prev => prev + 1);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAds = async () => {
    try {
      const res = await fetch('/api/ads');
      if (res.ok) {
        const data = await res.json();
        setAds(data.ads || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchAds();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const openCommunity = (slug: string) => {
    setSelectedCommunitySlug(slug);
    setCurrentView('community');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openUserProfile = (userId: string) => {
    setSelectedUserId(userId);
    setCurrentView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPostDetail = (postId: string) => {
    setSelectedPostId(postId);
    setCurrentView('post-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const markNotificationsRead = async () => {
    await fetch('/api/notifications/read-all', { method: 'PUT' });
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        activeFeedTab,
        setActiveFeedTab,
        selectedCommunitySlug,
        openCommunity,
        selectedUserId,
        openUserProfile,
        selectedPostId,
        openPostDetail,
        searchQuery,
        setSearchQuery,
        selectedTag,
        setSelectedTag,
        isCreatePostOpen,
        openCreatePost: () => setIsCreatePostOpen(true),
        closeCreatePost: () => setIsCreatePostOpen(false),
        isCreateCommunityOpen,
        openCreateCommunity: () => setIsCreateCommunityOpen(true),
        closeCreateCommunity: () => setIsCreateCommunityOpen(false),
        isSettingsOpen,
        openSettings: () => setIsSettingsOpen(true),
        closeSettings: () => setIsSettingsOpen(false),
        isPremiumOpen,
        openPremium: () => setIsPremiumOpen(true),
        closePremium: () => setIsPremiumOpen(false),
        notifications,
        unreadNotificationsCount,
        markNotificationsRead,
        ads,
        refreshPostsSignal,
        triggerRefreshPosts
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
