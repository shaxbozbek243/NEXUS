import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext.js';
import { ThemeProvider, useTheme } from './context/ThemeContext.js';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { AppProvider, useApp } from './context/AppContext.js';
import { Header } from './components/Header.js';
import { SidebarLeft } from './components/SidebarLeft.js';
import { SidebarRight } from './components/SidebarRight.js';
import { PostCard } from './components/PostCard.js';
import { CommunityDetail } from './components/CommunityDetail.js';
import { UserProfile } from './components/UserProfile.js';
import { DirectMessages } from './components/DirectMessages.js';
import { ExploreView } from './components/ExploreView.js';
import { AdminPanel } from './components/AdminPanel.js';
import { BookmarksView } from './components/BookmarksView.js';
import { PostDetailView } from './components/PostDetailView.js';
import { CreatePostModal } from './components/CreatePostModal.js';
import { CreateCommunityModal } from './components/CreateCommunityModal.js';
import { SettingsModal } from './components/SettingsModal.js';
import { PremiumModal } from './components/PremiumModal.js';
import { AuthModal } from './components/AuthModal.js';
import { Post } from './types.js';
import { Flame, Clock, Users, Sparkles, PlusCircle } from 'lucide-react';

const MainFeed: React.FC = () => {
  const { t } = useLanguage();
  const { activeFeedTab, setActiveFeedTab, refreshPostsSignal } = useApp();
  const { user } = useAuth();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts?feed=${activeFeedTab}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeFeedTab, refreshPostsSignal]);

  return (
    <div className="space-y-4">
      
      {/* Feed Tabs Bar */}
      <div className="flex items-center justify-between p-2 rounded-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div className="flex items-center gap-1">
          {[
            { id: 'trending', label: t('trending'), icon: Flame },
            { id: 'latest', label: t('latest'), icon: Clock },
            { id: 'following', label: t('following'), icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFeedTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeFeedTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Posts Stream */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="h-48 rounded-2xl bg-white/40 dark:bg-slate-900/40 animate-pulse border border-slate-200/50 dark:border-slate-800/50" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="p-12 text-center text-slate-400 bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
          No posts available in this feed.
        </div>
      ) : (
        posts.map(post => <PostCard key={post.id} post={post} onUpdate={fetchPosts} />)
      )}

    </div>
  );
};

const AppContent: React.FC = () => {
  const {
    currentView,
    selectedCommunitySlug,
    selectedUserId,
    selectedPostId,
    isCreatePostOpen,
    isCreateCommunityOpen,
    isSettingsOpen,
    isPremiumOpen
  } = useApp();

  const { isAuthModalOpen } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      
      {/* Sticky Header */}
      <Header onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)} />

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6 items-start">
          
          {/* Desktop Left Sidebar */}
          <div className="hidden lg:block shrink-0">
            <SidebarLeft />
          </div>

          {/* Mobile Drawer Navigation */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-40 lg:hidden flex">
              <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
              <div className="relative w-72 max-w-full bg-white dark:bg-slate-900 p-4 h-full overflow-y-auto shadow-2xl z-50">
                <SidebarLeft onCloseMobile={() => setMobileMenuOpen(false)} />
              </div>
            </div>
          )}

          {/* Center Dynamic Content Area */}
          <div className="flex-1 min-w-0">
            {currentView === 'feed' && <MainFeed />}
            {currentView === 'community' && selectedCommunitySlug && <CommunityDetail slug={selectedCommunitySlug} />}
            {currentView === 'profile' && selectedUserId && <UserProfile userId={selectedUserId} />}
            {currentView === 'messages' && <DirectMessages />}
            {currentView === 'explore' && <ExploreView />}
            {currentView === 'admin' && <AdminPanel />}
            {currentView === 'bookmarks' && <BookmarksView />}
            {currentView === 'post-detail' && selectedPostId && <PostDetailView postId={selectedPostId} />}
          </div>

          {/* Desktop Right Sidebar */}
          <SidebarRight />

        </div>
      </main>

      {/* Modals */}
      {isCreatePostOpen && <CreatePostModal />}
      {isCreateCommunityOpen && <CreateCommunityModal />}
      {isSettingsOpen && <SettingsModal />}
      {isPremiumOpen && <PremiumModal />}
      {isAuthModalOpen && <AuthModal />}

    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppProvider>
            <AppContent />
          </AppProvider>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
