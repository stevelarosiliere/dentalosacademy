import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Remove all plan limits and subscription logic - B2B app with full access for all users

// Define all tables first
export const platforms = pgTable("platforms", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(),
  connected: boolean("connected").notNull().default(false),
  lastSynced: timestamp("last_synced").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const socialMediaAccounts = pgTable("social_media_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(),
  displayName: text("display_name").notNull(),
  username: text("username"),
  profileUrl: text("profile_url"),
  userImage: text("user_image"),
  status: text("status").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userSocialProfileAnalytics = pgTable("user_socialprofile_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(), // facebook, instagram, twitter, linkedin, tiktok, youtube, snapchat, threads, reddit, pinterest, gmb, bluesky
  status: text("status").notNull(), // success, error
  errorMessage: text("error_message"),
  errorCode: integer("error_code"),

  // Universal Analytics Fields (extracted for easy querying)
  followerCount: integer("follower_count"),
  followingCount: integer("following_count"),
  postsCount: integer("posts_count"),
  likesCount: integer("likes_count"),
  commentsCount: integer("comments_count"),
  sharesCount: integer("shares_count"),
  viewsCount: integer("views_count"),
  impressionsCount: integer("impressions_count"),
  engagementRate: numeric("engagement_rate", { precision: 10, scale: 4 }), // More precise decimal for percentages
  reachCount: integer("reach_count"),

  // Platform-Specific Extracted Fields (for common queries)
  profileViews: integer("profile_views"), // TikTok, Instagram, etc.
  videoViews: integer("video_views"), // YouTube, TikTok, Facebook  
  tiktokViewsTotal: integer("tiktok_views_total"), // TikTok specific total view count
  subscriberCount: integer("subscriber_count"), // YouTube
  clickCount: integer("click_count"), // LinkedIn, GMB
  
  // Engagement Metrics
  reactionsTotal: integer("reactions_total"), // Facebook reactions total
  retweetsCount: integer("retweets_count"), // Twitter
  repliesCount: integer("replies_count"), // Twitter, Threads
  quotesCount: integer("quotes_count"), // Threads
  repostsCount: integer("reposts_count"), // Threads
  
  // Business Metrics (for GMB, business accounts)
  websiteClicks: integer("website_clicks"),
  phoneClicks: integer("phone_clicks"),
  directionRequests: integer("direction_requests"),
  bookings: integer("bookings"),
  
  // Video-Specific Metrics
  averageViewDuration: integer("average_view_duration"), // in seconds
  totalWatchTime: integer("total_watch_time"), // in seconds
  
  // Complete Raw Analytics Data (store everything)
  rawAnalytics: jsonb("raw_analytics").notNull(), // Store complete platform response
  
  // Audience Demographics (extracted from raw for easy access)
  audienceAges: jsonb("audience_ages"), // Standardized format: [{"age": "18-24", "percentage": 0.25}]
  audienceCountries: jsonb("audience_countries"), // Standardized: [{"country": "US", "percentage": 0.75}]
  audienceGenders: jsonb("audience_genders"), // Standardized: [{"gender": "Male", "percentage": 0.6}]
  audienceCities: jsonb("audience_cities"), // For platforms that provide city data
  
  // Platform Timestamps
  platformLastUpdated: timestamp("platform_last_updated"), // When platform last updated the data
  platformNextUpdate: timestamp("platform_next_update"), // When platform will next update
  
  // System Timestamps
  collectedAt: timestamp("collected_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),

  // Tracking Flags
  firstStats: boolean("first_stats").notNull().default(false),
  isLatest: boolean("is_latest").notNull().default(true), // Mark the most recent entry per platform
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull(),
  // Google OAuth fields
  auth_method: text("auth_method").default('local'),
  google_id: text("google_id"),
  google_email: text("google_email"),
  google_display_name: text("google_display_name"),
  profile_image_url: text("profile_image_url"),
});

export const userSocialProfiles = pgTable("user_social_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  profileKey: text("profile_key").notNull(),
  refId: text("ref_id").notNull(),
  title: text("title").notNull(),
  privateKey: text("private_key"),
  jwt: text("jwt"),
  platform: text("platform").notNull(),
  displayName: text("display_name"),
  username: text("username"),
  profileUrl: text("profile_url"),
  userImage: text("user_image"),
  platformAccountId: text("platform_account_id"),
  created: timestamp("created"),
  refreshDaysRemaining: integer("refresh_days_remaining"),
  refreshRequired: timestamp("refresh_required"),
  accountType: text("account_type"),
  subscriptionType: text("subscription_type"),
  verifiedType: text("verified_type"),
  messagingActive: boolean("messaging_active").default(false),
  status: text("status").notNull().default('inactive'),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const analyticsAccounts = pgTable("analytics_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(),
  accountIdentifier: text("account_identifier").notNull(),
  lastTracked: timestamp("last_tracked"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const analyticsData = pgTable("analytics_data", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => analyticsAccounts.id),
  date: timestamp("date").notNull(),
  metrics: jsonb("metrics").notNull(),
  totalSubscribers: integer("total_subscribers"),
  totalViews: integer("total_views"),
  totalUploads: integer("total_uploads"),
  sbRank: integer("sb_rank"),
  subscriberRank: integer("subscriber_rank"),
  viewRank: integer("view_rank"),
  countryRank: integer("country_rank"),
  channelTypeRank: integer("channel_type_rank"),
  channelType: text("channel_type"),
  countryCode: text("country_code"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});



// Removed text-to-speech generations table

// Removed voiceCloneGenerations table



// Add the platform information columns to userPosts table
export const userPosts = pgTable("user_posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  ayrsharePostId: text("ayrshare_post_id"),
  ayrshareRefId: text("ayrshare_ref_id"),
  profileTitle: text("profile_title"),
  platform: text("platform"), // New column
  platformPostId: text("platform_post_id"), // New column
  postUrl: text("post_url"), // New column
  status: text("status").default("pending"), // New column
  scheduledTime: timestamp("scheduled_time"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const platformPosts = pgTable("platform_posts", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platform: text("platform").notNull(), // facebook, twitter, tiktok, youtube, instagram, reddit, linkedin
  platformPostId: text("platform_post_id"), // Made nullable for thread posts
  postUrl: text("post_url"),
  status: text("status").notNull().default("pending"), // success, failed, pending
  error: text("error"),
  threadsData: jsonb("threads_data"), // New column to store thread posts array
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Table to track deleted posts so they don't reappear in history
export const deletedPosts = pgTable("deleted_posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  ayrsharePostId: text("ayrshare_post_id").notNull(),
  deletedAt: timestamp("deleted_at").defaultNow().notNull()
});




export const facebookPostsStats = pgTable("facebook_posts_stats", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platformPostId: text("platform_post_id").notNull(),
  postUrl: text("post_url").notNull(),
  status: text("status").notNull(),
  commentsCount: integer("comments_count"),
  impressions: integer("impressions"),
  likeCount: integer("like_count"),
  shareCount: integer("share_count"),
  likes: integer("likes"),
  shares: integer("shares"),
  clicks: integer("clicks"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const twitterPostsStats = pgTable("twitter_posts_stats", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platformPostId: text("platform_post_id").notNull(),
  postUrl: text("post_url").notNull(),
  profileVisits: integer("profile_visits"),  // For userProfileClicks
  impressions: integer("impressions"),       // For impressionsCount
  likes: integer("likes"),                   // For likeCount 
  retweets: integer("retweets"),            // For retweetCount
  replies: integer("replies"),
  clicks: integer("clicks"),
  followersGained: integer("followers_gained"),
  videoMetrics: jsonb("video_metrics"),     // New column for video statistics
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const linkedinPostsStats = pgTable("linkedin_posts_stats", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platformPostId: text("platform_post_id").notNull(),
  impressions: integer("impressions"),
  uniqueImpressions: integer("unique_impressions"),
  engagement: integer("engagement"),
  likes: integer("likes"),
  comments: integer("comments"),
  shares: integer("shares"),
  clicks: integer("clicks"),
  profileViews: integer("profile_views"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Update the youtube_posts_stats table definition with all analytics fields
export const youtubePostsStats = pgTable("youtube_posts_stats", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platformPostId: text("platform_post_id").notNull(),
  views: integer("views"),
  uniqueViewers: integer("unique_viewers"),
  averageViewDuration: integer("average_view_duration"),
  averageViewPercentage: real("average_view_percentage"), // Added field
  channelTitle: text("channel_title"), // Added field
  comments: integer("comments"),
  description: text("description"), // Added field
  dislikes: integer("dislikes"), // Added field
  likes: integer("likes"),
  madeForKids: boolean("made_for_kids"), // Added field
  privacyStatus: text("privacy_status"), // Added field
  publishedAt: timestamp("published_at"), // Added field
  subscribersGained: integer("subscribers_gained"),
  subscribersLost: integer("subscribers_lost"), // Added field
  tags: text("tags").array(), // Added field
  thumbnailUrl: text("thumbnail_url"), // Added field
  title: text("title"), // Added field
  videosAddedToPlaylists: integer("videos_added_to_playlists"), // Added field
  estimatedMinutesWatched: integer("estimated_minutes_watched"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const tiktokPostsStats = pgTable("tiktok_posts_stats", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platformPostId: text("platform_post_id").notNull(),
  postUrl: text("post_url"),
  embedUrl: text("embed_url"),
  audienceCities: jsonb("audience_cities"),
  audienceCountries: jsonb("audience_countries"),
  audienceGenders: jsonb("audience_genders"),
  audienceTypes: jsonb("audience_types"),
  averageTimeWatched: real("average_time_watched"),
  commentsCount: integer("comments_count"),
  fullVideoWatchedRate: real("full_video_watched_rate"),
  impressionSources: jsonb("impression_sources"),
  likeCount: integer("like_count"),
  mediaType: text("media_type"),
  musicTitle: text("music_title"),
  musicUrl: text("music_url"),
  name: text("name"),
  post: text("post_content"),
  reach: integer("reach"),
  shares: integer("shares"),
  shareUrl: text("share_url"),
  tags: jsonb("tags"),
  thumbnailHeight: integer("thumbnail_height"),
  thumbnailWidth: integer("thumbnail_width"),
  thumbnailUrl: text("thumbnail_url"),
  url: text("url"),
  videoDuration: real("video_duration"),
  videoViewRetention: jsonb("video_view_retention"),
  videoViews: integer("video_views"),
  lastUpdated: timestamp("last_updated"),
  nextUpdate: timestamp("next_update"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const instagramPostsStats = pgTable("instagram_posts_stats", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platformPostId: text("platform_post_id").notNull(),
  impressions: integer("impressions"),
  reach: integer("reach"),
  engagement: integer("engagement"),
  likes: integer("likes"),
  comments: integer("comments"),
  saves: integer("saves"),
  shares: integer("shares"),
  profileVisits: integer("profile_visits"),
  followersGained: integer("followers_gained"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Replace pinterestPostsStats with redditPostsStats
export const redditPostsStats = pgTable("reddit_posts_stats", {
  id: serial("id").primaryKey(),
  userPostId: integer("user_post_id").notNull().references(() => userPosts.id),
  platformPostId: text("platform_post_id").notNull(),
  score: integer("score"),
  upvoteRatio: integer("upvote_ratio"),
  totalVotes: integer("total_votes"),
  comments: integer("comments"),
  awards: integer("awards"),
  views: integer("views"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// LinkedIn Agent Data Storage
export const linkedinAgentData = pgTable("linkedin_agent_data", {
  id: serial("id").primaryKey(),
  // day collection
  daySent: integer("day_sent"),
  dayAccepted: integer("day_accepted"),
  // total collection
  totalSent: integer("total_sent"),
  totalAccepted: integer("total_accepted"),
  status: text("status"),
  // links collection
  linksCsv: text("links_csv"),
  linksJson: text("links_json"),
  connection: text("connection"),
  // process collection
  processStatus: text("process_status"),
  processExitCode: integer("process_exit_code"),
  processTimestamp: timestamp("process_timestamp"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Video to Shorts Agent Data Storage
export const videoToShortsAgent = pgTable("video_to_shorts_agent", {
  id: text("id").primaryKey(), // Changed to text UUID
  status: text("status").notNull(),
  srcUrl: text("src_url").notNull(),
  estimatedReadyAt: timestamp("estimated_ready_at"),
  projectId: text("project_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  finishedAt: timestamp("finished_at"),
  name: text("name").notNull(),
  authorId: integer("author_id").notNull().references(() => users.id),
  folderId: text("folder_id"),
  descriptions: text("descriptions"),
  viralityScore: integer("virality_score"),
  viralityScoreExplanation: text("virality_score_explanation"),
  publicationCaptions: jsonb("publication_captions"),
});

export const savedSubreddits = pgTable("saved_subreddits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  subredditName: text("subreddit_name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const redditPostingJobs = pgTable("reddit_posting_jobs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  linkUrl: text("link_url"),
  flair: text("flair"),
  mediaUrls: jsonb("media_urls"),
  totalSubreddits: integer("total_subreddits").notNull().default(0),
  completedSubreddits: integer("completed_subreddits").notNull().default(0),
  failedSubreddits: integer("failed_subreddits").notNull().default(0),
  status: text("status").notNull().default("pending"),
  results: jsonb("results"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Universal post analytics table for all platforms
export const postAnalytics = pgTable("post_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  ayrsharePostId: text("ayrshare_post_id").notNull().unique(), // The Ayrshare post ID
  platform: text("platform").notNull(), // tiktok, youtube, twitter, facebook, instagram, linkedin, etc.
  platformPostId: text("platform_post_id").notNull(), // Platform-specific post ID
  postUrl: text("post_url"),
  status: text("status").notNull(), // success, error, pending
  
  // Raw analytics data from Ayrshare
  rawAnalytics: jsonb("raw_analytics").notNull(),
  
  // Common metrics extracted for easy querying
  views: integer("views"),
  likes: integer("likes"),
  comments: integer("comments"),
  shares: integer("shares"),
  impressions: integer("impressions"),
  reach: integer("reach"),
  engagementRate: real("engagement_rate"),
  
  // Platform specific metrics
  platformSpecificData: jsonb("platform_specific_data"),
  
  // Timestamps
  lastUpdated: timestamp("last_updated"),
  nextUpdate: timestamp("next_update"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// HeyGen Video Generation table
export const heygenVideos = pgTable("heygen_videos", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  videoId: text("video_id").notNull().unique(), // HeyGen video ID from API
  title: text("title").notNull(),
  description: text("description"),
  
  // Video configuration
  avatarId: text("avatar_id").notNull(),
  avatarStyle: text("avatar_style").notNull().default("normal"),
  voiceId: text("voice_id").notNull(),
  inputText: text("input_text").notNull(),
  backgroundType: text("background_type").notNull().default("color"),
  backgroundValue: text("background_value").notNull().default("#008000"),
  
  // Video dimensions
  width: integer("width").notNull().default(1280),
  height: integer("height").notNull().default(720),
  
  // Status and progress
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  progress: integer("progress").default(0), // 0-100
  error: text("error"),
  
  // Video URLs and metadata
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  captionUrl: text("caption_url"),
  gifUrl: text("gif_url"),
  duration: real("duration"), // in seconds
  
  // Raw response from HeyGen API
  rawResponse: jsonb("raw_response"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// Now define all relations after the tables
export const platformsRelations = relations(platforms, ({ one }) => ({
  user: one(users, {
    fields: [platforms.userId],
    references: [users.id],
  }),
}));

export const socialMediaAccountsRelations = relations(socialMediaAccounts, ({ one }) => ({
  user: one(users, {
    fields: [socialMediaAccounts.userId],
    references: [users.id],
  }),
}));

export const userSocialProfilesAnalyticsRelations = relations(userSocialProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userSocialProfiles.userId],
    references: [users.id],
  }),
}));

export const userSocialProfileAnalyticsRelations = relations(userSocialProfileAnalytics, ({ one }) => ({
  user: one(users, {
    fields: [userSocialProfileAnalytics.userId],
    references: [users.id],
  }),
}));

// Removed text-to-speech generations relations

// Removed voice clone generations relations



export const savedSubredditsRelations = relations(savedSubreddits, ({ one }) => ({
  user: one(users, {
    fields: [savedSubreddits.userId],
    references: [users.id],
  }),
}));

export const redditPostingJobsRelations = relations(redditPostingJobs, ({ one }) => ({
  user: one(users, {
    fields: [redditPostingJobs.userId],
    references: [users.id],
  }),
}));

export const postAnalyticsRelations = relations(postAnalytics, ({ one }) => ({
  user: one(users, {
    fields: [postAnalytics.userId],
    references: [users.id],
  }),
}));

export const heygenVideosRelations = relations(heygenVideos, ({ one }) => ({
  user: one(users, {
    fields: [heygenVideos.userId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  socialProfiles: many(userSocialProfiles),
  analyticsAccounts: many(analyticsAccounts),
  platforms: many(platforms),
  socialMediaAccounts: many(socialMediaAccounts),
  userPosts: many(userPosts),
  savedSubreddits: many(savedSubreddits)
}));

// Removed voice clone generation schemas and types

export const userSocialProfilesRelations = relations(userSocialProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userSocialProfiles.userId],
    references: [users.id],
  }),
}));

export const analyticsAccountsRelations = relations(analyticsAccounts, ({ one, many }) => ({
  user: one(users, {
    fields: [analyticsAccounts.userId],
    references: [users.id],
  }),
  data: many(analyticsData),
}));

export const analyticsDataRelations = relations(analyticsData, ({ one }) => ({
  account: one(analyticsAccounts, {
    fields: [analyticsData.accountId],
    references: [analyticsAccounts.id],
  }),
}));

// Removed subscription and token usage relations - B2B app with full access

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertUserSocialProfileSchema = createInsertSchema(userSocialProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnalyticsAccountSchema = createInsertSchema(analyticsAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnalyticsDataSchema = createInsertSchema(analyticsData).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Removed subscription and token usage schemas - B2B app with full access

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertUserSocialProfile = z.infer<typeof insertUserSocialProfileSchema>;
export type InsertAnalyticsAccount = z.infer<typeof insertAnalyticsAccountSchema>;
export type InsertAnalyticsData = z.infer<typeof insertAnalyticsDataSchema>;
export type User = typeof users.$inferSelect;
export type UserSocialProfile = typeof userSocialProfiles.$inferSelect;
export type AnalyticsAccount = typeof analyticsAccounts.$inferSelect;
export type AnalyticsData = typeof analyticsData.$inferSelect;





// LinkedIn Agent Data insert schema and types
export const insertLinkedinAgentDataSchema = createInsertSchema(linkedinAgentData).omit({
  id: true,
  timestamp: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertLinkedinAgentData = z.infer<typeof insertLinkedinAgentDataSchema>;
export type LinkedinAgentData = typeof linkedinAgentData.$inferSelect;

// Video to Shorts Agent insert schema and types
export const insertVideoToShortsAgentSchema = createInsertSchema(videoToShortsAgent).omit({
  createdAt: true,
  updatedAt: true,
});

export type InsertVideoToShortsAgent = z.infer<typeof insertVideoToShortsAgentSchema>;
export type VideoToShortsAgent = typeof videoToShortsAgent.$inferSelect;

// Saved Subreddits insert schema and types
export const insertSavedSubredditSchema = createInsertSchema(savedSubreddits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSavedSubreddit = z.infer<typeof insertSavedSubredditSchema>;
export type SavedSubreddit = typeof savedSubreddits.$inferSelect;

// Reddit Posting Job insert schema and types
export const insertRedditPostingJobSchema = createInsertSchema(redditPostingJobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertRedditPostingJob = z.infer<typeof insertRedditPostingJobSchema>;
export type RedditPostingJob = typeof redditPostingJobs.$inferSelect;

// Post Analytics insert schema and types
export const insertPostAnalyticsSchema = createInsertSchema(postAnalytics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPostAnalytics = z.infer<typeof insertPostAnalyticsSchema>;
export type PostAnalytics = typeof postAnalytics.$inferSelect;

// HeyGen Videos insert schema and types
export const insertHeygenVideoSchema = createInsertSchema(heygenVideos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertHeygenVideo = z.infer<typeof insertHeygenVideoSchema>;
export type HeygenVideo = typeof heygenVideos.$inferSelect;


// TikTok Competitor Data table - New schema based on TikTok API v3
export const tiktokCompetitorData = pgTable("tiktok_competitor_data", {
  id: serial("id").primaryKey(),
  videoId: text("video_id").notNull().unique(), // TikTok video ID
  desc: text("desc").notNull(), // Video description
  createTime: integer("create_time").notNull(), // Unix timestamp
  
  // Author information (nested object)
  authorId: text("author_id").notNull(),
  authorUniqueId: text("author_unique_id").notNull(),
  authorNickname: text("author_nickname").notNull(),
  authorAvatarLarger: text("author_avatar_larger"),
  
  // Video statistics
  playCount: integer("play_count").default(0),
  diggCount: integer("digg_count").default(0),
  commentCount: integer("comment_count").default(0),
  shareCount: integer("share_count").default(0),
  
  // Video file information
  videoDuration: integer("video_duration").notNull(),
  videoWidth: integer("video_width").notNull(),
  videoHeight: integer("video_height").notNull(),
  videoRatio: text("video_ratio"),
  videoCover: text("video_cover"),
  videoPlayAddr: text("video_play_addr"), // Main video URL
  videoDownloadAddr: text("video_download_addr"),
  
  // Music information
  musicId: text("music_id"),
  musicTitle: text("music_title"),
  musicAuthorName: text("music_author_name"),
  musicPlayUrl: text("music_play_url"),
  
  // Hashtags (array of hashtag objects)
  hashtags: jsonb("hashtags").default('[]'),
  
  // Metadata
  scrapedAt: timestamp("scraped_at").defaultNow().notNull(),
});

// TikTok Competitor Data insert schema and types - New schema
export const insertTiktokCompetitorDataSchema = createInsertSchema(tiktokCompetitorData).omit({
  id: true,
});

export type InsertTiktokCompetitorData = z.infer<typeof insertTiktokCompetitorDataSchema>;
export type TiktokCompetitorData = typeof tiktokCompetitorData.$inferSelect;

// Perplexity YouTube Competitor Agent table
export const perplexityYoutubeCompetitorAgent = pgTable("perplexity_youtube_competitor_agent", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  videoUrl: text("video_url").notNull().unique(),
  uploadDate: text("upload_date"),
  summary: text("summary"),
  channelName: text("channel_name"),
  views: integer("views"),
  likes: integer("likes"),
  comments: integer("comments"),
  duration: text("duration"),
  tags: text("tags").array(),
  category: text("category"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Perplexity TikTok Competitor Agent table
export const perplexityTiktokCompetitorAgent = pgTable("perplexity_tiktok_competitor_agent", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  videoUrl: text("video_url").notNull().unique(),
  uploadDate: text("upload_date"),
  summary: text("summary"),
  channelName: text("channel_name"),
  views: integer("views"),
  likes: integer("likes"),
  comments: integer("comments"),
  shares: integer("shares"),
  duration: text("duration"),
  tags: text("tags").array(),
  hashtags: text("hashtags").array(),
  category: text("category"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Perplexity YouTube Competitor Agent insert schema and types
export const insertPerplexityYoutubeCompetitorAgentSchema = createInsertSchema(perplexityYoutubeCompetitorAgent).omit({
  id: true,
  createdAt: true,
});

export type InsertPerplexityYoutubeCompetitorAgent = z.infer<typeof insertPerplexityYoutubeCompetitorAgentSchema>;
export type PerplexityYoutubeCompetitorAgent = typeof perplexityYoutubeCompetitorAgent.$inferSelect;

// Perplexity TikTok Competitor Agent insert schema and types
export const insertPerplexityTiktokCompetitorAgentSchema = createInsertSchema(perplexityTiktokCompetitorAgent).omit({
  id: true,
  createdAt: true,
});

export type InsertPerplexityTiktokCompetitorAgent = z.infer<typeof insertPerplexityTiktokCompetitorAgentSchema>;
export type PerplexityTiktokCompetitorAgent = typeof perplexityTiktokCompetitorAgent.$inferSelect;

// Perplexity Twitter Competitor Agent table - Same schema as TikTok competitor agent
export const perplexityTwitterCompetitorAgent = pgTable("perplexity_twitter_competitor_agent", {
  id: serial("id").primaryKey(),
  videoId: text("video_id").notNull().unique(), // Twitter video ID
  description: text("description").notNull(), // Video description
  createTime: integer("create_time").notNull(), // Unix timestamp
  
  // Author information (nested object)
  authorId: text("author_id").notNull(),
  authorUniqueId: text("author_unique_id").notNull(),
  authorNickname: text("author_nickname").notNull(),
  authorAvatarLarger: text("author_avatar_larger"),
  
  // Video statistics
  playCount: integer("play_count").default(0),
  diggCount: integer("digg_count").default(0),
  commentCount: integer("comment_count").default(0),
  shareCount: integer("share_count").default(0),
  
  // Video file information
  videoDuration: integer("video_duration").notNull(),
  videoWidth: integer("video_width").notNull(),
  videoHeight: integer("video_height").notNull(),
  videoRatio: text("video_ratio"),
  videoCover: text("video_cover"),
  videoPlayAddr: text("video_play_addr"), // Main video URL
  videoDownloadAddr: text("video_download_addr"),
  
  // Music information
  musicId: text("music_id"),
  musicTitle: text("music_title"),
  musicAuthorName: text("music_author_name"),
  musicPlayUrl: text("music_play_url"),
  
  // Hashtags (array of hashtag objects)
  hashtags: jsonb("hashtags").default('[]'),
  
  // Metadata
  scrapedAt: timestamp("scraped_at").defaultNow().notNull(),
});

// Perplexity Twitter Competitor Agent insert schema and types
export const insertPerplexityTwitterCompetitorAgentSchema = createInsertSchema(perplexityTwitterCompetitorAgent).omit({
  id: true,
});

export type InsertPerplexityTwitterCompetitorAgent = z.infer<typeof insertPerplexityTwitterCompetitorAgentSchema>;
export type PerplexityTwitterCompetitorAgent = typeof perplexityTwitterCompetitorAgent.$inferSelect;

// Twitter Competitor Agent table
export const twitterCompetitorAgent = pgTable("twitter_competitor_agent", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  tweetUrl: text("tweet_url").notNull().unique(),
  postDate: text("post_date"),
  summary: text("summary"),
  authorName: text("author_name"),
  authorUsername: text("author_username"),
  views: integer("views"),
  likes: integer("likes"),
  retweets: integer("retweets"),
  replies: integer("replies"),
  quotes: integer("quotes"),
  content: text("content"),
  hashtags: text("hashtags").array(),
  mentions: text("mentions").array(),
  category: text("category"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Twitter Competitor Agent insert schema and types
export const insertTwitterCompetitorAgentSchema = createInsertSchema(twitterCompetitorAgent).omit({
  id: true,
  createdAt: true,
});

export type InsertTwitterCompetitorAgent = z.infer<typeof insertTwitterCompetitorAgentSchema>;
export type TwitterCompetitorAgent = typeof twitterCompetitorAgent.$inferSelect;

// Custom Image Model Training table for Flux LoRA training results
export const customImageModelTraining = pgTable("custom_image_model_training", {
  id: text("id").primaryKey(), // Replicate training ID
  userId: integer("user_id").notNull().references(() => users.id),
  modelName: text("model_name").notNull(),
  triggerWord: text("trigger_word").notNull(),
  description: text("description"),
  status: text("status").notNull(), // starting, processing, succeeded, failed, canceled
  
  // Training parameters
  steps: integer("steps").notNull().default(1000),
  learningRate: numeric("learning_rate", { precision: 10, scale: 6 }).notNull().default(0.0004),
  batchSize: integer("batch_size").notNull().default(1),
  loraRank: integer("lora_rank").notNull().default(16),
  
  // Replicate response data
  trainedModelUrl: text("trained_model_url"), // URL to the .tar file containing the LoRA model
  replicateDestination: text("replicate_destination"), // The destination model path on Replicate
  inputImagesUrl: text("input_images_url"), // URL to the uploaded zip file
  
  // Timestamps from Replicate
  createdAt: timestamp("created_at").notNull(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  
  // Training metrics
  predictTime: numeric("predict_time", { precision: 10, scale: 6 }),
  totalTime: numeric("total_time", { precision: 10, scale: 6 }),
  
  // Raw response for debugging
  rawResponse: jsonb("raw_response"),
  
  // Error handling
  error: text("error"),
  logs: text("logs"),
  
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Instagram Warm Lead Scraper table for storing scraped Instagram profiles
export const instagramWarmLeadScraper = pgTable("instagram_warm_lead_scraper", {
  id: serial("id").primaryKey(),
  profileUrl: text("profile_url").notNull(),
  username: text("username").notNull(),
  fullName: text("full_name"),
  profilePictureUrl: text("profile_picture_url"),
  instagramId: text("instagram_id"),
  isVerified: boolean("is_verified").default(false),
  followedByViewer: boolean("followed_by_viewer").default(false),
  requestedByViewer: boolean("requested_by_viewer").default(false),
  photoUrl: text("photo_url"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Instagram Warm Lead Scraper insert schema and types
export const insertInstagramWarmLeadScraperSchema = createInsertSchema(instagramWarmLeadScraper).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertInstagramWarmLeadScraper = z.infer<typeof insertInstagramWarmLeadScraperSchema>;
export type InstagramWarmLeadScraper = typeof instagramWarmLeadScraper.$inferSelect;

// Twitter Outreach Agent table for n8n workflow responses
export const twitterOutreachAgent = pgTable("twitter_outreach_agent", {
  timestamp: timestamp("timestamp").primaryKey(), // Primary key since agent runs once daily
  // Common fields for both success and error responses
  query: text("query"), // The Twitter profile URL used in the query
  twitterProfile: text("twitter_profile"), // Full Twitter profile URL
  handle: text("handle"), // @username format
  
  // Success response fields
  message: text("message"), // The outbound message content sent
  
  // Error response fields  
  error: text("error"), // Error message when DMs are not open
  
  // Metadata
  status: text("status").notNull(), // 'success' or 'error'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Twitter Outreach Agent insert schema and types
export const insertTwitterOutreachAgentSchema = createInsertSchema(twitterOutreachAgent).omit({
  createdAt: true,
  updatedAt: true,
});

export type InsertTwitterOutreachAgent = z.infer<typeof insertTwitterOutreachAgentSchema>;
export type TwitterOutreachAgent = typeof twitterOutreachAgent.$inferSelect;

// Custom Image Model Training insert schema and types
export const insertCustomImageModelTrainingSchema = createInsertSchema(customImageModelTraining).omit({
  startedAt: true,
  completedAt: true,
  predictTime: true,
  totalTime: true,
  rawResponse: true,
  error: true,
  logs: true,
  updatedAt: true,
});

export type InsertCustomImageModelTraining = z.infer<typeof insertCustomImageModelTrainingSchema>;
export type CustomImageModelTraining = typeof customImageModelTraining.$inferSelect;

export interface DisplayName {
  created: string;
  displayName: string;
  id: string;
  platform: string;
  profileUrl?: string;
  userImage?: string;
  username?: string;
  description?: string;
  messagingActive?: boolean;
  type?: string;
  usedQuota?: number;
}

export interface AyrshareUserResponse {
  activeSocialAccounts: string[];
  ayrlinkUrl: string;
  created: {
    _seconds: number;
    _nanoseconds: number;
    utc: string;
  };
  displayNames: DisplayName[];
  email: string | null;
  lastApiCall: string;
  messagingConversationMonthlyCount: number;
  messagingEnabled: boolean;
  monthlyApiCalls: number;
  monthlyPostCount: number;
  monthlyPostQuota: number;
  refId: string;
  title: string;
  lastUpdated: string;
  nextUpdate: string;
}

export const insertPlatformSchema = createInsertSchema(platforms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSocialMediaAccountSchema = createInsertSchema(socialMediaAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPlatform = z.infer<typeof insertPlatformSchema>;
export type Platform = typeof platforms.$inferSelect;
export type InsertSocialMediaAccount = z.infer<typeof insertSocialMediaAccountSchema>;
export type SocialMediaAccount = typeof socialMediaAccounts.$inferSelect;

export const userPostsRelations = relations(userPosts, ({ one, many }) => ({
  user: one(users, {
    fields: [userPosts.userId],
    references: [users.id],
  }),
  platformPosts: many(platformPosts),

  facebookStats: many(facebookPostsStats),
  twitterStats: many(twitterPostsStats),
  linkedinStats: many(linkedinPostsStats),
  youtubeStats: many(youtubePostsStats),
  tiktokStats: many(tiktokPostsStats),
  instagramStats: many(instagramPostsStats),
  redditStats: many(redditPostsStats),
}));



export const platformPostsRelations = relations(platformPosts, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [platformPosts.userPostId],
    references: [userPosts.id],
  }),
}));

// Update the insert schema to include new fields
export const insertUserPostSchema = createInsertSchema(userPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserPost = z.infer<typeof insertUserPostSchema>;
export type UserPost = typeof userPosts.$inferSelect;

export const facebookPostsStatsRelations = relations(facebookPostsStats, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [facebookPostsStats.userPostId],
    references: [userPosts.id],
  }),
}));

export const twitterPostsStatsRelations = relations(twitterPostsStats, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [twitterPostsStats.userPostId],
    references: [userPosts.id],
  }),
}));

export const linkedinPostsStatsRelations = relations(linkedinPostsStats, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [linkedinPostsStats.userPostId],
    references: [userPosts.id],
  }),
}));

export const youtubePostsStatsRelations = relations(youtubePostsStats, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [youtubePostsStats.userPostId],
    references: [userPosts.id],
  }),
}));

export const tiktokPostsStatsRelations = relations(tiktokPostsStats, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [tiktokPostsStats.userPostId],
    references: [userPosts.id],
  }),
}));

export const instagramPostsStatsRelations = relations(instagramPostsStats, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [instagramPostsStats.userPostId],
    references: [userPosts.id],
  }),
}));

// Replace pinterestPostsStatsRelations with redditPostsStatsRelations
export const redditPostsStatsRelations = relations(redditPostsStats, ({ one }) => ({
  userPost: one(userPosts, {
    fields: [redditPostsStats.userPostId],
    references: [userPosts.id],
  }),
}));

// Add insert schemas for stats tables
export const insertFacebookPostsStatsSchema = createInsertSchema(facebookPostsStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertTwitterPostsStatsSchema = createInsertSchema(twitterPostsStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertLinkedinPostsStatsSchema = createInsertSchema(linkedinPostsStats);
// Update the insert schema for youtube stats to include all fields
export const insertYoutubePostsStatsSchema = createInsertSchema(youtubePostsStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertTiktokPostsStatsSchema = createInsertSchema(tiktokPostsStats);
export const insertInstagramPostsStatsSchema = createInsertSchema(instagramPostsStats);
// Update insert schemas - replace Pinterest with Reddit
export const insertRedditPostsStatsSchema = createInsertSchema(redditPostsStats);

// Add types for stats tables
export type FacebookPostStats = typeof facebookPostsStats.$inferSelect;
export type TwitterPostStats = typeof twitterPostsStats.$inferSelect;
export type LinkedinPostStats = typeof linkedinPostsStats.$inferSelect;
export type YoutubePostStats = typeof youtubePostsStats.$inferSelect;
export type TiktokPostStats = typeof tiktokPostsStats.$inferSelect;
export type InstagramPostStats = typeof instagramPostsStats.$inferSelect;
// Update types - replace Pinterest with Reddit
export type RedditPostStats = typeof redditPostsStats.$inferSelect;
export type InsertTwitterPostStats = z.infer<typeof insertTwitterPostsStatsSchema>;
export type InsertFacebookPostStats = z.infer<typeof insertFacebookPostsStatsSchema>;

export const insertUserSocialprofileAnalyticsSchema = createInsertSchema(userSocialProfileAnalytics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserSocialprofileAnalytics = z.infer<typeof insertUserSocialprofileAnalyticsSchema>;
export type UserSocialprofileAnalytics = typeof userSocialProfileAnalytics.$inferSelect;

// Update the insert schema for platform posts
export const insertPlatformPostSchema = createInsertSchema(platformPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPlatformPost = z.infer<typeof insertPlatformPostSchema>;
export type PlatformPost = typeof platformPosts.$inferSelect;

// Schema for social media messages
export const socialMessages = pgTable("social_messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(), // facebook, instagram, twitter
  conversationId: text("conversation_id").notNull(),
  messageId: text("message_id").notNull(),
  senderName: text("sender_name"),
  senderImage: text("sender_image"),
  senderId: text("sender_id"),
  isFromMe: boolean("is_from_me").default(false),
  messageText: text("message_text"),
  messageMedia: text("message_media"),
  messageTimestamp: timestamp("message_timestamp"),
  messageUrl: text("message_url"),
  rawData: jsonb("raw_data"),
  status: text("status").default("unread"), // unread, read, replied
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSocialMessageSchema = createInsertSchema(socialMessages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSocialMessage = z.infer<typeof insertSocialMessageSchema>;
export type SocialMessage = typeof socialMessages.$inferSelect;

// Schema for tracking archived conversations
export const archivedConversations = pgTable("archived_conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  platform: text("platform").notNull(), // facebook, instagram, twitter
  conversationId: text("conversation_id").notNull(),
  senderId: text("sender_id"), // The ID of the other person in the conversation
  archivedAt: timestamp("archived_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertArchivedConversationSchema = createInsertSchema(archivedConversations).omit({
  id: true,
  createdAt: true,
  archivedAt: true,
});

export type InsertArchivedConversation = z.infer<typeof insertArchivedConversationSchema>;
export type ArchivedConversation = typeof archivedConversations.$inferSelect;

// Schema for post comments fetched from Ayrshare API
export const postComments = pgTable("post_comments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  postId: text("post_id").notNull(), // Ayrshare post ID
  commentId: text("comment_id").notNull(), // Unique comment ID from platform
  platform: text("platform").notNull(), // facebook, instagram, twitter, etc.
  authorName: text("author_name"),
  authorUsername: text("author_username"),
  authorId: text("author_id"),
  authorImage: text("author_image"),
  commentText: text("comment_text"),
  commentUrl: text("comment_url"),
  createdTime: timestamp("created_time"),
  likesCount: integer("likes_count").default(0),
  repliesCount: integer("replies_count").default(0),
  isReply: boolean("is_reply").default(false),
  parentCommentId: text("parent_comment_id"),
  rawData: jsonb("raw_data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPostCommentSchema = createInsertSchema(postComments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPostComment = z.infer<typeof insertPostCommentSchema>;
export type PostComment = typeof postComments.$inferSelect;

// Ecommerce Analytics Agent Table
export const ecommerceAnalytics = pgTable("ecommerce_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  orderId: text("order_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  product: text("product").notNull(),
  variant: text("variant"),
  quantity: integer("quantity").notNull().default(1),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertEcommerceAnalyticsSchema = createInsertSchema(ecommerceAnalytics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertEcommerceAnalytics = z.infer<typeof insertEcommerceAnalyticsSchema>;
export type EcommerceAnalytics = typeof ecommerceAnalytics.$inferSelect;