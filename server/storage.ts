import { users, userSocialProfiles, analyticsAccounts, analyticsData, linkedinAgentData, videoToShortsAgent, savedSubreddits, redditPostingJobs, postAnalytics, twitterOutreachAgent, customImageModelTraining, instagramWarmLeadScraper, socialMessages, postComments, type User, type UserSocialProfile, type AnalyticsAccount, type AnalyticsData, type InsertUser, type InsertUserSocialProfile, type InsertAnalyticsAccount, type InsertAnalyticsData, type LinkedinAgentData, type InsertLinkedinAgentData, type VideoToShortsAgent, type InsertVideoToShortsAgent, type SavedSubreddit, type InsertSavedSubreddit, type RedditPostingJob, type InsertRedditPostingJob, type PostAnalytics, type InsertPostAnalytics, type TwitterOutreachAgent, type InsertTwitterOutreachAgent, type CustomImageModelTraining, type InsertCustomImageModelTraining, type InstagramWarmLeadScraper, type InsertInstagramWarmLeadScraper, type SocialMessage, type PostComment, type InsertPostComment } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;

  createUserSocialProfile(profile: Omit<InsertUserSocialProfile, "userId"> & { userId: number }): Promise<UserSocialProfile>;
  getUserSocialProfile(userId: number): Promise<UserSocialProfile | undefined>;
  updateUserSocialProfile(userId: number, updates: Partial<UserSocialProfile>): Promise<UserSocialProfile>;
  sessionStore: session.Store;
  getAnalyticsAccounts(userId: number): Promise<AnalyticsAccount[]>;
  getAnalyticsAccountByPlatform(userId: number, platform: string): Promise<AnalyticsAccount | undefined>;
  createAnalyticsAccount(account: Omit<InsertAnalyticsAccount, "userId"> & { userId: number }): Promise<AnalyticsAccount>;
  updateAnalyticsAccount(id: number, updates: Partial<AnalyticsAccount>): Promise<AnalyticsAccount>;
  deleteAnalyticsAccount(id: number): Promise<void>;
  getAnalyticsData(accountId: number, startDate: Date, endDate: Date): Promise<AnalyticsData[]>;
  addAnalyticsData(data: Omit<InsertAnalyticsData, "accountId"> & { accountId: number }): Promise<AnalyticsData>;
  getUserAnalyticsAccountCount(userId: number): Promise<number>;
  verifyAccountOwnership(userId: number, accountId: number): Promise<boolean>;
  getAllAnalyticsAccountsByPlatform(platform: string): Promise<AnalyticsAccount[]>;
  getLatestAnalyticsData(accountId: number): Promise<AnalyticsData | undefined>;
  getAnalyticsDataNearestToDate(accountId: number, date: Date): Promise<AnalyticsData | undefined>;
  getVoiceCloneCount(userId: number): Promise<number>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  updateUserByGoogleId(googleId: string, updates: Partial<User>): Promise<User | undefined>;
  updateUser(userId: number, data: Partial<User>): Promise<User>;
  getLatestLinkedinAgentData(): Promise<LinkedinAgentData | undefined>;
  createLinkedinAgentData(data: InsertLinkedinAgentData): Promise<LinkedinAgentData>;
  createVideoToShortsAgent(data: InsertVideoToShortsAgent): Promise<VideoToShortsAgent>;
  getVideoToShortsAgentsByUser(authorId: number): Promise<VideoToShortsAgent[]>;
  getVideoToShortsAgent(id: string): Promise<VideoToShortsAgent | undefined>;
  updateVideoToShortsAgent(id: string, updates: Partial<VideoToShortsAgent>): Promise<VideoToShortsAgent>;
  getVideoToShortsStats(authorId: number): Promise<{
    totalVideosConverted: number;
    totalShortsGenerated: number;
    averageViralityScore: number;
  }>;
  getSavedSubreddits(userId: number): Promise<SavedSubreddit[]>;
  createSavedSubreddit(data: InsertSavedSubreddit): Promise<SavedSubreddit>;
  deleteSavedSubreddit(id: number, userId: number): Promise<void>;
  
  // Reddit posting jobs
  createRedditPostingJob(data: InsertRedditPostingJob): Promise<RedditPostingJob>;
  getRedditPostingJob(id: number): Promise<RedditPostingJob | undefined>;
  updateRedditPostingJob(id: number, updates: Partial<RedditPostingJob>): Promise<RedditPostingJob>;
  getUserRedditPostingJobs(userId: number): Promise<RedditPostingJob[]>;
  
  // Post analytics
  createPostAnalytics(data: InsertPostAnalytics): Promise<PostAnalytics>;
  getPostAnalytics(ayrsharePostId: string): Promise<PostAnalytics | undefined>;
  updatePostAnalytics(ayrsharePostId: string, updates: Partial<PostAnalytics>): Promise<PostAnalytics>;
  getUserPostAnalytics(userId: number): Promise<PostAnalytics[]>;
  getPostAnalyticsByPlatform(userId: number, platform: string): Promise<PostAnalytics[]>;
  
  // CMA Vector Store for RAG agent
  createCmaVectorStore(data: InsertCmaVectorStore): Promise<CmaVectorStore>;
  getCmaVectorStore(id: number): Promise<CmaVectorStore | undefined>;
  searchCmaVectorStore(embedding: number[], limit?: number): Promise<CmaVectorStore[]>;
  deleteCmaVectorStore(id: number): Promise<void>;
  getAllCmaVectorStores(): Promise<CmaVectorStore[]>;
  
  // Twitter Outreach Agent for n8n workflow responses
  createTwitterOutreachAgent(data: InsertTwitterOutreachAgent): Promise<TwitterOutreachAgent>;
  getTwitterOutreachAgent(timestamp: Date): Promise<TwitterOutreachAgent | undefined>;
  getAllTwitterOutreachAgents(): Promise<TwitterOutreachAgent[]>;
  getTwitterOutreachAgentsByStatus(status: string): Promise<TwitterOutreachAgent[]>;
  
  // Custom Image Model Training for Flux LoRA
  createCustomImageModelTraining(data: InsertCustomImageModelTraining): Promise<CustomImageModelTraining>;
  getCustomImageModelTraining(id: string): Promise<CustomImageModelTraining | undefined>;
  getCustomImageModelTrainingsByUser(userId: number): Promise<CustomImageModelTraining[]>;
  updateCustomImageModelTraining(id: string, updates: Partial<CustomImageModelTraining>): Promise<CustomImageModelTraining>;
  getCustomImageModelTrainingStats(userId: number): Promise<{
    totalModels: number;
    totalImagesGenerated: number;
    successRate: number;
  }>;

  // Instagram Warm Lead Scraper
  createInstagramWarmLeadScraper(data: InsertInstagramWarmLeadScraper): Promise<InstagramWarmLeadScraper>;
  getInstagramWarmLeadScraper(id: number): Promise<InstagramWarmLeadScraper | undefined>;
  getAllInstagramWarmLeadScrapers(): Promise<InstagramWarmLeadScraper[]>;
  getInstagramWarmLeadScraperByUsername(username: string): Promise<InstagramWarmLeadScraper | undefined>;
  updateInstagramWarmLeadScraper(id: number, updates: Partial<InstagramWarmLeadScraper>): Promise<InstagramWarmLeadScraper>;
  deleteInstagramWarmLeadScraper(id: number): Promise<void>;
  getInstagramWarmLeadScraperStats(): Promise<{
    totalProfiles: number;
    verifiedProfiles: number;
    followedProfiles: number;
  }>;

  // Social Messages operations
  getInstagramMessages(): Promise<SocialMessage[]>;
  getInstagramMessageStats(): Promise<{
    totalMessages: number;
    totalConversations: number;
  }>;

  // Post comments
  createPostComment(comment: InsertPostComment): Promise<PostComment>;
  getPostComments(postId: string, userId: number): Promise<PostComment[]>;
  getPostCommentsByUser(userId: number): Promise<PostComment[]>;
  updatePostComment(id: number, updates: Partial<PostComment>): Promise<PostComment>;
  deletePostComment(id: number): Promise<void>;
  getPostCommentStats(postId: string): Promise<{
    totalComments: number;
    totalLikes: number;
    totalReplies: number;
  }>;
  bulkCreatePostComments(comments: InsertPostComment[]): Promise<PostComment[]>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
      tableName: 'session',
      pruneSessionInterval: 60 * 15
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    try {
      const result = await db.query.users.findFirst({
        where: eq(users.id, id)
      });

      if (!result) {
        return undefined;
      }

      return result;
    } catch (error) {
      console.error("Error getting user:", error);
      return undefined;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || null;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createUserSocialProfile(profile: Omit<InsertUserSocialProfile, "userId"> & { userId: number }): Promise<UserSocialProfile> {
    const [newProfile] = await db
      .insert(userSocialProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async getUserSocialProfile(userId: number): Promise<UserSocialProfile | undefined> {
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, userId));
    return profile || undefined;
  }

  async updateUserSocialProfile(userId: number, updates: Partial<UserSocialProfile>): Promise<UserSocialProfile> {
    const [updatedProfile] = await db
      .update(userSocialProfiles)
      .set(updates)
      .where(eq(userSocialProfiles.userId, userId))
      .returning();
    return updatedProfile;
  }

  async getAnalyticsAccounts(userId: number): Promise<AnalyticsAccount[]> {
    return await db
      .select()
      .from(analyticsAccounts)
      .where(eq(analyticsAccounts.userId, userId));
  }

  async getAnalyticsAccountByPlatform(userId: number, platform: string): Promise<AnalyticsAccount | undefined> {
    const [account] = await db
      .select()
      .from(analyticsAccounts)
      .where(and(
        eq(analyticsAccounts.userId, userId),
        eq(analyticsAccounts.platform, platform)
      ));
    return account || undefined;
  }

  async createAnalyticsAccount(account: Omit<InsertAnalyticsAccount, "userId"> & { userId: number }): Promise<AnalyticsAccount> {
    const [newAccount] = await db
      .insert(analyticsAccounts)
      .values(account)
      .returning();
    return newAccount;
  }

  async updateAnalyticsAccount(id: number, updates: Partial<AnalyticsAccount>): Promise<AnalyticsAccount> {
    const [updatedAccount] = await db
      .update(analyticsAccounts)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(analyticsAccounts.id, id))
      .returning();
    return updatedAccount;
  }

  async deleteAnalyticsAccount(id: number): Promise<void> {
    await db.delete(analyticsAccounts).where(eq(analyticsAccounts.id, id));
  }

  async getAnalyticsData(accountId: number, startDate: Date, endDate: Date): Promise<AnalyticsData[]> {
    return await db
      .select()
      .from(analyticsData)
      .where(
        and(
          eq(analyticsData.accountId, accountId),
          gte(analyticsData.date, startDate),
          lte(analyticsData.date, endDate)
        )
      )
      .orderBy(desc(analyticsData.date));
  }

  async addAnalyticsData(data: Omit<InsertAnalyticsData, "accountId"> & { accountId: number }): Promise<AnalyticsData> {
    const [newData] = await db
      .insert(analyticsData)
      .values(data)
      .returning();
    return newData;
  }

  async getUserAnalyticsAccountCount(userId: number): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(analyticsAccounts)
      .where(eq(analyticsAccounts.userId, userId));
    return result?.count || 0;
  }

  async verifyAccountOwnership(userId: number, accountId: number): Promise<boolean> {
    const [account] = await db
      .select()
      .from(analyticsAccounts)
      .where(
        and(
          eq(analyticsAccounts.id, accountId),
          eq(analyticsAccounts.userId, userId)
        )
      );
    return !!account;
  }

  async getAllAnalyticsAccountsByPlatform(platform: string): Promise<AnalyticsAccount[]> {
    return await db
      .select()
      .from(analyticsAccounts)
      .where(eq(analyticsAccounts.platform, platform));
  }

  async getLatestAnalyticsData(accountId: number): Promise<AnalyticsData | undefined> {
    const [data] = await db
      .select()
      .from(analyticsData)
      .where(eq(analyticsData.accountId, accountId))
      .orderBy(desc(analyticsData.date))
      .limit(1);
    return data;
  }

  async getAnalyticsDataNearestToDate(accountId: number, targetDate: Date): Promise<AnalyticsData | undefined> {
    const [data] = await db
      .select()
      .from(analyticsData)
      .where(eq(analyticsData.accountId, accountId))
      .orderBy(sql`ABS(EXTRACT(EPOCH FROM (date - ${targetDate})))`)
      .limit(1);
    return data;
  }

  async getVoiceCloneCount(userId: number): Promise<number> {
    // Return 0 since we no longer track voice clone generations
    return 0;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.google_id, googleId));
    return user || undefined;
  }

  async updateUserByGoogleId(googleId: string, updates: Partial<User>): Promise<User | undefined> {
    try {
      const [updatedUser] = await db
        .update(users)
        .set(updates)
        .where(eq(users.google_id, googleId))
        .returning();
      return updatedUser;
    } catch (error) {
      console.error('Error updating user by Google ID:', error);
      return undefined;
    }
  }

  async updateUser(userId: number, data: Partial<User>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async getLatestLinkedinAgentData(): Promise<LinkedinAgentData | undefined> {
    const [latestData] = await db
      .select()
      .from(linkedinAgentData)
      .orderBy(desc(linkedinAgentData.createdAt))
      .limit(1);
    return latestData;
  }

  async createLinkedinAgentData(data: InsertLinkedinAgentData): Promise<LinkedinAgentData> {
    const [newData] = await db
      .insert(linkedinAgentData)
      .values(data)
      .returning();
    return newData;
  }

  async createVideoToShortsAgent(data: InsertVideoToShortsAgent): Promise<VideoToShortsAgent> {
    const [newAgent] = await db
      .insert(videoToShortsAgent)
      .values(data)
      .returning();
    return newAgent;
  }

  async getVideoToShortsAgentsByUser(authorId: number): Promise<VideoToShortsAgent[]> {
    return await db
      .select()
      .from(videoToShortsAgent)
      .where(eq(videoToShortsAgent.authorId, authorId))
      .orderBy(desc(videoToShortsAgent.createdAt));
  }

  async getVideoToShortsAgent(id: string): Promise<VideoToShortsAgent | undefined> {
    const [agent] = await db
      .select()
      .from(videoToShortsAgent)
      .where(eq(videoToShortsAgent.id, id));
    return agent || undefined;
  }

  async updateVideoToShortsAgent(id: string, updates: Partial<VideoToShortsAgent>): Promise<VideoToShortsAgent> {
    const [updatedAgent] = await db
      .update(videoToShortsAgent)
      .set(updates)
      .where(eq(videoToShortsAgent.id, id))
      .returning();
    return updatedAgent;
  }

  async getVideoToShortsStats(authorId?: number): Promise<{
    totalVideosConverted: number;
    totalShortsGenerated: number;
    averageViralityScore: number;
  }> {
    // Get ALL entries from the entire table regardless of author
    const allProjects = await db
      .select()
      .from(videoToShortsAgent);

    // Count original videos (rows with "shorts generated successfully" in srcUrl)
    const totalVideosConverted = allProjects.filter(p => 
      p.srcUrl.includes('shorts generated successfully')
    ).length;

    // Count generated shorts (rows with Google Storage URLs)
    const totalShortsGenerated = allProjects.filter(p => 
      p.srcUrl.includes('storage.googleapis.com')
    ).length;

    // Calculate average virality score (only for generated shorts with scores)
    const shortsWithScores = allProjects.filter(p => 
      p.srcUrl.includes('storage.googleapis.com') && 
      p.viralityScore !== null && 
      p.viralityScore !== undefined
    );
    
    const averageViralityScore = shortsWithScores.length > 0 
      ? shortsWithScores.reduce((sum, p) => sum + (p.viralityScore || 0), 0) / shortsWithScores.length
      : 0;

    return {
      totalVideosConverted,
      totalShortsGenerated,
      averageViralityScore: Math.round(averageViralityScore * 10) / 10 // Round to 1 decimal place
    };
  }

  async getSavedSubreddits(userId: number): Promise<SavedSubreddit[]> {
    return await db
      .select()
      .from(savedSubreddits)
      .where(eq(savedSubreddits.userId, userId))
      .orderBy(savedSubreddits.subredditName);
  }

  async createSavedSubreddit(data: InsertSavedSubreddit): Promise<SavedSubreddit> {
    const [newSubreddit] = await db
      .insert(savedSubreddits)
      .values(data)
      .returning();
    return newSubreddit;
  }

  async deleteSavedSubreddit(id: number, userId: number): Promise<void> {
    await db
      .delete(savedSubreddits)
      .where(and(eq(savedSubreddits.id, id), eq(savedSubreddits.userId, userId)));
  }

  async createRedditPostingJob(data: InsertRedditPostingJob): Promise<RedditPostingJob> {
    const [newJob] = await db
      .insert(redditPostingJobs)
      .values(data)
      .returning();
    return newJob;
  }

  async getRedditPostingJob(id: number): Promise<RedditPostingJob | undefined> {
    const [job] = await db
      .select()
      .from(redditPostingJobs)
      .where(eq(redditPostingJobs.id, id));
    return job || undefined;
  }

  async updateRedditPostingJob(id: number, updates: Partial<RedditPostingJob>): Promise<RedditPostingJob> {
    const [updatedJob] = await db
      .update(redditPostingJobs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(redditPostingJobs.id, id))
      .returning();
    return updatedJob;
  }

  async getUserRedditPostingJobs(userId: number): Promise<RedditPostingJob[]> {
    return await db
      .select()
      .from(redditPostingJobs)
      .where(eq(redditPostingJobs.userId, userId))
      .orderBy(desc(redditPostingJobs.createdAt));
  }

  async createPostAnalytics(data: InsertPostAnalytics): Promise<PostAnalytics> {
    const [newAnalytics] = await db
      .insert(postAnalytics)
      .values(data)
      .returning();
    return newAnalytics;
  }

  async getPostAnalytics(ayrsharePostId: string): Promise<PostAnalytics | undefined> {
    const [analytics] = await db
      .select()
      .from(postAnalytics)
      .where(eq(postAnalytics.ayrsharePostId, ayrsharePostId));
    return analytics || undefined;
  }

  async updatePostAnalytics(ayrsharePostId: string, updates: Partial<PostAnalytics>): Promise<PostAnalytics> {
    const [updatedAnalytics] = await db
      .update(postAnalytics)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(postAnalytics.ayrsharePostId, ayrsharePostId))
      .returning();
    return updatedAnalytics;
  }

  async getUserPostAnalytics(userId: number): Promise<PostAnalytics[]> {
    return await db
      .select()
      .from(postAnalytics)
      .where(eq(postAnalytics.userId, userId))
      .orderBy(desc(postAnalytics.createdAt));
  }

  async getPostAnalyticsByPlatform(userId: number, platform: string): Promise<PostAnalytics[]> {
    return await db
      .select()
      .from(postAnalytics)
      .where(and(eq(postAnalytics.userId, userId), eq(postAnalytics.platform, platform)))
      .orderBy(desc(postAnalytics.createdAt));
  }

  // CMA Vector Store methods for RAG agent
  async createCmaVectorStore(data: InsertCmaVectorStore): Promise<CmaVectorStore> {
    const [newVectorStore] = await db
      .insert(cmaVectorStore)
      .values(data)
      .returning();
    return newVectorStore;
  }

  async getCmaVectorStore(id: number): Promise<CmaVectorStore | undefined> {
    const [vectorStore] = await db
      .select()
      .from(cmaVectorStore)
      .where(eq(cmaVectorStore.id, id));
    return vectorStore || undefined;
  }

  async searchCmaVectorStore(embedding: number[], limit: number = 10): Promise<CmaVectorStore[]> {
    // Use pgvector similarity search with cosine distance
    const embeddingString = `[${embedding.join(',')}]`;
    return await db
      .select()
      .from(cmaVectorStore)
      .orderBy(sql`embedding <=> ${embeddingString}`)
      .limit(limit);
  }

  async deleteCmaVectorStore(id: number): Promise<void> {
    await db
      .delete(cmaVectorStore)
      .where(eq(cmaVectorStore.id, id));
  }

  async getAllCmaVectorStores(): Promise<CmaVectorStore[]> {
    return await db
      .select()
      .from(cmaVectorStore)
      .orderBy(desc(cmaVectorStore.createdAt));
  }

  async createTwitterOutreachAgent(data: InsertTwitterOutreachAgent): Promise<TwitterOutreachAgent> {
    const [newEntry] = await db
      .insert(twitterOutreachAgent)
      .values(data)
      .returning();
    return newEntry;
  }

  async getTwitterOutreachAgent(timestamp: Date): Promise<TwitterOutreachAgent | undefined> {
    const [entry] = await db
      .select()
      .from(twitterOutreachAgent)
      .where(eq(twitterOutreachAgent.timestamp, timestamp));
    return entry || undefined;
  }

  async getAllTwitterOutreachAgents(): Promise<TwitterOutreachAgent[]> {
    return await db
      .select()
      .from(twitterOutreachAgent)
      .orderBy(desc(twitterOutreachAgent.createdAt));
  }

  async getTwitterOutreachAgentsByStatus(status: string): Promise<TwitterOutreachAgent[]> {
    return await db
      .select()
      .from(twitterOutreachAgent)
      .where(eq(twitterOutreachAgent.status, status))
      .orderBy(desc(twitterOutreachAgent.createdAt));
  }

  // Custom Image Model Training methods
  async createCustomImageModelTraining(data: InsertCustomImageModelTraining): Promise<CustomImageModelTraining> {
    const [training] = await db
      .insert(customImageModelTraining)
      .values(data)
      .returning();
    return training;
  }

  async getCustomImageModelTraining(id: string): Promise<CustomImageModelTraining | undefined> {
    const [training] = await db
      .select()
      .from(customImageModelTraining)
      .where(eq(customImageModelTraining.id, id));
    return training || undefined;
  }

  async getCustomImageModelTrainingsByUser(userId: number): Promise<CustomImageModelTraining[]> {
    return await db
      .select()
      .from(customImageModelTraining)
      .where(eq(customImageModelTraining.userId, userId))
      .orderBy(desc(customImageModelTraining.createdAt));
  }

  async updateCustomImageModelTraining(id: string, updates: Partial<CustomImageModelTraining>): Promise<CustomImageModelTraining> {
    const [training] = await db
      .update(customImageModelTraining)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customImageModelTraining.id, id))
      .returning();
    return training;
  }

  async getCustomImageModelTrainingStats(userId: number): Promise<{
    totalModels: number;
    totalImagesGenerated: number;
    successRate: number;
  }> {
    const userTrainings = await this.getCustomImageModelTrainingsByUser(userId);
    
    const totalModels = userTrainings.length;
    const successfulTrainings = userTrainings.filter(t => t.status === 'succeeded').length;
    const successRate = totalModels > 0 ? (successfulTrainings / totalModels) * 100 : 0;
    
    // Estimate images generated based on successful trainings (assume ~80 images per successful model)
    const totalImagesGenerated = successfulTrainings * 80;
    
    return {
      totalModels,
      totalImagesGenerated,
      successRate
    };
  }

  // Instagram Warm Lead Scraper methods
  async createInstagramWarmLeadScraper(data: InsertInstagramWarmLeadScraper): Promise<InstagramWarmLeadScraper> {
    const [profile] = await db.insert(instagramWarmLeadScraper).values(data).returning();
    return profile;
  }

  async getInstagramWarmLeadScraper(id: number): Promise<InstagramWarmLeadScraper | undefined> {
    try {
      const result = await db.query.instagramWarmLeadScraper.findFirst({
        where: eq(instagramWarmLeadScraper.id, id)
      });
      return result;
    } catch (error) {
      console.error('Error getting Instagram warm lead scraper:', error);
      return undefined;
    }
  }

  async getAllInstagramWarmLeadScrapers(): Promise<InstagramWarmLeadScraper[]> {
    try {
      const results = await db.query.instagramWarmLeadScraper.findMany({
        orderBy: desc(instagramWarmLeadScraper.createdAt)
      });
      return results;
    } catch (error) {
      console.error('Error getting all Instagram warm lead scrapers:', error);
      return [];
    }
  }

  async getInstagramWarmLeadScraperByUsername(username: string): Promise<InstagramWarmLeadScraper | undefined> {
    try {
      const result = await db.query.instagramWarmLeadScraper.findFirst({
        where: eq(instagramWarmLeadScraper.username, username)
      });
      return result;
    } catch (error) {
      console.error('Error getting Instagram warm lead scraper by username:', error);
      return undefined;
    }
  }

  async updateInstagramWarmLeadScraper(id: number, updates: Partial<InstagramWarmLeadScraper>): Promise<InstagramWarmLeadScraper> {
    const [profile] = await db.update(instagramWarmLeadScraper)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(instagramWarmLeadScraper.id, id))
      .returning();
    return profile;
  }

  async deleteInstagramWarmLeadScraper(id: number): Promise<void> {
    await db.delete(instagramWarmLeadScraper).where(eq(instagramWarmLeadScraper.id, id));
  }

  async getInstagramWarmLeadScraperStats(): Promise<{
    totalProfiles: number;
    verifiedProfiles: number;
    followedProfiles: number;
  }> {
    try {
      const allProfiles = await this.getAllInstagramWarmLeadScrapers();
      
      const totalProfiles = allProfiles.length;
      const verifiedProfiles = allProfiles.filter(profile => profile.isVerified).length;
      const followedProfiles = allProfiles.filter(profile => profile.followedByViewer).length;
      
      return {
        totalProfiles,
        verifiedProfiles,
        followedProfiles
      };
    } catch (error) {
      console.error('Error getting Instagram warm lead scraper stats:', error);
      return {
        totalProfiles: 0,
        verifiedProfiles: 0,
        followedProfiles: 0
      };
    }
  }

  // Social Messages operations
  async getInstagramMessages(): Promise<SocialMessage[]> {
    try {
      const result = await db.query.socialMessages.findMany({
        where: eq(socialMessages.platform, 'instagram'),
        orderBy: (messages, { desc }) => [desc(messages.createdAt)]
      });
      return result as SocialMessage[];
    } catch (error) {
      console.error('Error getting Instagram messages:', error);
      return [];
    }
  }

  async getInstagramMessageStats(): Promise<{
    totalMessages: number;
    totalConversations: number;
  }> {
    try {
      const messages = await this.getInstagramMessages();
      const totalMessages = messages.length;
      
      // Count unique conversations
      const conversationIds = new Set();
      messages.forEach(message => {
        if (message.conversationId) {
          conversationIds.add(message.conversationId);
        }
      });
      
      const totalConversations = conversationIds.size;
      
      return {
        totalMessages,
        totalConversations
      };
    } catch (error) {
      console.error('Error getting Instagram message stats:', error);
      return {
        totalMessages: 0,
        totalConversations: 0
      };
    }
  }

  // Post Comments implementation
  async createPostComment(comment: InsertPostComment): Promise<PostComment> {
    const [newComment] = await db.insert(postComments).values(comment).returning();
    return newComment;
  }

  async getPostComments(postId: string, userId: number): Promise<PostComment[]> {
    try {
      const comments = await db.query.postComments.findMany({
        where: and(
          eq(postComments.postId, postId),
          eq(postComments.userId, userId)
        ),
        orderBy: desc(postComments.createdAt)
      });
      return comments;
    } catch (error) {
      console.error('Error getting post comments:', error);
      return [];
    }
  }

  async getPostCommentsByUser(userId: number): Promise<PostComment[]> {
    try {
      const comments = await db.query.postComments.findMany({
        where: eq(postComments.userId, userId),
        orderBy: desc(postComments.createdAt)
      });
      return comments;
    } catch (error) {
      console.error('Error getting user post comments:', error);
      return [];
    }
  }

  async updatePostComment(id: number, updates: Partial<PostComment>): Promise<PostComment> {
    const [updatedComment] = await db.update(postComments)
      .set(updates)
      .where(eq(postComments.id, id))
      .returning();
    return updatedComment;
  }

  async deletePostComment(id: number): Promise<void> {
    await db.delete(postComments).where(eq(postComments.id, id));
  }

  async getPostCommentStats(postId: string): Promise<{
    totalComments: number;
    totalLikes: number;
    totalReplies: number;
  }> {
    try {
      const comments = await db.query.postComments.findMany({
        where: eq(postComments.postId, postId)
      });
      
      const totalComments = comments.length;
      const totalLikes = comments.reduce((sum, comment) => sum + (comment.likesCount || 0), 0);
      const totalReplies = comments.reduce((sum, comment) => sum + (comment.repliesCount || 0), 0);
      
      return {
        totalComments,
        totalLikes,
        totalReplies
      };
    } catch (error) {
      console.error('Error getting post comment stats:', error);
      return {
        totalComments: 0,
        totalLikes: 0,
        totalReplies: 0
      };
    }
  }

  async bulkCreatePostComments(comments: InsertPostComment[]): Promise<PostComment[]> {
    try {
      const newComments = await db.insert(postComments).values(comments).returning();
      return newComments;
    } catch (error) {
      console.error('Error bulk creating post comments:', error);
      throw error;
    }
  }

  // Post Analytics methods
  async createPostAnalytics(data: InsertPostAnalytics): Promise<PostAnalytics> {
    const [newAnalytics] = await db
      .insert(postAnalytics)
      .values(data)
      .returning();
    return newAnalytics;
  }

  async getPostAnalytics(ayrsharePostId: string): Promise<PostAnalytics | undefined> {
    const [analytics] = await db
      .select()
      .from(postAnalytics)
      .where(eq(postAnalytics.ayrsharePostId, ayrsharePostId));
    return analytics;
  }

  async updatePostAnalytics(ayrsharePostId: string, updates: Partial<PostAnalytics>): Promise<PostAnalytics> {
    const [updatedAnalytics] = await db
      .update(postAnalytics)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(postAnalytics.ayrsharePostId, ayrsharePostId))
      .returning();
    return updatedAnalytics;
  }

  async getUserPostAnalytics(userId: number): Promise<PostAnalytics[]> {
    return await db
      .select()
      .from(postAnalytics)
      .where(eq(postAnalytics.userId, userId))
      .orderBy(desc(postAnalytics.lastUpdated));
  }

  async getPostAnalyticsByPlatform(userId: number, platform: string): Promise<PostAnalytics[]> {
    return await db
      .select()
      .from(postAnalytics)
      .where(
        and(
          eq(postAnalytics.userId, userId),
          eq(postAnalytics.platform, platform)
        )
      )
      .orderBy(desc(postAnalytics.lastUpdated));
  }
}

export const storage = new DatabaseStorage();