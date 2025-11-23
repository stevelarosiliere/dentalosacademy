import { Router } from "express";
import { db } from "../db";
import { userSocialProfiles, deletedPosts } from "@shared/schema";
import { eq } from "drizzle-orm";

// API key for Ayrshare
const AYRSHARE_API_KEY = process.env.AYRSHARE_API_KEY || "";

const router = Router();

// Post history endpoint that filters out deleted posts
router.get("/post-history", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Get user's social profile
    const [profile] = await db
      .select()
      .from(userSocialProfiles)
      .where(eq(userSocialProfiles.userId, req.user.id));

    if (!profile || !profile.profileKey) {
      return res.status(400).json({
        error: "Failed to fetch history",
        details: "No social profile found. Please generate a profile first."
      });
    }

    // Make request to Ayrshare API with larger limit to get all posts
    const response = await fetch("https://api.ayrshare.com/api/history?objResponse=true&limit=1000", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ayrshare API Error:', {
        status: response.status,
        statusText: response.statusText,
        responseBody: errorText
      });
      throw new Error(`Failed to fetch post history: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();

    // Log the raw response for debugging
    console.log('Full Ayrshare history API response:', JSON.stringify(data, null, 2));
    
    // Get list of deleted post IDs for this user
    const deletedPostsRecords = await db
      .select()
      .from(deletedPosts)
      .where(eq(deletedPosts.userId, req.user.id));

    // Create a Set of deleted post IDs for efficient lookup
    const deletedPostIds = new Set(deletedPostsRecords.map(record => record.ayrsharePostId));
    
    console.log(`Found ${deletedPostIds.size} deleted posts to filter out`);
    
    // Filter out deleted posts and then transform
    const transformedPosts = data.history
      .filter((post: { id: string }) => !deletedPostIds.has(post.id)) // Filter out deleted posts
      .map((post: { 
        id: string; 
        post: string; 
        platforms: string[];
        scheduleDate?: { utc: string } | string | null;
        created?: string;
        type?: string;
        status: string;
        mediaUrls?: string[];
        errors?: any[];
      }) => {
        // Log each post's schedule date
        console.log('Post details:', {
          id: post.id,
          post: post.post,
          rawScheduleDate: post.scheduleDate,
          created: post.created,
          type: post.type
        });

        return {
          id: post.id,
          post: post.post,
          platforms: post.platforms,
          scheduleDate: typeof post.scheduleDate === 'object' && post.scheduleDate?.utc ? post.scheduleDate.utc : post.scheduleDate || post.created,
          status: post.status,
          mediaUrls: post.mediaUrls || [],
          errors: post.errors
        };
      });

    // Log transformed posts for debugging
    console.log('Transformed posts after filtering deleted:', JSON.stringify(transformedPosts, null, 2));

    res.json(transformedPosts);
  } catch (error) {
    console.error("Error fetching post history:", error);
    res.status(500).json({
      error: "Failed to fetch post history",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;