import React, { useState, useEffect } from 'react';
import { Post } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { PostCard } from './PostCard.js';
import { Bookmark, Folder } from 'lucide-react';

export const BookmarksView: React.FC = () => {
  const { t } = useLanguage();
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Post[]>([]);

  useEffect(() => {
    fetch('/api/posts')
      .then(r => r.json())
      .then(data => {
        if (data.posts) {
          setBookmarkedPosts(data.posts.filter((p: Post) => p.isBookmarked));
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-900 via-orange-900 to-slate-900 text-white shadow-xl flex items-center justify-between border border-amber-500/30">
        <div>
          <div className="flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl font-black">{t('bookmarks')}</h1>
          </div>
          <p className="text-xs text-slate-300 mt-1">Your saved posts, code snippets, and community guides.</p>
        </div>
      </div>

      <div className="space-y-4">
        {bookmarkedPosts.length === 0 ? (
          <div className="p-12 text-center text-slate-400 bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
            No saved posts yet. Click the bookmark icon on any post to save it here!
          </div>
        ) : (
          bookmarkedPosts.map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};
