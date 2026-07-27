import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { initialUsers, initialCommunities, initialPosts, initialComments, initialMessages, initialNotifications, initialAds, initialAnalytics } from './src/server/seedData.js';
import { User, Community, Post, Comment, ChatMessage, NotificationItem, ReportItem, AdUnit } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-Memory persistent datastore for the active server instance
let usersStore: User[] = [...initialUsers];
let communitiesStore: Community[] = [...initialCommunities];
let postsStore: Post[] = [...initialPosts];
let commentsStore: Comment[] = [...initialComments];
let messagesStore: ChatMessage[] = [...initialMessages];
let notificationsStore: NotificationItem[] = [...initialNotifications];
let reportsStore: ReportItem[] = [];
let adsStore: AdUnit[] = [...initialAds];
let activeUserId = 'u1'; // Default logged-in user (Alex Mercer)

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Middleware to attach current logged in user
  app.use((req, res, next) => {
    (req as any).currentUser = usersStore.find(u => u.id === activeUserId) || usersStore[0];
    next();
  });

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Auth endpoints
  app.get('/api/auth/me', (req, res) => {
    const user = (req as any).currentUser;
    res.json({ user });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    let user = usersStore.find(u => u.email === email);
    if (!user) {
      // Auto-create user for seamless experience
      const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '');
      user = {
        id: `u_${Date.now()}`,
        username,
        displayName: username.charAt(0).toUpperCase() + username.slice(1),
        email,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
        banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
        bio: 'Nexus Community Member',
        followersCount: 0,
        followingCount: 0,
        badges: ['🌱 Member'],
        isVerified: false,
        role: 'Member',
        isPremium: false,
        createdAt: new Date().toISOString(),
        postsCount: 0,
        likesReceived: 0,
        commentsCount: 0
      };
      usersStore.push(user);
    }
    activeUserId = user.id;
    res.json({ success: true, user });
  });

  app.post('/api/auth/register', (req, res) => {
    const { username, displayName, email } = req.body;
    const existing = usersStore.find(u => u.email === email || u.username === username);
    if (existing) {
      activeUserId = existing.id;
      return res.json({ success: true, user: existing });
    }
    const newUser: User = {
      id: `u_${Date.now()}`,
      username: username || email.split('@')[0],
      displayName: displayName || username,
      email,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
      banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      bio: 'Excited to be part of Nexus Forum!',
      followersCount: 0,
      followingCount: 0,
      badges: ['🌱 Member'],
      isVerified: false,
      role: 'Member',
      isPremium: false,
      createdAt: new Date().toISOString(),
      postsCount: 0,
      likesReceived: 0,
      commentsCount: 0
    };
    usersStore.push(newUser);
    activeUserId = newUser.id;
    res.json({ success: true, user: newUser });
  });

  app.post('/api/auth/google', (req, res) => {
    const googleUser = usersStore[0]; // Alex Mercer
    activeUserId = googleUser.id;
    res.json({ success: true, user: googleUser });
  });

  app.put('/api/auth/profile', (req, res) => {
    const currentUser = (req as any).currentUser;
    const idx = usersStore.findIndex(u => u.id === currentUser.id);
    if (idx !== -1) {
      usersStore[idx] = { ...usersStore[idx], ...req.body };
      res.json({ success: true, user: usersStore[idx] });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    activeUserId = usersStore[0].id;
    res.json({ success: true });
  });

  // Posts endpoints
  app.get('/api/posts', (req, res) => {
    const { feed, communitySlug, search, tag, category } = req.query;
    let list = [...postsStore];

    if (communitySlug) {
      list = list.filter(p => p.communitySlug === communitySlug);
    }
    if (tag) {
      list = list.filter(p => p.tags.includes(String(tag).toLowerCase()));
    }
    if (category) {
      list = list.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q) || p.tags.some(t => t.includes(q)));
    }

    if (feed === 'trending') {
      list.sort((a, b) => (b.likesCount + b.commentsCount * 2) - (a.likesCount + a.commentsCount * 2));
    } else if (feed === 'latest') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      // Default: Pinned first, then creation date
      list.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json({ posts: list });
  });

  app.post('/api/posts', (req, res) => {
    const currentUser = (req as any).currentUser;
    const { title, content, mediaType, mediaUrls, pollOptions, linkUrl, codeSnippet, codeLanguage, tags, category, communityId, isNSFW, isSpoiler } = req.body;

    const community = communitiesStore.find(c => c.id === communityId || c.slug === communityId);

    const newPost: Post = {
      id: `p_${Date.now()}`,
      authorId: currentUser.id,
      author: {
        id: currentUser.id,
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar,
        isVerified: currentUser.isVerified,
        role: currentUser.role,
        isPremium: currentUser.isPremium
      },
      communityId: community?.id,
      communityName: community?.name,
      communitySlug: community?.slug,
      communityLogo: community?.logo,
      title,
      content,
      mediaType: mediaType || 'text',
      mediaUrls: mediaUrls || [],
      pollOptions: pollOptions?.map((o: any, idx: number) => ({ id: `opt_${idx}`, text: o.text || o, votes: 0, votedUserIds: [] })),
      linkUrl,
      codeSnippet,
      codeLanguage,
      tags: tags || [],
      category: category || 'General',
      isPinned: false,
      isLocked: false,
      isNSFW: !!isNSFW,
      isSpoiler: !!isSpoiler,
      likesCount: 0,
      commentsCount: 0,
      viewsCount: 1,
      isBookmarked: false,
      createdAt: new Date().toISOString()
    };

    postsStore.unshift(newPost);
    currentUser.postsCount += 1;
    res.json({ success: true, post: newPost });
  });

  app.get('/api/posts/:id', (req, res) => {
    const post = postsStore.find(p => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.viewsCount += 1;
    res.json({ post });
  });

  app.post('/api/posts/:id/react', (req, res) => {
    const post = postsStore.find(p => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const { reaction } = req.body;

    if (post.userReaction === reaction) {
      post.userReaction = undefined;
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      if (!post.userReaction) post.likesCount += 1;
      post.userReaction = reaction;
    }
    res.json({ success: true, likesCount: post.likesCount, userReaction: post.userReaction });
  });

  app.post('/api/posts/:id/vote-poll', (req, res) => {
    const currentUser = (req as any).currentUser;
    const post = postsStore.find(p => p.id === req.params.id);
    if (!post || !post.pollOptions) return res.status(404).json({ error: 'Poll not found' });
    const { optionId } = req.body;

    post.pollOptions.forEach(opt => {
      if (opt.votedUserIds.includes(currentUser.id)) {
        opt.votedUserIds = opt.votedUserIds.filter(id => id !== currentUser.id);
        opt.votes = Math.max(0, opt.votes - 1);
      }
      if (opt.id === optionId) {
        opt.votedUserIds.push(currentUser.id);
        opt.votes += 1;
      }
    });

    res.json({ success: true, pollOptions: post.pollOptions });
  });

  app.post('/api/posts/:id/bookmark', (req, res) => {
    const post = postsStore.find(p => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.isBookmarked = !post.isBookmarked;
    res.json({ success: true, isBookmarked: post.isBookmarked });
  });

  app.delete('/api/posts/:id', (req, res) => {
    postsStore = postsStore.filter(p => p.id !== req.params.id);
    res.json({ success: true });
  });

  // Comments endpoints
  app.get('/api/posts/:id/comments', (req, res) => {
    const comments = commentsStore.filter(c => c.postId === req.params.id);
    res.json({ comments });
  });

  app.post('/api/posts/:id/comments', (req, res) => {
    const currentUser = (req as any).currentUser;
    const post = postsStore.find(p => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const { content, parentId, mediaUrl, gifUrl } = req.body;
    const newComment: Comment = {
      id: `cm_${Date.now()}`,
      postId: post.id,
      authorId: currentUser.id,
      author: {
        id: currentUser.id,
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar,
        isVerified: currentUser.isVerified,
        role: currentUser.role
      },
      parentId: parentId || null,
      content,
      mediaUrl,
      gifUrl,
      likesCount: 0,
      repliesCount: 0,
      createdAt: new Date().toISOString()
    };

    commentsStore.push(newComment);
    post.commentsCount += 1;
    currentUser.commentsCount += 1;

    // Send notification to post author if different
    if (post.authorId !== currentUser.id) {
      notificationsStore.unshift({
        id: `n_${Date.now()}`,
        userId: post.authorId,
        type: 'comment',
        title: 'New comment on your post',
        message: `${currentUser.displayName} commented on "${post.title}"`,
        link: post.id,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    res.json({ success: true, comment: newComment });
  });

  // Communities
  app.get('/api/communities', (req, res) => {
    res.json({ communities: communitiesStore });
  });

  app.get('/api/communities/:slug', (req, res) => {
    const c = communitiesStore.find(item => item.slug === req.params.slug || item.id === req.params.slug);
    if (!c) return res.status(404).json({ error: 'Community not found' });
    res.json({ community: c });
  });

  app.post('/api/communities', (req, res) => {
    const currentUser = (req as any).currentUser;
    const { name, description, category, rules, tags, logo, banner, isPrivate } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');

    const newComm: Community = {
      id: `c_${Date.now()}`,
      name,
      slug,
      logo: logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      banner: banner || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
      description,
      rules: rules || ['Be respectful.', 'Follow site-wide guidelines.'],
      tags: tags || [],
      category: category || 'General',
      isPrivate: !!isPrivate,
      isInviteOnly: false,
      membersCount: 1,
      moderators: [{ id: currentUser.id, username: currentUser.username, displayName: currentUser.displayName, avatar: currentUser.avatar }],
      ownerId: currentUser.id,
      pinnedPostIds: [],
      events: [],
      announcements: [],
      wiki: `# Welcome to ${name}`,
      filesCount: 0,
      galleryCount: 0,
      createdAt: new Date().toISOString(),
      isJoined: true
    };

    communitiesStore.unshift(newComm);
    res.json({ success: true, community: newComm });
  });

  app.post('/api/communities/:slug/join', (req, res) => {
    const c = communitiesStore.find(item => item.slug === req.params.slug || item.id === req.params.slug);
    if (!c) return res.status(404).json({ error: 'Community not found' });
    c.isJoined = !c.isJoined;
    c.membersCount += c.isJoined ? 1 : -1;
    res.json({ success: true, isJoined: c.isJoined, membersCount: c.membersCount });
  });

  // Direct Messages & Chat
  app.get('/api/messages', (req, res) => {
    const currentUser = (req as any).currentUser;
    const { withUser, communityId } = req.query;

    let msgs = [...messagesStore];
    if (communityId) {
      msgs = msgs.filter(m => m.communityId === String(communityId));
    } else if (withUser) {
      msgs = msgs.filter(m => (m.senderId === currentUser.id && m.receiverId === withUser) || (m.senderId === withUser && m.receiverId === currentUser.id));
    }
    res.json({ messages: msgs });
  });

  app.post('/api/messages', (req, res) => {
    const currentUser = (req as any).currentUser;
    const { receiverId, communityId, content, mediaUrl, mediaType } = req.body;

    const newMsg: ChatMessage = {
      id: `m_${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.displayName,
      senderAvatar: currentUser.avatar,
      receiverId,
      communityId,
      content,
      mediaUrl,
      mediaType: mediaType || 'text',
      createdAt: new Date().toISOString(),
      isRead: false
    };

    messagesStore.push(newMsg);
    res.json({ success: true, message: newMsg });
  });

  // Notifications
  app.get('/api/notifications', (req, res) => {
    const currentUser = (req as any).currentUser;
    const userNotifs = notificationsStore.filter(n => n.userId === currentUser.id);
    res.json({ notifications: userNotifs });
  });

  app.put('/api/notifications/read-all', (req, res) => {
    const currentUser = (req as any).currentUser;
    notificationsStore.forEach(n => {
      if (n.userId === currentUser.id) n.isRead = true;
    });
    res.json({ success: true });
  });

  // Reports & Admin
  app.post('/api/reports', (req, res) => {
    const currentUser = (req as any).currentUser;
    const { targetType, targetId, targetTitle, reason, details } = req.body;

    const report: ReportItem = {
      id: `rep_${Date.now()}`,
      reporterId: currentUser.id,
      reporterName: currentUser.displayName,
      targetType,
      targetId,
      targetTitle: targetTitle || 'Item',
      reason,
      details,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    reportsStore.unshift(report);
    res.json({ success: true, report });
  });

  app.get('/api/admin/reports', (req, res) => {
    res.json({ reports: reportsStore });
  });

  app.post('/api/admin/reports/:id/action', (req, res) => {
    const report = reportsStore.find(r => r.id === req.params.id);
    if (report) {
      report.status = req.body.status || 'resolved';
    }
    res.json({ success: true });
  });

  app.get('/api/admin/stats', (req, res) => {
    res.json({
      analytics: {
        ...initialAnalytics,
        dailyActiveUsers: usersStore.length * 420 + 1200,
        totalUsers: usersStore.length,
        totalPosts: postsStore.length,
        totalCommunities: communitiesStore.length,
        pendingReportsCount: reportsStore.filter(r => r.status === 'pending').length
      },
      users: usersStore,
      communities: communitiesStore,
      ads: adsStore
    });
  });

  app.get('/api/ads', (req, res) => {
    res.json({ ads: adsStore.filter(a => a.active) });
  });

  app.post('/api/users/:id/follow', (req, res) => {
    const targetUser = usersStore.find(u => u.id === req.params.id);
    const currentUser = (req as any).currentUser;
    if (!targetUser) return res.status(404).json({ error: 'User not found' });

    targetUser.followersCount += 1;
    currentUser.followingCount += 1;
    res.json({ success: true, isFollowing: true, followersCount: targetUser.followersCount });
  });

  // Search API
  app.get('/api/search', (req, res) => {
    const q = String(req.query.q || '').toLowerCase();
    if (!q) return res.json({ posts: [], users: [], communities: [] });

    const matchedPosts = postsStore.filter(p => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
    const matchedUsers = usersStore.filter(u => u.username.toLowerCase().includes(q) || u.displayName.toLowerCase().includes(q));
    const matchedCommunities = communitiesStore.filter(c => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));

    res.json({ posts: matchedPosts, users: matchedUsers, communities: matchedCommunities });
  });

  // --- VITE MIDDLEWARE (Dev Mode) / STATIC (Production) ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Nexus Forum Server running on http://localhost:${PORT}`);
  });
}

startServer();
