import React, { useState, useEffect } from 'react';
import { Post } from '../types.js';
import { PostCard } from './PostCard.js';
import { CommentsThread } from './CommentsThread.js';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext.js';

export const PostDetailView: React.FC<{ postId: string }> = ({ postId }) => {
  const { setCurrentView } = useApp();
  const [post, setPost] = useState<Post | null>(null);

  const fetchPost = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}`);
      if (res.ok) {
        const data = await res.json();
        setPost(data.post);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [postId]);

  if (!post) return <div className="p-12 text-center text-slate-400">Loading post details...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <button
        onClick={() => setCurrentView('feed')}
        className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 p-2 rounded-xl bg-white/60 dark:bg-slate-900/60 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Feed</span>
      </button>

      <PostCard post={post} onUpdate={fetchPost} />

      <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <CommentsThread postId={post.id} onCommentAdded={fetchPost} />
      </div>
    </div>
  );
};
