import React, { useState } from 'react';
import { Post } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useApp } from '../context/AppContext.js';
import { useAuth } from '../context/AuthContext.js';
import {
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  MoreVertical,
  Pin,
  Lock,
  Flag,
  Trash2,
  Copy,
  Check,
  Eye,
  ExternalLink,
  Code,
  Sparkles,
  ShieldCheck,
  BarChart2,
  AlertTriangle
} from 'lucide-react';

export const PostCard: React.FC<{ post: Post; onUpdate?: () => void }> = ({ post, onUpdate }) => {
  const { t } = useLanguage();
  const { openUserProfile, openCommunity, openPostDetail, triggerRefreshPosts } = useApp();
  const { user: currentUser } = useAuth();

  const [postData, setPostData] = useState<Post>(post);
  const [showReactionsMenu, setShowReactionsMenu] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showNSFW, setShowNSFW] = useState(!post.isNSFW);
  const [showSpoiler, setShowSpoiler] = useState(!post.isSpoiler);

  const reactionsList = [
    { name: 'like', icon: '👍', label: t('like') },
    { name: 'love', icon: '❤️', label: t('love') },
    { name: 'laugh', icon: '😂', label: t('laugh') },
    { name: 'wow', icon: '😮', label: t('wow') },
    { name: 'sad', icon: '😢', label: t('sad') },
    { name: 'angry', icon: '😡', label: t('angry') }
  ];

  const handleReaction = async (reaction: string) => {
    try {
      const res = await fetch(`/api/posts/${postData.id}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reaction })
      });
      if (res.ok) {
        const data = await res.json();
        setPostData(prev => ({ ...prev, likesCount: data.likesCount, userReaction: data.userReaction }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setShowReactionsMenu(false);
    }
  };

  const handleVotePoll = async (optionId: string) => {
    try {
      const res = await fetch(`/api/posts/${postData.id}/vote-poll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId })
      });
      if (res.ok) {
        const data = await res.json();
        setPostData(prev => ({ ...prev, pollOptions: data.pollOptions }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookmarkToggle = async () => {
    try {
      const res = await fetch(`/api/posts/${postData.id}/bookmark`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setPostData(prev => ({ ...prev, isBookmarked: data.isBookmarked }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      const res = await fetch(`/api/posts/${postData.id}`, { method: 'DELETE' });
      if (res.ok) {
        triggerRefreshPosts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReportPost = async () => {
    const reason = prompt('Reason for reporting this post? (e.g. Spam, Harassment)');
    if (!reason) return;
    try {
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'post',
          targetId: postData.id,
          targetTitle: postData.title,
          reason: 'spam',
          details: reason
        })
      });
      alert(t('reportSuccess'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyCode = () => {
    if (postData.codeSnippet) {
      navigator.clipboard.writeText(postData.codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const totalPollVotes = postData.pollOptions?.reduce((sum, o) => sum + o.votes, 0) || 0;

  return (
    <article className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all space-y-4 relative">
      
      {/* Top Header: Author info + Community + Mod Menu */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={postData.author.avatar}
            alt=""
            onClick={() => openUserProfile(postData.author.id)}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20 cursor-pointer hover:scale-105 transition-transform shrink-0"
          />
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                onClick={() => openUserProfile(postData.author.id)}
                className="font-bold text-sm text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
              >
                {postData.author.displayName}
              </span>
              {postData.author.isVerified && (
                <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" title={t('verifiedUser')} />
              )}
              {postData.author.isPremium && (
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              )}
              <span className="text-xs text-slate-400">@{postData.author.username}</span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {postData.communitySlug && (
                <span
                  onClick={() => openCommunity(postData.communitySlug!)}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex items-center gap-1"
                >
                  c/{postData.communityName}
                </span>
              )}
              <span>•</span>
              <span>{new Date(postData.createdAt).toLocaleDateString()}</span>
              {postData.isPinned && (
                <span className="flex items-center gap-1 font-bold text-amber-500 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded-md text-[10px]">
                  <Pin className="w-3 h-3" /> Pinned
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Options Menu Button */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-20 p-1 text-xs font-medium space-y-1">
              <button
                onClick={handleShare}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedShare ? 'Link Copied!' : t('share')}</span>
              </button>

              <button
                onClick={handleReportPost}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{t('reportContent')}</span>
              </button>

              {currentUser && (currentUser.id === postData.authorId || ['Administrator', 'Super Administrator'].includes(currentUser.role)) && (
                <button
                  onClick={handleDeletePost}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('delete')}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Title & Content */}
      <div className="space-y-2">
        <h2
          onClick={() => openPostDetail(postData.id)}
          className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer leading-snug"
        >
          {postData.title}
        </h2>

        {/* NSFW / Spoiler Warning Overlays */}
        {postData.isNSFW && !showNSFW && (
          <div
            onClick={() => setShowNSFW(true)}
            className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-between cursor-pointer hover:bg-rose-500/20 transition-colors"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> {t('nsfwWarning')}
            </span>
            <Eye className="w-4 h-4" />
          </div>
        )}

        {postData.isSpoiler && !showSpoiler && (
          <div
            onClick={() => setShowSpoiler(true)}
            className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-center justify-between cursor-pointer hover:bg-amber-500/20 transition-colors"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> {t('spoilerWarning')}
            </span>
            <Eye className="w-4 h-4" />
          </div>
        )}

        {showNSFW && showSpoiler && (
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {postData.content}
          </p>
        )}
      </div>

      {/* Media Rendering */}
      {showNSFW && showSpoiler && (
        <div className="space-y-3">
          
          {/* Image Gallery */}
          {postData.mediaUrls && postData.mediaUrls.length > 0 && (
            <div className={`grid gap-2 rounded-2xl overflow-hidden ${postData.mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {postData.mediaUrls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt=""
                  className="w-full h-auto max-h-[450px] object-cover rounded-xl hover:scale-[1.01] transition-transform"
                />
              ))}
            </div>
          )}

          {/* Code Block */}
          {postData.codeSnippet && (
            <div className="rounded-2xl overflow-hidden bg-slate-950 text-slate-200 border border-slate-800 text-xs font-mono">
              <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-slate-400 text-[11px]">
                <span className="flex items-center gap-1.5 uppercase font-bold text-indigo-400">
                  <Code className="w-3.5 h-3.5" /> {postData.codeLanguage || 'code'}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-emerald-400 font-mono leading-relaxed">
                <code>{postData.codeSnippet}</code>
              </pre>
            </div>
          )}

          {/* Poll Renderer */}
          {postData.pollOptions && postData.pollOptions.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <BarChart2 className="w-4 h-4 text-indigo-500" /> Community Poll ({totalPollVotes} votes)
              </div>

              <div className="space-y-2">
                {postData.pollOptions.map(opt => {
                  const pct = totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
                  const isVoted = currentUser && opt.votedUserIds.includes(currentUser.id);

                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleVotePoll(opt.id)}
                      className={`w-full relative overflow-hidden rounded-xl p-3 text-left transition-all border ${
                        isVoted
                          ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/50 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      {/* Background Progress Fill */}
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-indigo-500/15 dark:bg-indigo-500/25 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="relative flex items-center justify-between text-xs text-slate-900 dark:text-slate-100">
                        <span className="flex items-center gap-2">
                          {isVoted && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                          {opt.text}
                        </span>
                        <span className="font-bold text-slate-500">{pct}% ({opt.votes})</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Link Embed Card */}
          {postData.linkUrl && (
            <a
              href={postData.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-colors text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <span className="truncate pr-2">{postData.linkUrl}</span>
              <ExternalLink className="w-4 h-4 text-indigo-500 shrink-0" />
            </a>
          )}
        </div>
      )}

      {/* Tags */}
      {postData.tags && postData.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {postData.tags.map(t => (
            <span
              key={t}
              className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 px-2.5 py-0.5 rounded-full cursor-pointer transition-colors"
            >
              #{t}
            </span>
          ))}
        </div>
      )}

      {/* Action Toolbar: Reactions, Comments, Share, Bookmark */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold text-slate-500 dark:text-slate-400">
        
        {/* Reactions Button + Popover */}
        <div className="relative">
          <button
            onClick={() => setShowReactionsMenu(!showReactionsMenu)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              postData.userReaction
                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 font-bold'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <Heart className={`w-4 h-4 ${postData.userReaction ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{postData.likesCount}</span>
          </button>

          {/* Reaction Emoji Picker */}
          {showReactionsMenu && (
            <div className="absolute left-0 bottom-full mb-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-2xl p-1.5 flex items-center gap-1 z-30 animate-in fade-in duration-200">
              {reactionsList.map(r => (
                <button
                  key={r.name}
                  onClick={() => handleReaction(r.name)}
                  className="p-1.5 hover:scale-125 transition-transform text-lg"
                  title={r.label}
                >
                  {r.icon}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Comment Count */}
        <button
          onClick={() => openPostDetail(postData.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{postData.commentsCount} {t('comment')}</span>
        </button>

        {/* Bookmark */}
        <button
          onClick={handleBookmarkToggle}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors ${
            postData.isBookmarked ? 'text-amber-500 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${postData.isBookmarked ? 'fill-amber-500' : ''}`} />
        </button>

        {/* Views Count */}
        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <Eye className="w-3.5 h-3.5" />
          <span>{postData.viewsCount}</span>
        </div>

      </div>

    </article>
  );
};
