import { Router } from "express";
import { db } from "../db";
import { analyticsAccounts } from "@shared/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/verify", async (req, res) => {
  // Set JSON headers explicitly
  res.setHeader('Content-Type', 'application/json');

  try {
    console.log('=== Received verification request ===');
    console.log('Request body:', req.body);
    console.log('Request headers:', req.headers);

    const { platform, channelId } = req.body;
    const userId = req.user?.id;

    console.log('Parsed request:', { platform, channelId, userId });

    // Basic validation
    if (!userId) {
      console.log('Request rejected: No user ID');
      return res.status(401).json({
        success: false,
        error: "Unauthorized"
      });
    }

    // Simple response to test the API endpoint
    return res.json({
      success: true,
      data: {
        message: "Verification endpoint reached successfully",
        received: {
          platform,
          channelId,
          userId
        }
      }
    });

  } catch (error) {
    console.error("Error in verification endpoint:", {
      error,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });

    // Ensure error response is also JSON
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

router.post("/accounts", async (req, res) => {
  try {
    const { platform, channelId } = req.body;
    const userId = req.user?.id;

    // Debug log the incoming request
    console.log('Incoming request:', { platform, channelId });

    // Verify credentials exist
    const clientId = process.env.SOCIALBLADE_CLIENT_ID?.trim();
    const accessToken = process.env.SOCIALBLADE_ACCESS_TOKEN?.trim();

    if (!clientId || !accessToken) {
      return res.status(500).json({
        success: false,
        error: "Missing API credentials"
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized"
      });
    }

    if (platform !== "youtube") {
      return res.status(400).json({
        success: false,
        error: "Only YouTube platform is supported currently"
      });
    }

    // Make request to SocialBlade API using fetch
    console.log('Making request to SocialBlade API for channel:', channelId);
    console.log('Using credentials:', { clientId: clientId?.substring(0,5), accessToken: accessToken?.substring(0,5) });
    
    const apiUrl = `https://matrix.sbapis.com/b/youtube/statistics`;
    console.log('Full API URL:', apiUrl);
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'clientid': clientId,
        'token': accessToken,
        'query': channelId,
        'history': 'default'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers));
    
    let data;
    const contentType = response.headers.get('content-type');
    const responseText = await response.text();
    
    try {
      if (contentType && contentType.includes('application/json')) {
        data = JSON.parse(responseText);
      } else {
        console.error('Invalid content type:', contentType);
        console.error('Response:', responseText);
        return res.status(400).json({
          success: false,
          error: "Invalid response from SocialBlade API"
        });
      }
    } catch (error) {
      console.error('Error parsing response:', error);
      return res.status(400).json({
        success: false,
        error: "Failed to parse SocialBlade API response"
      });
    }
    
    if (!response.ok || !data.status?.success) {
      return res.status(400).json({
        success: false,
        error: data.error || "Failed to fetch channel data"
      });
    }
    console.log('SocialBlade API Response:', JSON.stringify(data, null, 2));
    
    // Store account in database
    console.log('Storing analytics account for user:', userId);
    const [account] = await db.insert(analyticsAccounts).values({
      userId,
      platform: 'youtube',
      accountIdentifier: channelId,
      displayName: data.data?.id?.display_name || channelId,
    })
    .onConflictDoNothing()
    .returning();
    
    // Store initial analytics data
    if (data.status?.success && account) {
      await db.insert(analyticsData).values({
        accountId: account.id,
        date: new Date(),
        metrics: data,
        totalSubscribers: data.data?.statistics?.total?.subscribers || 0,
        totalViews: data.data?.statistics?.total?.views || 0,
        totalUploads: data.data?.statistics?.total?.uploads || 0,
        channelType: data.data?.general?.channel_type || 'Unknown',
        country: data.data?.general?.geo?.country || 'Unknown',
        channelGrade: data.data?.misc?.grade?.grade || 'N/A',
        subscriberRank: data.data?.ranks?.subscribers || 0,
        viewRank: data.data?.ranks?.views || 0
      });
    }
    
    return res.json({
      success: true,
      data: {
        account,
        statistics: data
      }
    });
    
  } catch (error) {
    console.error("Error processing request:", error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

router.get("/accounts", async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized"
      });
    }

    // Get user's analytics accounts with their latest data
    const accounts = await db.select()
      .from(analyticsAccounts)
      .where(eq(analyticsAccounts.userId, userId));

    return res.json({
      success: true,
      data: accounts
    });
  } catch (error) {
    console.error("Error fetching analytics accounts:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch analytics accounts"
    });
  }
});

export default router;