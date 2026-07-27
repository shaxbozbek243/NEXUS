import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext.js';
import { useApp } from '../context/AppContext.js';
import { Community, MediaType } from '../types.js';
import {
  X,
  FileText,
  Image as ImageIcon,
  Video,
  BarChart2,
  Code,
  Link as LinkIcon,
  Plus,
  Trash2,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const CreatePostModal: React.FC = () => {
  const { t } = useLanguage();
  const { closeCreatePost, triggerRefreshPosts } = useApp();

  const [communities, setCommunities] = useState<Community[]>([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mediaType, setMediaType] = useState<MediaType>('text');

  // Media states
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('typescript');
  const [pollOptions, setPollOptions] = useState<string[]>(['Option 1', 'Option 2']);
  const [linkUrl, setLinkUrl] = useState('');

  // Toggles
  const [tagsInput, setTagsInput] = useState('');
  const [category, setCategory] = useState('Technology');
  const [isNSFW, setIsNSFW] = useState(false);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/communities')
      .then(res => res.json())
      .then(data => {
        if (data.communities) {
          setCommunities(data.communities);
          if (data.communities.length > 0) setSelectedCommunityId(data.communities[0].id);
        }
      })
      .catch(console.error);
  }, []);

  const handleAddImage = () => {
    if (imageUrlInput.trim()) {
      setImageUrls([...imageUrls, imageUrlInput.trim()]);
      setImageUrlInput('');
    }
  };

  const handleRemoveImage = (idx: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== idx));
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 6) {
      setPollOptions([...pollOptions, `Option ${pollOptions.length + 1}`]);
    }
  };

  const handleRemovePollOption = (idx: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== idx));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return alert('Please enter a title');

    setLoading(true);
    try {
      const tags = tagsInput
        .split(',')
        .map(s => s.trim().toLowerCase())
        .filter(Boolean);

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          communityId: selectedCommunityId,
          title,
          content,
          mediaType,
          mediaUrls: imageUrls,
          pollOptions: mediaType === 'poll' ? pollOptions : undefined,
          linkUrl: mediaType === 'link' ? linkUrl : undefined,
          codeSnippet: mediaType === 'code' ? codeSnippet : undefined,
          codeLanguage: mediaType === 'code' ? codeLanguage : undefined,
          tags,
          category,
          isNSFW,
          isSpoiler,
          isScheduled,
          scheduledAt
        })
      });

      if (res.ok) {
        triggerRefreshPosts();
        closeCreatePost();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            <span>{t('createPost')}</span>
          </h3>
          <button
            onClick={closeCreatePost}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1">
          
          {/* Community Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Select Community
            </label>
            <select
              value={selectedCommunityId}
              onChange={e => setSelectedCommunityId(e.target.value)}
              className="w-full p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {communities.map(c => (
                <option key={c.id} value={c.id}>
                  c/{c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>

          {/* Media Type Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {[
              { type: 'text', icon: FileText, label: t('mediaText') },
              { type: 'image', icon: ImageIcon, label: t('mediaImage') },
              { type: 'code', icon: Code, label: t('mediaCode') },
              { type: 'poll', icon: BarChart2, label: t('mediaPoll') },
              { type: 'link', icon: LinkIcon, label: t('mediaLink') }
            ].map(item => {
              const Icon = item.icon;
              return (
                <button
                  type="button"
                  key={item.type}
                  onClick={() => setMediaType(item.type as MediaType)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    mediaType === item.type
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={t('postTitlePlaceholder')}
              className="w-full p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>

          {/* Main Body Content */}
          <div>
            <textarea
              rows={4}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder={t('postContentPlaceholder')}
              className="w-full p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Dynamic Media Fields */}
          {mediaType === 'image' && (
            <div className="space-y-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <label className="block text-xs font-bold text-slate-400 uppercase">Image URLs</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrlInput}
                  onChange={e => setImageUrlInput(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 p-2 rounded-xl bg-white dark:bg-slate-900 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {imageUrls.map((url, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2 bg-white dark:bg-slate-900 rounded-xl">
                  <span className="truncate max-w-xs">{url}</span>
                  <button type="button" onClick={() => handleRemoveImage(i)} className="text-rose-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {mediaType === 'code' && (
            <div className="space-y-2 p-3 rounded-2xl bg-slate-950 text-slate-100 border border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-400 uppercase">Code Block</label>
                <select
                  value={codeLanguage}
                  onChange={e => setCodeLanguage(e.target.value)}
                  className="p-1 rounded bg-slate-900 text-xs text-slate-300 border border-slate-800"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="html">HTML/CSS</option>
                  <option value="sql">SQL</option>
                </select>
              </div>
              <textarea
                rows={5}
                value={codeSnippet}
                onChange={e => setCodeSnippet(e.target.value)}
                placeholder="// Paste or write code snippet here..."
                className="w-full p-3 font-mono text-xs bg-slate-900 text-emerald-400 rounded-xl outline-none"
              />
            </div>
          )}

          {mediaType === 'poll' && (
            <div className="space-y-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase">Poll Options</label>
                <button
                  type="button"
                  onClick={handleAddPollOption}
                  className="text-xs text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Option
                </button>
              </div>
              {pollOptions.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={e => {
                      const next = [...pollOptions];
                      next[i] = e.target.value;
                      setPollOptions(next);
                    }}
                    className="flex-1 p-2 rounded-xl bg-white dark:bg-slate-900 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                  {pollOptions.length > 2 && (
                    <button type="button" onClick={() => handleRemovePollOption(i)} className="text-rose-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {mediaType === 'link' && (
            <div>
              <input
                type="url"
                value={linkUrl}
                onChange={e => setLinkUrl(e.target.value)}
                placeholder="https://example.com/article"
                className="w-full p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
          )}

          {/* Tags & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Tags
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                placeholder={t('tagsPlaceholder')}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 outline-none"
              >
                <option value="Technology">Technology</option>
                <option value="Design">Design</option>
                <option value="Gaming">Gaming</option>
                <option value="Announcements">Announcements</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          {/* Toggles: NSFW, Spoiler, Schedule */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isNSFW}
                onChange={e => setIsNSFW(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>{t('isNSFW')}</span>
            </label>

            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isSpoiler}
                onChange={e => setIsSpoiler(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>{t('isSpoiler')}</span>
            </label>
          </div>

          {/* Footer buttons */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={closeCreatePost}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/25 hover:opacity-95 transition-all"
            >
              {loading ? 'Publishing...' : t('publishNow')}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
