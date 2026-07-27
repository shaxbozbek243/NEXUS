import React, { useState, useEffect } from 'react';
import { Comment } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import {
  MessageSquare,
  Heart,
  CornerDownRight,
  Send,
  Trash2,
  Flag,
  Image as ImageIcon,
  Smile
} from 'lucide-react';

export const CommentsThread: React.FC<{ postId: string; onCommentAdded?: () => void }> = ({ postId, onCommentAdded }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'top'>('newest');

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handlePostComment = async (parentId?: string | null, text?: string) => {
    const content = text || newCommentText;
    if (!content.trim()) return;

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          parentId,
          mediaUrl: mediaUrlInput || undefined
        })
      });

      if (res.ok) {
        setNewCommentText('');
        setReplyToId(null);
        setReplyText('');
        setMediaUrlInput('');
        setShowMediaInput(false);
        fetchComments();
        if (onCommentAdded) onCommentAdded();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const topLevelComments = comments
    .filter(c => !c.parentId)
    .sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === 'top') return b.likesCount - a.likesCount;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const getReplies = (parentId: string) =>
    comments.filter(c => c.parentId === parentId).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return (
    <div className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
      
      {/* Header & Sort dropdown */}
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-500" />
          <span>Discussion ({comments.length})</span>
        </h3>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 rounded-xl p-2 border border-slate-200 dark:border-slate-700 outline-none"
        >
          <option value="newest">{t('sortNewest')}</option>
          <option value="oldest">{t('sortOldest')}</option>
          <option value="top">{t('sortTop')}</option>
        </select>
      </div>

      {/* Main Comment Input */}
      {user ? (
        <div className="flex gap-3 items-start bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
          <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
          <div className="flex-1 space-y-2">
            <textarea
              rows={2}
              value={newCommentText}
              onChange={e => setNewCommentText(e.target.value)}
              placeholder={t('leaveComment')}
              className="w-full bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none resize-none"
            />

            {showMediaInput && (
              <input
                type="text"
                value={mediaUrlInput}
                onChange={e => setMediaUrlInput(e.target.value)}
                placeholder="Image/GIF URL..."
                className="w-full p-2 text-xs bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700"
              />
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setShowMediaInput(!showMediaInput)}
                className="p-1.5 text-slate-400 hover:text-indigo-500 transition-colors"
                title="Add Image"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handlePostComment(null)}
                className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 hover:bg-indigo-700 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 text-center text-xs text-slate-400 bg-slate-100 dark:bg-slate-800/40 rounded-2xl">
          Please sign in to join the discussion.
        </div>
      )}

      {/* Comment List */}
      <div className="space-y-4">
        {topLevelComments.map(comment => (
          <div key={comment.id} className="space-y-3">
            
            {/* Top Level Item */}
            <div className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={comment.author.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{comment.author.displayName}</span>
                  <span className="text-[10px] text-slate-400">@{comment.author.username}</span>
                  <span className="text-[10px] text-slate-400">• {new Date(comment.createdAt).toLocaleTimeString()}</span>
                </div>
              </div>

              <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed pl-9">
                {comment.content}
              </p>

              {comment.mediaUrl && (
                <div className="pl-9">
                  <img src={comment.mediaUrl} alt="" className="max-h-48 rounded-xl object-cover" />
                </div>
              )}

              <div className="pl-9 flex items-center gap-4 text-[11px] font-semibold text-slate-400 pt-1">
                <button
                  onClick={() => setReplyToId(replyToId === comment.id ? null : comment.id)}
                  className="hover:text-indigo-500 flex items-center gap-1"
                >
                  <CornerDownRight className="w-3.5 h-3.5" />
                  <span>{t('reply')}</span>
                </button>
              </div>
            </div>

            {/* Inline Reply Input */}
            {replyToId === comment.id && (
              <div className="ml-8 flex gap-2 items-center">
                <input
                  type="text"
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder={`Reply to @${comment.author.username}...`}
                  className="flex-1 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
                />
                <button
                  onClick={() => handlePostComment(comment.id, replyText)}
                  className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                >
                  Send
                </button>
              </div>
            )}

            {/* Nested Replies */}
            {getReplies(comment.id).length > 0 && (
              <div className="ml-6 sm:ml-8 pl-3 border-l-2 border-indigo-500/30 space-y-2">
                {getReplies(comment.id).map(reply => (
                  <div key={reply.id} className="p-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-800/20 text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <img src={reply.author.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                      <span className="font-bold text-slate-900 dark:text-slate-100">{reply.author.displayName}</span>
                      <span className="text-[10px] text-slate-400">@{reply.author.username}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 pl-8">{reply.content}</p>
                  </div>
                ))}
              </div>
            )}

          </div>
        ))}
      </div>

    </div>
  );
};
