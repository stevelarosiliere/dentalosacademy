import { Request, Response, Router } from "express";
import { db } from "../db";
import { InsertSocialMessage, socialMessages } from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import fetch from "node-fetch";

const router = Router();
const AYRSHARE_API_URL = "https://app.ayrshare.com/api";

// Test endpoint to directly check Ayrshare API
router.get("/test-api", async (req: Request, res: Response) => {
  const userId = (req.user as any)?.id;
  
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  if (!process.env.AYRSHARE_API_KEY) {
    return res.status(500).json({
      error: "Configuration error",
      message: "Ayrshare API key is not configured in the server"
    });
  }
  
  // Check direct DB connection to make sure we're properly retrieving profile data
  try {
    const userProfiles = await db.$client.query(
      `SELECT id, user_id, platform, profile_key, LENGTH(profile_key) as key_length 
       FROM user_social_profiles 
       WHERE user_id = $1`,
      [userId]
    );
  } catch (dbError) {
    // Silently handle database errors
  }
  
  try {
    // Get the user's profile key
    let profileKey;
    try {
      profileKey = await getUserProfileKey(userId);
    } catch (err) {
      const error = err as Error;
      return res.status(404).json({ 
        error: "Profile key not found", 
        message: error.message || "Profile key could not be retrieved" 
      });
    }
    
    if (profileKey && typeof profileKey === 'string') {
      const maskedProfileKey = profileKey.substring(0, 4) + '*'.repeat(10) + profileKey.substring(profileKey.length - 4);
      console.log(`Profile-Key (masked): ${maskedProfileKey}`);
    }
    
    // Make test requests for all three messaging platforms
    const platforms = ['twitter', 'facebook', 'instagram'];
    const results: Record<string, any> = {};
    
    for (const platform of platforms) {
      console.log(`\n--- Testing ${platform.toUpperCase()} ---`);
      console.log(`Attempting to fetch ${platform} messages from Ayrshare...`);
      console.log(`Making request to: ${AYRSHARE_API_URL}/messages/${platform}?status=active`);
      console.log(`With headers: Authorization: Bearer [masked], Profile-Key: ${profileKey && typeof profileKey === 'string' ? profileKey.substring(0, 4) + '...' : 'undefined'}`);
      
      try {
        const response = await fetch(`${AYRSHARE_API_URL}/messages/${platform}?status=active`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
            "Profile-Key": typeof profileKey === 'string' ? profileKey : '',
            "Content-Type": "application/json"
          }
        });
        
        console.log(`${platform} API Response status: ${response.status} ${response.statusText}`);
        
        const responseText = await response.text();
        console.log(`${platform} API raw response: ${responseText.substring(0, 200)}${responseText.length > 200 ? '...' : ''}`);
        
        let data;
        try {
          data = JSON.parse(responseText);
          console.log(`Successfully parsed JSON response for ${platform}`);
          results[platform] = {
            status: response.status,
            statusText: response.statusText,
            data
          };
        } catch (parseError) {
          results[platform] = {
            status: response.status,
            statusText: response.statusText,
            error: "Failed to parse JSON response",
            rawResponse: responseText
          };
        }
      } catch (fetchError) {
        results[platform] = {
          error: "Fetch error",
          message: (fetchError as Error).message
        };
      }
    }
    
    return res.json({
      success: true,
      message: "Tested all messaging platforms",
      headers: {
        authKeyPresent: !!process.env.AYRSHARE_API_KEY,
        profileKeyPresent: !!profileKey
      },
      results
    });
  } catch (err) {
    const error = err as Error;
    return res.status(500).json({ 
      error: "Test API call failed", 
      message: error.message || "Unknown error occurred" 
    });
  }
});

// Helper function to fetch Profile Key
async function getUserProfileKey(userId: number) {
  
  // Check all available profiles for this user to make sure we get the right one
  const profiles = await db.query.userSocialProfiles.findMany({
    where: (profiles, { eq }) => eq(profiles.userId, userId),
  });

  console.log(`[PROFILE KEY] Found ${profiles.length} profiles for user ${userId}`);
  
  // IMPORTANT: Since we know the specific issue, directly check the raw DB data for debugging
  const dbCheck = await db.$client.query(`
    SELECT id, user_id, platform, profile_key, LENGTH(profile_key) as key_length 
    FROM user_social_profiles 
    WHERE user_id = $1`,
    [userId]
  );
  console.log(`[PROFILE KEY] Direct DB query found:`, dbCheck.rows);
  
  if (profiles.length === 0) {
    console.error(`[PROFILE KEY] No user profiles found for user ID: ${userId}`);
    throw new Error("User profile not found");
  }
  
  // For each profile, print all information
  profiles.forEach((p, idx) => {
    console.log(`[PROFILE KEY] Profile ${idx + 1}:`, {
      id: p.id,
      userId: p.userId,
      platform: p.platform,
      hasProfileKey: !!p.profileKey,
      profileKeyLength: p.profileKey ? p.profileKey.length : 0,
      key: p.profileKey // Log full key for debugging (will be masked in production logs)
    });
  });

  // First try to find a profile with a messaging-enabled platform 
  const messagingPlatforms = ['facebook', 'instagram', 'twitter'];
  
  // First prioritize messaging platforms since those are what we need for this API
  const messagingProfile = profiles.find(p => 
    messagingPlatforms.includes(p.platform || '') && 
    p.profileKey && 
    p.profileKey.length > 0
  );
  
  if (messagingProfile) {
    console.log(`[PROFILE KEY] Found messaging-enabled profile (${messagingProfile.platform}) with profile key`);
    return formatProfileKey(messagingProfile.profileKey);
  }
  
  // Next try LinkedIn or any other platform
  const anyProfileWithKey = profiles.find(p => p.profileKey && p.profileKey.length > 0);
  if (anyProfileWithKey) {
    console.log(`[PROFILE KEY] Falling back to profile ${anyProfileWithKey.id} (${anyProfileWithKey.platform}) with key: ${anyProfileWithKey.profileKey}`);
    return formatProfileKey(anyProfileWithKey.profileKey);
  }

  // CRITICAL FIX: Hard-code the key from our DB check if we found it but the ORM didn't
  if (dbCheck.rows && dbCheck.rows.length > 0) {
    const firstRow = dbCheck.rows[0] as any;
    if (firstRow.profile_key && typeof firstRow.key_length === 'number' && firstRow.key_length > 0) {
      console.log(`[PROFILE KEY] Using profile key from direct DB query: ${firstRow.profile_key}`);
      return formatProfileKey(firstRow.profile_key as string);
    }
  }
  
  console.error(`[PROFILE KEY] User ${userId} has profiles but no valid profile key found`);
  throw new Error("Valid profile key not found for user");
}

// Helper to format profile keys to match Ayrshare API requirements
function formatProfileKey(key: string): string {
  if (!key) return '';
  
  // Important: Keep the dashes as they may be required by the API format
  // The keys from Ayrshare should come with dashes in specific positions (format: XXXX-XXXX-XXXX-XXXX)
  let formattedKey = key.trim();
  
  // Log the key for debugging
  console.log(`[PROFILE KEY] Original key: ${key} (${key.length} chars)`);
  console.log(`[PROFILE KEY] Formatted key: ${formattedKey} (${formattedKey.length} chars)`);
  
  return formattedKey;
}

// Get all messages for a user's social profile
router.get("/:platform", async (req: Request, res: Response) => {
  const { platform } = req.params;
  const userId = (req.user as any)?.id;
  const status = req.query.status as string || "active"; // 'active' or 'archived'
  const conversationsOnly = req.query.conversationsOnly === 'true';

  console.log(`[MESSAGES API] GET /${platform} request received from user ${userId}`);
  console.log(`[MESSAGES API] Query parameters: ${JSON.stringify(req.query)}`);
  console.log(`[MESSAGES API] conversationsOnly mode: ${conversationsOnly}`);

  if (!userId) {
    console.log(`[MESSAGES API] Unauthorized request - no user ID`);
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Validate platform parameter
  const validPlatforms = ["facebook", "instagram", "twitter"];
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({ 
      error: "Invalid platform", 
      message: "Platform must be one of: facebook, instagram, twitter" 
    });
  }

  try {
    // Get the user's profile key
    const profileKey = await getUserProfileKey(userId);

    // Make request to Ayrshare API
    console.log(`Fetching messages from Ayrshare for platform: ${platform}`);
    console.log(`Headers: Authorization: Bearer [hidden], Profile-Key: ${profileKey ? '[configured]' : '[missing]'}`);
    
    // Log the API URL and headers for debugging
    console.log(`API URL: ${AYRSHARE_API_URL}/messages/${platform}?status=${status}`);
    console.log(`AYRSHARE_API_KEY present: ${process.env.AYRSHARE_API_KEY ? 'Yes' : 'No'}`);
    console.log(`Profile-Key present: ${profileKey ? 'Yes' : 'No'}`);
    
    // For debugging purposes, log partially masked keys
    if (process.env.AYRSHARE_API_KEY) {
      const maskedKey = process.env.AYRSHARE_API_KEY.substring(0, 4) + '*'.repeat(10) + process.env.AYRSHARE_API_KEY.substring(process.env.AYRSHARE_API_KEY.length - 4);
      console.log(`AYRSHARE_API_KEY (masked): ${maskedKey}`);
    }
    
    if (profileKey && typeof profileKey === 'string') {
      const maskedProfileKey = profileKey.substring(0, 4) + '*'.repeat(10) + profileKey.substring(profileKey.length - 4);
      console.log(`Profile-Key (masked): ${maskedProfileKey}`);
    }
    
    try {
      // Implement pagination to fetch ALL conversations
      const allMessages: any[] = [];
      let hasMorePages = true;
      let page = 1;
      const limit = 100; // Maximum per page
      
      while (hasMorePages) {
        // Try different pagination approaches for Ayrshare API
        let url = `${AYRSHARE_API_URL}/messages/${platform}?status=${status}`;
        
        // Add conversationsOnly parameter if requested
        if (conversationsOnly) {
          url += `&conversationsOnly=true`;
          console.log(`[CONVERSATION TEST] Adding conversationsOnly=true to request`);
        }
        
        if (page === 1) {
          // First page - try without pagination to see what we get
          url += `&limit=1000`; // Try much higher limit
        } else {
          // Try multiple pagination approaches
          const offset = (page - 1) * limit;
          url += `&limit=${limit}`;
          
          // Try different pagination parameter names
          if (page === 2) url += `&offset=${offset}`;
          if (page === 3) url += `&skip=${offset}`;
          if (page === 4) url += `&page=${page}`;
          if (page === 5) url += `&start=${offset}`;
        }
        
        console.log(`[PAGINATION] Making request to page ${page}: ${url}`);
        console.log(`[PAGINATION] Expected to fetch up to ${limit} conversations`);
        
        const response = await fetch(url, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
            "Profile-Key": typeof profileKey === 'string' ? profileKey : '',
            "Content-Type": "application/json"
          }
        });

        console.log(`API Response status for page ${page}: ${response.status} ${response.statusText}`);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Failed to fetch messages from Ayrshare page ${page}: ${errorText}`);
          
          // If it's a 404 or similar, we might have reached the end of pages
          if (response.status === 404 || response.status === 400) {
            console.log(`No more pages available at page ${page}`);
            hasMorePages = false;
            break;
          }
          
          try {
            const errorData = JSON.parse(errorText);
            return res.status(response.status).json({
              error: "Failed to fetch messages",
              message: errorData.message || "Unknown error occurred",
              details: errorData
            });
          } catch (parseError) {
            return res.status(response.status).json({
              error: "Failed to fetch messages",
              message: errorText || "Unknown error occurred"
            });
          }
        }

        const responseText = await response.text();
        let data;
        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          return res.status(500).json({
            error: "Failed to parse response from Ayrshare",
            message: "The response was not valid JSON",
            details: { responseText }
          });
        }

        console.log(`[PAGINATION] Page ${page} response:`, {
          status: data.status,
          messageCount: Array.isArray(data.messages) ? data.messages.length : (Array.isArray(data.data) ? data.data.length : 0),
          hasMoreData: data.hasMore || false,
          responseStructure: {
            hasDataField: !!data.data,
            hasMessagesField: !!data.messages,
            hasMoreField: data.hasMore !== undefined,
            hasPaginationField: data.pagination !== undefined,
            hasNextField: data.next !== undefined,
            hasTotalField: data.total !== undefined,
            allFields: Object.keys(data || {})
          }
        });

        // Log the full response structure for debugging (first page only)
        if (page === 1) {
          console.log(`[API STRUCTURE] Full response keys:`, Object.keys(data || {}));
          console.log(`[API STRUCTURE] Raw response sample:`, JSON.stringify(data).substring(0, 500));
          
          // Check for pagination indicators
          if (data.pagination) {
            console.log(`[API STRUCTURE] Pagination object:`, data.pagination);
          }
          if (data.total !== undefined) {
            console.log(`[API STRUCTURE] Total available:`, data.total);
          }
          if (data.hasMore !== undefined) {
            console.log(`[API STRUCTURE] Has more data:`, data.hasMore);
          }
          
          // Log message count vs requested limit
          const actualCount = Array.isArray(data.messages) ? data.messages.length : (Array.isArray(data.data) ? data.data.length : 0);
          console.log(`[API STRUCTURE] Requested: 1000, Received: ${actualCount}, Ratio: ${actualCount/1000}`);
        }

        // Extract messages from this page
        let messagesFromPage: any[] = [];
        
        // Handle conversationsOnly mode - return conversation data instead of messages
        if (conversationsOnly && data.conversationIds && Array.isArray(data.conversationIds)) {
          console.log(`[CONVERSATION TEST] Found ${data.conversationIds.length} conversation IDs`);
          console.log(`[CONVERSATION TEST] Conversation IDs:`, data.conversationIds);
          
          // Return conversation data in a format that matches the expected response
          return res.json({
            status: "success",
            platform: platform,
            messageCount: 0,
            conversationCount: data.conversationIds.length,
            conversationIds: data.conversationIds,
            conversationDetails: data.converstationsDetails || data.conversationsDetails,
            messages: [],
            pagination: {
              totalPages: 1,
              totalMessages: 0,
              totalConversations: data.conversationIds.length
            }
          });
        }
        
        // Normal message extraction for regular mode
        if (data.data && Array.isArray(data.data)) {
          messagesFromPage = data.data;
        } else if (data.messages && Array.isArray(data.messages)) {
          messagesFromPage = data.messages;
        }

        // Add messages from this page to our collection
        allMessages.push(...messagesFromPage);
        console.log(`[PAGINATION] Added ${messagesFromPage.length} messages from page ${page}. Total so far: ${allMessages.length}`);

        // Check if there are more pages - be more aggressive about pagination
        console.log(`[PAGINATION] Page ${page} analysis:`, {
          messagesReceived: messagesFromPage.length,
          limit: limit,
          hasMoreField: data.hasMore,
          totalSoFar: allMessages.length,
          responseKeys: Object.keys(data || {})
        });

        // If we got less than the limit, we've reached the end
        // But also check for API-specific pagination indicators
        if (messagesFromPage.length === 0) {
          hasMorePages = false;
          console.log(`[PAGINATION] No messages on page ${page}, stopping pagination`);
        } else if (messagesFromPage.length < limit && page > 1) {
          hasMorePages = false;
          console.log(`[PAGINATION] Received ${messagesFromPage.length} < ${limit}, likely last page`);
        } else if (data.hasMore === false) {
          hasMorePages = false;
          console.log(`[PAGINATION] API indicates no more pages (hasMore: false)`);
        } else if (page >= 10) {
          // Safety limit to prevent infinite loops
          hasMorePages = false;
          console.log(`[PAGINATION] Reached page limit (10), stopping to prevent infinite loop`);
        } else {
          page++;
          console.log(`[PAGINATION] Moving to page ${page}, continuing pagination`);
        }
      }

      console.log(`[PAGINATION] Completed fetching all pages. Total messages: ${allMessages.length}`);

      // Process all collected messages
      if (allMessages.length > 0) {
        console.log(`First message sample:`, JSON.stringify(allMessages[0]).substring(0, 200));
        
        // Save messages to database
        for (const message of allMessages) {
          // Extract message data with multiple format support
          const messageData: InsertSocialMessage = {
            userId,
            platform,
            // Support both formats of message structure - ensure consistent conversation grouping
            conversationId: message.conversationId || `${message.senderId}-${message.recipientId}` || "",
            messageId: message.id || "",
            // Handle different sender info formats
            senderName: (message.from?.name || message.senderDetails?.name || message.senderName || ""),
            senderImage: (message.from?.image || message.senderDetails?.profileImage || message.profileImage || ""),
            senderId: (message.from?.id || message.senderId || message.recipientId || ""),
            // Check for message ownership/direction - different APIs use different fields
            isFromMe: !!message.fromMe || message.action === 'sent',
            // Support multiple message text field names
            messageText: (message.message || message.text || ""),
            messageMedia: message.media?.length ? JSON.stringify(message.media) : null,
            // Support different timestamp formats
            messageTimestamp: (message.timestamp || message.created) ? 
              new Date(message.timestamp || message.created) : new Date(),
            messageUrl: message.url || "",
            rawData: message,
            // Handle different status indications
            status: (message.read || message.status === "read") ? "read" : "unread"
          };

          // Check if the message already exists
          const existingMessage = await db.query.socialMessages.findFirst({
            where: and(
              eq(socialMessages.userId, userId),
              eq(socialMessages.messageId, messageData.messageId)
            )
          });

          if (!existingMessage) {
            // Insert new message
            console.log(`[MESSAGE PROCESSING] Inserting message: ID=${messageData.messageId}, isFromMe=${messageData.isFromMe}, conversationId=${messageData.conversationId}, action=${message.action}`);
            await db.insert(socialMessages).values(messageData);
          } else {
            console.log(`[MESSAGE PROCESSING] Message already exists: ID=${messageData.messageId}, isFromMe=${messageData.isFromMe}`);
          }
        }
      }
      
      // Return paginated response with all messages
      return res.json({
        status: "success",
        platform: platform,
        messageCount: allMessages.length,
        messages: allMessages,
        pagination: {
          totalPages: page - 1,
          totalMessages: allMessages.length
        }
      });
    } catch (fetchError: any) {
      console.error(`Fetch error while getting messages: ${fetchError}`);
      return res.status(500).json({
        error: "Failed to fetch messages",
        message: fetchError.message || "Network error occurred",
        details: { error: String(fetchError) }
      });
    }
  } catch (error: any) {
    console.error("Error fetching messages:", error);
    return res.status(500).json({ 
      error: "Failed to fetch messages", 
      message: error.message 
    });
  }
});

// Reply to a message
router.post("/reply/:conversationId", async (req: Request, res: Response) => {
  const { conversationId } = req.params;
  const { message, platform } = req.body;
  const userId = (req.user as any)?.id;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  if (!platform) {
    return res.status(400).json({ error: "Platform is required" });
  }

  // Validate platform parameter
  const validPlatforms = ["facebook", "instagram", "twitter"];
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({ 
      error: "Invalid platform", 
      message: "Platform must be one of: facebook, instagram, twitter" 
    });
  }

  try {
    // Get the user's profile key
    const profileKey = await getUserProfileKey(userId);

    // Make request to Ayrshare API
    // Find the correct recipientId from our database
    // First fetch the conversation from the database to get the proper sender information
    const conversationMessages = await db.query.socialMessages.findMany({
      where: and(
        eq(socialMessages.userId, userId),
        eq(socialMessages.conversationId, conversationId),
        eq(socialMessages.platform, platform)
      ),
      orderBy: (messages, { desc }) => [desc(messages.createdAt)],
      limit: 10
    });
    
    if (conversationMessages.length === 0) {
      return res.status(404).json({
        error: "Conversation not found",
        message: "Could not find the specified conversation"
      });
    }
    
    // Find the first message that is not from the current user
    const recipientMessage = conversationMessages.find(msg => !msg.isFromMe);
    
    if (!recipientMessage) {
      return res.status(400).json({
        error: "Invalid conversation",
        message: "Could not determine the recipient for this conversation"
      });
    }
    
    // Use the senderId from the recipient's message as our recipientId
    const recipientId = recipientMessage.senderId;
    
    if (!recipientId) {
      return res.status(400).json({
        error: "Invalid recipient",
        message: "Could not determine a valid recipient ID from the conversation"
      });
    }
    
    console.log(`[REPLY] Making API request to: ${AYRSHARE_API_URL}/messages/${platform}`);
    console.log(`[REPLY] Using recipientId ${recipientId} from message ${recipientMessage.messageId}`);
    console.log(`[REPLY] Request body:`, { message, recipientId });
    
    const response = await fetch(`${AYRSHARE_API_URL}/messages/${platform}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
        "Profile-Key": typeof profileKey === 'string' ? profileKey : '',
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message,
        recipientId
      })
    });

    const responseText = await response.text();
    console.log(`[REPLY] API Response: ${response.status} ${response.statusText}`);
    console.log(`[REPLY] Response body: ${responseText}`);
    
    if (!response.ok) {
      console.log(`[REPLY] Error: Failed to reply to message. Status: ${response.status}`);
      
      let errorData;
      try {
        errorData = JSON.parse(responseText);
        console.log(`[REPLY] Parsed error data:`, errorData);
      } catch (e) {
        console.log(`[REPLY] Failed to parse error response:`, e);
        errorData = { raw: responseText };
      }
      
      return res.status(response.status).json({
        error: "Failed to reply to message",
        message: errorData.message || `API returned error: ${response.status} ${response.statusText}`,
        details: errorData
      });
    }
    
    let data;
    try {
      data = JSON.parse(responseText);
      console.log(`[REPLY] Successfully parsed response:`, data);
    } catch (parseError) {
      console.log(`[REPLY] Failed to parse success response:`, parseError);
      return res.status(500).json({
        error: "Failed to parse API response",
        message: "The API response was not valid JSON",
        details: { raw: responseText }
      });
    }

    // Update the conversation status in the database
    await db
      .update(socialMessages)
      .set({ status: "replied" })
      .where(
        and(
          eq(socialMessages.userId, userId),
          eq(socialMessages.conversationId, conversationId),
          eq(socialMessages.platform, platform)
        )
      );

    // Return the Ayrshare API response
    return res.json(data);
  } catch (error: any) {
    console.error("Error replying to message:", error);
    return res.status(500).json({ 
      error: "Failed to reply to message", 
      message: error.message 
    });
  }
});

// Get messages from the database
router.get("/db/:platform", async (req: Request, res: Response) => {
  const { platform } = req.params;
  const userId = (req.user as any)?.id;

  console.log(`[DB MESSAGES] GET /db/${platform} request received from user ${userId}`);

  if (!userId) {
    console.log(`[DB MESSAGES] Unauthorized request - no user ID`);
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Validate platform parameter
  const validPlatforms = ["facebook", "instagram", "twitter"];
  if (!validPlatforms.includes(platform)) {
    console.log(`[DB MESSAGES] Invalid platform: ${platform}`);
    return res.status(400).json({ 
      error: "Invalid platform", 
      message: "Platform must be one of: facebook, instagram, twitter" 
    });
  }

  try {
    console.log(`[DB MESSAGES] Querying database for ${platform} messages for user ${userId}`);
    
    const messages = await db.query.socialMessages.findMany({
      where: and(
        eq(socialMessages.userId, userId),
        eq(socialMessages.platform, platform)
      ),
      orderBy: (messages, { desc }) => [desc(messages.createdAt)]
    });

    console.log(`[DB MESSAGES] Found ${messages.length} ${platform} messages for user ${userId}`);
    
    // Process messages to handle rawData
    const processedMessages = messages.map(message => {
      // First, log the rawData type to help diagnose issues
      console.log(`[DB MESSAGES] Message ${message.id} rawData type: ${typeof message.rawData}`);
      
      // If there's rawData, print the first 100 characters
      if (message.rawData) {
        const preview = typeof message.rawData === 'string' 
          ? message.rawData.substring(0, 100) 
          : JSON.stringify(message.rawData).substring(0, 100);
        console.log(`[DB MESSAGES] Message ${message.id} rawData preview: ${preview}...`);
      }
      
      // If rawData is stored as a string but is actually JSON, parse it
      if (message.rawData && typeof message.rawData === 'string') {
        try {
          // Try to parse rawData if it's a string that looks like JSON
          if (message.rawData.trim().startsWith('{') || message.rawData.trim().startsWith('[')) {
            console.log(`[DB MESSAGES] Attempting to parse rawData for message ${message.id}`);
            message.rawData = JSON.parse(message.rawData);
            console.log(`[DB MESSAGES] Successfully parsed rawData for message ${message.id}`);
          } else {
            console.log(`[DB MESSAGES] rawData doesn't look like JSON: ${message.rawData.substring(0, 20)}...`);
          }
        } catch (error) {
          console.log(`[DB MESSAGES] Error parsing rawData for message ${message.id}: ${(error as Error).message}`);
        }
      }
      return message;
    });
    
    // Using a more consistent response format
    return res.json({ 
      success: true,
      platform,
      messageCount: processedMessages.length,
      messages: processedMessages
    });
  } catch (error: any) {
    console.error(`[DB MESSAGES] Error fetching ${platform} messages from database:`, error);
    
    return res.status(500).json({ 
      success: false,
      error: "Failed to fetch messages", 
      message: error.message,
      platform
    });
  }
});

// Send a new direct message to a recipient
router.post("/send/:platform", async (req: Request, res: Response) => {
  const { platform } = req.params;
  const { message, recipientId, mediaUrls } = req.body;
  const userId = (req.user as any)?.id;

  console.log(`\n\n===================== SEND NEW MESSAGE =======================`);
  console.log(`[SEND MESSAGE] Request to send message on ${platform} to recipient ${recipientId} from user ${userId}`);
  console.log(`[SEND MESSAGE] Message: ${message}`);
  console.log(`[SEND MESSAGE] Media URLs: ${mediaUrls ? JSON.stringify(mediaUrls) : 'none'}`);

  if (!userId) {
    console.log(`[SEND MESSAGE] Unauthorized request - no user ID`);
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!message || !recipientId || !platform) {
    console.log(`[SEND MESSAGE] Missing required parameters`);
    return res.status(400).json({ 
      error: "Missing required parameters", 
      message: "message, recipientId, and platform are required"
    });
  }

  // Validate platform parameter
  const validPlatforms = ["facebook", "instagram", "twitter"];
  if (!validPlatforms.includes(platform)) {
    return res.status(400).json({ 
      error: "Invalid platform", 
      message: "Platform must be one of: facebook, instagram, twitter" 
    });
  }

  try {
    // Get the user's profile key
    let profileKey;
    try {
      profileKey = await getUserProfileKey(userId);
    } catch (err) {
      const error = err as Error;
      console.error(`[SEND MESSAGE] Error retrieving profile key:`, error);
      return res.status(404).json({ 
        error: "Profile key not found", 
        message: error.message || "Profile key could not be retrieved" 
      });
    }

    console.log(`[SEND MESSAGE] Making API request to Ayrshare with profile key: ${profileKey ? '[configured]' : '[missing]'}`);
    
    const requestBody: Record<string, any> = {
      message,
      recipientId
    };
    
    // Add media URLs if provided
    if (mediaUrls && Array.isArray(mediaUrls) && mediaUrls.length > 0) {
      requestBody.mediaUrls = mediaUrls;
    }
    
    console.log(`[SEND MESSAGE] Request body:`, requestBody);
    console.log(`[SEND MESSAGE] Making request to: ${AYRSHARE_API_URL}/messages/${platform}`);
    console.log(`[SEND MESSAGE] Headers: Authorization: Bearer [masked], Profile-Key: ${profileKey ? '[masked]' : '[missing]'}`);
    
    const response = await fetch(`${AYRSHARE_API_URL}/messages/${platform}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.AYRSHARE_API_KEY}`,
        "Profile-Key": typeof profileKey === 'string' ? profileKey : '',
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    console.log(`[SEND MESSAGE] API Response status: ${response.status} ${response.statusText}`);

    const responseText = await response.text();
    console.log(`[SEND MESSAGE] Raw response: ${responseText}`);
    
    if (!response.ok) {
      console.error(`[SEND MESSAGE] Failed to send message. Status: ${response.status}`);
      
      let errorDetails;
      try {
        errorDetails = JSON.parse(responseText);
      } catch (e) {
        errorDetails = { rawResponse: responseText };
      }
      
      return res.status(response.status).json({
        error: "Failed to send message",
        message: `Ayrshare API returned an error: ${response.statusText}`,
        details: errorDetails
      });
    }

    let responseData;
    try {
      responseData = JSON.parse(responseText);
      console.log(`[SEND MESSAGE] Parsed response:`, responseData);
    } catch (parseError) {
      console.error(`[SEND MESSAGE] Failed to parse API response:`, parseError);
      return res.status(500).json({
        error: "Failed to parse API response",
        message: "The response was not valid JSON",
        rawResponse: responseText
      });
    }

    return res.json({
      success: true,
      message: "Message sent successfully",
      data: responseData
    });
  } catch (error) {
    console.error("Error sending message:", error);
    return res.status(500).json({ 
      error: "Failed to send message", 
      message: (error as Error).message || "Unknown error occurred" 
    });
  }
});

export default router;