import { Router } from "express";
import { uploadMedia } from "./ayrshare";
import { join } from "path";
import fs from "fs";
import { db } from "../db";
import { userSocialProfiles, userSocialProfileAnalytics, userPosts, platformPosts, twitterPostsStats, facebookPostsStats, youtubePostsStats, tiktokPostsStats, postComments, deletedPosts } from "@shared/schema";
import type { UserSocialProfile, PlatformPost, UserPost } from "@shared/schema";
import { eq, and, not, desc, sql, type SQL } from "drizzle-orm";
import { createAyrshareHeaders } from "../utils/ayrshare";
import { storage } from "../storage";

// API key for Ayrshare (optional)
const AYRSHARE_API_KEY = process.env.AYRSHARE_API_KEY || "";

// Log warning if Ayrshare is not configured
if (!AYRSHARE_API_KEY) {
  console.warn("⚠️  Ayrshare API key not configured. Social media features will be disabled.");
  console.warn("   To enable, set AYRSHARE_API_KEY environment variable.");
}

// Ayrshare private domain extension for user account connections
const AYRSHARE_DOMAIN_EXTENSION = "id-fag98";

type UserWithId = { id: number; username: string };

// Type interfaces
interface AyrsharePostResponse {
  posts: Array<{
    id: string;
    refId: string;
    profileTitle: string;
    postIds: Array<{
      platform: string;
      id: string;
      postUrl?: string;
      status?: string;
      error?: string;
    }>;
  }>;
}

interface AccountData {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  id: string;
  lastUpdated?: Date;
}

interface PostData {
  id?: string;
  post: string;
  scheduleDate?: string | null;
  analyticsData?: Record<string, any>;
  followerCount?: number;
  viewsCount?: number;
  engagementRate?: string;
  audienceData?: Record<string, any>;
  collectedAt?: Date;
}

interface SocialProfileData {
  userId: number; 
  profileKey: string;
  refId: string;
  title: string;
  privateKey: string;
  platform: string;
  displayName: string | null;
  username: string | null;
  profileUrl: string | null;
  userImage: string | null;
  platformAccountId: string;
  status: 'active' | 'inactive';
  updatedAt: Date;
  jwt?: string;
}

interface PlatformPostData {
  platform: string;
  id: string;
  postUrl?: string;
  status?: string;
  error?: string;
}

interface AyrsharePostId {
  platform: string;
  id: string;
  postUrl?: string;
  status?: string;
  error?: string;
}

interface HistoryPost {
  id: string;
  post: string;
  platforms: string[];
  scheduleDate?: { utc: string } | string | null;
  created?: string;
  type?: string;
  status: string;
  mediaUrls: string[];
  errors?: any[];
}

interface AyrshareDisplayName {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  id: string;
}

interface AyrshareAccount {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  id: string;
  pageName?: string;
  userId?: string;
  refreshDaysRemaining?: number;
  refreshRequired?: string;
  type?: string;
  subscriptionType?: string;
  verifiedType?: string;
  created?: string;
}

type AyrshareResponse = {
  posts: Array<{
    id: string;
    refId: string;
    profileTitle: string;
    status: string;
    postIds: Array<{
      platform: string;
      id: string;
      postUrl?: string;
      status?: string;
      error?: string;
    }>;
  }>;
};

type OrderDirection = "asc" | "desc";

function sqlPlatform(platform: string): string {
  return platform.toLowerCase();
}



function validatePrivateKey(key: string): boolean {
  return key.includes('-----BEGIN RSA PRIVATE KEY-----') && 
         key.includes('-----END RSA PRIVATE KEY-----');
}

function formatPrivateKey(key: string): string {
  // If key already has proper format, return as is
  if (validatePrivateKey(key)) {
    return key.replace(/\r\n/g, '\n');
  }

  // Otherwise format with exact headers and line breaks
  const cleanKey = key.split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .join('\n');

  return `-----BEGIN RSA PRIVATE KEY-----\n${cleanKey}\n-----END RSA PRIVATE KEY-----`.replace(/\r\n/g, '\n');
}

const router = Router();

// Helper function to check if Ayrshare is configured
function isAyrshareConfigured(): boolean {
  return !!AYRSHARE_API_KEY;
}

// Add profile creation endpoint
router.post("/create-profile", async (req, res) => {
  if (!req.user?.id) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    if (!isAyrshareConfigured()) {
      return res.status(503).json({ 
        error: "Ayrshare integration not configured",
        message: "Social media features are currently unavailable. Please contact support to enable this feature."
      });
    }

    // Get the private key from our utility function
    const { getPrivateKey } = await import("../utils/ayrshare");
    const privateKey = getPrivateKey();

    if (!privateKey) {
      return res.status(503).json({ 
        error: "Ayrshare private key not configured",
        message: "Social media authentication is not set up. Please contact support."
      });
    }

    // Create profile request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/profiles", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: `User Profile ${req.user!.id}`,
        privateKey: privateKey
      })
    });

    if (!response.ok) {
      const errorText = await response.text(); 
      console.error("Ayrshare API Error:", {
        status: response.status,
        response: errorText
      });
      throw new Error(`Failed to create Ayrshare profile: ${errorText}`);
    }

    const data = await response.json();
    console.log("Ayrshare profile created:", data);

    // Store profile information in database
    const [profile] = await db
      .insert(userSocialProfiles)
      .values({
        userId: req.user!.id,
        platform: "ayrshare", // Default platform
        profileKey: data.profileKey,
        refId: data.refId,
        title: data.title || `User Profile ${req.user!.id}`,
        privateKey: privateKey,
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();

    res.json({
      success: true,
      message: "Social profile created successfully",
      profile
    });

  } catch (error) {
    console.error("Error creating social profile:", error);
    res.status(500).json({
      error: "Failed to generate social profile",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add connect endpoint for social account connections
router.post("/connect", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's profile from database
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    if (!profile || !profile.profileKey) {
      return res.status(400).json({ 
        error: "No social profile found. Please generate a profile first." 
      });
    }

    // Check if private key is missing from config
    if (!AYRSHARE_PRIVATE_KEY) {
      console.log("Private key missing from config file for user", req.user!.id);
      return res.status(400).json({ 
        error: "Private key is missing from config file. Please contact support." 
      });
    }

    // Generate JWT using Ayrshare API
    const jwtResponse = await fetch("https://api.ayrshare.com/api/profiles/generateJWT", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        domain: AYRSHARE_DOMAIN_EXTENSION,
        privateKey: AYRSHARE_PRIVATE_KEY.trim(),
        profileKey: profile.profileKey
      })
    });

    if (!jwtResponse.ok) {
      const errorText = await jwtResponse.text();
      console.error("Ayrshare JWT generation error:", {
        status: jwtResponse.status,
        response: errorText
      });
      throw new Error(`Failed to generate JWT: ${errorText}`);
    }

    const jwtData = await jwtResponse.json();
    console.log("JWT generated successfully:", { url: jwtData.url });

    res.json({
      success: true,
      url: jwtData.url,
      message: "JWT generated successfully for social account connections"
    });

  } catch (error) {
    console.error("Error generating JWT connection URL:", error);
    res.status(500).json({
      error: "Failed to generate connection URL",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Interface for query results
interface AnalyticsRecord {
  userId: number;
  profileId: number;
  platform: string;
  followerCount: number;
  viewsCount: number;
  engagementRate: string;
  audienceData: Record<string, any>;
  analyticsData: Record<string, any>;
  collectedAt: Date;
  id?: number;
}

// Type guard for user
function isUserWithId(user: any): user is UserWithId {
  return user && typeof user.id === 'number' && typeof user.username === 'string';
}

// Helper function to process platform analytics data
interface AnalyticsResult {
  analytics?: any;
  currentStats?: {
    followerCount: number;
    viewsCount: number;
    engagementRate: string;
    audienceData?: any;
  };
  error?: string;
  status: string;
  code?: number;
  message?: string;
  lastUpdated?: Date;
}

async function processPlatformAnalytics(platform: string, platformData: PlatformData, profile: UserSocialProfile, userId: number): Promise<AnalyticsResult> {
  console.log(`Starting to process ${platform} analytics:`, {
    hasData: !!platformData,
    dataType: platformData?.type,
    analyticsPresent: !!platformData?.analytics
  });

  if (!platformData?.analytics) {
    console.log(`No analytics data for ${platform}:`, platformData);
    return {
      error: platformData?.error || "No analytics data available",
      status: "error",
      code: platformData?.code || 404
    };
  }

  try {
    // Prepare analytics data for database
    const analyticsData = {
      userId,
      platform: sqlPlatform(platform),
      status: 'success',
      followerCount: parseInt(String(
        platformData.analytics?.followerCount || 
        platformData.analytics?.subscriberCount || 
        platformData.analytics?.followersCount || 
        0
      )),
      viewsCount: parseInt(String(
        platformData.analytics?.viewsCount || 
        platformData.analytics?.viewsCountTotal || 
        platformData.analytics?.impressions || 
        0
      )),
      engagementRate: String(
        platformData.analytics?.engagementRate || 
        ((platformData.analytics?.likes || 0) / (platformData.analytics?.viewsCount || 1) * 100).toFixed(2)
      ),
      rawAnalytics: platformData,
      currentStats: platformData.currentStats || null,
      audienceAges: platformData.analytics?.audienceAges || null,
      audienceCountries: platformData.analytics?.audienceCountries || null,
      audienceGenders: platformData.analytics?.audienceGenders || null,
      lastUpdated: platformData.lastUpdated ? new Date(platformData.lastUpdated) : null,
      collectedAt: new Date()
    };

    console.log(`Processing ${platform} analytics with data:`, analyticsData);

    // Insert into user_socialprofile_analytics
    const [result] = await db
      .insert(userSocialProfileAnalytics)
      .values(analyticsData)
      .returning();

    console.log(`Successfully stored ${platform} analytics:`, result);

    return {
      analytics: platformData.analytics,
      currentStats: {
        followerCount: analyticsData.followerCount,
        viewsCount: analyticsData.viewsCount,
        engagementRate: analyticsData.engagementRate,
        audienceData: analyticsData.audienceAges
      },
      status: "success",
      lastUpdated: analyticsData.lastUpdated || undefined
    };
  } catch (error) {
    console.error(`Error processing ${platform} analytics:`, error);
    return {
      error: error instanceof Error ? error.message : String(error),
      status: "error",
      code: 500
    };
  }
}

// Add analytics/social endpoint
// Interface for API response data
interface PlatformAnalytics {
  followerCount?: number;
  subscriberCount?: number; 
  followersCount?: number;
  viewsCount?: number;
  viewsCountTotal?: number;
  impressions?: number;
  engagementRate?: string;
  audienceAges?: Record<string, any>;
  audienceCountries?: Record<string, any>;
  audienceGenders?: Record<string, any>;
}

interface PlatformStats {
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  impressions?: number;
  engagement?: number;
  retweets?: number;
  replies?: number;
  reach?: number;
  clicks?: number;
  reactions?: number;
}

interface PlatformData {
  analytics?: PlatformAnalytics & PlatformStats;
  status?: string;
  message?: string;
  code?: number;
  id?: string;
  lastUpdated?: string;
  currentStats?: PlatformStats;
  error?: string;
  type?: string;
}

interface ApiResponse {
  [key: string]: PlatformData | any;
}

router.post("/analytics/social", async (req, res) => {
  if (!isUserWithId(req.user)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const user = req.user;

  try {
    // Get user's profile for API key
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    // Make request to Ayrshare API with all supported platforms
    const response = await fetch("https://api.ayrshare.com/api/analytics/social", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        platforms: ["bluesky", "facebook", "instagram", "twitter", "linkedin", "pinterest", "tiktok", "youtube"]
      })
    });

    let responseData;
    try {
      responseData = await response.json();
      console.log('Received API response:', responseData);
    } catch (error) {
      console.error("Failed to parse response:", error);
      throw new Error("Invalid API response");
    }

    // Process each platform's data regardless of overall API status
    const successfulPlatforms: string[] = [];
    const errors: Array<{platform: string, error: string}> = [];

    // Process platform data if available
    if (responseData) {
      const analyticsPromises = Object.entries(responseData).map(async ([platform, platformData]: [string, any]) => {
        // Skip non-platform fields and platforms without analytics
        if (
          platform === 'status' || 
          platform === 'message' || 
          platform === 'action' || 
          platform === 'code' ||
          !platformData?.analytics
        ) {
          return null;
        }

        try {
          console.log(`Processing ${platform} analytics:`, { 
            hasAnalytics: !!platformData.analytics,
            profileId: platformData.id
          });

          // First, check for existing non-first-stats record
          const [existingStats] = await db
            .select()
            .from(userSocialProfileAnalytics)
            .where(
              and(
                eq(userSocialProfileAnalytics.userId, user.id),
                eq(userSocialProfileAnalytics.platform, platform.toLowerCase()),
                eq(userSocialProfileAnalytics.firstStats, false)
              )
            );

          // Extract analytics data with platform-specific field mapping
          let followerCount = null;
          let viewsCount = null;
          
          // Platform-specific follower count extraction
          if (platform.toLowerCase() === 'youtube') {
            followerCount = platformData.analytics?.subscriberCount || null;
            viewsCount = platformData.analytics?.viewsCount || platformData.analytics?.views || null;
          } else if (platform.toLowerCase() === 'tiktok') {
            followerCount = platformData.analytics?.followerCount || null;
            viewsCount = platformData.analytics?.viewsCountTotal || null;
          } else if (platform.toLowerCase() === 'twitter') {
            followerCount = platformData.analytics?.followersCount || null;
            viewsCount = platformData.analytics?.impressions || null;
          } else if (platform.toLowerCase() === 'facebook') {
            followerCount = platformData.analytics?.followersCount || platformData.analytics?.fanCount || null;
            viewsCount = platformData.analytics?.pageVideoViews || platformData.analytics?.pageImpressions || null;
          } else if (platform.toLowerCase() === 'instagram') {
            followerCount = platformData.analytics?.followersCount || null;
            viewsCount = platformData.analytics?.viewsCount || platformData.analytics?.reachCount || null;
          } else if (platform.toLowerCase() === 'linkedin') {
            followerCount = platformData.analytics?.followersCount || null;
            viewsCount = platformData.analytics?.impressions || null;
          } else {
            // Fallback for other platforms
            followerCount = platformData.analytics?.followerCount || 
                          platformData.analytics?.subscriberCount || 
                          platformData.analytics?.followersCount || 
                          null;
            viewsCount = platformData.analytics?.viewsCount || 
                      platformData.analytics?.viewsCountTotal || 
                      platformData.analytics?.impressions || 
                      null;
          }
          
          const analytics = {
            userId: user.id,
            platform: sqlPlatform(platform),
            status: platformData.status || 'success',
            errorMessage: platformData.message || null,
            errorCode: platformData.code || null,
            followerCount: followerCount,
            viewsCount: viewsCount,
            engagementRate: String(platformData.analytics?.engagementRate || '0'),
            rawAnalytics: platformData,
            currentStats: platformData.currentStats || null,
            audienceAges: platformData.analytics?.audienceAges || null,
            audienceCountries: platformData.analytics?.audienceCountries || null,
            audienceGenders: platformData.analytics?.audienceGenders || null,
            lastUpdated: platformData.lastUpdated ? new Date(platformData.lastUpdated) : new Date(),
            collectedAt: new Date(),
            updatedAt: new Date()
          };

          console.log(`Processing analytics for ${platform}:`, {
            isUpdate: !!existingStats,
            followerCount: analytics.followerCount,
            viewsCount: analytics.viewsCount,
            engagementRate: analytics.engagementRate,
            platformSpecificData: {
              youtube_subscriberCount: platform.toLowerCase() === 'youtube' ? platformData.analytics?.subscriberCount : undefined,
              tiktok_followerCount: platform.toLowerCase() === 'tiktok' ? platformData.analytics?.followerCount : undefined,
              twitter_followersCount: platform.toLowerCase() === 'twitter' ? platformData.analytics?.followersCount : undefined
            }
          });

          let result;
          if (existingStats) {
            // Update existing record
            [result] = await db
              .update(userSocialProfileAnalytics)
              .set(analytics)
              .where(eq(userSocialProfileAnalytics.id, existingStats.id))
              .returning();
            console.log(`Updated existing ${platform} analytics:`, result);
          } else {
            // Check if this is the first time we're storing stats for this platform
            const [firstTimeCheck] = await db
              .select()
              .from(userSocialProfileAnalytics)
              .where(
                and(
                  eq(userSocialProfileAnalytics.userId, user.id),
                  eq(userSocialProfileAnalytics.platform, platform.toLowerCase())
                )
              );

            // Insert new record
            [result] = await db
              .insert(userSocialProfileAnalytics)
              .values({
                ...analytics,
                firstStats: !firstTimeCheck,
                platform: sqlPlatform(platform)
              })
              .returning();
            console.log(`Created new ${platform} analytics record:`, result);
          }

          successfulPlatforms.push(platform);
          return result;
        } catch (error) {
          console.error(`Database error for ${platform}:`, error);
          errors.push({ 
            platform, 
            error: error instanceof Error ? error.message : String(error)
          });
          return null;
        }
      });

      const results = await Promise.allSettled(analyticsPromises);
      console.log('Analytics storage results:', results);
    }

    // Return response with platform-specific status
    return res.json({
      status: successfulPlatforms.length > 0 ? 'success' : 'error',
      message: successfulPlatforms.length > 0 
        ? `Successfully processed analytics for: ${successfulPlatforms.join(', ')}`
        : 'No platform data was processed',
      errors: errors.length > 0 ? errors : undefined,
      data: responseData
    });

  } catch (error) {
    console.error("Error processing analytics:", error);
    res.status(500).json({
      error: "Failed to process analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// JWT Generation endpoint
router.post("/generate-jwt", async (req, res) => {
  if (!req.user?.id) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's social profile
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, req.user!.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    if (!profile) {
      return res.status(404).json({
        error: "Profile not found",
        details: "No active social profile found. Please create a profile first."
      });
    }

    // Use private key from config file
    if (!AYRSHARE_PRIVATE_KEY) {
      console.error("Missing private key in config file");
      throw new Error("Missing required Ayrshare credentials");
    }
    
    let privateKey = AYRSHARE_PRIVATE_KEY.trim();

    console.log("JWT Generation Request:", {
      profileId: profile.id,
      profileKey: profile.profileKey,
      hasPrivateKey: !!privateKey,
      privateKeyLength: privateKey.length,
      privateKeyStart: privateKey.substring(0, 10) + "...",
      privateKeyEnd: "..." + privateKey.substring(privateKey.length - 10)
    });

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/profiles/generateJWT", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY.substring(0, 10)}...`
      },
      body: JSON.stringify({
        profileKey: profile.profileKey,
        privateKey: privateKey
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Ayrshare API Error:", {
        status: response.status,
        response: errorText
      });
      throw new Error(`Ayrshare API error: ${errorText}`);
    }

    const data = await response.json();
    
    // Update profile with JWT
    await db
      .update(userSocialProfiles)
      .set({
        jwt: (data as any).jwt,
        updatedAt: new Date()
      })
      .where(eq(userSocialProfiles.id, profile.id));

    res.json({
      jwt: (data as any).jwt,
      expiresIn: (data as any).expiresIn
    });
  } catch (error) {
    console.error("Error generating JWT:", error);
    res.status(500).json({
      error: "Failed to generate JWT",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add media upload endpoint
router.post("/upload-media", uploadMedia);

// Create post endpoint
router.post("/create-post", async (req, res) => {
  const user = req.user as UserWithId;
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { post, platforms, mediaUrls, scheduleDate, youTubeOptions, facebookOptions, faceBookOptions, instagramOptions, linkedInOptions, twitterOptions, redditOptions } = req.body;
    // Merge Facebook options from both possible field names
    const mergedFacebookOptions = { ...facebookOptions, ...faceBookOptions };
    
    console.log('Received post request:', {
      userId: user.id,
      post,
      platforms,
      mediaUrls,
      scheduleDate,
      youTubeOptions,
      facebookOptions: mergedFacebookOptions,
      instagramOptions,
      linkedInOptions,
      twitterOptions,
      redditOptions
    });

    // Check if this is a Stories post (has stories: true in either Instagram or Facebook options)
    const isStoriesPost = (instagramOptions?.stories === true) || (mergedFacebookOptions?.stories === true);
    
    // Validate required fields - skip content validation for Stories posts
    if (!isStoriesPost && (!post || typeof post !== 'string' || post.trim() === '')) {
      return res.status(400).json({
        error: "Failed to create post",
        details: "Post content is required"
      });
    }
    
    // For Stories posts, ensure we have a post field (even if empty) for API compatibility
    const finalPostContent = isStoriesPost && (!post || post.trim() === '') ? '' : post.trim();

    if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
      return res.status(400).json({
        error: "Failed to create post",
        details: "At least one platform must be selected"
      });
    }

    // Additional validation for YouTube posts
    if (platforms.includes('youtube') && (!youTubeOptions || !youTubeOptions.title)) {
      return res.status(400).json({
        error: "Failed to create post",
        details: "Title is required for YouTube posts"
      });
    }

    // Additional validation for Facebook Reels
    if (platforms.includes('facebook') && mergedFacebookOptions?.reels && !mergedFacebookOptions.title) {
      return res.status(400).json({
        error: "Failed to create post",
        details: "Title is required for Facebook Reels"
      });
    }

    // Additional validation for Reddit posts
    if (platforms.includes('reddit')) {
      if (!redditOptions || !redditOptions.title || !redditOptions.subreddit) {
        return res.status(400).json({
          error: "Failed to create post",
          details: "Reddit title and subreddit are required for Reddit posts"
        });
      }
    }

    // Get user's social profile
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile || !profile.profileKey) {
      return res.status(400).json({
        error: "Failed to create post",
        details: "No social profile found. Please generate a profile first."
      });
    }

    // Build request body for Ayrshare API
    const requestBody: any = {
      post: finalPostContent,
      platforms,
      ...(mediaUrls && mediaUrls.length > 0 && { mediaUrls }),
      ...(youTubeOptions && { youTubeOptions }),
      ...(Object.keys(mergedFacebookOptions).length > 0 && { facebookOptions: mergedFacebookOptions }),
      ...(instagramOptions && { instagramOptions }),
      ...(linkedInOptions && { linkedInOptions }),
      ...(redditOptions && { redditOptions }),
      // Only add Twitter options if explicitly provided
      ...(twitterOptions && { twitterOptions })
    };

    // Add scheduleDate if provided
    if (scheduleDate) {
      const localDate = new Date(scheduleDate);
      const utcDate = new Date(localDate.getTime() - (localDate.getTimezoneOffset() * 60000));
      requestBody.scheduleDate = utcDate.toISOString();
    }

    console.log('Sending to Ayrshare API:', JSON.stringify(requestBody, null, 2));

    // Make request to Ayrshare API with Bearer token authentication
    const response = await fetch("https://app.ayrshare.com/api/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
      },
      body: JSON.stringify(requestBody)
    });

    let data;
    try {
      data = await response.json();
      console.log('Ayrshare API Response:', JSON.stringify(data, null, 2));
    } catch (parseError) {
      console.error('Failed to parse Ayrshare API response:', parseError);
      throw new Error(`Invalid response from Ayrshare API: ${response.statusText}`);
    }

    // Handle Ayrshare API errors more gracefully
    if (!response.ok) {
      console.error('Ayrshare API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: data,
        requestBody
      });

      // Check for specific error patterns
      if (data && data.posts && data.posts[0] && data.posts[0].errors) {
        const errors = data.posts[0].errors;
        
        // Check for Twitter connection error (code 111)
        const twitterError = errors.find((e: any) => e.code === 111 && e.platform === 'twitter');
        if (twitterError) {
          throw new Error(`Twitter connection issue: ${twitterError.message}. This is usually temporary - please try again in a few minutes.`);
        }
        
        // Check for Threads-specific errors
        const threadsError = errors.find((e: any) => e.platform === 'threads');
        if (threadsError) {
          throw new Error(`Threads posting error: ${threadsError.message || 'Unknown Threads API error'}`);
        }
        
        // Return the first error found
        throw new Error(`Posting error: ${errors[0].message || 'Unknown API error'}`);
      }

      // Generic error fallback
      const errorMessage = data?.message || data?.error || response.statusText || 'Unknown error';
      throw new Error(`Failed to create post: ${errorMessage}`);
    }

    // Validate response structure
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response structure from Ayrshare API');
    }

    // Begin transaction for database operations
    const tx = await db.transaction(async (tx) => {
      try {
        // Store the post in our database
        if (!data.posts || !Array.isArray(data.posts) || data.posts.length === 0) {
          console.warn('Unexpected Ayrshare response structure:', data);
          throw new Error('No posts data in Ayrshare response');
        }

        const postData = data.posts[0];
        
        // Validate postData structure
        if (!postData || typeof postData !== 'object') {
          throw new Error('Invalid post data structure in Ayrshare response');
        }

        // Handle error posts - save them as failed for retry later
        if (postData.status === 'error') {
          const [userPost] = await tx
            .insert(userPosts)
            .values({
              userId: user.id,
              content: post.trim(),
              ayrsharePostId: postData.id,
              ayrshareRefId: postData.refId,
              profileTitle: postData.profileTitle,
              platform: platforms[0],
              status: 'failed',
              scheduledTime: scheduleDate ? new Date(scheduleDate) : null,
              createdAt: new Date(),
              updatedAt: new Date()
            })
            .returning();

          console.log('Created failed post for retry:', userPost);
          
          // Return error info for frontend handling
          throw new Error(postData.errors?.[0]?.message || 'Post failed - saved for retry');
        }
        
        // Handle both scheduled and immediate posts
        if (postData.status === 'scheduled') {
          // For scheduled posts
          const [userPost] = await tx
            .insert(userPosts)
            .values({
              userId: user.id,
              content: post.trim(),
              ayrsharePostId: postData.id,
              ayrshareRefId: postData.refId,
              profileTitle: postData.profileTitle, 
              platform: platforms[0], // Single platform for now
              status: 'scheduled',
              scheduledTime: scheduleDate ? new Date(scheduleDate) : null,
              createdAt: new Date(),
              updatedAt: new Date()
            })
            .returning();

          console.log('Created scheduled post:', userPost);
          return postData;
        }

        // For immediate posts, handle thread responses differently
        for (const platformPost of postData.postIds || []) {
          console.log('Processing platform post:', platformPost);

          const platform = platformPost.platform.toLowerCase();
          
          // Create user post first
          const [userPost] = await tx
            .insert(userPosts)
            .values({
              userId: user.id,
              content: post.trim(),
              ayrsharePostId: postData.id,
              ayrshareRefId: postData.refId,
              profileTitle: postData.profileTitle,
              platform,
              platformPostId: platformPost.id,
              postUrl: platformPost.postUrl || null,
              status: platformPost.status || 'success',
              scheduledTime: scheduleDate ? new Date(scheduleDate) : null,
              createdAt: new Date(),
              updatedAt: new Date()
            })
            .returning();

          console.log('Created user post:', userPost);

          // Special handling for Twitter thread responses
          if (platform === 'twitter' && platformPost && typeof platformPost === 'object' && 'posts' in platformPost) {
            // For thread posts, use first tweet's ID as platformPostId and store full thread data
            const threadData = (platformPost as any).posts;
            const firstTweet = threadData[0];

            if (!firstTweet || !firstTweet.id) {
              console.error('Invalid thread data structure:', threadData);
              throw new Error('Invalid thread response from Twitter');
            }

            console.log('Processing Twitter thread, first tweet:', firstTweet);

            const [platformPostResult] = await tx
              .insert(platformPosts)
              .values({
                userPostId: userPost.id,
                platform,
                platformPostId: firstTweet.id,
                postUrl: firstTweet.postUrl || null,
                status: platformPost.status || 'success',
                error: platformPost.error || null,
                threadsData: threadData,
                createdAt: new Date(),
                updatedAt: new Date()
              })
              .returning();

            console.log('Created platform post for thread:', platformPostResult);
          } else {
            // Handle non-thread posts as before
            const [platformPostResult] = await tx
              .insert(platformPosts)
              .values({
                userPostId: userPost.id,
                platform,
                platformPostId: platformPost.id,
                postUrl: platformPost.postUrl || null,
                status: platformPost.status || 'success',
                error: platformPost.error || null,
                createdAt: new Date(),
                updatedAt: new Date()
              })
              .returning();

            console.log('Created platform post:', platformPostResult);
          }
        }

        return postData;
      } catch (error) {
        console.error('Error in database transaction:', error);
        throw error;
      }
    });

    console.log('Transaction completed successfully:', tx);

    res.json(data);
  } catch (error) {
    console.error("Error creating post:", error);
    
    // Provide more specific error messages for debugging
    let errorMessage = "Unknown error occurred";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else if (error && typeof error === 'object') {
      errorMessage = JSON.stringify(error);
    }
    
    res.status(500).json({
      error: "Failed to create post",
      details: errorMessage,
      timestamp: new Date().toISOString()
    });
  }
});

// Add profile status check endpoint
router.get("/profile-status", async (req, res) => {
  if (!isUserWithId(req.user)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const user = req.user;

  try {
    // Query for any social profile for this user
    const profiles = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    console.log("Profile status check:", {
      userId: req.user!.id,
      profileCount: profiles.length,
      profilesFound: profiles.map(p => ({
        id: p.id,
        platform: p.platform,
        status: p.status
      }))
    });

    if (!profiles.length) {
      return res.status(404).json({ 
        error: "No social profile found",
        message: "Please generate a profile first"
      });
    }

    // Get active social accounts
    const connectedAccounts = profiles.filter(p => p.status === 'active');

    res.json({ 
      status: "success",
      message: "Social profile found",
      profile: {
        id: profiles[0].id,
        title: profiles[0].title,
        hasProfile: true,
        platform: profiles[0].platform,
        status: profiles[0].status,
        connectedPlatforms: connectedAccounts.map(acc => ({
          platform: acc.platform,
          status: acc.status,
          displayName: acc.displayName
        }))
      }
    });
  } catch (error) {
    console.error("Error checking social profile status:", error);
    res.status(500).json({
      error: "Failed to find social profile",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add endpoint to get user's social profile
router.get("/profile", async (req, res) => {
  if (!isUserWithId(req.user)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const user = req.user;

  try {
    // Query directly from the database
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile) {
      return res.status(404).json({ error: "No social profile found" });
    }

    res.json(profile);
  } catch (error) {
    console.error("Error fetching social profile:", error);
    res.status(500).json({ error: "Failed to fetch social profile" });
  }
});

// Helper function to detect if content should be a Twitter thread
function shouldBeTwitterThread(content: string, platforms: string[]): boolean {
  return platforms.includes('twitter') && content.includes('\n\n');
}

// Update the post statistics endpoint
router.post("/post-statistics/:postId", async (req, res) => {
  if (!isUserWithId(req.user)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const user = req.user;
  const { postId } = req.params;

  try {
    // First get the post to determine its platform
    const [post] = await db
      .select()
      .from(userPosts)
      .where(
        and(
          eq(userPosts.userId, user.id),
          eq(userPosts.ayrsharePostId, postId)
        )
      );

    if (!post || !post.platform) {
      return res.status(404).json({ error: "Post not found or platform not specified" });
    }

    // Get post statistics from Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/post/analytics", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id: postId })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ayrshare API error: ${errorText}`);
    }

    const data = await response.json();
    console.log('Received post analytics:', data);

    // Store data in platform-specific table
    let result;
    switch (post.platform?.toLowerCase()) {
      case 'youtube': {
        const statsData = {
          userPostId: post.id,
          platformPostId: postId,
          views: data.views || 0,
          likes: data.likes || 0,
          comments: data.comments || 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const [existingStats] = await db
          .select()
          .from(youtubePostsStats)
          .where(eq(youtubePostsStats.platformPostId, postId));

        if (existingStats) {
          [result] = await db
            .update(youtubePostsStats)
            .set({
              views: data.views || existingStats.views,
              likes: data.likes || existingStats.likes,
              comments: data.comments || existingStats.comments,
              updatedAt: new Date()
            })
            .where(eq(youtubePostsStats.id, existingStats.id))
            .returning();
        } else {
          [result] = await db
            .insert(youtubePostsStats)
            .values(statsData)
            .returning();
        }
        break;
      }
      case 'tiktok': {
        const tiktokData = {
          userPostId: post.id,
          platformPostId: postId,
          videoViews: data.views || 0,
          likeCount: data.likes || 0,
          commentsCount: data.comments || 0,
          shares: data.shares || 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const [existingStats] = await db
          .select()
          .from(tiktokPostsStats)
          .where(eq(tiktokPostsStats.platformPostId, postId));

        if (existingStats) {
          [result] = await db
            .update(tiktokPostsStats)
            .set({
              videoViews: data.views || existingStats.videoViews,
              likeCount: data.likes || existingStats.likeCount,
              commentsCount: data.comments || existingStats.commentsCount,
              shares: data.shares || existingStats.shares,
              updatedAt: new Date()
            })
            .where(eq(tiktokPostsStats.id, existingStats.id))
            .returning();
        } else {
          [result] = await db
            .insert(tiktokPostsStats)
            .values(tiktokData)
            .returning();
        }
        break;
      }
      case 'twitter': {
        const twitterData = {
          userPostId: post.id,
          platformPostId: postId,
          postUrl: `https://twitter.com/i/status/${postId}`,
          impressions: data.impressions || 0,
          likes: data.likes || 0,
          retweets: data.retweets || 0,
          replies: data.replies || 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const [existingStats] = await db
          .select()
          .from(twitterPostsStats)
          .where(eq(twitterPostsStats.platformPostId, postId));

        if (existingStats) {
          [result] = await db
            .update(twitterPostsStats)
            .set({
              impressions: data.impressions || existingStats.impressions,
              likes: data.likes || existingStats.likes,
              retweets: data.retweets || existingStats.retweets,
              replies: data.replies || existingStats.replies,
              updatedAt: new Date()
            })
            .where(eq(twitterPostsStats.id, existingStats.id))
            .returning();
        } else {
          [result] = await db
            .insert(twitterPostsStats)
            .values(twitterData)
            .returning();
        }
        break;
      }
      case 'facebook': {
        const facebookData = {
          userPostId: post.id,
          platformPostId: postId,
          postUrl: `https://facebook.com/post/${postId}`,
          status: 'active',
          impressions: data.impressions || 0,
          likeCount: data.likes || 0,
          shareCount: data.shares || 0,
          commentsCount: data.comments || 0,
          clicks: data.clicks || 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const [existingStats] = await db
          .select()
          .from(facebookPostsStats)
          .where(eq(facebookPostsStats.platformPostId, postId));

        if (existingStats) {
          [result] = await db
            .update(facebookPostsStats)
            .set({
              impressions: data.impressions || existingStats.impressions,
              likeCount: data.likes || existingStats.likeCount,
              shareCount: data.shares || existingStats.shareCount,
              commentsCount: data.comments || existingStats.commentsCount,
              clicks: data.clicks || existingStats.clicks,
              updatedAt: new Date()
            })
            .where(eq(facebookPostsStats.id, existingStats.id))
            .returning();
        } else {
          [result] = await db
            .insert(facebookPostsStats)
            .values(facebookData)
            .returning();
        }
        break;
      }
      default:
        return res.status(400).json({ error: "Unsupported platform for statistics" });
    }

    console.log(`Stored ${post.platform} post statistics:`, result);

    res.json({ 
      status: "success", 
      message: `Successfully stored ${post.platform} post statistics`,
      data: result 
    });

  } catch (error) {
    console.error("Error fetching post statistics:", error);
    res.status(500).json({
      error: "Failed to fetch post statistics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add DELETE endpoint for posts
router.delete("/posts/:postId", async (req, res) => {
  if (!isUserWithId(req.user)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const user = req.user;
  const { postId } = req.params;

  try {
    // Get user's profile for API key
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found");
    }

    // Get the post to check its status and platform
    const [post] = await db
      .select()
      .from(userPosts)
      .where(
        and(
          eq(userPosts.userId, user.id),
          eq(userPosts.ayrsharePostId, postId)
        )
      );

    if (!post) {
      // Handle case where post exists in Ayrshare but not in our DB
      // Still add to deletedPosts to prevent it from reappearing in history
      await db.insert(deletedPosts).values({
        userId: user.id,
        ayrsharePostId: postId,
      });
      
      return res.json({ 
        status: "success", 
        message: "Removed post from feed",
        warning: "Post not found in database but marked as deleted"
      });
    }

    // Check if it's a published Instagram or TikTok post
    if (post.status === 'success' && (post.platform === 'instagram' || post.platform === 'tiktok')) {
      // For Instagram and TikTok posts, which can't be deleted via API
      // We'll still mark them as deleted in our system
      await db.insert(deletedPosts).values({
        userId: user.id,
        ayrsharePostId: postId,
      });
      
      return res.json({ 
        status: "success", 
        message: "Post marked as deleted",
        warning: `${post.platform} does not support post deletion via API. The post was marked as deleted in our system, but you may need to delete it manually using the ${post.platform} mobile app.`
      });
    }

    // Delete post from Ayrshare
    const response = await fetch("https://api.ayrshare.com/api/post", {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id: postId })
    });

    // Check response from Ayrshare
    const responseData = await response.json();
    console.log('Ayrshare delete response:', responseData);
    
    // Whether the API call succeeded or not, we still want to mark the post as deleted in our system
    // Add to deletedPosts table so it won't appear in history anymore
    await db.insert(deletedPosts).values({
      userId: user.id,
      ayrsharePostId: postId,
    });

    // If API call failed but indicated post might not exist on platform or cannot be deleted
    if (!response.ok && (
        // Standard not found messages
        (responseData.message && 
        (responseData.message.includes("post not found") || 
         responseData.message.includes("not exist"))) ||
        // Error code 178 indicates YouTube already deleted post
        (responseData.code === 178) ||
        // Platform-specific error cases
        (responseData.youtube && responseData.youtube.code === 178) ||
        (responseData.youtube && responseData.youtube.message && responseData.youtube.message.includes("Unable to delete post"))
    )) {
      
      // Clean up our database anyway
      await db.transaction(async (tx) => {
        // Delete related platform posts
        await tx
          .delete(platformPosts)
          .where(
            eq(platformPosts.userPostId, post.id)
          );

        // Then delete the user post
        await tx
          .delete(userPosts)
          .where(eq(userPosts.ayrsharePostId, postId));
      });
      
      return res.json({ 
        status: "success", 
        message: "Removed post from feed",
        warning: "Post may have already been deleted on the platform"
      });
    }
    
    // If response wasn't ok for another reason, report the error
    if (!response.ok) {
      const errorText = JSON.stringify(responseData);
      throw new Error(`Failed to delete post from Ayrshare: ${errorText}`);
    }

    // Regular successful deletion flow
    await db.transaction(async (tx) => {
      // Delete related platform posts
      await tx
        .delete(platformPosts)
        .where(
          eq(platformPosts.userPostId, post.id)
        );

      // Then delete the user post
      await tx
        .delete(userPosts)
        .where(eq(userPosts.ayrsharePostId, postId));
    });

    res.json({ 
      status: "success", 
      message: "Post deleted successfully",
      platform: post.platform
    });
  } catch (error) {
    console.error("Error deleting post:", error);
    
    // Even if an error occurred, try to mark the post as deleted
    try {
      await db.insert(deletedPosts).values({
        userId: user.id,
        ayrsharePostId: postId,
      });
      
      res.json({ 
        status: "partial", 
        message: "Post marked as deleted but encountered an error",
        error: error instanceof Error ? error.message : String(error)
      });
    } catch (secondError) {
      res.status(500).json({
        error: "Failed to delete post",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  }
});

// Add endpoint to generate JWT and get social connection URL
router.post("/connect", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Query directly from the database
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    if (!profile || !profile.profileKey) {
      throw new Error("Missing required Ayrshare credentials. Please generate a profile first.");
    }

    console.log("Starting JWT Generation Process");
    console.log("Profile data:", {
      profileId: profile.id,
      profileKey: profile.profileKey
    });

    // Use the private key loaded from config file
    if (!AYRSHARE_PRIVATE_KEY) {
      throw new Error("Private key not loaded from config file");
    }
    const privateKey = AYRSHARE_PRIVATE_KEY.trim();

    // Use your actual domain ID here (update if needed)
    const domain = "id-fag98";

    // Make JWT generation request
    const response = await fetch("https://api.ayrshare.com/api/profiles/generateJWT", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`
      },
      body: JSON.stringify({
        domain,
        privateKey,
        profileKey: profile.profileKey
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("JWT Generation failed:", {
        status: response.status,
        error: errorText,
        responseHeaders: Object.fromEntries(response.headers.entries())
      });
      throw new Error(`Ayrshare API error: ${errorText}`);
    }

    const data = await response.json();
    console.log("JWT Generation successful:", {
      hasToken: !!data.token,
      tokenLength: data.token?.length,
      hasUrl: !!data.url
    });

    // Store the token by updating the existing profile
    await db
      .update(userSocialProfiles)
      .set({
        updatedAt: new Date(),
        status: 'active'
      })
      .where(eq(userSocialProfiles.id, profile.id));

    // Use the URL directly from the response
    console.log("Using SSO URL from response:", data.url);

    res.json({ url: data.url });

  } catch (error) {
    console.error("Error generating JWT:", error);
    res.status(500).json({
      error: "Failed to generate JWT",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Update the account-details endpoint to store additional fields
router.get("/account-details", async (req, res) => {
  if (!isUserWithId(req.user)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const user = req.user;

  try {
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    console.log("Fetching account details from Ayrshare API:", {
      hasProfileKey: !!profile.profileKey,
      profileKeyLength: profile.profileKey.length,
    });

    // Use Bearer token authentication for fetching user data
    const response = await fetch("https://api.ayrshare.com/api/user", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      const responseText = await response.text();
      console.error("Ayrshare API Error:", {
        status: response.status,
        statusText: response.statusText,
        responseBody: responseText,
        headers: Object.fromEntries(response.headers.entries())
      });
      throw new Error(`Failed to fetch account details: ${response.statusText}`);
    }

    const data = await response.json();

    console.log("Debug - Full Ayrshare API response:", JSON.stringify(data, null, 2));
    
    console.log("Debug - Ayrshare user response:", {
      hasActiveSocialAccounts: !!data.activeSocialAccounts,
      accountCount: data.displayNames?.length,
      accounts: data.displayNames,
      rawKeys: Object.keys(data),
      socialAccounts: data.socialAccounts,
      profiles: data.profiles
    });

    // Store the social profiles in our database - check multiple possible response formats
    const socialAccounts = data.displayNames || data.socialAccounts || data.profiles || [];
    
    if (socialAccounts.length) {
      try {
        for (const account of socialAccounts) {
          console.log('Processing social account:', {
            platform: account.platform,
            displayName: account.displayName,
            username: account.username,
            profileUrl: account.profileUrl,
            userImage: account.userImage,
            id: account.id
          });

          const profileData = {
            userId: user.id,
            profileKey: profile.profileKey,
            refId: data.refId,
            title: data.title,
            privateKey: AYRSHARE_PRIVATE_KEY, // Use config file private key
            platform: sqlPlatform(account.platform),
            displayName: account.displayName,
            username: account.username || '',
            profileUrl: account.profileUrl || '',
            userImage: account.userImage || '',
            platformAccountId: account.id || '',
            status: data.activeSocialAccounts?.includes(account.platform.toLowerCase()) 
              ? 'active' 
              : 'inactive',
            lastUpdated: new Date()
          };

          const [existingProfile] = await db
            .select()
            .from(userSocialProfiles)
            .where(
              and(
                eq(userSocialProfiles.userId, user.id),
                eq(userSocialProfiles.platform, account.platform.toLowerCase())
              )
            );

          if (existingProfile) {
            await db
              .update(userSocialProfiles)
              .set(profileData)
              .where(
                and(
                  eq(userSocialProfiles.userId, user.id),
                  eq(userSocialProfiles.platform, account.platform.toLowerCase())
                )
              );
          } else {
            await db
              .insert(userSocialProfiles)
              .values(profileData);
          }
        }

        // Return a simplified success response with connected platforms
        res.json({
          success: true,
          message: "Social profiles updated successfully",
          connectedPlatforms: data.displayNames.map((account: AyrshareAccount) => ({
            platform: account.platform,
            displayName: account.displayName,
            username: account.username,
            id: account.id,
            profileUrl: account.profileUrl,
            userImage: account.userImage,
            lastUpdated: new Date()
          }))
        });
      } catch (dbError) {
        console.error('Error storing social media profiles:', dbError);
        throw dbError;
      }
    } else {
      res.json({
        success: true,
        message: "No social profiles found to update",
        connectedPlatforms: []
      });
    }
  } catch (error) {
    console.error("Error fetching account details:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch account details",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add new refresh account endpoint
router.post("/refresh-account", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's profile from database
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/user", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      const responseText = await response.text();
      console.error("Ayrshare API Error:", {
        status: response.status,
        statusText: response.statusText,
        responseBody: responseText,
        headers: Object.fromEntries(response.headers.entries())
      });
      throw new Error(`Failed to fetch account details: ${response.statusText}`);
    }

    const data = await response.json();

    // Store the updated social profiles in our database
    if (data.displayNames?.length) {
      for (const account of data.displayNames) {
        console.log('Processing social account:', {
          platform: account.platform,
          displayName: account.displayName,
          username: account.username,
          profileUrl: account.profileUrl,
          userImage: account.userImage,
          id: account.id
        });

        const profileData = {
          userId: req.user!.id,
          profileKey: profile.profileKey,
          refId: data.refId,
          title: data.title,
          privateKey: AYRSHARE_PRIVATE_KEY, // Use config file private key
          platform: account.platform.toLowerCase(),
          displayName: account.displayName,
          username: account.username || '',
          profileUrl: account.profileUrl || '',
          userImage: account.userImage || '',
          platformAccountId: account.id || '',
          status: data.activeSocialAccounts?.includes(account.platform.toLowerCase()) 
            ? 'active' 
            : 'inactive',
          lastUpdated: new Date()
        };

        const [existingProfile] = await db
          .select()
          .from(userSocialProfiles)
          .where(
            and(
              eq(userSocialProfiles.userId, req.user!.id),
              eq(userSocialProfiles.platform, account.platform.toLowerCase())
            )
          );

        if (existingProfile) {
          await db
            .update(userSocialProfiles)
            .set(profileData)
            .where(
              and(
                eq(userSocialProfiles.userId, req.user!.id),
                eq(userSocialProfiles.platform, account.platform.toLowerCase())
              )
            );
        } else {
          await db
            .insert(userSocialProfiles)
            .values(profileData);
        }
      }

      // Return a simplified success response with connected platforms
      res.json({
        success: true,
        message: "Social profiles updated successfully",
        connectionUrl: `https://${AYRSHARE_DOMAIN_EXTENSION}.ayrshare.com`,
        connectedPlatforms: data.displayNames.map((account: AyrshareAccount) => ({
          platform: account.platform,
          displayName: account.displayName,
          username: account.username,
          id: account.id,
          profileUrl: account.profileUrl,
          userImage: account.userImage,
          lastUpdated: new Date()
        }))
      });
    } else {
      res.json({
        success: true,
        message: "No social profiles found to update",
        connectedPlatforms: []
      });
    }
  } catch (error) {
    console.error("Error refreshing account details:", error);
    res.status(500).json({
      success: false,
      error: "Failed to refresh account details",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add endpoint to generate profile
router.post("/generate-profile", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    if (!AYRSHARE_API_KEY) {
      throw new Error("Ayrshare API key not configured");
    }

    // Create profile with Bearer token (profile creation still uses Bearer auth)
    const response = await fetch("https://api.ayrshare.com/api/profiles", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`
      },
      body: JSON.stringify({
        title: `${req.user.username}-${req.user!.id}-Profile`,
        domainExtension: AYRSHARE_DOMAIN_EXTENSION
      })
    });

    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (error) {
      console.error("Failed to parse profile creation response:", error);
      return res.status(500).json({
        error: "Invalid API response",
        details: responseText.substring(0, 200)
      });
    }

    if (data.status === "success" || data.profileKey) {
      // Insert with default platform 'ayrshare' and status 'active'
      await db
        .insert(userSocialProfiles)
        .values({
          userId: req.user!.id,
          profileKey: data.profileKey,
          refId: data.refId,
          title: data.title,
          platform: 'ayrshare',
          status: 'active'
        });

      res.json(data);
    } else {
      throw new Error(data.message || "Failed to create profile");
    }
  } catch (error) {
    console.error("Error generating social profile:", error);
    res.status(500).json({
      error: "Failed to generate social profile",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

router.get("/accounts", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Query all social profiles for the user directly from our database
    const profiles = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    // Only return active profiles and map them to the expected format
    const connectedPlatforms = profiles
      .filter(profile => profile.status === 'active')
      .map(profile => ({
        platform: profile.platform,
        displayName: profile.displayName,
        username: profile.username,
        profileUrl: profile.profileUrl,
        userImage: profile.userImage, // This comes directly from our database
        lastUpdated: profile.updatedAt || new Date()
      }));

    res.json({
      success: true,
      message: connectedPlatforms.length ? "Found connected social profiles" : "No connected profiles found",
      connectedPlatforms
    });

  } catch (error) {
    console.error("Error fetching social accounts:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch social accounts",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add analytics/social endpoint
router.post("/analytics/social", async (req, res) => {
  const user = req.user as UserWithId;
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's profile for API key
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/analytics/social", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        platforms: ["bluesky", "facebook", "instagram", "twitter", "linkedin", "pinterest", "tiktok", "youtube"]
      })
    });

    let responseData;
    try {
      // Always try to parse the response, even if status is not 200
      responseData = await response.json();
      console.log('Received API response:', responseData);
    } catch (error) {
      console.error("Failed to parse response:", error);
      throw new Error("Invalid API response");
    }

    // Process platform data if available, regardless of status code
    if (responseData.platforms) {
      const analyticsPromises = Object.entries(responseData.platforms).map(async ([platform, platformData]: [string, any]) => {
        if (!platformData) return null;

        try {
          console.log(`Processing ${platform} analytics:`, { 
            hasAnalytics: !!platformData.analytics,
            profileId: platformData.id
          });

          // Extract analytics data
          const analytics = {
            userId: user.id,
            platform: sqlPlatform(platform),
            status: platformData.status || 'success',
            errorMessage: platformData.message || null,
            errorCode: platformData.code || null,
            followerCount: platformData.analytics?.followerCount || 
                          platformData.analytics?.subscriberCount || 
                          platformData.analytics?.followersCount || 
                          null,
            viewsCount: platformData.analytics?.viewsCount || 
                      platformData.analytics?.viewsCountTotal || 
                      platformData.analytics?.impressions || 
                      null,
            engagementRate: String(platformData.analytics?.engagementRate || '0'),
            rawAnalytics: platformData,
            currentStats: platformData.currentStats || null,
            audienceAges: platformData.analytics?.audienceAges || null,
            audienceCountries: platformData.analytics?.audienceCountries || null,
            audienceGenders: platformData.analytics?.audienceGenders || null,
            lastUpdated: platformData.lastUpdated ? new Date(platformData.lastUpdated) : new Date(),
            collectedAt: new Date()
          };

          console.log(`Storing analytics for ${platform}:`, {
            followerCount: analytics.followerCount,
            viewsCount: analytics.viewsCount,
            engagementRate: analytics.engagementRate
          });

          // Get existing analytics to prevent zero value overwrites
          const [existingAnalytics] = await db
            .select()
            .from(userSocialProfileAnalytics)
            .where(
              and(
                eq(userSocialProfileAnalytics.userId, analytics.userId),
                eq(userSocialProfileAnalytics.platform, analytics.platform)
              )
            )
            .orderBy(desc(userSocialProfileAnalytics.collectedAt))
            .limit(1);

          // Use existing values if new values are zero and we have valid cached data
          const newFollowerCount = Number(analytics.followerCount) || 0;
          const newViewsCount = Number(analytics.viewsCount) || 0;
          
          const finalFollowerCount = (newFollowerCount === 0 && existingAnalytics?.followerCount && existingAnalytics.followerCount > 0) 
            ? existingAnalytics.followerCount 
            : newFollowerCount;
            
          const finalViewsCount = (newViewsCount === 0 && existingAnalytics?.viewsCount && existingAnalytics.viewsCount > 0) 
            ? existingAnalytics.viewsCount 
            : newViewsCount;

          console.log(`Data validation for ${platform}:`, {
            newFollowerCount,
            newViewsCount,
            existingFollowerCount: existingAnalytics?.followerCount || 0,
            existingViewsCount: existingAnalytics?.viewsCount || 0,
            finalFollowerCount,
            finalViewsCount,
            viewCountTotal: platformData.analytics?.viewCountTotal
          });

          const insertData = {
            userId: analytics.userId,
            platform: analytics.platform,
            status: 'success',
            rawAnalytics: analytics.rawAnalytics || {},
            followerCount: finalFollowerCount,
            viewsCount: finalViewsCount,
            tiktokViewsTotal: platform === 'tiktok' ? 
              (Number(platformData.analytics?.viewCountTotal) || finalViewsCount || 0) : 
              null,
            engagementRate: String(analytics.engagementRate || "0"),
            audienceAges: analytics.audienceAges || null,
            audienceCountries: analytics.audienceCountries || null,
            audienceGenders: analytics.audienceGenders || null,
            lastUpdated: new Date(),
            collectedAt: new Date()
          };

          await db
            .insert(userSocialProfileAnalytics)  // Use correct table name
            .values(insertData);

          console.log(`Successfully stored ${platform} analytics`);
          return results;
        } catch (error) {
          console.error(`Database error for ${platform}:`, error);
          return null;
        }
      });

      const results = await Promise.allSettled(analyticsPromises);
      console.log('Analytics storage results:', results);

      // Return the API response to frontend
      return res.json(responseData);
    }

    // If we don't have platform data, then treat it as an error
    throw new Error(responseData.message || "Failed to fetch analytics data");

  } catch (error) {
    console.error("Error processing analytics:", error);
    res.status(500).json({
      error: "Failed to process analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Post-statistics endpoint
router.post("/post-statistics", async (req, res) => {
  const user = req.user as UserWithId;
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Post ID is required" });
    }
    
    // Get user's social profile for authentication
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    // Make request to Ayrshare API using the correct analytics endpoint
    console.log('Fetching analytics for post:', id);
    const response = await fetch("https://api.ayrshare.com/api/analytics/post", {
      method: "POST", 
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id, // The Ayrshare post ID
        platforms: ["facebook", "twitter", "tiktok", "youtube", "instagram", "linkedin"]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch post analytics: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Received analytics data:', data);

    try {
      // Process analytics for each platform
      const platforms = ['tiktok', 'facebook', 'twitter', 'youtube'] as const;
      
      for (const platform of platforms) {
        if (data[platform]?.analytics) {
          console.log(`Processing ${platform} analytics...`);
          await processPlatformAnalytics(platform, data[platform], profile, user.id);
        }
      }

      // Return the processed analytics data to the client
      res.json({ rawResponse: data });
    } catch (storageError) {
      console.error("Error processing analytics:", storageError);
      // Still return the analytics data even if storage failed
      res.json({ rawResponse: data });
    }
  } catch (error) {
    console.error("Error fetching post analytics:", error);
    res.status(500).json({
      error: "Failed to fetch post analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Post history endpoint is handled by the dedicated post-history router

// Add this endpoint before the existing analytics endpoint
router.get("/analytics/last", async (req, res) => {
  console.log("[Analytics/Last] Starting request", { userId: req.user?.id });
  
  if (!req.user) {
    console.log("[Analytics/Last] Unauthorized - no user");
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's connected social profiles
    console.log("[Analytics/Last] Fetching connected profiles");
    const connectedProfiles = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, req.user!.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    console.log("[Analytics/Last] Found profiles:", {
      count: connectedProfiles.length,
      platforms: connectedProfiles.map(p => p.platform)
    });

    if (!connectedProfiles.length) {
      console.log("[Analytics/Last] No connected profiles found");
      return res.status(404).json({
        error: "No analytics data found",
        details: "No connected social profiles found."
      });
    }

    // Get the latest analytics data for each platform
    const formattedResponse: Record<string, any> = {};

    for (const profile of connectedProfiles) {
      const platform = profile.platform.toLowerCase();
      console.log(`[Analytics/Last] Processing platform: ${platform}`);

      try {
        // Get latest analytics data
        console.log(`[Analytics/Last] Fetching latest analytics for ${platform}`);
        const [latestAnalytics] = await db
          .select()
          .from(userSocialProfileAnalytics)
          .where(
            and(
              eq(userSocialProfileAnalytics.userId, req.user!.id),
              eq(userSocialProfileAnalytics.platform, platform)
            )
          )
          .orderBy(desc(userSocialProfileAnalytics.collectedAt))
          .limit(1);

        console.log(`[Analytics/Last] Latest analytics for ${platform}:`, {
          found: !!latestAnalytics,
          id: latestAnalytics?.id,
          followerCount: latestAnalytics?.followerCount,
          viewsCount: latestAnalytics?.viewsCount
        });

        if (latestAnalytics) {
          // Get previous analytics for comparison
          console.log(`[Analytics/Last] Fetching previous analytics for ${platform}`);
          const [previousAnalytics] = await db
            .select()
            .from(userSocialProfileAnalytics)
            .where(
              and(
                eq(userSocialProfileAnalytics.userId, req.user!.id),
                eq(userSocialProfileAnalytics.platform, platform),
                not(eq(userSocialProfileAnalytics.id, latestAnalytics.id))
              )
            )
            .orderBy(desc(userSocialProfileAnalytics.collectedAt))
            .limit(1);

          console.log(`[Analytics/Last] Previous analytics for ${platform}:`, {
            found: !!previousAnalytics,
            id: previousAnalytics?.id
          });

          formattedResponse[platform] = {
            analytics: latestAnalytics.rawAnalytics,
            status: latestAnalytics.status,
            currentStats: {
              followerCount: latestAnalytics.followerCount || 0,
              viewsCount: latestAnalytics.viewsCount || 0,
              engagementRate: latestAnalytics.engagementRate || '0',
              audienceData: {
                ages: latestAnalytics.audienceAges || {},
                countries: latestAnalytics.audienceCountries || {},
                genders: latestAnalytics.audienceGenders || {}
              }
            },
            previousStats: previousAnalytics ? {
              followerCount: previousAnalytics.followerCount || 0,
              viewsCount: previousAnalytics.viewsCount || 0,
              engagementRate: previousAnalytics.engagementRate || '0',
              audienceData: {
                ages: previousAnalytics.audienceAges || {},
                countries: previousAnalytics.audienceCountries || {},
                genders: previousAnalytics.audienceGenders || {}
              }
            } : null,
            lastUpdated: latestAnalytics.lastUpdated || latestAnalytics.collectedAt
          };

          console.log(`[Analytics/Last] Formatted response for ${platform}:`, {
            hasAnalytics: !!formattedResponse[platform].analytics,
            currentStats: formattedResponse[platform].currentStats,
            hasPreviousStats: !!formattedResponse[platform].previousStats
          });
        }
      } catch (platformError) {
        console.error(`[Analytics/Last] Error processing ${platform}:`, platformError);
        // Continue with other platforms even if one fails
      }
    }

    if (Object.keys(formattedResponse).length === 0) {
      console.log("[Analytics/Last] No analytics data found for any platform");
      return res.status(404).json({
        error: "No analytics data found",
        details: "No analytics data has been collected yet. Please fetch new statistics."
      });
    }

    console.log("[Analytics/Last] Sending successful response", {
      platforms: Object.keys(formattedResponse)
    });
    res.json(formattedResponse);
  } catch (error) {
    console.error("[Analytics/Last] Error fetching analytics:", error);
    res.status(500).json({
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Update the analytics endpoint to handle platform data more robustly
router.post("/analytics/social", async (req, res) => {
  const user = req.user as UserWithId;
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's connected social profiles
    const connectedProfiles = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, user.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    if (!connectedProfiles.length) {
      return res.status(400).json({
        error: "Failed to fetch analytics",
        details: "No connected social profiles found."
      });
    }

    const profileKey = connectedProfiles[0].profileKey;

    // Filter to only include supported platforms
    const supportedPlatforms = ['facebook', 'twitter', 'linkedin', 'tiktok', 'youtube'] as const;
    const platformsToFetch = connectedProfiles
      .map(profile => profile.platform.toLowerCase())
      .filter((platform): platform is typeof supportedPlatforms[number] => supportedPlatforms.includes(platform as any));

    console.log('Fetching analytics for platforms:', platformsToFetch);

    // Make request to Ayrshare API with only supported platforms
    const response = await fetch("https://api.ayrshare.com/api/analytics/social", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
        "Profile-Key": profileKey
      },
      body: JSON.stringify({
        platforms: platformsToFetch
      })
    });

    const data = await response.json();
    console.log('Ayrshare analytics response:', {
      status: response.status,
      platformsReceived: Object.keys(data),
      hasData: !!data
    });

    // Store the updated social profiles in our database
    const formattedResponse: Record<string, any> = {};
    let hasSuccessfulPlatforms = false;

    // Process analytics data for each platform
    for (const platform of platformsToFetch) {
      const platformData = data[platform];
      const profile = connectedProfiles.find(p => p.platform.toLowerCase() === platform.toLowerCase());

      if (!profile) {
        console.log(`Skipping ${platform} - no matching profile found`);
        continue;
      }

      console.log(`Processing ${platform} analytics:`, {
        hasAnalytics: !!platformData?.analytics,
        profileId: profile.id
      });

      // Handle LinkedIn error case specially
      if (platform === 'linkedin' && platformData?.code === 285) {
        console.log('LinkedIn analytics not available (expected):', platformData);
        formattedResponse[platform] = {
          status: "error",
          message: "LinkedIn Personal Profile analytics are not available",
          code: 285
        };
        continue;
      }

      try {
        if (platformData?.analytics) {
          let analyticsData = {
            userId: req.user!.id,
            profileId: profile.id,
            platform,
            analyticsData: platformData.analytics,
            followerCount: 0,
            viewsCount: 0,
            engagementRate: "0",
            audienceData: {},
            collectedAt: new Date()
          };

          // Declare TikTok views total variable for scope
          let tiktokViewsTotal = 0;
          
          // Get platform-specific metrics
          switch (platform) {
            case 'twitter':
              analyticsData = {
                ...analyticsData,
                followerCount: parseInt(String(platformData.analytics?.followersCount)) || 0,
                viewsCount: parseInt(String(platformData.analytics?.tweetCount)) || 0,
                engagementRate: String(
                  ((platformData.analytics?.retweetCount || 0) / 
                  (platformData.analytics?.tweetCount || 1) * 100).toFixed(2)
                )
              };
              break;

            case 'youtube':
              analyticsData = {
                ...analyticsData,
                followerCount: parseInt(String(platformData.analytics?.subscriberCount)) || 0,
                viewsCount: parseInt(String(platformData.analytics?.viewsCount)) || 0,
                engagementRate: String(
                  ((platformData.analytics?.likeCount || 0) + (platformData.analytics?.commentCount || 0)) /
                  (platformData.analytics?.viewsCount || 1) * 100
                ),
                audienceData: {
                  countries: platformData.analytics?.audienceCountries || [],
                  genders: platformData.analytics?.audienceGenders || []
                }
              };
              break;

            case 'tiktok':
              // Get existing TikTok data to prevent zero overwrites
              const [existingTikTokData] = await db
                .select()
                .from(userSocialProfileAnalytics)
                .where(
                  and(
                    eq(userSocialProfileAnalytics.userId, req.user!.id),
                    eq(userSocialProfileAnalytics.platform, 'tiktok')
                  )
                )
                .orderBy(desc(userSocialProfileAnalytics.collectedAt))
                .limit(1);

              const newFollowerCount = parseInt(String(platformData.analytics?.followerCount)) || 0;
              const newViewCountTotal = parseInt(String(platformData.analytics?.viewCountTotal)) || 0;
              
              // For TikTok, prioritize viewCountTotal over viewsCountTotal  
              tiktokViewsTotal = newViewCountTotal || parseInt(String(platformData.analytics?.viewsCountTotal)) || 0;
              
              console.log(`TikTok analytics extraction:`, {
                followerCount: newFollowerCount,
                viewCountTotal: newViewCountTotal,
                tiktokViewsTotal,
                rawAnalytics: platformData.analytics
              });
              
              // Use cached data if API returns zeros but we have valid cached data
              const followerCount = (newFollowerCount === 0 && existingTikTokData?.followerCount && existingTikTokData.followerCount > 0) 
                ? existingTikTokData.followerCount 
                : newFollowerCount;
              
              const viewsCount = (tiktokViewsTotal === 0 && existingTikTokData?.tiktokViewsTotal && existingTikTokData.tiktokViewsTotal > 0)
                ? existingTikTokData.tiktokViewsTotal
                : tiktokViewsTotal;

              analyticsData = {
                ...analyticsData,
                followerCount,
                viewsCount,
                engagementRate: String(platformData.analytics?.engagementRate || "0"),
                audienceData: {
                  ages: platformData.analytics?.audienceAges || [],
                  countries: platformData.analytics?.audienceCountries || [],
                  genders: platformData.analytics?.audienceGenders || []
                }
              };
              break;

            default:
              analyticsData = {
                ...analyticsData,
                followerCount: parseInt(String(
                  platformData.analytics?.followerCount || 
                  platformData.analytics?.subscriberCount || 
                  platformData.analytics?.followersCount || 
                  0
                )),
                viewsCount: parseInt(String(
                  platformData.analytics?.viewsCount || 
                  platformData.analytics?.viewsCountTotal || 
                  platformData.analytics?.impressions || 
                  0
                )),
                engagementRate: String(
                  platformData.analytics?.engagementRate || 
                  ((platformData.analytics?.likes || 0) / (platformData.analytics?.viewsCount || 1) * 100).toFixed(2)
                )
              };
          }

          // Store in database
          try {
            console.log(`Storing analytics for ${platform}:`, {
              followerCount: analyticsData.followerCount,
              viewsCount: analyticsData.viewsCount,
              engagementRate: analyticsData.engagementRate
            });

            const insertData = {
              userId: analyticsData.userId,
              // profileId removed from schema
              platform: analyticsData.platform,
              status: 'success',
              rawAnalytics: analyticsData.analyticsData || {},
              followerCount: Number(analyticsData.followerCount) || 0,
              viewsCount: Number(analyticsData.viewsCount) || 0,
              tiktokViewsTotal: platform === 'tiktok' ? tiktokViewsTotal : null,
              engagementRate: String(analyticsData.engagementRate || "0"),
              audienceAges: analyticsData.audienceAges || null,
              audienceCountries: analyticsData.audienceCountries || null,
              audienceGenders: analyticsData.audienceGenders || null,
              lastUpdated: new Date(),
              collectedAt: new Date()
            };

            await db
              .insert(userSocialProfileAnalytics)  // Use correct table name
              .values(insertData);

            hasSuccessfulPlatforms = true;
            console.log(`Successfully stored ${platform} analytics`);

            formattedResponse[platform] = {
              analytics: platformData.analytics,
              currentStats: {
                followerCount: analyticsData.followerCount,
                viewsCount: analyticsData.viewsCount,
                engagementRate: analyticsData.engagementRate,
                audienceData: analyticsData.audienceData
              },
              status: "success",
              lastUpdated: analyticsData.collectedAt
            };
          } catch (dbError) {
            console.error(`Database error for ${platform}:`, dbError);
            formattedResponse[platform] = {
              analytics: platformData.analytics,
              error: dbError instanceof Error ? dbError.message : String(dbError),
              status: "error",
              code: 500
            };
          }
        } else {
          console.log(`No analytics data for ${platform}:`, platformData?.error || 'No data available');
          formattedResponse[platform] = {
            error: platformData?.error || "No analytics data available",
            status: "error",
            code: platformData?.code || 404
          };
        }
      } catch (processingError) {
        console.error(`Error processing ${platform} analytics:`, processingError);
        formattedResponse[platform] = {
          error: processingError instanceof Error ? processingError.message : String(processingError),
          status: "error",
          code: 500
        };
      }
    }

    // Return success if at least one platform was processed successfully
    res.json({
      status: hasSuccessfulPlatforms ? "success" : "error",
      platforms: formattedResponse
    });

  } catch (error) {
    console.error("Error in analytics processing:", error);
    res.status(500).json({
      error: "Failed to process analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});


// Add this endpoint before the existing analytics endpoint
router.get("/analytics/last", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's connected social profiles
    const connectedProfiles = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, req.user!.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    if (!connectedProfiles.length) {
      return res.status(404).json({
        error: "No analytics data found",
        details: "No connected social profiles found."
      });
    }

    // Get the latest analytics data for each platform
    const formattedResponse: Record<string, any> = {};

    for (const profile of connectedProfiles) {
      const platform = profile.platform.toLowerCase();

      // Get latest analytics data
      const [latestAnalytics] = await db
        .select()
        .from(userSocialProfileAnalytics)
        .where(
          and(
            eq(userSocialProfileAnalytics.userId, req.user!.id),
            eq(userSocialProfileAnalytics.platform, platform)
          )
        )
        .orderBy(desc(userSocialProfileAnalytics.collectedAt))
        .limit(1);

      if (latestAnalytics) {
        // Get previous analytics for comparison
        const [previousAnalytics] = await db
          .select()
          .from(userSocialProfileAnalytics)
          .where(
            and(
              eq(userSocialProfileAnalytics.userId, req.user!.id),
              eq(userSocialProfileAnalytics.platform, platform),
              not(eq(userSocialProfileAnalytics.id, latestAnalytics.id))
            )
          )
          .orderBy(desc(userSocialProfileAnalytics.collectedAt))
          .limit(1);

        formattedResponse[platform] = {
          analytics: latestAnalytics.rawAnalytics,
          currentStats: {
            followerCount: latestAnalytics.followerCount || 0,
            viewsCount: latestAnalytics.viewsCount || 0,
            engagementRate: latestAnalytics.engagementRate || '0',
            audienceData: {
              ages: latestAnalytics.audienceAges || {},
              countries: latestAnalytics.audienceCountries || {},
              genders: latestAnalytics.audienceGenders || {}
            }
          },
          previousStats: previousAnalytics ? {
            followerCount: previousAnalytics.followerCount || 0,
            viewsCount: previousAnalytics.viewsCount || 0,
            engagementRate: previousAnalytics.engagementRate || '0',
            audienceData: {
              ages: previousAnalytics.audienceAges || {},
              countries: previousAnalytics.audienceCountries || {},
              genders: previousAnalytics.audienceGenders || {}
            }
          } : null,
          lastUpdated: latestAnalytics.lastUpdated || latestAnalytics.collectedAt
        };
      }
    }

    if (Object.keys(formattedResponse).length === 0) {
      return res.status(404).json({
        error: "No analytics data found",
        details: "No analytics data has been collected yet. Please fetch new statistics."
      });
    }

    res.json(formattedResponse);
  } catch (error) {
    console.error("Error fetching last analytics:", error);
    res.status(500).json({
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Update the analytics endpoint to handle platform data more robustly
router.post("/analytics/social", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's connected social profiles
    const connectedProfiles = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, req.user!.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    if (!connectedProfiles.length) {
      return res.status(400).json({
        error: "Failed to fetch analytics",
        details: "No connected social profiles found."
      });
    }

    const profileKey = connectedProfiles[0].profileKey;

    // Filter to only include supported platforms
    const supportedPlatforms = ['facebook', 'twitter', 'linkedin', 'tiktok', 'youtube', 'instagram', 'pinterest'];
    const platformsToFetch = connectedProfiles
      .map(profile => profile.platform.toLowerCase())
      .filter(platform => supportedPlatforms.includes(platform));

    console.log('Fetching analytics for platforms:', platformsToFetch);

    // Make request to Ayrshare API with only supported platforms
    const response = await fetch("https://api.ayrshare.com/api/analytics/social", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
        "Profile-Key": profileKey
      },
      body: JSON.stringify({
        platforms: platformsToFetch
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch analytics: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    console.log('Ayrshare analytics response:', JSON.stringify(data, null, 2));

    // Store the updated social profiles in our database
    const formattedResponse: Record<string, {
      analytics?: any;
      currentStats?: {
        followerCount: number | null;
        viewsCount: number | null;
        engagementRate: string | null;
        audienceData?: any;
      };
      error?: string;
      status?: string;
      code?: number;
      raw?: any;
      lastUpdated?: Date;
    }> = {};

    // Process analytics data for each platform
    for (const platform of platformsToFetch) {
      const platformData = data[platform];
      const profile = connectedProfiles.find(p => p.platform.toLowerCase() === platform.toLowerCase());

      if (!profile) continue; // Skip if we don't have this platform connected

      try {
        if (platformData?.analytics) {
          let analyticsData: any = {
            userId: req.user!.id,
            profileId: profile.id,
            platform,
            analyticsData: platformData.analytics,
            collectedAt: new Date()
          };

          // Handle platform-specific metrics
          switch (platform) {
            case 'facebook':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.fanCount || platformData.analytics?.followersCount || 0,
                viewsCount: platformData.analytics?.pageImpressions || 0,
                engagementRate: (
                  (platformData.analytics?.pageEngagement || 0) / 
                  (platformData.analytics?.pageImpressions || 1) * 100
                ).toFixed(2),
                audienceData: {
                  demographics: platformData.analytics?.pageFansCountry || {},
                  ageGroups: platformData.analytics?.audienceAges || {},
                  genders: platformData.analytics?.audienceGenders || {}
                }
              };
              break;

            case 'twitter':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.followersCount || 0,
                viewsCount: platformData.analytics?.tweetCount || 0,
                engagementRate: ((platformData.analytics?.retweetCount || 0) / 
                  (platformData.analytics?.tweetCount || 1) * 100).toFixed(2)
              };
              break;

            case 'tiktok':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.followerCount || 0,
                viewsCount: platformData.analytics?.viewsCountTotal || 0,
                engagementRate: platformData.analytics?.engagementRate || 
                  ((platformData.analytics?.likeCountTotal || 0) / 
                  (platformData.analytics?.viewsCountTotal || 1) * 100).toFixed(2),
                audienceData: {
                  ages: platformData.analytics?.audienceAges || [],
                  countries: platformData.analytics?.audienceCountries || [],
                  genders: platformData.analytics?.audienceGenders || []
                }
              };
              break;

            case 'youtube':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.subscriberCount || 0,
                viewsCount: platformData.analytics?.viewsCount || 0,
                engagementRate: (
                  ((platformData.analytics?.likeCount || 0) + (platformData.analytics?.commentCount || 0)) /
                  (platformData.analytics?.viewsCount || 1) * 100
                ).toFixed(2),
                audienceData: {
                  countries: platformData.analytics?.audienceCountries || [],
                  genders: platformData.analytics?.audienceGenders || []
                }
              };
              break;

            default:
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.followerCount || 
                              platformData.analytics?.subscriberCount || 
                              platformData.analytics?.followersCount || 
                              null,
                viewsCount: platformData.analytics?.viewsCount || 
                          platformData.analytics?.viewsCountTotal || 
                          platformData.analytics?.impressions || 
                          null,
                engagementRate: platformData.analytics?.engagementRate || 
                  ((platformData.analytics?.likes || 0) / (platformData.analytics?.viewsCount || 1) * 100).toFixed(2)
              };
          }

          try {
                console.log(`Storing analytics for ${platform}:`, {
                  userId: analyticsData.userId,
                  // profileId removed from schema
                  platform: analyticsData.platform,
                  followerCount: analyticsData.followerCount,
                  viewsCount: analyticsData.viewsCount,
                  engagementRate: analyticsData.engagementRate
                });

                // Ensure all number fields are properly converted
                const insertData = {
                  userId: analyticsData.userId,
                  // profileId removed from schema
                  platform: analyticsData.platform,
                  rawAnalytics: analyticsData.analyticsData || {},
                  followerCount: Number(analyticsData.followerCount) || 0,
                  viewsCount: Number(analyticsData.viewsCount) || 0,
                  engagementRate: String(analyticsData.engagementRate || "0"),
                  status: "success",
                  audienceAges: analyticsData.audienceData?.ages || null,
                  audienceCountries: analyticsData.audienceData?.countries || null,
                  audienceGenders: analyticsData.audienceData?.genders || null,
                  lastUpdated: new Date(),
                  collectedAt: new Date()
                };

                await db
                  .insert(userSocialProfileAnalytics)  // Fixed table name
                  .values(insertData);

                formattedResponse[platform] = {
                  analytics: platformData.analytics,
                  currentStats: {
                    followerCount: insertData.followerCount,
                    viewsCount: insertData.viewsCount,
                    engagementRate: insertData.engagementRate,
                    audienceAges: insertData.audienceAges,
                    audienceCountries: insertData.audienceCountries,
                    audienceGenders: insertData.audienceGenders
                  },
                  status: "success",
                  lastUpdated: insertData.collectedAt
                };
              } catch (dbError) {
                console.error(`Database error storing analytics for ${platform}:`, {
                  error: dbError,
                  analyticsData: analyticsData,
                  platform: platform
                });

                formattedResponse[platform] = {
                  error: dbError instanceof Error ? dbError.message : String(dbError),
                  status: "error",
                  code: 500,
                  analytics: platformData.analytics 
                };
              }
        } else {
          formattedResponse[platform] = {
            error: platformData?.error || "No analytics data available",
            status: platformData?.status || "error",
            code: platformData?.code || 404,
            raw: platformData
          };
        }
      } catch (error) {
        console.error(`Error processing analytics for ${platform}:`, error);
        formattedResponse[platform] = {
          error: error instanceof Error ? error.message : String(error),
          status: "error",
          code: 500
        };
      }
    }

    res.json(formattedResponse);
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});


// Add this endpoint before the existing analytics endpoint
router.get("/analytics/last", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's connected social profiles
    const connectedProfiles = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, req.user!.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    if (!connectedProfiles.length) {
      return res.status(404).json({
        error: "No analytics data found",
        details: "No connected social profiles found."
      });
    }

    // Get the latest analytics data for each platform
    const formattedResponse: Record<string, any> = {};

    for (const profile of connectedProfiles) {
      const platform = profile.platform.toLowerCase();

      // Get latest analytics data
      const [latestAnalytics] = await db
        .select()
        .from(userSocialProfileAnalytics)
        .where(
          and(
            eq(userSocialProfileAnalytics.userId, req.user!.id),
            eq(userSocialProfileAnalytics.platform, platform)
          )
        )
        .orderBy(desc(userSocialProfileAnalytics.collectedAt))
        .limit(1);

      if (latestAnalytics) {
        // Get previous analytics for comparison
        const [previousAnalytics] = await db
          .select()
          .from(userSocialProfileAnalytics)
          .where(
            and(
              eq(userSocialProfileAnalytics.userId, req.user!.id),
              eq(userSocialProfileAnalytics.platform, platform),
              not(eq(userSocialProfileAnalytics.id, latestAnalytics.id))
            )
          )
          .orderBy(desc(userSocialProfileAnalytics.collectedAt))
          .limit(1);

        formattedResponse[platform] = {
          analytics: latestAnalytics.rawAnalytics,
          currentStats: {
            followerCount: latestAnalytics.followerCount || 0,
            viewsCount: latestAnalytics.viewsCount || 0,
            engagementRate: latestAnalytics.engagementRate || '0',
            audienceData: {
              ages: latestAnalytics.audienceAges || {},
              countries: latestAnalytics.audienceCountries || {},
              genders: latestAnalytics.audienceGenders || {}
            }
          },
          previousStats: previousAnalytics ? {
            followerCount: previousAnalytics.followerCount || 0,
            viewsCount: previousAnalytics.viewsCount || 0,
            engagementRate: previousAnalytics.engagementRate || '0',
            audienceData: {
              ages: previousAnalytics.audienceAges || {},
              countries: previousAnalytics.audienceCountries || {},
              genders: previousAnalytics.audienceGenders || {}
            }
          } : null,
          lastUpdated: latestAnalytics.lastUpdated || latestAnalytics.collectedAt
        };
      }
    }

    if (Object.keys(formattedResponse).length === 0) {
      return res.status(404).json({
        error: "No analytics data found",
        details: "No analytics data has been collected yet. Please fetch new statistics."
      });
    }

    res.json(formattedResponse);
  } catch (error) {
    console.error("Error fetching last analytics:", error);
    res.status(500).json({
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Update the analytics endpoint to handle platform data more robustly
router.post("/analytics/social", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's connected social profiles
    const connectedProfiles = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, req.user!.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    if (!connectedProfiles.length) {
      return res.status(400).json({
        error: "Failed to fetch analytics",
        details: "No connected social profiles found."
      });
    }

    const profileKey = connectedProfiles[0].profileKey;

    // Filter to only include supported platforms
    const supportedPlatforms = ['facebook', 'twitter', 'linkedin', 'tiktok', 'youtube', 'instagram', 'pinterest'];
    const platformsToFetch = connectedProfiles
      .map(profile => profile.platform.toLowerCase())
      .filter(platform => supportedPlatforms.includes(platform));

    console.log('Fetching analytics for platforms:', platformsToFetch);

    // Make request to Ayrshare API with only supported platforms
    const response = await fetch("https://api.ayrshare.com/api/analytics/social", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
        "Profile-Key": profileKey
      },
      body: JSON.stringify({
        platforms: platformsToFetch
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch analytics: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    console.log('Ayrshare analytics response:', JSON.stringify(data, null, 2));

    // Store the updated social profiles in our database
    const formattedResponse: Record<string, {
      analytics?: any;
      currentStats?: {
        followerCount: number | null;
        viewsCount: number | null;
        engagementRate: string | null;
        audienceData?: any;
      };
      error?: string;
      status?: string;
      code?: number;
      raw?: any;
      lastUpdated?: Date;
    }> = {};

    // Process analytics data for each platform
    for (const platform of platformsToFetch) {
      const platformData = data[platform];
      const profile = connectedProfiles.find(p => p.platform.toLowerCase() === platform.toLowerCase());

      if (!profile) continue; // Skip if we don't have this platform connected

      try {
        if (platformData?.analytics) {
          let analyticsData: any = {
            userId: req.user!.id,
            profileId: profile.id,
            platform,
            analyticsData: platformData.analytics,
            collectedAt: new Date()
          };

          // Handle platform-specific metrics
          switch (platform) {
            case 'facebook':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.fanCount || platformData.analytics?.followersCount || 0,
                viewsCount: platformData.analytics?.pageImpressions || 0,
                engagementRate: (
                  (platformData.analytics?.pageEngagement || 0) / 
                  (platformData.analytics?.pageImpressions || 1) * 100
                ).toFixed(2),
                audienceData: {
                  demographics: platformData.analytics?.pageFansCountry || {},
                  ageGroups: platformData.analytics?.audienceAges || {},
                  genders: platformData.analytics?.audienceGenders || {}
                }
              };
              break;

            case 'twitter':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.followersCount || 0,
                viewsCount: platformData.analytics?.tweetCount || 0,
                engagementRate: ((platformData.analytics?.retweetCount || 0) / 
                  (platformData.analytics?.tweetCount || 1) * 100).toFixed(2)
              };
              break;

            case 'tiktok':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.followerCount || 0,
                viewsCount: platformData.analytics?.viewsCountTotal || 0,
                engagementRate: platformData.analytics?.engagementRate || 
                  ((platformData.analytics?.likeCountTotal || 0) / 
                  (platformData.analytics?.viewsCountTotal || 1) * 100).toFixed(2),
                audienceData: {
                  ages: platformData.analytics?.audienceAges || [],
                  countries: platformData.analytics?.audienceCountries || [],
                  genders: platformData.analytics?.audienceGenders || []
                }
              };
              break;

            case 'youtube':
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.subscriberCount || 0,
                viewsCount: platformData.analytics?.viewsCount || 0,
                engagementRate: (
                  ((platformData.analytics?.likeCount || 0) + (platformData.analytics?.commentCount || 0)) /
                  (platformData.analytics?.viewsCount || 1) * 100
                ).toFixed(2),
                audienceData: {
                  countries: platformData.analytics?.audienceCountries || [],
                  genders: platformData.analytics?.audienceGenders || []
                }
              };
              break;

            default:
              analyticsData = {
                ...analyticsData,
                followerCount: platformData.analytics?.followerCount || 
                              platformData.analytics?.subscriberCount || 
                              platformData.analytics?.followersCount || 
                              null,
                viewsCount: platformData.analytics?.viewsCount || 
                          platformData.analytics?.viewsCountTotal || 
                          platformData.analytics?.impressions || 
                          null,
                engagementRate: platformData.analytics?.engagementRate || 
                  ((platformData.analytics?.likes || 0) / (platformData.analytics?.viewsCount || 1) * 100).toFixed(2)
              };
          }

          try {
                console.log(`Storing analytics for ${platform}:`, {
                  userId: analyticsData.userId,
                  // profileId removed from schema
                  platform: analyticsData.platform,
                  followerCount: analyticsData.followerCount,
                  viewsCount: analyticsData.viewsCount,
                  engagementRate: analyticsData.engagementRate
                });

                // Ensure all number fields are properly converted
                const insertData = {
                  userId: analyticsData.userId,
                  // profileId removed from schema
                  platform: analyticsData.platform,
                  rawAnalytics: analyticsData.analyticsData || {},
                  followerCount: Number(analyticsData.followerCount) || 0,
                  viewsCount: Number(analyticsData.viewsCount) || 0,
                  engagementRate: String(analyticsData.engagementRate || "0"),
                  status: "success",
                  audienceAges: analyticsData.audienceData?.ages || null,
                  audienceCountries: analyticsData.audienceData?.countries || null,
                  audienceGenders: analyticsData.audienceData?.genders || null,
                  lastUpdated: new Date(),
                  collectedAt: new Date()
                };

                await db
                  .insert(userSocialProfileAnalytics)  // Fixed table name
                  .values(insertData);

                formattedResponse[platform] = {
                  analytics: platformData.analytics,
                  currentStats: {
                    followerCount: insertData.followerCount,
                    viewsCount: insertData.viewsCount,
                    engagementRate: insertData.engagementRate,
                    audienceAges: insertData.audienceAges,
                    audienceCountries: insertData.audienceCountries,
                    audienceGenders: insertData.audienceGenders
                  },
                  status: "success",
                  lastUpdated: insertData.collectedAt
                };
              } catch (dbError) {
                console.error(`Database error storing analytics for ${platform}:`, {
                  error: dbError,
                  analyticsData: analyticsData,
                  platform: platform
                });

                formattedResponse[platform] = {
                  error: dbError instanceof Error ? dbError.message : String(dbError),
                  status: "error",
                  code: 500,
                  analytics: platformData.analytics 
                };
              }
        } else {
          formattedResponse[platform] = {
            error: platformData?.error || "No analytics data available",
            status: platformData?.status || "error",
            code: platformData?.code || 404,
            raw: platformData
          };
        }
      } catch (error) {
        console.error(`Error processing analytics for ${platform}:`, error);
        formattedResponse[platform] = {
          error: error instanceof Error ? error.message : String(error),
          status: "error",
          code: 500
        };
      }
    }

    res.json(formattedResponse);
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add the post analytics endpoint
router.get("/post-analytics/:id", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const postId = req.params.id;
    
    // Get user's social profile for authentication
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/analytics/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey
      },
      body: JSON.stringify({
        id: postId,
        platforms: ["facebook", "twitter", "linkedin", "instagram", "tiktok", "youtube"]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare Analytics API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch post analytics: ${response.statusText}`);
    }

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error("Error fetching post analytics:", error);
    res.status(500).json({
      error: "Failed to fetch post analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add the post analytics endpoint
router.post("/post-statistics", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Post ID is required" });
    }
    
    // Get user's social profile for authentication
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    console.log('Fetching analytics for post:', {
      postId: id,
      profileKey: profile.profileKey
    });

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/analytics/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey
      },
      body: JSON.stringify({
        id,
        platforms: ["facebook", "twitter", "linkedin", "instagram", "tiktok", "youtube"]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare Analytics API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch post analytics: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Received analytics data:', data);
    res.json(data);

  } catch (error) {
    console.error("Error fetching post analytics:", error);
    res.status(500).json({
      error: "Failed to fetch post analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add the post statistics endpoint
router.post("/post-statistics", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Post ID is required" });
    }
    
    // Get user's social profile for authentication
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    console.log('Fetching analytics for post:', {
      postId: id,
      profileKey: profile.profileKey
    });

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/analytics/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey
      },
      body: JSON.stringify({
        id,
        platforms: ["facebook", "twitter", "linkedin", "instagram", "tiktok", "youtube"]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare Analytics API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch post analytics: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Received analytics data:', data);

    // If Twitter analytics data is available, store it in the database
    if (data.tiktok) {
      const tiktokData = data.tiktok;
      const analytics = tiktokData.analytics || {};
      
      console.log('Processing TikTok analytics:', {
        id: tiktokData.id,
        postUrl: tiktokData.postUrl,
        analytics
      });

      // Retrieve the user post record
      const [userPost] = await db
        .select()
        .from(userPosts)
        .where(eq(userPosts.ayrsharePostId, id));

      if (!userPost) {
        console.error("No matching user post found for TikTok post id", id);
      } else {
        // Delete any existing stats for this post first
        await db
          .delete(tiktokPostsStats)
          .where(
            and(
              eq(tiktokPostsStats.userPostId, userPost.id),
              eq(tiktokPostsStats.platformPostId, tiktokData.id)
            )
          );

        console.log('Attempting to store TikTok analytics:', {
          userPostId: userPost.id,
          platformPostId: tiktokData.id,
          analytics: analytics
        });

        // Store the analytics data
        const [storedStats] = await db
          .insert(tiktokPostsStats)
          .values({
            userPostId: userPost.id,
            platformPostId: tiktokData.id,
            postUrl: tiktokData.postUrl || '',
            embedUrl: analytics.embedUrl || '',
            audienceCities: analytics.audienceCities || null,
            audienceCountries: analytics.audienceCountries || null,
            audienceGenders: analytics.audienceGenders || null,
            audienceTypes: analytics.audienceTypes || null,
            averageTimeWatched: analytics.averageTimeWatched || 0,
            commentsCount: analytics.commentsCount || 0,
            fullVideoWatchedRate: analytics.fullVideoWatchedRate || 0,
            impressionSources: analytics.impressionSources || null,
            likeCount: analytics.likeCount || 0,
            mediaType: analytics.mediaType || '',
            musicTitle: analytics.musicTitle || '',
            musicUrl: analytics.musicUrl || '',
            name: analytics.name || '',
            post: analytics.post || '',
            reach: analytics.reach || 0,
            shares: analytics.shares || 0,
            shareUrl: analytics.shareUrl || '',
            tags: analytics.tags || null,
            thumbnailHeight: analytics.thumbnailHeight || 0,
            thumbnailWidth: analytics.thumbnailWidth || 0,
            thumbnailUrl: analytics.thumbnailUrl || '',
            url: analytics.url || '',
            videoDuration: analytics.videoDuration || 0,
            videoViewRetention: analytics.videoViewRetention || null,
            videoViews: analytics.videoViews || 0,
            lastUpdated: analytics.lastUpdated ? new Date(analytics.lastUpdated) : new Date(),
            nextUpdate: analytics.nextUpdate ? new Date(analytics.nextUpdate) : new Date(),
            createdAt: new Date(),
            updatedAt: new Date()
          })
          .returning();

        console.log("Successfully stored TikTok analytics:", storedStats);
      }
    }

    if (data.twitter) {
      const twitterData = data.twitter;
      const analytics = twitterData.analytics || {};
      const publicMetrics = analytics.publicMetrics || {};
      const nonPublicMetrics = analytics.nonPublicMetrics || {};
      const organicMetrics = analytics.organicMetrics || {};

      console.log('Processing Twitter analytics:', {
        id: twitterData.id,
        postUrl: twitterData.postUrl,
        publicMetrics,
        nonPublicMetrics,
        organicMetrics
      });

      // Retrieve the user post record
      const [userPost] = await db
        .select()
        .from(userPosts)
        .where(eq(userPosts.ayrsharePostId, id));

      if (!userPost) {
        console.error("No matching user post found for post id", id);
      } else {
        // Store the analytics data
        await db.insert(twitterPostsStats).values({
          userPostId: userPost.id,
          platformPostId: twitterData.id,
          postUrl: twitterData.postUrl,
          profileVisits: parseInt(String(nonPublicMetrics.userProfileClicks || 0)),
          impressions: parseInt(String(nonPublicMetrics.impressionCount || organicMetrics.impressionCount || 0)),
          likes: parseInt(String(publicMetrics.likeCount || 0)),
          retweets: parseInt(String(publicMetrics.retweetCount || 0)),
          replies: parseInt(String(publicMetrics.replyCount || 0)),
          clicks: parseInt(String(nonPublicMetrics.urlLinkClicks || 0)),
          followersGained: parseInt(String(nonPublicMetrics.followersGained || 0)),
          videoMetrics: analytics.videoMetrics || null,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        console.log("Successfully stored Twitter analytics for post:", twitterData.id);
      }
    }

    res.json(data);
  } catch (error) {
    console.error("Error fetching post analytics:", error);
    res.status(500).json({
      error: "Failed to fetch post analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add new analytics endpoint
router.post("/analytics/social", async (req, res) => {
  const user = req.user as UserWithId;
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's profile for API key
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user!.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/analytics/social", {
      method: "POST", 
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey
      },
      body: JSON.stringify({
        platforms: ["twitter", "facebook", "instagram", "linkedin", "tiktok", "youtube"]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch analytics: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Received analytics data:', JSON.stringify(data, null, 2));

    // Process and store analytics for each platform
    const analyticsPromises = Object.entries(data.platforms || {}).map(async ([platform, platformData]: [string, any]) => {
      try {
        const analytics = {
          userId: user.id,
          platform: sqlPlatform(platform),
          status: platformData.status || 'error',
          errorMessage: platformData.message || null,
          errorCode: platformData.code || null,
          followerCount: platformData.analytics?.followerCount || 
                        platformData.analytics?.subscriberCount || 
                        platformData.analytics?.followersCount || 
                        null,
          viewsCount: platformData.analytics?.viewsCount || 
                    platformData.analytics?.viewsCountTotal || 
                    platformData.analytics?.impressions || 
                    null,
          engagementRate: platformData.analytics?.engagementRate || null,
          rawAnalytics: platformData,
          currentStats: platformData.currentStats || null,
          audienceAges: platformData.analytics?.audienceAges || null,
          audienceCountries: platformData.analytics?.audienceCountries || null,
          audienceGenders: platformData.analytics?.audienceGenders || null,
          lastUpdated: platformData.lastUpdated ? new Date(platformData.lastUpdated) : null,
          collectedAt: new Date()
        };

        console.log(`Storing analytics for ${platform}:`, analytics);

        const [result] = await db
          .insert(userSocialProfileAnalytics)
          .values(analytics)
          .returning();

        console.log(`Stored analytics for ${platform}:`, result);
        return result;
      } catch (error) {
        console.error(`Error storing analytics for ${platform}:`, error);
        throw error;
      }
    });

    const results = await Promise.all(analyticsPromises);
    console.log('Successfully stored all platform analytics');

    res.json({
      status: 'success',
      message: 'Analytics data stored successfully',
      data: data
    });

  } catch (error) {
    console.error("Error processing analytics:", error);
    res.status(500).json({
      error: "Failed to process analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Add alias for /latest to match frontend expectations
router.get("/analytics/latest", async (req, res) => {
  console.log("[Analytics/Latest] Forwarding to /last endpoint");
  
  if (!req.user) {
    console.log("[Analytics/Latest] Unauthorized - no user");
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's connected social profiles
    console.log("[Analytics/Latest] Fetching connected profiles");
    const connectedProfiles = await db
      .select()
      .from(userSocialProfiles)
      .where(
        and(
          eq(userSocialProfiles.userId, req.user!.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    console.log("[Analytics/Latest] Found profiles:", {
      count: connectedProfiles.length,
      platforms: connectedProfiles.map(p => p.platform)
    });

    if (!connectedProfiles.length) {
      console.log("[Analytics/Latest] No connected profiles found");
      return res.status(404).json({
        error: "No analytics data found",
        details: "No connected social profiles found."
      });
    }

    // Get the latest analytics data for each platform
    const formattedResponse: Record<string, any> = {};

    for (const profile of connectedProfiles) {
      const platform = profile.platform.toLowerCase();
      console.log(`[Analytics/Latest] Processing platform: ${platform}`);

      try {
        // Get latest analytics data (most recent entry)
        console.log(`[Analytics/Latest] Fetching latest analytics for ${platform}`);
        const [latestAnalytics] = await db
          .select()
          .from(userSocialProfileAnalytics)
          .where(
            and(
              eq(userSocialProfileAnalytics.userId, req.user!.id),
              eq(userSocialProfileAnalytics.platform, platform)
            )
          )
          .orderBy(desc(userSocialProfileAnalytics.collectedAt))
          .limit(1);

        const analyticsToUse = latestAnalytics;
        
        console.log(`[Analytics/Latest] Latest analytics for ${platform}:`, {
          found: !!analyticsToUse,
          id: analyticsToUse?.id,
          followerCount: analyticsToUse?.followerCount,
          viewsCount: analyticsToUse?.viewsCount
        });

        if (analyticsToUse) {
          formattedResponse[platform] = {
            followerCount: analyticsToUse.followerCount ?? 0,
            viewsCount: analyticsToUse.viewsCount ?? 0,
            likesCount: analyticsToUse.likesCount ?? 0,
            tiktokViewsTotal: analyticsToUse.tiktokViewsTotal ?? 0,
            engagementRate: analyticsToUse.engagementRate || '0',
            rawAnalytics: analyticsToUse.rawAnalytics,
            updatedAt: analyticsToUse.lastUpdated || analyticsToUse.collectedAt,
            audienceCountries: Object.entries(analyticsToUse.audienceCountries || {}).map(([country, percentage]) => ({
              country,
              percentage: Number(percentage)
            })),
            audienceAges: Object.entries(analyticsToUse.audienceAges || {}).map(([age, percentage]) => ({
              age,
              percentage: Number(percentage)
            }))
          };

          console.log(`[Analytics/Latest] Formatted response for ${platform}:`, {
            hasAnalytics: !!formattedResponse[platform].rawAnalytics,
            followerCount: formattedResponse[platform].followerCount,
            viewsCount: formattedResponse[platform].viewsCount
          });
        }
      } catch (platformError) {
        console.error(`[Analytics/Latest] Error processing ${platform}:`, platformError);
        // Continue with other platforms even if one fails
      }
    }

    if (Object.keys(formattedResponse).length === 0) {
      console.log("[Analytics/Latest] No analytics data found for any platform");
      return res.status(404).json({
        error: "No analytics data found",
        details: "No analytics data has been collected yet. Please fetch new statistics."
      });
    }

    console.log("[Analytics/Latest] Sending successful response", {
      platforms: Object.keys(formattedResponse)
    });
    res.json(formattedResponse);
  } catch (error) {
    console.error("[Analytics/Latest] Error fetching analytics:", error);
    res.status(500).json({
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Saved Subreddits Management Routes
router.get("/saved-subreddits", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const savedSubreddits = await storage.getSavedSubreddits(req.user.id);
    res.json(savedSubreddits);
  } catch (error) {
    console.error("Error fetching saved subreddits:", error);
    res.status(500).json({
      error: "Failed to fetch saved subreddits",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

router.post("/saved-subreddits", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { subredditName, description } = req.body;
    
    if (!subredditName) {
      return res.status(400).json({ error: "Subreddit name is required" });
    }

    // Clean the subreddit name - extract from URL if needed
    let cleanSubredditName = subredditName.trim();
    
    // Extract subreddit name from various URL formats
    if (cleanSubredditName.includes('reddit.com/r/')) {
      const match = cleanSubredditName.match(/reddit\.com\/r\/([^\/]+)/);
      if (match) {
        cleanSubredditName = match[1];
      }
    } else if (cleanSubredditName.startsWith('r/')) {
      cleanSubredditName = cleanSubredditName.replace(/^r\//, '');
    } else if (cleanSubredditName.startsWith('/r/')) {
      cleanSubredditName = cleanSubredditName.replace(/^\/r\//, '');
    }
    
    // Remove any trailing slashes or extra characters
    cleanSubredditName = cleanSubredditName.replace(/[\/\s]+$/, '');

    const newSubreddit = await storage.createSavedSubreddit({
      userId: req.user.id,
      subredditName: cleanSubredditName,
      description: description || null
    });

    res.json(newSubreddit);
  } catch (error) {
    console.error("Error creating saved subreddit:", error);
    res.status(500).json({
      error: "Failed to save subreddit",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

router.delete("/saved-subreddits/:id", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const subredditId = parseInt(req.params.id);
    
    if (isNaN(subredditId)) {
      return res.status(400).json({ error: "Invalid subreddit ID" });
    }

    await storage.deleteSavedSubreddit(subredditId, req.user.id);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting saved subreddit:", error);
    res.status(500).json({
      error: "Failed to delete subreddit",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Multi-Subreddit Reddit Posting System
router.post("/reddit-multi-post", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { title, content, linkUrl, flair, mediaUrls } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }

    // Get all saved subreddits for this user
    const savedSubreddits = await storage.getSavedSubreddits(req.user.id);

    if (savedSubreddits.length === 0) {
      return res.status(400).json({ 
        error: "No saved subreddits found. Please add subreddits first." 
      });
    }

    // Create a Reddit posting job
    const job = await storage.createRedditPostingJob({
      userId: req.user.id,
      title,
      content,
      linkUrl: linkUrl || null,
      flair: flair || null,
      mediaUrls: mediaUrls || null,
      totalSubreddits: savedSubreddits.length,
    });

    // Start processing posts to all subreddits sequentially
    processRedditMultiPost(job.id, savedSubreddits);

    res.json({
      jobId: job.id,
      totalSubreddits: savedSubreddits.length,
      message: "Reddit multi-posting job started"
    });

  } catch (error) {
    console.error("Error creating Reddit multi-post job:", error);
    res.status(500).json({
      error: "Failed to create multi-post job",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

router.get("/reddit-multi-post/:jobId", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      return res.status(400).json({ error: "Invalid job ID" });
    }

    const job = await storage.getRedditPostingJob(jobId);
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }

    if (job.userId !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json(job);
  } catch (error) {
    console.error("Error fetching Reddit posting job:", error);
    res.status(500).json({
      error: "Failed to fetch job",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

router.get("/reddit-multi-posts", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const jobs = await storage.getUserRedditPostingJobs(req.user.id);
    res.json(jobs);
  } catch (error) {
    console.error("Error fetching user Reddit posting jobs:", error);
    res.status(500).json({
      error: "Failed to fetch jobs",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Sequential Reddit posting function
async function processRedditMultiPost(jobId: number, savedSubreddits: any[]) {
  try {
    // Update job status to processing
    await storage.updateRedditPostingJob(jobId, { status: "processing" });
    
    const job = await storage.getRedditPostingJob(jobId);
    if (!job) return;

    const results: any[] = [];
    let completedCount = 0;
    let failedCount = 0;

    // Post to each subreddit sequentially with delay
    for (const subreddit of savedSubreddits) {
      try {
        console.log(`Posting to r/${subreddit.subredditName}...`);
        
        // Build post data for internal API call
        const postData: any = {
          post: job.content,
          platforms: ["reddit"],
          redditOptions: {
            title: job.title,
            subreddit: subreddit.subredditName,
            ...(job.linkUrl && { link: job.linkUrl }),
            ...(job.flair && { flair: job.flair })
          }
        };
        
        if (job.mediaUrls && Array.isArray(job.mediaUrls) && job.mediaUrls.length > 0) {
          postData.mediaUrls = job.mediaUrls;
        }

        console.log(`Posting data for r/${subreddit.subredditName}:`, JSON.stringify(postData, null, 2));

        // Use internal API instead of direct Ayrshare call
        const internalResponse = await fetch("http://localhost:5000/api/social/create-post", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Cookie": `connect.sid=s%3ANGdn1LuQFjZ27Guh8MK8YDtWYON6lxEl.7Vp%2BQqsRhLRvDWHnwQRWLfPXl%2FVpXhXfvJkE6VfcvZk` // Use session from job context
          },
          body: JSON.stringify(postData),
        });

        if (internalResponse.ok) {
          const responseData = await internalResponse.json();
          completedCount++;
          results.push({
            subreddit: subreddit.subredditName,
            status: "success",
            postId: responseData.id || "unknown",
            timestamp: new Date().toISOString()
          });
          console.log(`✅ Successfully posted to r/${subreddit.subredditName}`);
        } else {
          const errorData = await internalResponse.text();
          failedCount++;
          results.push({
            subreddit: subreddit.subredditName,
            status: "failed",
            error: errorData,
            timestamp: new Date().toISOString()
          });
          console.log(`❌ Failed to post to r/${subreddit.subredditName}: ${errorData}`);
        }

        // Update job progress
        await storage.updateRedditPostingJob(jobId, {
          completedSubreddits: completedCount,
          failedSubreddits: failedCount,
          results: JSON.stringify(results)
        });

        // Add delay between posts to avoid rate limiting
        if (savedSubreddits.indexOf(subreddit) < savedSubreddits.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
        }

      } catch (error) {
        failedCount++;
        const errorMessage = error instanceof Error ? error.message : String(error);
        results.push({
          subreddit: subreddit.subredditName,
          status: "failed",
          error: errorMessage,
          timestamp: new Date().toISOString()
        });
        console.log(`❌ Error posting to r/${subreddit.subredditName}:`, errorMessage);
        console.log('Full error details:', error);
      }
    }

    // Final job update
    await storage.updateRedditPostingJob(jobId, {
      status: "completed",
      completedSubreddits: completedCount,
      failedSubreddits: failedCount,
      results: JSON.stringify(results)
    });

    console.log(`✅ Reddit multi-posting job ${jobId} completed: ${completedCount} successful, ${failedCount} failed`);

  } catch (error) {
    console.error(`❌ Error in Reddit multi-posting job ${jobId}:`, error);
    await storage.updateRedditPostingJob(jobId, {
      status: "failed",
      results: JSON.stringify([{ error: error instanceof Error ? error.message : "Unknown error" }])
    });
  }
}

// Add analytics refresh endpoint
router.post("/analytics/refresh", async (req, res) => {
  const user = req.user as UserWithId;
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's profile for API key
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, user.id));

    if (!profile || !profile.profileKey) {
      throw new Error("No social profile found. Please generate a profile first.");
    }

    // Fetch fresh analytics from Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/analytics/social", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        platforms: ["facebook", "instagram", "twitter", "linkedin", "tiktok", "youtube"]
      })
    });

    const data = await response.json();
    console.log("Analytics API response:", data);

    // Handle both success and error response formats that contain analytics data
    if (!response.ok && !data) {
      const errorText = await response.text();
      console.error("Analytics refresh failed:", {
        status: response.status,
        error: errorText
      });
      throw new Error(`Failed to refresh analytics: ${response.status} ${response.statusText}`);
    }

    // Process and save the fresh analytics data to database
    const responseData: Record<string, any> = {};
    const errors: Array<{ platform: string; error: string }> = [];
    const successfulPlatforms: string[] = [];

    if (data && typeof data === 'object') {
      for (const [platform, platformData] of Object.entries(data)) {
        if (platform === 'status' || !platformData || typeof platformData !== 'object') continue;

        try {
          // Platform-specific follower count extraction
          let followerCount = null;
          let viewsCount = null;
          
          if (platform.toLowerCase() === 'youtube') {
            followerCount = (platformData as any).analytics?.subscriberCount || null;
            viewsCount = (platformData as any).analytics?.viewsCount || (platformData as any).analytics?.views || null;
          } else if (platform.toLowerCase() === 'tiktok') {
            followerCount = (platformData as any).analytics?.followerCount || null;
            viewsCount = (platformData as any).analytics?.viewsCountTotal || null;
          } else if (platform.toLowerCase() === 'twitter') {
            followerCount = (platformData as any).analytics?.followersCount || null;
            viewsCount = (platformData as any).analytics?.impressions || null;
          } else if (platform.toLowerCase() === 'facebook') {
            followerCount = (platformData as any).analytics?.followersCount || (platformData as any).analytics?.fanCount || null;
            viewsCount = (platformData as any).analytics?.pageVideoViews || (platformData as any).analytics?.pageImpressions || null;
          } else if (platform.toLowerCase() === 'instagram') {
            followerCount = (platformData as any).analytics?.followersCount || null;
            viewsCount = (platformData as any).analytics?.viewsCount || (platformData as any).analytics?.reachCount || null;
          } else if (platform.toLowerCase() === 'linkedin') {
            followerCount = (platformData as any).analytics?.followersCount || null;
            viewsCount = (platformData as any).analytics?.impressions || null;
          }

          console.log(`Processing fresh ${platform} data:`, {
            followerCount,
            viewsCount,
            platformData: (platformData as any).analytics
          });

          // Extract comprehensive analytics based on platform
          const analytics = {
            userId: user.id,
            platform: platform.toLowerCase(),
            status: platformData.status || 'success',
            errorMessage: platformData.message || null,
            errorCode: platformData.code || null,
            rawAnalytics: platformData,
            platformLastUpdated: platformData.lastUpdated ? new Date(platformData.lastUpdated) : null,
            platformNextUpdate: platformData.nextUpdate ? new Date(platformData.nextUpdate) : null,
            collectedAt: new Date(),
            firstStats: false,
            isLatest: true,
            followerCount: (platformData as any).analytics?.followersCount || (platformData as any).analytics?.followerCount || (platformData as any).analytics?.subscriberCount || 0,
            followingCount: (platformData as any).analytics?.followingCount || null,
            postsCount: (platformData as any).analytics?.postsCount || (platformData as any).analytics?.videoCount || (platformData as any).analytics?.videoCountTotal || (platformData as any).analytics?.mediaCount || null,
            likesCount: (platformData as any).analytics?.likes || (platformData as any).analytics?.likeCount || (platformData as any).analytics?.likesCount || null,
            commentsCount: (platformData as any).analytics?.comments || (platformData as any).analytics?.commentCount || null,
            sharesCount: (platformData as any).analytics?.shares || (platformData as any).analytics?.shareCount || null,
            viewsCount: (platformData as any).analytics?.views || (platformData as any).analytics?.viewsCount || (platformData as any).analytics?.viewsCount || (platformData as any).analytics?.viewsCountTotal || null,
            impressionsCount: platformData.analytics?.impressions || null,
            engagementRate: platformData.analytics?.engagementRate || null,
            reachCount: platformData.analytics?.reach || null,
            profileViews: platformData.analytics?.profileViews || null,
            videoViews: platformData.analytics?.videoViews || null,
            subscriberCount: platformData.analytics?.subscriberCount || null,
            clickCount: platformData.analytics?.clicks || null,
            reactionsTotal: platformData.analytics?.reactions?.total || null,
            retweetsCount: platformData.analytics?.retweets || null,
            repliesCount: platformData.analytics?.replies || null,
            quotesCount: platformData.analytics?.quotes || null,
            repostsCount: platformData.analytics?.reposts || null,
            websiteClicks: platformData.analytics?.websiteClicks || null,
            phoneClicks: platformData.analytics?.phoneClicks || null,
            directionRequests: platformData.analytics?.directionRequests || null,
            bookings: platformData.analytics?.bookings || null,
            averageViewDuration: platformData.analytics?.averageViewDuration || null,
            totalWatchTime: platformData.analytics?.totalWatchTime || null,
            audienceAges: platformData.analytics?.audienceAges || null,
            audienceCountries: platformData.analytics?.audienceCountries || null,
            audienceGenders: platformData.analytics?.audienceGenders || null,
            audienceCities: platformData.analytics?.audienceCities || null,
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          // Check for existing analytics entry
          const [existingStats] = await db
            .select()
            .from(userSocialProfileAnalytics)
            .where(
              and(
                eq(userSocialProfileAnalytics.userId, user.id),
                eq(userSocialProfileAnalytics.platform, platform.toLowerCase()),
                eq(userSocialProfileAnalytics.firstStats, false)
              )
            )
            .orderBy(desc(userSocialProfileAnalytics.collectedAt))
            .limit(1);

          let result;
          if (existingStats) {
            // Mark old record as not latest
            await db
              .update(userSocialProfileAnalytics)
              .set({ isLatest: false })
              .where(eq(userSocialProfileAnalytics.id, existingStats.id));
            
            // Insert new record
            [result] = await db
              .insert(userSocialProfileAnalytics)
              .values(analytics)
              .returning();
            console.log(`Inserted new ${platform} analytics:`, { id: result.id, followerCount: result.followerCount });
          } else {
            // Insert new record
            [result] = await db
              .insert(userSocialProfileAnalytics)
              .values(analytics)
              .returning();
            console.log(`Inserted first ${platform} analytics:`, { id: result.id, followerCount: result.followerCount });
          }

          responseData[platform] = {
            status: 'success',
            followerCount: result.followerCount,
            viewsCount: result.viewsCount,
            lastUpdated: result.collectedAt.toISOString()
          };

          successfulPlatforms.push(platform);
        } catch (error) {
          console.error(`Database error for ${platform}:`, error);
          errors.push({ 
            platform, 
            error: error instanceof Error ? error.message : String(error)
          });
        }
      }
    }

    res.json({
      success: true,
      message: successfulPlatforms.length > 0 
        ? `Successfully refreshed analytics for: ${successfulPlatforms.join(', ')}`
        : 'Analytics refresh completed',
      data: responseData,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error("Error refreshing analytics:", error);
    res.status(500).json({
      error: "Failed to refresh analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Get comments for a specific post
router.get('/comments/:postId', async (req, res) => {
  try {
    const { postId } = req.params;
    
    if (!postId) {
      return res.status(400).json({ error: 'Post ID is required' });
    }

    // Get user profile to retrieve API key
    const userProfile = await storage.getUserSocialProfile(req.user.id);
    if (!userProfile) {
      return res.status(404).json({ error: 'User social profile not found' });
    }

    // Make request to Ayrshare API
    const response = await fetch(`https://api.ayrshare.com/api/comments/${postId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${userProfile.apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json({ 
        error: 'Failed to fetch comments from Ayrshare',
        details: errorData
      });
    }

    const commentsData = await response.json();
    
    // Store comments in database
    if (commentsData.comments && commentsData.comments.length > 0) {
      const commentsToStore = commentsData.comments.map((comment: any) => ({
        userId: req.user.id,
        postId: postId,
        commentId: comment.id,
        content: comment.message || comment.text || comment.content,
        author: comment.from ? comment.from.name : comment.author,
        createdAt: comment.created_time ? new Date(comment.created_time) : new Date(),
        platform: comment.platform || 'unknown'
      }));

      await storage.bulkCreatePostComments(commentsToStore);
    }

    res.json({
      success: true,
      data: commentsData,
      message: `Retrieved ${commentsData.comments?.length || 0} comments for post ${postId}`
    });

  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;