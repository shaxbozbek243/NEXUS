import { User, Community, Post, Comment, ChatMessage, NotificationItem, AdUnit, SiteAnalytics } from '../types.js';

export const initialUsers: User[] = [
  {
    id: 'u1',
    username: 'alex_dev',
    displayName: 'Alex Mercer',
    email: 'alex@nexus.io',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    bio: 'Full-stack Architect & Open Source enthusiast. Building Nexus Forum.',
    location: 'San Francisco, CA',
    website: 'https://github.com',
    socialLinks: { twitter: 'alex_dev', github: 'alexmercer' },
    followersCount: 1420,
    followingCount: 380,
    badges: ['🚀 Founder', '⚡ Core Contributor', '🏆 Top 1%'],
    isVerified: true,
    role: 'Super Administrator',
    isPremium: true,
    createdAt: '2025-01-10T10:00:00Z',
    postsCount: 42,
    likesReceived: 3890,
    commentsCount: 156
  },
  {
    id: 'u2',
    username: 'sarah_design',
    displayName: 'Sarah Connor',
    email: 'sarah@nexus.io',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=80',
    bio: 'Product Designer & Glassmorphism lover. Crafting dark UI systems.',
    location: 'Berlin, Germany',
    website: 'https://dribbble.com',
    followersCount: 980,
    followingCount: 210,
    badges: ['🎨 UI Master', ' Verified Creator'],
    isVerified: true,
    role: 'Administrator',
    isPremium: true,
    createdAt: '2025-01-15T12:00:00Z',
    postsCount: 28,
    likesReceived: 2140,
    commentsCount: 98
  },
  {
    id: 'u3',
    username: 'ai_explorer',
    displayName: 'Dr. Elena Rostova',
    email: 'elena@ai.org',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=80',
    bio: 'AI Research Scientist studying LLMs, multi-agent systems, and generative code.',
    location: 'London, UK',
    followersCount: 2450,
    followingCount: 120,
    badges: ['🤖 AI Fellow', '🎓 PhD Research'],
    isVerified: true,
    role: 'Moderator',
    isPremium: false,
    createdAt: '2025-02-01T08:30:00Z',
    postsCount: 65,
    likesReceived: 5600,
    commentsCount: 310
  }
];

export const initialCommunities: Community[] = [
  {
    id: 'c1',
    name: 'Tech & AI Innovators',
    slug: 'tech-ai',
    logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
    description: 'The premier community for discussing Artificial Intelligence, Web Development, Cloud Infrastructure, and cutting-edge tech.',
    rules: [
      'Be respectful and constructive.',
      'No spam or self-promotional floods without context.',
      'Mark spoilers or NSFW content appropriately.',
      'Include runnable code blocks for code discussions.'
    ],
    tags: ['ai', 'tech', 'react', 'typescript', 'python'],
    category: 'Technology',
    isPrivate: false,
    isInviteOnly: false,
    membersCount: 12480,
    moderators: [
      { id: 'u1', username: 'alex_dev', displayName: 'Alex Mercer', avatar: initialUsers[0].avatar },
      { id: 'u3', username: 'ai_explorer', displayName: 'Dr. Elena Rostova', avatar: initialUsers[2].avatar }
    ],
    ownerId: 'u1',
    pinnedPostIds: ['p1'],
    events: [
      {
        id: 'e1',
        title: 'Live Workshop: Building Realtime Apps with Node & React 19',
        description: 'Join Alex Mercer for a live code walkthrough on streaming APIs and state management.',
        date: '2026-08-05T18:00:00Z',
        location: 'Community Voice Channel',
        attendeesCount: 340
      }
    ],
    announcements: [
      {
        id: 'a1',
        title: 'Welcome to Tech & AI Innovators on Nexus Forum!',
        content: 'Feel free to introduce yourself, share projects, or ask questions.',
        authorName: 'Alex Mercer',
        createdAt: '2026-07-20T10:00:00Z'
      }
    ],
    wiki: '# Tech & AI Innovators Wiki\nWelcome to our community documentation! Here you will find guidelines on formatting markdown, posting code blocks, and participating in weekly hackathons.',
    filesCount: 42,
    galleryCount: 128,
    createdAt: '2025-01-10T10:00:00Z',
    isJoined: true
  },
  {
    id: 'c2',
    name: 'UI/UX Design Studio',
    slug: 'design-studio',
    logo: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1200&auto=format&fit=crop&q=80',
    description: 'A creative sanctuary for UI/UX designers, motion graphic artists, and design system creators.',
    rules: [
      'Constructive feedback only.',
      'Credit original authors when sharing design inspiration.',
      'High quality screenshots or Figma embeds encouraged.'
    ],
    tags: ['design', 'figma', 'glassmorphism', 'tailwind', 'animation'],
    category: 'Design',
    isPrivate: false,
    isInviteOnly: false,
    membersCount: 8920,
    moderators: [
      { id: 'u2', username: 'sarah_design', displayName: 'Sarah Connor', avatar: initialUsers[1].avatar }
    ],
    ownerId: 'u2',
    pinnedPostIds: ['p2'],
    events: [],
    announcements: [],
    wiki: '# Design Guidelines\nOur community focuses on clean dark & light themes, high contrast accessibility, and responsive typography.',
    filesCount: 85,
    galleryCount: 310,
    createdAt: '2025-01-15T12:00:00Z',
    isJoined: true
  },
  {
    id: 'c3',
    name: 'Gaming Hub & Esports',
    slug: 'gaming-hub',
    logo: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80',
    description: 'Share game clips, discuss patch notes, organize multiplayer squads, and follow esports tournaments.',
    rules: ['No toxicity or griefing.', 'No pirated game links.'],
    tags: ['gaming', 'esports', 'steam', 'playstation', 'pc gaming'],
    category: 'Gaming',
    isPrivate: false,
    isInviteOnly: false,
    membersCount: 15400,
    moderators: [],
    ownerId: 'u1',
    pinnedPostIds: [],
    events: [],
    announcements: [],
    wiki: 'Game on!',
    filesCount: 120,
    galleryCount: 520,
    createdAt: '2025-02-01T00:00:00Z',
    isJoined: false
  }
];

export const initialPosts: Post[] = [
  {
    id: 'p1',
    authorId: 'u1',
    author: {
      id: 'u1',
      username: 'alex_dev',
      displayName: 'Alex Mercer',
      avatar: initialUsers[0].avatar,
      isVerified: true,
      role: 'Super Administrator',
      isPremium: true
    },
    communityId: 'c1',
    communityName: 'Tech & AI Innovators',
    communitySlug: 'tech-ai',
    communityLogo: initialCommunities[0].logo,
    title: 'Introducing Nexus Forum: The Ultimate Modern Community Architecture 🚀',
    content: `We are thrilled to launch **Nexus Forum**! 

Nexus combines the best aspects of Reddit discussions, Discord real-time communities, Facebook groups, and Twitter feeds into a single unified experience.

### Key Highlights:
- **Glassmorphism & Adaptive Dark Mode**: High contrast, elegant spacing, and smooth Framer Motion transitions.
- **Multi-Media Post Engine**: Text, Code blocks with syntax highlights, Polls, Video embeds, GIFs, and Image galleries.
- **Real-time Chat & Nested Discussions**: Deep threaded comments with media replies and instant messaging.
- **Internationalization (i18n)**: Seamless English, Uzbek, and Russian language auto-switching.

Check out the interactive features below and let us know your feedback!`,
    mediaType: 'code',
    mediaUrls: [
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80'
    ],
    codeSnippet: `// Express & React 19 Unified Realtime Engine
import { GoogleGenAI } from "@google/genai";

export async function processAiCommunityInsight(prompt: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt
  });
  return response.text;
}`,
    codeLanguage: 'typescript',
    tags: ['nexus', 'react', 'express', 'fullstack', 'launch'],
    category: 'Announcements',
    isPinned: true,
    isLocked: false,
    isNSFW: false,
    isSpoiler: false,
    likesCount: 248,
    commentsCount: 18,
    viewsCount: 3420,
    userReaction: 'love',
    isBookmarked: true,
    createdAt: '2026-07-27T08:00:00Z'
  },
  {
    id: 'p2',
    authorId: 'u2',
    author: {
      id: 'u2',
      username: 'sarah_design',
      displayName: 'Sarah Connor',
      avatar: initialUsers[1].avatar,
      isVerified: true,
      role: 'Administrator',
      isPremium: true
    },
    communityId: 'c2',
    communityName: 'UI/UX Design Studio',
    communitySlug: 'design-studio',
    communityLogo: initialCommunities[1].logo,
    title: 'Poll: Which Design Aesthetic do you prefer for 2026 Dashboards?',
    content: 'We are updating the UI design language for Nexus. Vote below or share your thoughts on glassmorphism vs brutalism!',
    mediaType: 'poll',
    mediaUrls: [],
    pollOptions: [
      { id: 'opt1', text: 'Dark Glassmorphism with Neon Accents', votes: 142, votedUserIds: ['u1'] },
      { id: 'opt2', text: 'Minimalist Clean Light Theme', votes: 89, votedUserIds: [] },
      { id: 'opt3', text: 'Neumorphism & Soft Shadows', votes: 24, votedUserIds: [] },
      { id: 'opt4', text: 'Cyberpunk & High Density Data', votes: 67, votedUserIds: [] }
    ],
    tags: ['design', 'poll', 'ui', 'ux'],
    category: 'Design',
    isPinned: true,
    isLocked: false,
    isNSFW: false,
    isSpoiler: false,
    likesCount: 182,
    commentsCount: 24,
    viewsCount: 1980,
    userReaction: 'like',
    isBookmarked: false,
    createdAt: '2026-07-26T14:30:00Z'
  },
  {
    id: 'p3',
    authorId: 'u3',
    author: {
      id: 'u3',
      username: 'ai_explorer',
      displayName: 'Dr. Elena Rostova',
      avatar: initialUsers[2].avatar,
      isVerified: true,
      role: 'Moderator',
      isPremium: false
    },
    communityId: 'c1',
    communityName: 'Tech & AI Innovators',
    communitySlug: 'tech-ai',
    communityLogo: initialCommunities[0].logo,
    title: 'Breakthroughs in Multi-Modal Autonomous Reasoning Models',
    content: `Recent benchmarks show that reasoning models capable of real-time tool calling and web-grounded validation achieve 94.8% accuracy on complex multi-step coding tasks.

Key breakthroughs:
1. Parallel execution pipelines with zero-overhead streaming.
2. Context retention across long conversation turns.
3. Automated test verification before final completion.`,
    mediaType: 'image',
    mediaUrls: [
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['ai', 'research', 'machinelearning', 'future'],
    category: 'Research',
    isPinned: false,
    isLocked: false,
    isNSFW: false,
    isSpoiler: false,
    likesCount: 310,
    commentsCount: 42,
    viewsCount: 4120,
    userReaction: undefined,
    isBookmarked: false,
    createdAt: '2026-07-25T19:15:00Z'
  }
];

export const initialComments: Comment[] = [
  {
    id: 'cm1',
    postId: 'p1',
    authorId: 'u2',
    author: {
      id: 'u2',
      username: 'sarah_design',
      displayName: 'Sarah Connor',
      avatar: initialUsers[1].avatar,
      isVerified: true,
      role: 'Administrator'
    },
    content: 'The glassmorphism cards and smooth tab transitions look incredibly sleek! Love the typography hierarchy.',
    likesCount: 28,
    userReaction: 'love',
    repliesCount: 1,
    isPinned: true,
    createdAt: '2026-07-27T08:30:00Z'
  },
  {
    id: 'cm2',
    postId: 'p1',
    authorId: 'u1',
    author: {
      id: 'u1',
      username: 'alex_dev',
      displayName: 'Alex Mercer',
      avatar: initialUsers[0].avatar,
      isVerified: true,
      role: 'Super Administrator'
    },
    parentId: 'cm1',
    content: 'Thanks Sarah! Credit to your design tokens in `src/index.css`.',
    likesCount: 14,
    userReaction: 'like',
    repliesCount: 0,
    createdAt: '2026-07-27T08:45:00Z'
  },
  {
    id: 'cm3',
    postId: 'p2',
    authorId: 'u3',
    author: {
      id: 'u3',
      username: 'ai_explorer',
      displayName: 'Dr. Elena Rostova',
      avatar: initialUsers[2].avatar,
      isVerified: true,
      role: 'Moderator'
    },
    content: 'Voted for Dark Glassmorphism! It provides superior contrast for long reading sessions.',
    likesCount: 19,
    repliesCount: 0,
    createdAt: '2026-07-26T15:00:00Z'
  }
];

export const initialMessages: ChatMessage[] = [
  {
    id: 'm1',
    senderId: 'u2',
    senderName: 'Sarah Connor',
    senderAvatar: initialUsers[1].avatar,
    receiverId: 'u1',
    content: 'Hey Alex! I just submitted new icon sets for the community badges.',
    createdAt: '2026-07-27T09:10:00Z',
    isRead: true
  },
  {
    id: 'm2',
    senderId: 'u1',
    senderName: 'Alex Mercer',
    senderAvatar: initialUsers[0].avatar,
    receiverId: 'u2',
    content: 'Awesome! I will update the user badge renderer right away.',
    createdAt: '2026-07-27T09:12:00Z',
    isRead: true
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'n1',
    userId: 'u1',
    type: 'like',
    title: 'Reaction on your post',
    message: 'Sarah Connor loved your post "Introducing Nexus Forum"',
    link: 'p1',
    isRead: false,
    createdAt: '2026-07-27T08:30:00Z'
  },
  {
    id: 'n2',
    userId: 'u1',
    type: 'comment',
    title: 'New comment',
    message: 'Dr. Elena Rostova commented on "Introducing Nexus Forum"',
    link: 'p1',
    isRead: false,
    createdAt: '2026-07-27T08:40:00Z'
  }
];

export const initialAds: AdUnit[] = [
  {
    id: 'ad1',
    title: 'Build Full-Stack AI Apps in Minutes with Google AI Studio',
    sponsor: 'Google AI Studio',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    targetUrl: 'https://ai.studio',
    placement: 'sidebar',
    active: true,
    impressions: 12450,
    clicks: 890
  },
  {
    id: 'ad2',
    title: 'High Performance Cloud Run Container Hosting',
    sponsor: 'Google Cloud Platform',
    imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
    targetUrl: 'https://cloud.google.com/run',
    placement: 'feed',
    active: true,
    impressions: 8900,
    clicks: 430
  }
];

export const initialAnalytics: SiteAnalytics = {
  dailyActiveUsers: 14250,
  monthlyActiveUsers: 184000,
  totalVisitors: 642000,
  trafficGrowth: 24.5,
  topCommunities: [
    { name: 'Tech & AI Innovators', members: 12480 },
    { name: 'Gaming Hub & Esports', members: 15400 },
    { name: 'UI/UX Design Studio', members: 8920 }
  ],
  topCreators: [
    { name: 'Alex Mercer', posts: 42 },
    { name: 'Dr. Elena Rostova', posts: 65 },
    { name: 'Sarah Connor', posts: 28 }
  ],
  topPosts: [
    { title: 'Introducing Nexus Forum: The Ultimate Modern Community', views: 3420 },
    { title: 'Breakthroughs in Multi-Modal Autonomous Reasoning', views: 4120 },
    { title: 'Poll: Which Design Aesthetic do you prefer for 2026?', views: 1980 }
  ],
  adRevenue: 4280.50
};
