import { Router } from "express";
import { db } from "../db";
import { postComments, userPosts } from "@shared/schema";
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

// Extract comments from Ayrshare comments response
const extractComments = (commentsData: any, platform: string) => {
  const comments = [];
  
  // Platform-specific extraction logic
  switch (platform.toLowerCase()) {
    case "facebook":
      if (commentsData.comments) {
        comments.push(...commentsData.comments.map((comment: any) => ({
          id: comment.id,
          text: comment.message,
          author: comment.from?.name || "Unknown",
          authorId: comment.from?.id,
          createdTime: comment.created_time,
          likeCount: comment.like_count || 0,
          platform: "facebook"
        })));
      }
      break;
    
    case "instagram":
      if (commentsData.comments) {
        comments.push(...commentsData.comments.map((comment: any) => ({
          id: comment.id,
          text: comment.text,
          author: comment.username || "Unknown",
          authorId: comment.user?.id,
          createdTime: comment.timestamp,
          likeCount: comment.like_count || 0,
          platform: "instagram"
        })));
      }
      break;
    
    case "twitter":
      if (commentsData.replies) {
        comments.push(...commentsData.replies.map((reply: any) => ({
          id: reply.id,
          text: reply.text,
          author: reply.author?.username || "Unknown",
          authorId: reply.author?.id,
          createdTime: reply.created_at,
          likeCount: reply.public_metrics?.like_count || 0,
          platform: "twitter"
        })));
      }
      break;
    
    case "linkedin":
      if (commentsData.comments) {
        comments.push(...commentsData.comments.map((comment: any) => ({
          id: comment.id,
          text: comment.text,
          author: comment.author?.displayName || "Unknown",
          authorId: comment.author?.id,
          createdTime: comment.created?.time,
          likeCount: comment.numLikes || 0,
          platform: "linkedin"
        })));
      }
      break;
    
    case "youtube":
      if (commentsData.comments) {
        comments.push(...commentsData.comments.map((comment: any) => ({
          id: comment.id,
          text: comment.snippet?.textDisplay,
          author: comment.snippet?.authorDisplayName || "Unknown",
          authorId: comment.snippet?.authorChannelId?.value,
          createdTime: comment.snippet?.publishedAt,
          likeCount: comment.snippet?.likeCount || 0,
          platform: "youtube"
        })));
      }
      break;
    
    case "tiktok":
      if (commentsData.comments) {
        comments.push(...commentsData.comments.map((comment: any) => ({
          id: comment.id,
          text: comment.text,
          author: comment.user?.display_name || "Unknown",
          authorId: comment.user?.id,
          createdTime: comment.create_time,
          likeCount: comment.like_count || 0,
          platform: "tiktok"
        })));
      }
      break;
  }
  
  return comments;
};

// GET /api/post-comments/fetch/:postId - Fetch and store comments for a post
router.post("/fetch/:postId", isAuthenticated, async (req, res) => {
  const postId = req.params.postId;
  const { platforms = [] } = req.body;
  const userId = req.user?.id;

  console.log(`[Comments] Starting fetch for post ${postId} by user ${userId}`);
  console.log(`[Comments] Platforms requested:`, platforms);

  try {
    // Get post from database to verify it exists and get the profile key
    const post = await db
      .select()
      .from(userPosts)
      .where(and(
        eq(userPosts.ayrsharePostId, postId),
        eq(userPosts.userId, userId)
      ))
      .limit(1);

    if (!post.length) {
      console.log(`[Comments] Post not found in database for user ${userId}`);
      return res.status(404).json({
        success: false,
        postFound: false,
        error: "Post not found in your account"
      });
    }

    console.log(`[Comments] Post lookup result:`, post[0]);

    // Get profile information for API calls
    const profileKey = process.env.PROFILE_KEY;
    if (!profileKey) {
      throw new Error("Profile key not configured");
    }

    console.log(`[Comments] Fetching comments for post ${postId} on platforms:`, platforms);

    const commentsResponse = await fetch(`${AYRSHARE_API_URL}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profileKey,
      },
      body: JSON.stringify({
        id: postId,
        platforms: platforms
      })
    });

    if (!commentsResponse.ok) {
      const errorData = await commentsResponse.json();
      console.error(`[Comments] API Error:`, errorData);
      throw new Error(`API Error: ${errorData.message || commentsResponse.statusText}`);
    }

    const data = await commentsResponse.json();

    console.log("[Comments] API response contains", data.comments?.length || 0, "comments");

    let updatedPlatforms = 0;
    const errors: string[] = [];

    // Process comments for each platform
    if (data.comments && Array.isArray(data.comments)) {
      for (const platformData of data.comments) {
        const platform = platformData.platform;
        const comments = extractComments(platformData, platform);
        
        if (comments.length > 0) {
          // Store comments in database
          for (const comment of comments) {
            try {
              await db.insert(postComments).values({
                postId: postId,
                platform: platform,
                commentId: comment.id,
                text: comment.text,
                author: comment.author,
                authorId: comment.authorId,
                createdTime: comment.createdTime,
                likeCount: comment.likeCount,
                userId: userId,
                createdAt: new Date(),
                updatedAt: new Date()
              }).onConflictDoUpdate({
                target: [postComments.postId, postComments.platform, postComments.commentId],
                set: {
                  text: comment.text,
                  author: comment.author,
                  authorId: comment.authorId,
                  likeCount: comment.likeCount,
                  updatedAt: new Date()
                }
              });
            } catch (dbError) {
              console.error(`[Comments] Database error for ${platform}:`, dbError);
              errors.push(`Database error for ${platform}: ${dbError}`);
            }
          }
          
          updatedPlatforms++;
          console.log(`[Comments] Stored ${comments.length} comments for ${platform}`);
        }
      }
    }

    if (updatedPlatforms > 0) {
      res.json({
        success: true,
        postFound: true,
        updatedPlatforms,
        message: `Comments retrieved for ${updatedPlatforms} platforms`,
        errors: errors.length > 0 ? errors : undefined
      });
    } else {
      res.json({
        success: false,
        postFound: true,
        message: "Comments data not available yet from social platforms",
        errors: errors.length > 0 ? errors : undefined
      });
    }

  } catch (error) {
    console.error("[Comments] Error:", error);
    res.status(500).json({
      success: false,
      postFound: true,
      error: "Internal server error",
      message: error instanceof Error ? error.message : "Unknown error occurred"
    });
  }
});

// GET /api/post-comments/:postId - Get stored comments for a post
router.get("/:postId", isAuthenticated, async (req, res) => {
  const postId = req.params.postId;
  const userId = req.user?.id;

  try {
    const comments = await db
      .select()
      .from(postComments)
      .where(and(
        eq(postComments.postId, postId),
        eq(postComments.userId, userId)
      ))
      .orderBy(desc(postComments.createdTime));

    res.json({
      success: true,
      comments: comments
    });
  } catch (error) {
    console.error("[Comments] Error fetching stored comments:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch stored comments"
    });
  }
});

export default router;