import { Router } from "express";
import { db } from "../db";
import { postAnalytics, userPosts } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import fetch from "node-fetch";

const router = Router();

// Authentication middleware
function isAuthenticated(req: any, res: any, next: any) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ 
    error: "Unauthorized", 
    message: "You must be logged in to access this resource" 
  });
}

// Ayrshare API configuration
const AYRSHARE_API_URL = "https://api.ayrshare.com/api";
const AYRSHARE_API_KEY = process.env.AYRSHARE_API_KEY;

// Helper function to call Ayrshare API
const callAyrshareAPI = async (endpoint: string, options: any = {}) => {
  const response = await fetch(`${AYRSHARE_API_URL}${endpoint}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Ayrshare API error: ${error.message || response.statusText}`);
  }

  return response.json();
};

// Extract metrics from Ayrshare analytics response
const extractMetrics = (analyticsData: any, platform: string) => {
  const metrics = {
    views: 0,
    likes: 0,
    comments: 0,
    shares: 0,
    impressions: 0,
    reach: 0,
    engagementRate: 0,
  };

  // Platform-specific extraction logic
  switch (platform.toLowerCase()) {
    case "facebook":
      metrics.views = analyticsData.video_views || analyticsData.post_impressions || 0;
      metrics.likes = analyticsData.post_reactions_like_total || 0;
      metrics.comments = analyticsData.post_reactions_comment_total || 0;
      metrics.shares = analyticsData.post_reactions_share_total || 0;
      metrics.impressions = analyticsData.post_impressions || 0;
      metrics.reach = analyticsData.post_impressions_unique || 0;
      break;
    
    case "instagram":
      metrics.views = analyticsData.impressions || analyticsData.reach || 0;
      metrics.likes = analyticsData.likes || 0;
      metrics.comments = analyticsData.comments || 0;
      metrics.shares = analyticsData.shares || 0;
      metrics.impressions = analyticsData.impressions || 0;
      metrics.reach = analyticsData.reach || 0;
      break;
    
    case "twitter":
      metrics.views = analyticsData.impressions || 0;
      metrics.likes = analyticsData.likes || 0;
      metrics.comments = analyticsData.replies || 0;
      metrics.shares = analyticsData.retweets || 0;
      metrics.impressions = analyticsData.impressions || 0;
      metrics.reach = analyticsData.impressions || 0;
      break;
    
    case "linkedin":
      metrics.views = analyticsData.impressions || 0;
      metrics.likes = analyticsData.likes || 0;
      metrics.comments = analyticsData.comments || 0;
      metrics.shares = analyticsData.shares || 0;
      metrics.impressions = analyticsData.impressions || 0;
      metrics.reach = analyticsData.reach || 0;
      break;
    
    case "youtube":
      metrics.views = analyticsData.views || 0;
      metrics.likes = analyticsData.likes || 0;
      metrics.comments = analyticsData.comments || 0;
      metrics.shares = analyticsData.shares || 0;
      metrics.impressions = analyticsData.impressions || 0;
      metrics.reach = analyticsData.estimatedMinutesWatched || 0;
      break;
    
    case "tiktok":
      metrics.views = analyticsData.video_views || analyticsData.VideoPlayCount || 0;
      metrics.likes = analyticsData.likes || analyticsData.LikeCount || 0;
      metrics.comments = analyticsData.comments || analyticsData.CommentCount || 0;
      metrics.shares = analyticsData.shares || analyticsData.ShareCount || 0;
      metrics.impressions = analyticsData.video_views || 0;
      metrics.reach = analyticsData.video_views || 0;
      break;
    
    default:
      // Generic extraction for other platforms
      metrics.views = analyticsData.views || analyticsData.impressions || 0;
      metrics.likes = analyticsData.likes || 0;
      metrics.comments = analyticsData.comments || 0;
      metrics.shares = analyticsData.shares || 0;
      metrics.impressions = analyticsData.impressions || 0;
      metrics.reach = analyticsData.reach || 0;
  }

  // Calculate engagement rate
  const totalEngagement = metrics.likes + metrics.comments + metrics.shares;
  metrics.engagementRate = metrics.views > 0 ? (totalEngagement / metrics.views) * 100 : 0;

  return metrics;
};

// GET /api/post-analytics - Get analytics for all user's successful posts
router.get("/", isAuthenticated, async (req: any, res: any) => {
  try {
    const userId = req.user.id;

    // Get existing analytics for user's posts
    const postAnalyticsData = await db
      .select()
      .from(postAnalytics)
      .where(eq(postAnalytics.userId, userId))
      .orderBy(desc(postAnalytics.lastUpdated));

    // Group analytics by post ID
    const analyticsByPost = postAnalyticsData.reduce((acc: any, analytics: any) => {
      if (!acc[analytics.ayrsharePostId]) {
        acc[analytics.ayrsharePostId] = [];
      }
      acc[analytics.ayrsharePostId].push(analytics);
      return acc;
    }, {});

    res.json({
      success: true,
      analyticsByPost,
      totalWithAnalytics: Object.keys(analyticsByPost).length
    });

  } catch (error) {
    console.error("Error fetching post analytics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch post analytics",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// POST /api/post-analytics/fetch/:postId - Fetch analytics for a specific post
router.post("/fetch/:postId", isAuthenticated, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const postId = req.params.postId;
    const { platforms } = req.body;

    console.log(`[Analytics] Starting fetch for post ${postId} by user ${userId}`);
    console.log(`[Analytics] Platforms requested:`, platforms);

    // Verify the post belongs to the user
    const [post] = await db
      .select()
      .from(userPosts)
      .where(
        and(
          eq(userPosts.ayrsharePostId, postId),
          eq(userPosts.userId, userId),
          eq(userPosts.status, "success")
        )
      );

    console.log(`[Analytics] Post lookup result:`, post);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found or not accessible"
      });
    }

    console.log(`[Analytics] Fetching analytics for post ${postId} on platforms:`, platforms);

    // Get user's profile for Profile-Key header
    const { userSocialProfiles } = await import("@shared/schema");
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, userId));

    if (!profile || !profile.profileKey) {
      return res.status(400).json({
        success: false,
        error: "No social profile found. Please generate a profile first."
      });
    }

    // Fetch analytics from Ayrshare API using history endpoint
    const analyticsResponse = await fetch(`https://api.ayrshare.com/api/history?objResponse=true&limit=1000`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      }
    });

    if (!analyticsResponse.ok) {
      const errorText = await analyticsResponse.text();
      console.error('Ayrshare API Error:', {
        status: analyticsResponse.status,
        statusText: analyticsResponse.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch analytics: ${analyticsResponse.statusText} - ${errorText}`);
    }

    const data = await analyticsResponse.json();

    console.log("[Analytics] API response contains", data.history?.length || 0, "posts");

    let updatedPlatforms = 0;
    const errors: string[] = [];

    // Find the specific post in the history response
    const postData = data.history ? data.history.find((historyItem: any) => historyItem.id === postId) : null;
    
    if (!postData) {
      return res.status(404).json({
        success: false,
        error: "Post not found in analytics history"
      });
    }

    // Check if post has analytics data
    if (!postData.platformAnalytics) {
      return res.status(200).json({
        success: false,
        error: "Analytics data not available yet",
        message: "Analytics data hasn't been provided by the social platforms yet. Please try again later.",
        postFound: true,
        platformsPosted: postData.platforms || [],
        postStatus: postData.status || "unknown"
      });
    }

    // Process analytics for each platform this post was shared to
    if (postData.platforms && postData.platforms.length > 0) {
      for (const platform of postData.platforms) {
        try {
          // Get platform-specific analytics if available
          const platformAnalytics = postData.platformAnalytics?.[platform] || {};
          const platformPostId = platformAnalytics.postId || platformAnalytics.id || '';
          const postUrl = platformAnalytics.postUrl || platformAnalytics.url || '';
          
          // Extract metrics
          const metrics = extractMetrics(platformAnalytics, platform);
          
          // Check if analytics already exist for this post+platform
          const [existingAnalytics] = await db
            .select()
            .from(postAnalytics)
            .where(
              and(
                eq(postAnalytics.ayrsharePostId, postId),
                eq(postAnalytics.platform, platform),
                eq(postAnalytics.userId, userId)
              )
            );

          const analyticsData = {
            userId,
            ayrsharePostId: postId,
            platform,
            platformPostId,
            postUrl,
            status: "success",
            rawAnalytics: platformAnalytics,
            views: metrics.views,
            likes: metrics.likes,
            comments: metrics.comments,
            shares: metrics.shares,
            impressions: metrics.impressions,
            reach: metrics.reach,
            engagementRate: metrics.engagementRate,
            platformSpecificData: platformAnalytics,
            lastUpdated: new Date(),
            nextUpdate: new Date(Date.now() + 24 * 60 * 60 * 1000) // Next update in 24 hours
          };

          if (existingAnalytics) {
            // Update existing analytics
            await db
              .update(postAnalytics)
              .set({
                ...analyticsData,
                updatedAt: new Date()
              })
              .where(eq(postAnalytics.id, existingAnalytics.id));
          } else {
            // Insert new analytics
            await db
              .insert(postAnalytics)
              .values(analyticsData);
          }

          updatedPlatforms++;
          console.log(`Successfully stored analytics for ${platform}: ${JSON.stringify(metrics)}`);

        } catch (platformError) {
          console.error(`Error processing analytics for platform ${platform}:`, platformError);
          errors.push(`${platform}: ${platformError instanceof Error ? platformError.message : 'Unknown error'}`);
        }
      }
    }

    res.json({
      success: true,
      message: `Analytics updated for ${updatedPlatforms} platforms`,
      updatedPlatforms,
      errors: errors.length > 0 ? errors : undefined,
      rawResponse: analyticsResponse
    });

  } catch (error) {
    console.error("Error fetching post analytics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch analytics from Ayrshare",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// GET /api/post-analytics/:postId - Get analytics for a specific post
router.get("/:postId", isAuthenticated, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const postId = req.params.postId;

    // Get analytics for the specific post
    const analytics = await db
      .select()
      .from(postAnalytics)
      .where(
        and(
          eq(postAnalytics.ayrsharePostId, postId),
          eq(postAnalytics.userId, userId)
        )
      )
      .orderBy(desc(postAnalytics.lastUpdated));

    if (analytics.length === 0) {
      return res.status(404).json({
        success: false,
        error: "No analytics found for this post"
      });
    }

    // Transform analytics into the format expected by frontend
    const transformedAnalytics = {
      postId,
      platforms: analytics.map(a => ({
        platform: a.platform,
        platformPostId: a.platformPostId,
        postUrl: a.postUrl,
        metrics: {
          views: a.views || 0,
          likes: a.likes || 0,
          comments: a.comments || 0,
          shares: a.shares || 0,
          impressions: a.impressions || 0,
          reach: a.reach || 0,
          engagementRate: a.engagementRate || 0,
        },
        lastUpdated: a.lastUpdated?.toISOString() || new Date().toISOString(),
        status: a.status,
        rawData: a.rawAnalytics
      }))
    };

    res.json(transformedAnalytics);

  } catch (error) {
    console.error("Error fetching post analytics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch post analytics",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// DELETE /api/post-analytics/:postId - Delete analytics for a specific post
router.delete("/:postId", isAuthenticated, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const postId = req.params.postId;

    await db
      .delete(postAnalytics)
      .where(
        and(
          eq(postAnalytics.ayrsharePostId, postId),
          eq(postAnalytics.userId, userId)
        )
      );

    res.json({
      success: true,
      message: "Analytics deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting post analytics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete analytics",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;