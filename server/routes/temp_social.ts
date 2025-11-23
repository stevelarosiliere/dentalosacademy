import { Router } from "express";
import { db } from "../db";
import { userSocialProfilesAnalytics } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

const router = Router();

// Get the latest analytics data for each platform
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
          eq(userSocialProfiles.userId, req.user.id),
          eq(userSocialProfiles.status, 'active')
        )
      );

    if (!connectedProfiles.length) {
      return res.json({});
    }

    // For each platform, get the most recent non-baseline record
    const result = {};

    for (const profile of connectedProfiles) {
      const platform = profile.platform.toLowerCase();

      // Get the most recent non-baseline record
      const [currentRecord] = await db
        .select()
        .from(userSocialProfilesAnalytics)
        .where(
          and(
            eq(userSocialProfilesAnalytics.userId, req.user.id),
            eq(userSocialProfilesAnalytics.platform, platform),
            or(
              eq(userSocialProfilesAnalytics["first_stats?"], false),
              isNull(userSocialProfilesAnalytics["first_stats?"])
            )
          )
        )
        .orderBy(desc(userSocialProfilesAnalytics.collectedAt))
        .limit(1);

      // Get the baseline record for comparison
      const [baselineRecord] = await db
        .select()
        .from(userSocialProfilesAnalytics)
        .where(
          and(
            eq(userSocialProfilesAnalytics.userId, req.user.id),
            eq(userSocialProfilesAnalytics.platform, platform),
            eq(userSocialProfilesAnalytics["first_stats?"], true)
          )
        )
        .limit(1);

      if (currentRecord) {
        result[platform] = {
          analytics: currentRecord.analyticsData,
          currentStats: {
            followerCount: currentRecord.followerCount,
            viewCount: currentRecord.viewCount,
            engagementRate: currentRecord.engagementRate,
            audienceData: currentRecord.audienceData
          },
          previousStats: baselineRecord ? {
            followerCount: baselineRecord.followerCount,
            viewCount: baselineRecord.viewCount,
            engagementRate: baselineRecord.engagementRate,
            audienceData: baselineRecord.audienceData
          } : null,
          lastUpdated: currentRecord.collectedAt.toISOString()
        };
      }
    }

    res.json(result);
  } catch (error) {
    console.error("Error fetching latest analytics:", error);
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
          eq(userSocialProfiles.userId, req.user.id),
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
    const supportedPlatforms = ['facebook', 'twitter', 'linkedin', 'tiktok', 'youtube', 'instagram'];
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

    const data = await response.json();
    console.log('Ayrshare analytics response received');

    // Process analytics data for each platform
    const formattedResponse: Record<string, any> = {};

    for (const platform of platformsToFetch) {
      const platformData = data[platform];
      const profile = connectedProfiles.find(p => p.platform.toLowerCase() === platform.toLowerCase());

      if (!profile) continue;

      console.log(`Processing ${platform} analytics data`);

      let analyticsData = {
        userId: req.user.id,
        profileId: profile.id,
        platform,
        analyticsData: platformData?.analytics || {},
        followerCount: 0,
        viewCount: 0,
        engagementRate: "0",
        audienceData: {},
        collectedAt: new Date(),
        "first_stats?": false // Ensure new records are not marked as baseline
      };

      if (platformData?.analytics) {
        // Handle platform-specific metrics
        switch (platform) {
          case 'tiktok':
            analyticsData = {
              ...analyticsData,
              followerCount: parseInt(String(platformData.analytics?.followerCount)) || 0,
              viewCount: parseInt(String(platformData.analytics?.viewCountTotal)) || 0,
              engagementRate: String(platformData.analytics?.engagementRate || "0"),
              audienceData: {
                ages: platformData.analytics?.audienceAges || [],
                countries: platformData.analytics?.audienceCountries || [],
                genders: platformData.analytics?.audienceGenders || []
              }
            };
            break;

          case 'twitter':
            analyticsData = {
              ...analyticsData,
              followerCount: parseInt(String(platformData.analytics?.followersCount)) || 0,
              viewCount: parseInt(String(platformData.analytics?.tweetCount)) || 0,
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
              viewCount: parseInt(String(platformData.analytics?.viewCount)) || 0,
              engagementRate: String(
                ((platformData.analytics?.likeCount || 0) + (platformData.analytics?.commentCount || 0)) /
                (platformData.analytics?.viewCount || 1) * 100
              ),
              audienceData: {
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
              viewCount: parseInt(String(
                platformData.analytics?.viewCount || 
                platformData.analytics?.viewCountTotal || 
                platformData.analytics?.impressions || 
                0
              )),
              engagementRate: String(
                platformData.analytics?.engagementRate || 
                ((platformData.analytics?.likes || 0) / (platformData.analytics?.viewCount || 1) * 100).toFixed(2)
              )
            };
        }

        try {
          // First check for existing record that's not a baseline record
          console.log(`Looking for existing ${platform} record for user ${req.user.id}`);

          // Query for existing record with false or null first_stats?
          const existingRecords = await db
            .select()
            .from(userSocialProfilesAnalytics)
            .where(
              and(
                eq(userSocialProfilesAnalytics.userId, req.user.id),
                eq(userSocialProfilesAnalytics.platform, platform),
                or(
                  eq(userSocialProfilesAnalytics["first_stats?"], false),
                  isNull(userSocialProfilesAnalytics["first_stats?"])
                )
              )
            );

          console.log(`Found ${existingRecords.length} existing records for ${platform}`);

          if (existingRecords.length > 0) {
            // Update the existing record
            const recordToUpdate = existingRecords[0];
            console.log(`Updating existing ${platform} record with ID: ${recordToUpdate.id}`);

            const [updatedRecord] = await db
              .update(userSocialProfilesAnalytics)
              .set({
                analyticsData: analyticsData.analyticsData,
                followerCount: analyticsData.followerCount,
                viewCount: analyticsData.viewCount,
                engagementRate: analyticsData.engagementRate,
                audienceData: analyticsData.audienceData,
                collectedAt: analyticsData.collectedAt,
                "first_stats?": false,
                updatedAt: new Date()
              })
              .where(eq(userSocialProfilesAnalytics.id, recordToUpdate.id))
              .returning();

            console.log(`Successfully updated ${platform} record:`, updatedRecord.id);
          } else {
            // Create new record if no existing non-baseline record found
            console.log(`Creating new ${platform} record`);
            const [newRecord] = await db
              .insert(userSocialProfilesAnalytics)
              .values(analyticsData)
              .returning();

            console.log(`Created new ${platform} record with ID: ${newRecord.id}`);
          }

          formattedResponse[platform] = {
            analytics: platformData.analytics,
            currentStats: {
              followerCount: analyticsData.followerCount,
              viewCount: analyticsData.viewCount,
              engagementRate: analyticsData.engagementRate,
              audienceData: analyticsData.audienceData
            },
            status: "success",
            lastUpdated: analyticsData.collectedAt
          };
        } catch (dbError) {
          console.error(`Database error for ${platform}:`, {
            error: dbError instanceof Error ? dbError.message : String(dbError),
            platform,
            analyticsData: {
              followerCount: analyticsData.followerCount,
              viewCount: analyticsData.viewCount,
              engagementRate: analyticsData.engagementRate
            }
          });

          formattedResponse[platform] = {
            analytics: platformData.analytics,
            currentStats: {
              followerCount: analyticsData.followerCount,
              viewCount: analyticsData.viewCount,
              engagementRate: analyticsData.engagementRate,
              audienceData: analyticsData.audienceData
            },
            status: "warning",
            message: "Analytics retrieved but storage failed",
            lastUpdated: analyticsData.collectedAt
          };
        }
      } else {
        console.log(`No analytics data for ${platform}:`, platformData?.error || 'No data available');
        formattedResponse[platform] = {
          status: "error",
          message: platformData?.error || "No analytics data available",
          code: platformData?.code || 404
        };
      }
    }

    // Return the response regardless of database storage success
    res.json(formattedResponse);
  } catch (error) {
    console.error("Error in analytics processing:", error);
    res.status(500).json({
      error: "Failed to process analytics",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Simple endpoint to get latest YouTube stats
router.get("/youtube-stats", async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const [record] = await db
      .select()
      .from(userSocialProfilesAnalytics)
      .where(
        and(
          eq(userSocialProfilesAnalytics.userId, req.user.id),
          eq(userSocialProfilesAnalytics.platform, 'youtube')
        )
      )
      .orderBy(desc(userSocialProfilesAnalytics.updatedAt))
      .limit(1);

    res.json(record);
  } catch (error) {
    console.error("Error fetching YouTube stats:", error);
    res.status(500).json({ error: "Failed to fetch YouTube stats" });
  }
});

export default router;