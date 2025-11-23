import { Router } from "express";
import { db } from "../db";
import { userSocialProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";

const router = Router();
const AYRSHARE_API_KEY = process.env.AYRSHARE_API_KEY;

// Fixed post history endpoint that handles empty history gracefully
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
      // Return empty array instead of error when no profile exists
      console.log('No social profile found - returning empty array');
      return res.json([]);
    }

    // Make request to Ayrshare API
    const response = await fetch("https://api.ayrshare.com/api/history?objResponse=true&limit=1000", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${AYRSHARE_API_KEY}`,
        "Profile-Key": profile.profileKey,
        "Content-Type": "application/json"
      }
    });

    const data = await response.json();
    console.log('Ayrshare API response:', JSON.stringify(data, null, 2));

    // Handle various response scenarios
    if (!response.ok || !data.history || data.history.status === 'error') {
      console.log('No post history available - returning empty array');
      return res.json([]);
    }

    // Handle case where history is not an array
    if (!Array.isArray(data.history)) {
      console.log('History is not an array - returning empty array');
      return res.json([]);
    }

    const transformedPosts = data.history.map(post => ({
      id: post.id,
      post: post.post,
      platforms: post.platforms || [],
      scheduleDate: post.scheduleDate?.utc || post.scheduleDate || post.created,
      status: post.status,
      mediaUrls: post.mediaUrls || [],
      errors: post.errors || [],
      urls: post.urls || {}
    }));

    res.json(transformedPosts);
  } catch (error) {
    console.error("Error fetching post history:", error);
    // Always return empty array on error to prevent UI breakage
    console.log('Error occurred - returning empty array');
    return res.json([]);
  }
});

export default router;