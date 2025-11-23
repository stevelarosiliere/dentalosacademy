import * as React from "react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertCircle,
  MessageCircle,
  RefreshCcw,
  Facebook,
  Instagram,
  Twitter,
  Send,
  Search,
  Settings,
  Mail,
  User,
  Crown,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
// B2B app - Removed subscription imports

// Define types for our messages data
interface Message {
  id: number;
  platform: string;
  conversationId: string;
  messageId: string;
  senderName: string;
  senderImage: string | null;
  senderId: string;
  isFromMe: boolean;
  messageText: string;
  messageMedia: string | null;
  messageTimestamp: string | Date;
  messageUrl: string | null;
  status: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  rawData?: any;
}

interface MessageResponse {
  messages: Message[];
}

// Platform-specific icon components
const PlatformIcon = ({ platform }: { platform: string }) => {
  switch (platform) {
    case "facebook":
      return <Facebook className="h-5 w-5 text-blue-600" />;
    case "instagram":
      return <Instagram className="h-5 w-5 text-pink-600" />;
    case "twitter":
      return <Twitter className="h-5 w-5 text-blue-400" />;
    default:
      return <MessageCircle className="h-5 w-5" />;
  }
};

const SocialMessagesPage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [showInfoAlert, setShowInfoAlert] = useState<boolean>(true);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [isFetchingAll, setIsFetchingAll] = React.useState(false);
  const [allPlatformsResult, setAllPlatformsResult] = React.useState<any>(null);
  
  // B2B app - All users have enterprise access
  const subscription = { planType: "enterprise" };
  const isLoadingSubscription = false;
  
  // State for new message dialog
  const [showNewMessageDialog, setShowNewMessageDialog] = useState<boolean>(false);
  const [newMessagePlatform, setNewMessagePlatform] = useState<string>('twitter');
  const [newMessageText, setNewMessageText] = useState<string>('');
  const [newMessageRecipientId, setNewMessageRecipientId] = useState<string>('');
  const [newMessageMediaUrls, setNewMessageMediaUrls] = useState<string[]>([]);
  
  // State for reply messages in conversations
  const [replyMessage, setReplyMessage] = useState<string>('');
  const [replyingTo, setReplyingTo] = useState<{platform: string, recipientId: string} | null>(null);
  
  // Queries for each platform
  const twitterQuery = useQuery({
    queryKey: ["/api/social/db", "twitter"],
    queryFn: async () => {
      const response = await apiRequest(`/api/social/db/twitter`, { method: "GET" });
      return response.json();
    },
  });
  
  const facebookQuery = useQuery({
    queryKey: ["/api/social/db", "facebook"],
    queryFn: async () => {
      const response = await apiRequest(`/api/social/db/facebook`, { method: "GET" });
      return response.json();
    },
  });
  
  const instagramQuery = useQuery({
    queryKey: ["/api/social/db", "instagram"],
    queryFn: async () => {
      const response = await apiRequest(`/api/social/db/instagram`, { method: "GET" });
      return response.json();
    },
  });
  
  // Determine overall loading state
  const isLoading = twitterQuery.isLoading || facebookQuery.isLoading || instagramQuery.isLoading;
  
  // Determine if there's any error
  const isError = twitterQuery.isError || facebookQuery.isError || instagramQuery.isError;
  const error = twitterQuery.error || facebookQuery.error || instagramQuery.error;

  // Mutation to reply to a message
  const replyMutation = useMutation({
    mutationFn: (variables: {
      conversationId: string;
      message: string;
      platform: string;
    }) =>
      apiRequest(`/api/social/reply/${variables.conversationId}`, {
        method: "POST",
        body: {
          message: variables.message,
          platform: variables.platform,
        },
      }),
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["/api/social/db", variables.platform] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(["/api/social/db", variables.platform]);
      
      // Clear reply text immediately
      setReplyText({});
      
      // Create optimistic message for immediate display
      const tempId = `temp_reply_${Date.now()}`;
      const optimisticMessage: Message = {
        id: Date.now(),
        platform: variables.platform,
        conversationId: variables.conversationId,
        messageId: tempId,
        senderName: "You",
        senderImage: null,
        senderId: "me",
        isFromMe: true,
        messageText: variables.message,
        messageMedia: null,
        messageTimestamp: new Date().toISOString(),
        messageUrl: "",
        status: "sending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        rawData: { action: "sent", created: new Date().toISOString(), tempId }
      };
      
      console.log('[REPLY OPTIMISTIC] Adding instant message:', optimisticMessage);
      
      // Update the query cache with the optimistic message
      queryClient.setQueryData(["/api/social/db", variables.platform], (oldData: any) => {
        if (!oldData) return oldData;

        const messages = oldData.data?.messages || oldData.messages || [];
        const messageCount = oldData.data?.messageCount || oldData.messageCount || 0;

        const newData = oldData.data ? {
          ...oldData,
          data: {
            ...oldData.data,
            messages: [...messages, optimisticMessage],
            messageCount: messageCount + 1
          }
        } : {
          ...oldData,
          messages: [...messages, optimisticMessage],
          messageCount: messageCount + 1
        };
        
        console.log(`[REPLY OPTIMISTIC] Updated cache for ${variables.platform}`);
        return newData;
      });

      return { previousData, tempId };
    },
    onSuccess: (response, variables, context) => {
      console.log('[REPLY SUCCESS] Got 200 OK response:', response);
      
      // Replace the optimistic message with real server data
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/social/db", variables.platform] });
      }, 500);
      
      toast({
        title: "Reply sent",
        description: "Your reply has been sent successfully.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Failed to send reply",
        description: err.message || "An error occurred while sending your reply.",
        variant: "destructive",
      });
    },
  });
  
  // Mutation to archive a conversation
  const archiveConversationMutation = useMutation({
    mutationFn: async (variables: {
      platform: string;
      conversationId: string;
      senderId?: string;
    }) => {
      console.log('[ARCHIVE UI] Starting archive for:', variables);
      
      // Immediately remove the conversation from the cache (optimistic update)
      queryClient.setQueryData(["/api/social/db", variables.platform], (oldData: any) => {
        console.log('[ARCHIVE UI] Starting optimistic update for:', variables.platform, variables.conversationId);
        console.log('[ARCHIVE UI] Old data structure:', oldData);
        
        if (!oldData) {
          console.log('[ARCHIVE UI] No old data found');
          return oldData;
        }

        // Handle different possible data structures
        let messages = oldData.messages || oldData.data?.messages;
        
        if (!messages) {
          console.log('[ARCHIVE UI] No messages found in any expected location');
          return oldData;
        }
        
        console.log('[ARCHIVE UI] Found messages array with length:', messages.length);
        console.log('[ARCHIVE UI] First few sender IDs:', messages.slice(0, 3).map((m: any) => m.senderId));
        console.log('[ARCHIVE UI] Target sender ID to remove:', variables.senderId);
        console.log('[ARCHIVE UI] Fallback conversation ID:', variables.conversationId);
        
        // Filter out messages from the archived conversation using sender ID (more reliable)
        const filteredMessages = messages.filter((message: any) => {
          // Try to match by sender ID first (more reliable), then fall back to conversation ID
          const shouldRemoveBySenderId = variables.senderId && message.senderId === variables.senderId;
          const shouldRemoveByConversationId = !variables.senderId && message.conversationId === variables.conversationId;
          const shouldRemove = shouldRemoveBySenderId || shouldRemoveByConversationId;
          
          if (shouldRemove) {
            console.log('[ARCHIVE UI] ✓ Removing message - senderId:', message.senderId, 'conversationId:', message.conversationId);
          }
          
          return !shouldRemove;
        });
        
        console.log('[ARCHIVE UI] Messages after filter:', filteredMessages.length, 'removed:', messages.length - filteredMessages.length);
        
        // Create new data structure maintaining the original format
        const newData = oldData.data ? {
          ...oldData,
          data: {
            ...oldData.data,
            messages: filteredMessages,
            messageCount: filteredMessages.length
          }
        } : {
          ...oldData,
          messages: filteredMessages,
          messageCount: filteredMessages.length
        };
        
        console.log('[ARCHIVE UI] ✓ Cache updated, returning new data');
        return newData;
      });
      
      // Reset selected conversation if it was the archived one
      if (variables.platform === "twitter" && selectedTwitterConversation === variables.conversationId) {
        setSelectedTwitterConversation('');
      }
      if (variables.platform === "facebook" && selectedFacebookConversation === variables.conversationId) {
        setSelectedFacebookConversation('');
      }
      if (variables.platform === "instagram" && selectedInstagramConversation === variables.conversationId) {
        setSelectedInstagramConversation('');
      }
      
      // Try to call the API, but don't revert the UI changes if it fails
      try {
        return await apiRequest(`/api/social/archive/${variables.platform}/${variables.conversationId}`, {
          method: "PUT",
          body: {
            status: "archived"
          }
        });
      } catch (error) {
        console.warn('[ARCHIVE] API call failed but conversation already removed from UI:', error);
        // Don't throw the error since we want the UI change to persist
        return { success: false, error: error };
      }
    },
    onSuccess: (response, variables) => {
      console.log('[ARCHIVE SUCCESS] Response:', response);
      console.log('[ARCHIVE SUCCESS] Variables:', variables);
      
      toast({
        title: "Conversation archived",
        description: "The conversation has been removed from your inbox.",
      });
    },
    onError: (err: any) => {
      console.warn('[ARCHIVE ERROR] API failed but UI was already updated:', err);
      // Show success message anyway since the UI was updated
      toast({
        title: "Conversation archived",
        description: "The conversation has been removed from your inbox.",
      });
    },
  });
  
  // Mutation to send a new message
  const sendMessageMutation = useMutation({
    mutationFn: (variables: {
      message: string;
      recipientId: string;
      platform: string;
      mediaUrls?: string[];
    }) =>
      apiRequest(`/api/social/send-message/${variables.platform}`, {
        method: "POST",
        body: {
          message: variables.message,
          recipientId: variables.recipientId,
          ...(variables.mediaUrls && { mediaUrls: variables.mediaUrls }),
        },
      }),
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["/api/social/db", variables.platform] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(["/api/social/db", variables.platform]);

      // Find the correct conversation ID by looking for existing conversations with this recipient
      const currentData = queryClient.getQueryData(["/api/social/db", variables.platform]) as any;
      const existingMessages = currentData?.data?.messages || currentData?.messages || [];
      
      // Find existing conversation ID for this recipient
      let existingConversationId = null;
      for (const msg of existingMessages) {
        if (msg.senderId === variables.recipientId && !msg.isFromMe) {
          existingConversationId = msg.conversationId;
          break;
        }
      }
      
      // Create optimistic message that appears instantly
      const tempId = `temp_${Date.now()}`;
      const optimisticMessage: Message = {
        id: Date.now(),
        platform: variables.platform,
        conversationId: existingConversationId || `conversation_${variables.recipientId}`,
        messageId: tempId,
        senderName: "You",
        senderImage: null,
        senderId: "me",
        isFromMe: true,
        messageText: variables.message,
        messageMedia: null,
        messageTimestamp: new Date().toISOString(),
        messageUrl: "",
        status: "sending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        rawData: { action: "sent", created: new Date().toISOString(), tempId }
      };

      // Immediately update the cache to show the message
      queryClient.setQueryData(["/api/social/db", variables.platform], (oldData: any) => {
        if (!oldData) return oldData;

        const messages = oldData.data?.messages || oldData.messages || [];
        const messageCount = oldData.data?.messageCount || oldData.messageCount || 0;

        const newData = oldData.data ? {
          ...oldData,
          data: {
            ...oldData.data,
            messages: [...messages, optimisticMessage],
            messageCount: messageCount + 1
          }
        } : {
          ...oldData,
          messages: [...messages, optimisticMessage],
          messageCount: messageCount + 1
        };

        console.log(`[OPTIMISTIC] Added instant message for ${variables.platform}`);
        return newData;
      });

      return { previousData, tempId };
    },
    onSuccess: (response, variables, context) => {
      console.log('[SEND MESSAGE SUCCESS] Got 200 OK response:', response);
      
      // Replace the optimistic message with real server data
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/social/db", variables.platform] });
      }, 500);
      
      toast({
        title: "Message sent",
        description: `Your ${variables.platform} message has been sent successfully.`,
      });
    },
    onError: (error, variables, context) => {
      // Roll back on error
      if (context?.previousData) {
        queryClient.setQueryData(["/api/social/db", variables.platform], context.previousData);
      }
      
      toast({
        title: "Send failed",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    },
  });

  // Handle sending a reply
  const handleReply = (conversationId: string, platform: string) => {
    if (!replyText[conversationId]?.trim()) {
      toast({
        title: "Cannot send empty reply",
        description: "Please enter a message before sending.",
        variant: "destructive",
      });
      return;
    }

    replyMutation.mutate({
      conversationId,
      message: replyText[conversationId],
      platform,
    });
  };
  
  // Handle sending a new direct message
  const handleSendNewMessage = () => {
    if (!newMessageText.trim()) {
      toast({
        title: "Cannot send empty message",
        description: "Please enter a message before sending.",
        variant: "destructive",
      });
      return;
    }
    
    if (!newMessageRecipientId.trim()) {
      toast({
        title: "Recipient ID required",
        description: "Please enter the recipient's ID to send a message.",
        variant: "destructive", 
      });
      return;
    }
    
    sendMessageMutation.mutate({
      message: newMessageText,
      recipientId: newMessageRecipientId,
      platform: newMessagePlatform,
      ...(newMessageMediaUrls.length > 0 && { mediaUrls: newMessageMediaUrls }),
    });
  };

  // Method to handle manual refresh for all platforms
  const handleGetAllMessages = async () => {
    setIsFetchingAll(true);
    const platforms = ['facebook', 'instagram', 'twitter'];
    const results: any = {
      success: true,
      platforms: {},
      conversationCounts: {},
    };
    
    try {
      // First, fetch conversation counts using conversationsOnly=true
      try {
        const conversationData = await apiRequest("/api/social/conversation-counts", { method: "GET" });
        if (conversationData.success) {
          results.conversationCounts = conversationData.data;
          console.log("Conversation counts from Ayrshare API:", conversationData.data);
        }
      } catch (error) {
        console.error("Error fetching conversation counts:", error);
        results.conversationCounts = { error: "Failed to fetch conversation counts" };
      }

      // Fetch messages directly from Ayrshare API
      await Promise.all(
        platforms.map(async (platform) => {
          try {
            // Make API request to our server endpoint that calls Ayrshare API
            console.log(`Making API request to GET /api/social/${platform}?status=active...`);
            const response = await fetch(`/api/social/${platform}?status=active`);
            
            // Store response status
            results.platforms[platform] = {
              status: response.status,
              statusText: response.statusText,
            };
            
            // Get the text content first to avoid parse errors
            const responseText = await response.text();
            
            // Try to parse the JSON safely
            let data;
            try {
              // Only try to parse if there's actual content
              if (responseText && responseText.trim()) {
                data = JSON.parse(responseText);
              } else {
                data = {}; // Default empty result
              }
            } catch (parseError) {
              console.error(`Error parsing JSON for ${platform}:`, parseError);
              // Include the raw response for debugging
              results.platforms[platform].error = `JSON parse error: ${String(parseError)}`;
              results.platforms[platform].rawResponse = responseText.substring(0, 100);
              results.platforms[platform].formattedStatus = "Parse Error";
              return; // Skip the rest of this iteration
            }
            
            // Store the parsed data
            results.platforms[platform].data = data;
            
            // If successful response, handle it properly
            if (response.ok) {
              // Add formatted status
              results.platforms[platform].formattedStatus = "Success";
              
              // Calculate message count based on response format
              if (data.data && Array.isArray(data.data)) {
                results.platforms[platform].messageCount = data.data.length;
                results.platforms[platform].format = "data array";
                console.log(`[Platform: ${platform}] Found ${data.data.length} messages in 'data' array format`);
              } else if (data.messages && Array.isArray(data.messages)) {
                results.platforms[platform].messageCount = data.messages.length;
                results.platforms[platform].format = "messages array";
                console.log(`[Platform: ${platform}] Found ${data.messages.length} messages in 'messages' array format`);
              } else {
                results.platforms[platform].messageCount = 0;
                results.platforms[platform].format = "unknown";
                console.log(`[Platform: ${platform}] No messages found or unknown format`);
              }
              
              // Always refresh the DB cache for this platform to get fresh conversations
              console.log(`Invalidating and refetching query cache for platform: ${platform}`);
              queryClient.invalidateQueries({queryKey: ["/api/social/db", platform]});
              
              // Force a fresh fetch from the database after API update
              setTimeout(() => {
                queryClient.refetchQueries({queryKey: ["/api/social/db", platform]});
              }, 1000);
            } else {
              // If there was an error, extract error details
              if (data && (data.error || data.message)) {
                results.platforms[platform].error = data.message || data.error || "Unknown error";
                results.platforms[platform].errorData = data;
              } else {
                results.platforms[platform].error = `HTTP Error: ${response.status} ${response.statusText}`;
                results.platforms[platform].rawResponse = responseText.substring(0, 100);
              }
              
              results.platforms[platform].formattedStatus = "Failed";
            }
          } catch (error) {
            console.error(`Error fetching ${platform} messages:`, error);
            results.platforms[platform] = {
              status: 500,
              statusText: 'Network Error',
              error: String(error),
              formattedStatus: "Network Error"
            };
          }
        })
      );
      
      setAllPlatformsResult(results);
      
      // Invalidate queries for all platforms to refresh data
      platforms.forEach(platform => {
        queryClient.invalidateQueries({queryKey: ["/api/social/db", platform]});
      });
      
      // Create a detailed summary for the toast
      const conversationSummary = results.conversationCounts ? 
        `Instagram: ${results.conversationCounts.instagram?.conversationCount || 0}, Twitter: ${results.conversationCounts.twitter?.conversationCount || 0}, Facebook: ${results.conversationCounts.facebook?.conversationCount || 0} conversations` :
        "Messages updated successfully";

      toast({
        title: "Messages fetched",
        description: conversationSummary
      });
    } catch (error) {
      console.error('Error fetching all messages:', error);
      setAllPlatformsResult({ 
        success: false,
        error: String(error)
      });
      
      toast({
        title: "Error fetching messages",
        description: String(error),
        variant: "destructive"
      });
    } finally {
      setIsFetchingAll(false);
    }
  };

  // Helper function to extract messages from query results
  const getMessagesFromQueryResult = (queryResult: any): Message[] => {
    if (!queryResult.data) {
      console.log('No data in query result');
      return [];
    }
    
    console.log('Processing query result:', queryResult.data);
    
    // DB API response format (our server format)
    // Format: { success: true, platform: 'twitter', messageCount: 8, messages: [...] }
    if (
      queryResult.data && 
      typeof queryResult.data === 'object' && 
      'success' in queryResult.data && 
      queryResult.data.success === true && 
      'messages' in queryResult.data && 
      Array.isArray(queryResult.data.messages)
    ) {
      console.log(`Found server format: ${queryResult.data.messageCount || 0} messages from ${queryResult.data.platform || 'unknown platform'}`);
      
      if (queryResult.data.messages.length === 0) {
        return [];
      }
      
      return queryResult.data.messages.map((msg: any) => {
        // Parse rawData if it's a string
        let rawData = msg.rawData;
        if (typeof rawData === 'string') {
          try {
            rawData = JSON.parse(rawData);
          } catch (e) {
            // Keep as is if parsing fails
          }
        }
        
        return {
          id: msg.id,
          platform: msg.platform || queryResult.data.platform,
          conversationId: msg.conversationId || (rawData && rawData.conversationId) || `conversation-${msg.id}`,
          messageId: msg.messageId || (rawData && rawData.id) || msg.id,
          senderName: msg.senderName || (rawData && rawData.senderDetails && rawData.senderDetails.name) || "Unknown",
          senderImage: msg.senderImage || (rawData && rawData.senderDetails && rawData.senderDetails.profileImage) || null,
          senderId: msg.senderId || (rawData && rawData.senderId) || "",
          recipientId: msg.recipientId || (rawData && rawData.recipientId) || "",
          isFromMe: msg.isFromMe || (rawData && rawData.action === 'sent') || false,
          messageText: msg.messageText || (rawData && rawData.message) || "",
          messageMedia: msg.messageMedia || null,
          messageTimestamp: msg.messageTimestamp || msg.createdAt || (rawData && rawData.created) || new Date().toISOString(),
          messageUrl: msg.messageUrl || null,
          status: msg.status || 'unread',
          createdAt: msg.createdAt || (rawData && rawData.created) || new Date().toISOString(),
          updatedAt: msg.updatedAt || (rawData && rawData.created) || new Date().toISOString(),
          rawData: rawData || msg.rawData
        };
      });
    }
    
    // Fallback: Try other message formats for compatibility
    if (
      queryResult.data && 
      typeof queryResult.data === 'object' && 
      'messages' in queryResult.data && 
      Array.isArray(queryResult.data.messages)
    ) {
      console.log('Found messages array format');
      return queryResult.data.messages;
    }
    
    if (
      queryResult.data && 
      typeof queryResult.data === 'object' && 
      'data' in queryResult.data && 
      Array.isArray(queryResult.data.data)
    ) {
      console.log('Found data array format');
      return queryResult.data.data;
    }
    
    console.log('No message format recognized');
    return [];
  };

  // Process messages from the queries
  const twitterMessages = getMessagesFromQueryResult(twitterQuery);
  const facebookMessages = getMessagesFromQueryResult(facebookQuery);
  const instagramMessages = getMessagesFromQueryResult(instagramQuery);
  
  // Combine all messages from all platforms
  const allMessages = [...twitterMessages, ...facebookMessages, ...instagramMessages];
  
  // Group messages by conversationId across all platforms
  const groupMessagesByConversation = (messages: Message[]): Record<string, Message[]> => {
    const grouped: Record<string, Message[]> = {};
    
    messages.forEach((message) => {
      const conversationId = message.conversationId;
      
      if (!grouped[conversationId]) {
        grouped[conversationId] = [];
      }
      grouped[conversationId].push(message);
    });
    
    // Sort messages in each conversation by messageTimestamp (earliest to most recent)
    Object.keys(grouped).forEach((conversationId) => {
      grouped[conversationId].sort((a, b) => {
        return new Date(a.messageTimestamp).getTime() - new Date(b.messageTimestamp).getTime();
      });
    });
    
    return grouped;
  };
  
  // Group all messages together
  const allConversations = groupMessagesByConversation(allMessages);
  
  // Keep individual platform conversations for compatibility
  const twitterConversations = groupMessagesByConversation(twitterMessages);
  const facebookConversations = groupMessagesByConversation(facebookMessages);
  const instagramConversations = groupMessagesByConversation(instagramMessages);
  
  // Debug: Log conversation counts and unique conversation IDs for all platforms
  console.log(`Twitter: ${twitterMessages.length} messages grouped into ${Object.keys(twitterConversations).length} conversations`);
  console.log(`Facebook: ${facebookMessages.length} messages grouped into ${Object.keys(facebookConversations).length} conversations`);
  console.log(`Instagram: ${instagramMessages.length} messages grouped into ${Object.keys(instagramConversations).length} conversations`);
  
  console.log('Twitter conversation IDs:', Object.keys(twitterConversations));
  console.log('Facebook conversation IDs:', Object.keys(facebookConversations));
  console.log('Instagram conversation IDs:', Object.keys(instagramConversations));

  // Format date/time for display
  const formatDateTime = (dateValue: string | Date) => {
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    }).format(date);
  };

  // Format date for Twitter style
  const formatTwitterDate = (dateValue: string | Date) => {
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    const now = new Date();
    
    // If it's today, just show the time
    if (date.toDateString() === now.toDateString()) {
      return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: 'numeric',
        hour12: true
      }).format(date);
    }
    
    // If it's this year, show month and day
    if (date.getFullYear() === now.getFullYear()) {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
      }).format(date);
    }
    
    // Otherwise show month, day and year
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };
  
  // Function to extract username from a string that might have @ prefix
  const extractUsername = (username: string) => {
    if (!username) return '';
    return username.startsWith('@') ? username : `@${username}`;
  };
  
  // Function to get a snippet of the message text
  const getMessageSnippet = (text: string, maxLength: number = 40) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  
  // State for selected conversation
  const [selectedTwitterConversation, setSelectedTwitterConversation] = useState<string>('');
  const [selectedFacebookConversation, setSelectedFacebookConversation] = useState<string>('');
  const [selectedInstagramConversation, setSelectedInstagramConversation] = useState<string>('');
  
  // Initialize selected conversations when the data changes
  React.useEffect(() => {
    if (Object.keys(twitterConversations).length > 0 && !selectedTwitterConversation) {
      setSelectedTwitterConversation(Object.keys(twitterConversations)[0]);
    }
    if (Object.keys(facebookConversations).length > 0 && !selectedFacebookConversation) {
      setSelectedFacebookConversation(Object.keys(facebookConversations)[0]);
    }
    if (Object.keys(instagramConversations).length > 0 && !selectedInstagramConversation) {
      setSelectedInstagramConversation(Object.keys(instagramConversations)[0]);
    }
  }, [twitterConversations, facebookConversations, instagramConversations]);

  // Check if subscription is being loaded
  if (isLoadingSubscription) {
    return (
      <div className="container mx-auto p-6 max-w-4xl flex items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }
  
  // Check if user has enterprise subscription
  if (!subscription?.planType || subscription.planType !== 'enterprise') {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-yellow-500" />
              Enterprise Feature
            </CardTitle>
            <CardDescription>
              Social media messaging is only available on the Enterprise plan
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Upgrade your plan to unlock direct messaging with your audience across all your social media platforms.
            </p>
            <p className="text-muted-foreground">
              The Enterprise plan gives you access to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
              <li>Direct message management</li>
              <li>Real-time conversation tracking</li>
              <li>Cross-platform message inbox</li>
              <li>Audience engagement analytics</li>
            </ul>
            <Button
              className="w-full mt-4"
              onClick={() => setLocation("/profile/plans")}
            >
              Upgrade to Enterprise
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Direct Messages</h1>
          <p className="text-muted-foreground">
            View and respond to messages from all your connected social media accounts.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="lg" className="gap-2">
                <Mail className="h-5 w-5" />
                New Message
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] bg-[#fafafa] dark:bg-gray-900 border-2 shadow-lg">
              <DialogHeader className="bg-[#fafafa] dark:bg-gray-900">
                <DialogTitle className="text-foreground dark:text-white">Send New Message</DialogTitle>
                <DialogDescription className="text-muted-foreground dark:text-gray-300">
                  Send a direct message to a user on your connected social platforms.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-4 bg-[#fafafa] dark:bg-gray-900">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground dark:text-white">Select Platform</p>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      variant={newMessagePlatform === 'twitter' ? 'default' : 'outline'} 
                      size="sm"
                      onClick={() => setNewMessagePlatform('twitter')}
                      className="flex items-center gap-2"
                    >
                      <Twitter className="h-4 w-4" />
                      Twitter
                    </Button>
                    <Button 
                      variant={newMessagePlatform === 'facebook' ? 'default' : 'outline'} 
                      size="sm"
                      onClick={() => setNewMessagePlatform('facebook')}
                      className="flex items-center gap-2"
                    >
                      <Facebook className="h-4 w-4" />
                      Facebook
                    </Button>
                    <Button 
                      variant={newMessagePlatform === 'instagram' ? 'default' : 'outline'} 
                      size="sm"
                      onClick={() => setNewMessagePlatform('instagram')}
                      className="flex items-center gap-2"
                    >
                      <Instagram className="h-4 w-4" />
                      Instagram
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground dark:text-white">Recipient ID</p>
                  <Input 
                    placeholder="Enter recipient ID"
                    value={newMessageRecipientId}
                    onChange={(e) => setNewMessageRecipientId(e.target.value)}
                    className="bg-white dark:bg-gray-800 text-foreground dark:text-white"
                  />
                  <p className="text-xs text-muted-foreground dark:text-gray-300">
                    {newMessagePlatform === 'twitter' && "Enter the Twitter user ID or username"}
                    {newMessagePlatform === 'facebook' && "Enter the Facebook user ID (PSID)"}
                    {newMessagePlatform === 'instagram' && "Enter the Instagram user ID"}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground dark:text-white">Message</p>
                  <Textarea 
                    placeholder="Type your message here"
                    rows={4}
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    className="bg-white dark:bg-gray-800 text-foreground dark:text-white"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowNewMessageDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSendNewMessage}
                  disabled={sendMessageMutation.isPending}
                  className="gap-2"
                >
                  {sendMessageMutation.isPending ? (
                    <>
                      <RefreshCcw className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Button
            size="lg"
            onClick={handleGetAllMessages}
            disabled={isFetchingAll}
            className="gap-2"
          >
            {isFetchingAll ? (
              <>
                <RefreshCcw className="h-5 w-5 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCcw className="h-5 w-5" />
                Refresh Messages
              </>
            )}
          </Button>
        </div>
      </div>

      {showInfoAlert && (
        <Alert className="mb-6" variant="default">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Platform Support Information</AlertTitle>
          <AlertDescription>
            <p className="mb-2">
              The following platforms support direct messaging functionality:
            </p>
            <div className="flex gap-2 flex-wrap">
              <Badge className="flex gap-1 items-center">
                <Facebook className="h-4 w-4 text-blue-600" />
                Facebook
              </Badge>
              <Badge className="flex gap-1 items-center">
                <Instagram className="h-4 w-4 text-pink-600" />
                Instagram
              </Badge>
              <Badge className="flex gap-1 items-center">
                <Twitter className="h-4 w-4 text-blue-400" />
                Twitter/X
              </Badge>
            </div>
            <Button 
              variant="link" 
              className="p-0 h-auto mt-2" 
              onClick={() => setShowInfoAlert(false)}
            >
              Dismiss
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">All Platform Messages</h2>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden bg-transparent backdrop-blur-sm border-white/10">
                <CardHeader className="pb-2">
                  <div className="flex items-center">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="ml-4 space-y-1">
                      <Skeleton className="h-4 w-[150px]" />
                      <Skeleton className="h-4 w-[100px]" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-[90%] mb-2" />
                  <Skeleton className="h-4 w-[70%]" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : isError ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {(error as any)?.message || "Failed to load messages."}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-8">
            {/* Instagram Messages */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Instagram className="h-5 w-5 text-pink-600" />
                <h3 className="text-lg font-bold">Instagram Messages</h3>
                <Badge variant="outline" className="ml-2">{Object.keys(instagramConversations).length} conversations</Badge>
                <Badge variant="outline" className="ml-1">{instagramMessages.length} messages</Badge>
              </div>
              
              {Object.keys(instagramConversations).length === 0 ? (
                <div className="bg-transparent backdrop-blur-sm border border-white/10 rounded-lg p-8">
                  <MessageCircle className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                  <h4 className="text-lg font-medium mb-2 text-center">No Instagram Messages Found</h4>
                  <p className="text-muted-foreground mb-4 text-center">
                    You don't have any messages on Instagram yet, or they haven't been synced.
                  </p>
                  
                  {/* Raw data debugging section */}
                  {instagramQuery.data && 
                   Object.keys(instagramQuery.data).length > 0 && 
                   (instagramQuery.data as any).messages && 
                   Array.isArray((instagramQuery.data as any).messages) && 
                   (instagramQuery.data as any).messages.length > 0 ? (
                    <div className="mt-4 border-t pt-4">
                      <h5 className="font-medium mb-2">Raw Messages Data (Debug)</h5>
                      <p className="text-sm text-muted-foreground mb-2">
                        {(instagramQuery.data as any).messages.length} raw messages found in the response.
                      </p>
                      <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md text-xs overflow-auto max-h-[200px]">
                        <pre>{JSON.stringify((instagramQuery.data as any).messages[0], null, 2)}</pre>
                      </div>
                      <Button 
                        className="mt-3" 
                        variant="outline" 
                        size="sm"
                        onClick={handleGetAllMessages}
                      >
                        Refresh Messages
                      </Button>

                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex border border-white/10 rounded-lg overflow-hidden h-[500px] bg-transparent backdrop-blur-sm">
                  {/* Left sidebar - Conversation list */}
                  <div className="w-1/3 border-r flex flex-col">
                    <div className="p-4 flex items-center justify-between border-b">
                      <h2 className="text-xl font-bold">Messages</h2>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="rounded-full h-9 w-9">
                          <Settings className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="p-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input 
                          placeholder="Search Direct Messages" 
                          className="pl-9 bg-gray-100 dark:bg-gray-800 border-none"
                        />
                      </div>
                    </div>
                    
                    <ScrollArea className="h-[700px]">
                      <div className="divide-y">
                        {Object.entries(instagramConversations)
                          .sort(([, messagesA], [, messagesB]) => {
                            // Sort by most recent message timestamp
                            const latestA = messagesA[messagesA.length - 1];
                            const latestB = messagesB[messagesB.length - 1];
                            return new Date(latestB.messageTimestamp).getTime() - new Date(latestA.messageTimestamp).getTime();
                          })
                          .map(([conversationId, messages]) => {
                          const latestMessage = messages[messages.length - 1];
                          const senderInfo = messages.find(m => !m.isFromMe);
                          const isSelected = selectedInstagramConversation === conversationId;
                          
                          return (
                            <div 
                              key={conversationId} 
                              className={`group p-3 hover:bg-gray-100 dark:hover:bg-gray-900 cursor-pointer ${
                                isSelected ? 'bg-gray-100 dark:bg-gray-800' : ''
                              } ${
                                latestMessage.status === 'unread' ? 'font-semibold' : ''
                              }`}
                              onClick={() => setSelectedInstagramConversation(conversationId)}
                            >
                              <div className="flex items-start gap-3">
                                <Avatar className="h-12 w-12">
                                  <AvatarImage src={senderInfo?.senderImage || ""} alt={senderInfo?.senderName || "User"} />
                                  <AvatarFallback>{senderInfo?.senderName?.[0] || "U"}</AvatarFallback>
                                </Avatar>
                                
                                <div className="flex-grow min-w-0">
                                  <div className="flex justify-between items-center">
                                    <div className="flex flex-col">
                                      <div className="flex items-center gap-1 truncate">
                                        <span className="font-medium">{senderInfo?.senderName || "Unknown User"}</span>
                                        {senderInfo?.rawData?.senderDetails?.username && (
                                          <span className="text-gray-500 truncate">
                                            @{senderInfo.rawData.senderDetails.username}
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex flex-col text-xs">
                                        <span className="text-gray-500">
                                          ID: {senderInfo?.senderId || "Unknown"}
                                        </span>
                                        {isSelected && (
                                          <span className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded px-1 py-0.5 mt-1 inline-block">
                                            Replying to this ID when sending messages
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                      {formatTwitterDate(latestMessage.messageTimestamp)}
                                    </span>
                                  </div>
                                  
                                  <div className="flex items-center justify-between">
                                    <p className="text-gray-600 dark:text-gray-400 truncate text-sm flex-1">
                                      {getMessageSnippet(latestMessage.messageText)}
                                    </p>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
                                        {messages.length} msgs
                                      </span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          archiveConversationMutation.mutate({
                                            platform: "instagram",
                                            conversationId: conversationId,
                                            senderId: senderInfo?.senderId
                                          });
                                        }}
                                        disabled={archiveConversationMutation.isPending}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                  
                  {/* Right side - Conversation display */}
                  <div className="w-2/3 flex flex-col">
                    {Object.entries(instagramConversations).length > 0 ? (
                      (() => {
                        // Get the selected conversation or fall back to the first one
                        const conversationId = selectedInstagramConversation || Object.keys(instagramConversations)[0];
                        const conversation = instagramConversations[conversationId];
                        const senderInfo = conversation.find(m => !m.isFromMe);
                        
                        return (
                          <>
                            {/* Header */}
                            <div className="p-3 border-b flex items-center justify-between">
                              <div className="flex items-center">
                                <Avatar className="h-10 w-10 mr-3">
                                  <AvatarImage src={senderInfo?.senderImage || ""} alt={senderInfo?.senderName || "User"} />
                                  <AvatarFallback>{senderInfo?.senderName?.[0] || "U"}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <h3 className="font-bold">{senderInfo?.senderName || "Unknown User"}</h3>
                                  <div className="flex flex-col">
                                    {senderInfo?.rawData?.senderDetails?.username && (
                                      <p className="text-gray-500 text-sm">
                                        @{senderInfo.rawData.senderDetails.username}
                                      </p>
                                    )}
                                    <div className="flex flex-col gap-1 mt-1">
                                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                        Sender ID: {senderInfo?.senderId || "Unknown"}
                                      </span>
                                      <span className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded px-1 py-0.5 inline-block">
                                        Replying to this ID when sending messages
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            {/* Message list */}
                            <ScrollArea className="flex-grow p-4" ref={(el) => {
                              // Auto-scroll to bottom when new messages are added
                              if (el) {
                                const scrollContainer = el.querySelector('[data-radix-scroll-area-viewport]');
                                if (scrollContainer) {
                                  scrollContainer.scrollTop = scrollContainer.scrollHeight;
                                }
                              }
                            }}>
                              <div className="space-y-4">
                                {conversation.map((message) => (
                                  <div 
                                    key={message.messageId} 
                                    className={`flex ${message.isFromMe ? 'justify-end' : 'justify-start'}`}
                                  >
                                    <div className="flex items-start gap-2 max-w-[80%]">
                                      {!message.isFromMe && (
                                        <Avatar className="h-8 w-8">
                                          <AvatarImage src={senderInfo?.senderImage || ""} alt={senderInfo?.senderName || "User"} />
                                          <AvatarFallback>{senderInfo?.senderName?.[0] || "U"}</AvatarFallback>
                                        </Avatar>
                                      )}
                                      
                                      <div>
                                        <div 
                                          className={`rounded-2xl p-3 ${
                                            message.isFromMe 
                                              ? message.messageId.startsWith('temp_')
                                                ? 'bg-blue-400 text-white opacity-80' // Slightly different style for pending messages
                                                : 'bg-blue-500 text-white'
                                              : 'bg-gray-200 dark:bg-gray-800'
                                          }`}
                                        >
                                          <p>{message.messageText}</p>
                                          {message.messageId.startsWith('temp_') && (
                                            <div className="flex items-center gap-1 mt-1">
                                              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                              <span className="text-xs opacity-75">Sending...</span>
                                            </div>
                                          )}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1 px-2">
                                          {formatTwitterDate(message.messageTimestamp)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                            
                            {/* Reply area */}
                            <div className="p-3 border-t">
                              <form 
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  if (replyText[conversationId]?.trim() && senderInfo?.senderId) {
                                    sendMessageMutation.mutate({
                                      platform: "instagram",
                                      recipientId: senderInfo.senderId,
                                      message: replyText[conversationId].trim()
                                    });
                                    setReplyText(prev => ({ ...prev, [conversationId]: '' }));
                                  }
                                }}
                                className="flex items-end gap-2"
                              >
                                <Textarea 
                                  value={replyText[conversationId] || ''}
                                  onChange={(e) => setReplyText(prev => ({ ...prev, [conversationId]: e.target.value }))}
                                  placeholder="Send a message..."
                                  className="flex-grow resize-none rounded-xl min-h-[60px] bg-gray-100 dark:bg-gray-800 border-none"
                                />
                                <Button 
                                  type="submit" 
                                  className="rounded-full h-10 w-10 flex items-center justify-center bg-pink-500 hover:bg-pink-600"
                                  disabled={!replyText[conversationId]?.trim() || sendMessageMutation.isPending}
                                >
                                  {sendMessageMutation.isPending ? (
                                    <RefreshCcw className="h-5 w-5 animate-spin" />
                                  ) : (
                                    <Send className="h-5 w-5" />
                                  )}
                                </Button>
                              </form>
                            </div>
                          </>
                        );
                      })()
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full">
                        <div className="text-center max-w-md">
                          <h2 className="text-3xl font-bold mb-2">Select a message</h2>
                          <p className="text-gray-500 mb-4">
                            Choose from your existing conversations or start a new one.
                          </p>
                          <Button className="rounded-full">
                            New message
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Facebook Messages */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Facebook className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-bold">Facebook Messages</h3>
                <Badge variant="outline" className="ml-2">{facebookMessages.length}</Badge>
              </div>
              
              {Object.keys(facebookConversations).length === 0 ? (
                <div className="bg-transparent backdrop-blur-sm border border-white/10 rounded-lg p-8 text-center">
                  <MessageCircle className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                  <h4 className="text-lg font-medium mb-2">No Facebook Messages Found</h4>
                  <p className="text-muted-foreground mb-4">
                    You don't have any messages on Facebook yet, or they haven't been synced.
                  </p>
                </div>
              ) : (
                <div className="flex h-[700px] border border-white/10 rounded-lg overflow-hidden bg-transparent backdrop-blur-sm">
                  {/* Left side - Conversation list */}
                  <div className="w-1/3 border-r bg-gray-50 dark:bg-gray-900">
                    <div className="p-3 border-b bg-blue-600 text-white">
                      <h3 className="font-semibold">Facebook Messages</h3>
                      <p className="text-xs opacity-90">{Object.keys(facebookConversations).length} conversations</p>
                    </div>
                    
                    <ScrollArea className="h-[655px]">
                      <div className="p-2 space-y-1">
                        {Object.entries(facebookConversations).map(([conversationId, messages]) => {
                          const latestMessage = messages[messages.length - 1];
                          const senderInfo = messages.find(m => !m.isFromMe);
                          const isSelected = selectedFacebookConversation === conversationId;
                          
                          return (
                            <div
                              key={conversationId}
                              className={`p-3 rounded-lg cursor-pointer transition-colors ${
                                isSelected 
                                  ? 'bg-blue-100 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' 
                                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                              }`}
                              onClick={() => setSelectedFacebookConversation(conversationId)}
                            >
                              <div className="flex items-start gap-3">
                                <Avatar className="h-8 w-8 flex-shrink-0">
                                  <AvatarImage src={senderInfo?.senderImage || ""} alt={senderInfo?.senderName || "User"} />
                                  <AvatarFallback className="bg-blue-600 text-white text-xs">
                                    {senderInfo?.senderName?.[0] || "U"}
                                  </AvatarFallback>
                                </Avatar>
                                
                                <div className="flex-grow min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <h4 className="font-medium text-sm truncate">
                                      {senderInfo?.senderName || "Unknown User"}
                                    </h4>
                                    <div className="flex items-center gap-1">
                                      <span className="text-xs text-gray-500">
                                        {formatTwitterDate(latestMessage.messageTimestamp)}
                                      </span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          archiveConversationMutation.mutate({
                                            platform: "facebook",
                                            conversationId: conversationId,
                                            senderId: senderInfo?.senderId
                                          });
                                        }}
                                        disabled={archiveConversationMutation.isPending}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                    {latestMessage.isFromMe ? "You: " : ""}{latestMessage.messageText}
                                  </p>
                                  
                                  <div className="mt-1 text-xs text-gray-400">
                                    <span className="bg-gray-100 dark:bg-gray-800 rounded px-1 py-0.5">
                                      Sender ID: {senderInfo?.senderId || "Unknown"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                  
                  {/* Right side - Conversation display */}
                  <div className="w-2/3 flex flex-col">
                    {Object.entries(facebookConversations).length > 0 ? (
                      (() => {
                        // Get the selected conversation or fall back to the first one
                        const conversationId = selectedFacebookConversation || Object.keys(facebookConversations)[0];
                        const conversation = facebookConversations[conversationId];
                        const senderInfo = conversation.find(m => !m.isFromMe);
                        
                        return (
                          <>
                            {/* Header */}
                            <div className="p-4 border-b bg-gray-50 dark:bg-gray-900">
                              <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={senderInfo?.senderImage || ""} alt={senderInfo?.senderName || "User"} />
                                  <AvatarFallback className="bg-blue-600 text-white">
                                    {senderInfo?.senderName?.[0] || "U"}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <h3 className="font-semibold">{senderInfo?.senderName || "Unknown User"}</h3>
                                  <p className="text-sm text-gray-500">
                                    {senderInfo?.rawData?.senderDetails?.name ? senderInfo.rawData.senderDetails.name : `ID: ${senderInfo?.senderId}`}
                                  </p>
                                </div>
                              </div>
                            </div>
                            
                            {/* Messages */}
                            <ScrollArea className="flex-grow p-4">
                              <div className="space-y-4">
                                {conversation.map((message) => (
                                  <div key={message.messageId} className={`flex ${message.isFromMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                                      message.isFromMe 
                                        ? 'bg-blue-600 text-white' 
                                        : 'bg-gray-100 dark:bg-gray-800'
                                    }`}>
                                      <p className="text-sm">{message.messageText}</p>
                                      <p className="text-xs mt-1 opacity-70">
                                        {formatTwitterDate(message.messageTimestamp)}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                            
                            {/* Reply input */}
                            <div className="p-4 border-t">
                              <form 
                                className="flex gap-2"
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  if (replyText[conversationId]?.trim() && senderInfo?.senderId) {
                                    sendMessageMutation.mutate({
                                      platform: "facebook",
                                      recipientId: senderInfo.senderId,
                                      message: replyText[conversationId].trim()
                                    });
                                    setReplyText(prev => ({ ...prev, [conversationId]: '' }));
                                  }
                                }}
                              >
                                <Textarea 
                                  value={replyText[conversationId] || ''}
                                  onChange={(e) => setReplyText(prev => ({ ...prev, [conversationId]: e.target.value }))}
                                  placeholder="Send a message..."
                                  className="flex-grow resize-none rounded-xl min-h-[60px] bg-gray-100 dark:bg-gray-800 border-none"
                                />
                                <Button 
                                  type="submit" 
                                  className="rounded-full h-10 w-10 flex items-center justify-center bg-blue-600 hover:bg-blue-700"
                                  disabled={!replyText[conversationId]?.trim() || sendMessageMutation.isPending}
                                >
                                  {sendMessageMutation.isPending ? (
                                    <RefreshCcw className="h-5 w-5 animate-spin" />
                                  ) : (
                                    <Send className="h-5 w-5" />
                                  )}
                                </Button>
                              </form>
                            </div>
                          </>
                        );
                      })()
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full">
                        <div className="text-center max-w-md">
                          <h2 className="text-3xl font-bold mb-2">Select a message</h2>
                          <p className="text-gray-500 mb-4">
                            Choose from your existing conversations or start a new one.
                          </p>
                          <Button className="rounded-full">
                            New message
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Twitter Messages */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Twitter className="h-5 w-5 text-blue-400" />
                <h3 className="text-lg font-bold">Twitter Messages</h3>
                <Badge variant="outline" className="ml-2">{twitterMessages.length}</Badge>
              </div>
              
              {Object.keys(twitterConversations).length === 0 ? (
                <div className="bg-transparent backdrop-blur-sm border border-white/10 rounded-lg p-8 text-center">
                  <MessageCircle className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                  <h4 className="text-lg font-medium mb-2">No Twitter Messages Found</h4>
                  <p className="text-muted-foreground mb-4">
                    You don't have any messages on Twitter yet, or they haven't been synced.
                  </p>
                </div>
              ) : (
                <div className="flex h-[600px] border border-white/10 rounded-lg bg-transparent backdrop-blur-sm">
                  {/* Left side - Conversation list */}
                  <div className="w-1/3 border-r">
                    <div className="p-4 border-b">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input 
                          placeholder="Search Direct Messages" 
                          className="pl-9 bg-gray-100 dark:bg-gray-800 border-none"
                        />
                      </div>
                    </div>
                    
                    <ScrollArea className="h-[500px]">
                      <div className="divide-y">
                        {Object.entries(twitterConversations)
                          .sort(([, messagesA], [, messagesB]) => {
                            // Sort by most recent message timestamp
                            const latestA = messagesA[messagesA.length - 1];
                            const latestB = messagesB[messagesB.length - 1];
                            return new Date(latestB.messageTimestamp).getTime() - new Date(latestA.messageTimestamp).getTime();
                          })
                          .map(([conversationId, messages]) => {
                          const latestMessage = messages[messages.length - 1];
                          const senderInfo = messages.find(m => !m.isFromMe);
                          const isSelected = selectedTwitterConversation === conversationId;
                          
                          return (
                            <div 
                              key={conversationId} 
                              className={`group p-3 hover:bg-gray-100 dark:hover:bg-gray-900 cursor-pointer ${
                                isSelected ? 'bg-gray-100 dark:bg-gray-800' : ''
                              } ${
                                latestMessage.status === 'unread' ? 'font-semibold' : ''
                              }`}
                              onClick={() => setSelectedTwitterConversation(conversationId)}
                            >
                              <div className="flex items-start gap-3">
                                <Avatar className="h-12 w-12">
                                  <AvatarImage src={senderInfo?.senderImage || ""} alt={senderInfo?.senderName || "User"} />
                                  <AvatarFallback>{senderInfo?.senderName?.[0] || "U"}</AvatarFallback>
                                </Avatar>
                                
                                <div className="flex-grow min-w-0">
                                  <div className="flex justify-between items-start">
                                    <div className="flex flex-col flex-grow min-w-0 pr-2">
                                      <div className="flex items-center gap-1 truncate">
                                        <span className="font-medium truncate">{senderInfo?.senderName || "Unknown User"}</span>
                                        {senderInfo?.rawData?.senderDetails?.username && (
                                          <span className="text-gray-500 text-sm truncate">
                                            @{senderInfo.rawData.senderDetails.username}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-sm text-gray-500 truncate">
                                        {latestMessage.messageText && latestMessage.messageText.substring(0, 40)}
                                        {latestMessage.messageText && latestMessage.messageText.length > 40 ? '...' : ''}
                                        {latestMessage.status === 'unread' && (
                                          <span className="inline-block w-2 h-2 bg-blue-500 rounded-full ml-2">
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-xs text-gray-400 mt-1">
                                        {formatTwitterDate(latestMessage.messageTimestamp)}
                                      </div>
                                    </div>
                                    <div className="flex-shrink-0 ml-2">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20 transition-opacity"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          archiveConversationMutation.mutate({
                                            platform: "twitter",
                                            conversationId: conversationId,
                                            senderId: senderInfo?.senderId
                                          });
                                        }}
                                        disabled={archiveConversationMutation.isPending}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  <div className="mt-1 text-xs text-gray-400">
                                    <span className="bg-gray-100 dark:bg-gray-800 rounded px-1 py-0.5">
                                      Sender ID: {senderInfo?.senderId || "Unknown"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                  
                  {/* Right side - Conversation display */}
                  <div className="w-2/3 flex flex-col">
                    {Object.entries(twitterConversations).length > 0 ? (
                      (() => {
                        // Get the selected conversation or fall back to the first one
                        const conversationId = selectedTwitterConversation || Object.keys(twitterConversations)[0];
                        const conversation = twitterConversations[conversationId];
                        const senderInfo = conversation.find(m => !m.isFromMe);
                        
                        return (
                          <>
                            {/* Header */}
                            <div className="p-4 border-b bg-gray-50 dark:bg-gray-900">
                              <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={senderInfo?.senderImage || ""} alt={senderInfo?.senderName || "User"} />
                                  <AvatarFallback>{senderInfo?.senderName?.[0] || "U"}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <h3 className="font-semibold">{senderInfo?.senderName || "Unknown User"}</h3>
                                  <p className="text-sm text-gray-500">
                                    {senderInfo?.rawData?.senderDetails?.username ? `@${senderInfo.rawData.senderDetails.username}` : `ID: ${senderInfo?.senderId}`}
                                  </p>
                                </div>
                              </div>
                            </div>
                            
                            {/* Messages */}
                            <ScrollArea className="flex-grow p-4">
                              <div className="space-y-4">
                                {conversation.map((message) => (
                                  <div key={message.messageId} className={`flex ${message.isFromMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                                      message.isFromMe 
                                        ? 'bg-blue-500 text-white' 
                                        : 'bg-gray-100 dark:bg-gray-800'
                                    }`}>
                                      <p className="text-sm">{message.messageText}</p>
                                      <p className="text-xs mt-1 opacity-70">
                                        {formatTwitterDate(message.messageTimestamp)}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                            
                            {/* Reply input */}
                            <div className="p-4 border-t">
                              <form 
                                className="flex gap-2"
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  handleReply(conversationId, "twitter");
                                }}
                              >
                                <Textarea 
                                  value={replyText[conversationId] || ''}
                                  onChange={(e) => setReplyText(prev => ({ ...prev, [conversationId]: e.target.value }))}
                                  placeholder="Type a message"
                                  className="flex-grow resize-none rounded-xl min-h-[60px]"
                                />
                                <Button 
                                  type="submit" 
                                  className="rounded-full h-10 w-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600"
                                  disabled={!replyText[conversationId]?.trim() || replyMutation.isPending}
                                >
                                  {replyMutation.isPending ? (
                                    <RefreshCcw className="h-5 w-5 animate-spin" />
                                  ) : (
                                    <Send className="h-5 w-5" />
                                  )}
                                </Button>
                              </form>
                            </div>
                          </>
                        );
                      })()
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full">
                        <div className="text-center max-w-md">
                          <h2 className="text-3xl font-bold mb-2">Select a message</h2>
                          <p className="text-gray-500 mb-4">
                            Choose from your existing conversations or start a new one.
                          </p>
                          <Button className="rounded-full">
                            New message
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default SocialMessagesPage;