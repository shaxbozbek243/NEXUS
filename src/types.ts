export type UserRole = 
  | 'Guest'
  | 'Member'
  | 'Verified'
  | 'Moderator'
  | 'Community Owner'
  | 'Administrator'
  | 'Super Administrator';

export type Language = 'en' | 'uz' | 'ru';

export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatar: string;
  banner: string;
  bio: string;
  location?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
  };
  followersCount: number;
  followingCount: number;
  badges: string[];
  isVerified: boolean;
  role: UserRole;
  isPremium: boolean;
  createdAt: string;
  postsCount: number;
  likesReceived: number;
  commentsCount: number;
  themePreference?: 'dark' | 'light';
  languagePreference?: Language;
  notificationSettings?: {
    emailAlerts: boolean;
    likes: boolean;
    comments: boolean;
    mentions: boolean;
    messages: boolean;
  };
  privacySettings?: {
    privateProfile: boolean;
    allowDirectMessages: boolean;
  };
  blockedUserIds?: string[];
}

export type MediaType = 'text' | 'image' | 'video' | 'gif' | 'link' | 'poll' | 'code';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
  votedUserIds: string[];
}

export interface Post {
  id: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatar: string;
    isVerified: boolean;
    role: UserRole;
    isPremium: boolean;
  };
  communityId?: string;
  communityName?: string;
  communitySlug?: string;
  communityLogo?: string;
  title: string;
  content: string;
  mediaType: MediaType;
  mediaUrls: string[];
  pollOptions?: PollOption[];
  linkUrl?: string;
  codeSnippet?: string;
  codeLanguage?: string;
  tags: string[];
  category: string;
  isPinned: boolean;
  isLocked: boolean;
  isNSFW: boolean;
  isSpoiler: boolean;
  isScheduled?: boolean;
  scheduledAt?: string;
  likesCount: number;
  commentsCount: number;
  viewsCount: number;
  userReaction?: string; // 'like' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry'
  isBookmarked?: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatar: string;
    isVerified: boolean;
    role: UserRole;
  };
  parentId?: string | null;
  content: string;
  mediaUrl?: string;
  gifUrl?: string;
  likesCount: number;
  userReaction?: string;
  repliesCount: number;
  isPinned?: boolean;
  isReported?: boolean;
  createdAt: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  attendeesCount: number;
}

export interface CommunityAnnouncement {
  id: string;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  logo: string;
  banner: string;
  description: string;
  rules: string[];
  tags: string[];
  category: string;
  isPrivate: boolean;
  isInviteOnly: boolean;
  membersCount: number;
  moderators: Array<{
    id: string;
    username: string;
    displayName: string;
    avatar: string;
  }>;
  ownerId: string;
  pinnedPostIds: string[];
  events: CommunityEvent[];
  announcements: CommunityAnnouncement[];
  wiki: string;
  filesCount: number;
  galleryCount: number;
  createdAt: string;
  isJoined?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  receiverId?: string; // For private DM
  communityId?: string; // For community chat
  content: string;
  mediaUrl?: string;
  mediaType?: 'text' | 'image' | 'video' | 'gif' | 'file' | 'voice';
  createdAt: string;
  isRead?: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'follow' | 'community_invite' | 'mod_message' | 'mention' | 'system';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface BookmarkFolder {
  id: string;
  userId: string;
  name: string;
  postIds: string[];
}

export interface ReportItem {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'post' | 'comment' | 'user' | 'community';
  targetId: string;
  targetTitle: string;
  reason: 'spam' | 'harassment' | 'copyright' | 'violence' | 'adult' | 'fake_news' | 'other';
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface AdUnit {
  id: string;
  title: string;
  sponsor: string;
  imageUrl: string;
  targetUrl: string;
  placement: 'banner' | 'sidebar' | 'feed' | 'popup';
  active: boolean;
  impressions: number;
  clicks: number;
}

export interface SiteAnalytics {
  dailyActiveUsers: number;
  monthlyActiveUsers: number;
  totalVisitors: number;
  trafficGrowth: number;
  topCommunities: Array<{ name: string; members: number }>;
  topCreators: Array<{ name: string; posts: number }>;
  topPosts: Array<{ title: string; views: number }>;
  adRevenue: number;
}
