import * as React from "react";
import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Twitter, 
  MessageCircle, 
  Facebook, 
  Instagram, 
  RefreshCcw, 
  AlertCircle,
  SendHorizontal,
  Loader2,
  MoreHorizontal,
  Search
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
  messageTimestamp: string | Date;
  createdAt: string | Date;
  updatedAt: string | Date;
  status: string;
  rawData?: any;
}

export default function MessagesViewPage() {
  const [isFetchingAll, setIsFetchingAll] = useState(false);
  const [fetchStatus, setFetchStatus] = useState<{[key: string]: any}>({});
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const { toast } = useToast();
  
  // Queries to fetch messages from all platforms
  const { data: twitterData, isLoading: twitterLoading, isError: twitterError, error: twitterErrorData, refetch: refetchTwitter } = useQuery({
    queryKey: ["/api/social/db/twitter"],
    queryFn: () => apiRequest("GET", "/api/social/db/twitter"),
  });
  
  const { data: facebookData, isLoading: facebookLoading, refetch: refetchFacebook } = useQuery({
    queryKey: ["/api/social/db/facebook"],
    queryFn: () => apiRequest("GET", "/api/social/db/facebook"),
  });
  
  const { data: instagramData, isLoading: instagramLoading, refetch: refetchInstagram } = useQuery({
    queryKey: ["/api/social/db/instagram"],
    queryFn: () => apiRequest("GET", "/api/social/db/instagram"),
  });
  
  // Combined loading state
  const isLoading = twitterLoading || facebookLoading || instagramLoading;
  const isError = twitterError;
  const error = twitterErrorData;
  
  // Function to refetch all platforms
  const refetch = () => {
    refetchTwitter();
    refetchFacebook();
    refetchInstagram();
  };
  
  // Function to fetch fresh messages from all platforms
  const fetchAllPlatformMessages = async () => {
    setIsFetchingAll(true);
    const platforms = ['facebook', 'instagram', 'twitter'];
    const results: {[key: string]: any} = {};
    
    try {
      // Fetch messages from all platforms
      await Promise.all(
        platforms.map(async (platform) => {
          try {
            console.log(`Making API request to GET /api/social/${platform}?status=active...`);
            const response = await fetch(`/api/social/${platform}?status=active`);
            
            // Try to get response as text first
            let text;
            try {
              text = await response.text();
            } catch (e) {
              console.error(`Error getting text response from ${platform} API:`, e);
              text = null;
            }
            
            // Process the response
            try {
              if (text && text.trim()) {
                // Try to parse as JSON
                let data;
                try {
                  data = JSON.parse(text);
                } catch (e) {
                  console.error(`Failed to parse ${platform} response as JSON:`, e);
                  console.log(`Raw response start: ${text.substring(0, 100)}...`);
                  
                  results[platform] = {
                    status: 'error',
                    statusCode: response.status,
                    error: 'JSON parse error',
                    rawTextPreview: text.substring(0, 100)
                  };
                  return;
                }
                
                // Successfully parsed JSON
                results[platform] = {
                  status: 'success',
                  statusCode: response.status,
                  data
                };
                
                // Log messages if available for debugging
                let messageCount = 0;
                if (data.messages && Array.isArray(data.messages)) {
                  messageCount = data.messages.length;
                  console.log(`[Platform: ${platform}] Found ${messageCount} messages in 'messages' array format`);
                  
                  // If we got messages from the platform API, invalidate query cache
                  if (messageCount > 0) {
                    console.log(`Invalidating query cache for platform: ${platform}`);
                    queryClient.invalidateQueries({queryKey: [`/api/social/db/${platform}`]});
                  }
                  
                  results[platform].messageCount = messageCount;
                } else {
                  console.log(`[Platform: ${platform}] No messages array found in response`);
                  results[platform].messageCount = 0;
                }
              } else {
                results[platform] = {
                  status: 'error',
                  statusCode: response.status,
                  error: 'Empty response'
                };
              }
            } catch (e) {
              results[platform] = {
                status: 'error',
                error: String(e)
              };
            }
          } catch (e) {
            results[platform] = {
              status: 'error',
              error: String(e)
            };
          }
        })
      );
      
      setFetchStatus(results);
      
      // Check if we got any successful results
      const successCount = Object.values(results).filter(r => r.status === 'success').length;
      
      if (successCount > 0) {
        toast({
          title: "Platform messages refreshed",
          description: `Successfully fetched from ${successCount} of ${platforms.length} platforms.`
        });
        
        // Wait a moment for database updates to complete
        await new Promise(r => setTimeout(r, 1000));
        
        // Refresh the current view to show new messages
        refetch();
      } else {
        toast({
          title: "No messages retrieved",
          description: "Couldn't retrieve messages from any platform. Check your connections.",
          variant: "destructive"
        });
      }
    } catch (e) {
      console.error("Error in fetchAllPlatformMessages:", e);
      toast({
        title: "Error fetching messages",
        description: String(e),
        variant: "destructive"
      });
    } finally {
      setIsFetchingAll(false);
    }
  };

  // Safely extract messages from all platforms
  const messages: Message[] = React.useMemo(() => {
    const allMessages: Message[] = [];
    
    // Process Twitter messages
    if (twitterData && typeof twitterData === 'object' && 'messages' in twitterData && Array.isArray((twitterData as any).messages)) {
      const rawMessages = (twitterData as any).messages;
      console.log(`Twitter messages:`, rawMessages);
      
      // Process messages to ensure rawData is handled correctly
      rawMessages.forEach((msg: any) => {
        // If rawData is a string but looks like JSON, parse it
        if (msg.rawData && typeof msg.rawData === 'string') {
          try {
            if (msg.rawData.trim().startsWith('{') || msg.rawData.trim().startsWith('[')) {
              msg.rawData = JSON.parse(msg.rawData);
            }
          } catch (e) {
            console.error(`Could not parse rawData as JSON for message ${msg.id}: ${e}`);
          }
        }
        
        // Extracting sender details from rawData if not already available
        if (msg.rawData && !msg.senderName) {
          try {
            const rawData = msg.rawData;
            if (rawData.senderDetails?.name) {
              msg.senderName = rawData.senderDetails.name;
            } else if (rawData.from?.name) {
              msg.senderName = rawData.from.name;
            }
            
            if (rawData.senderDetails?.profileImage) {
              msg.senderImage = rawData.senderDetails.profileImage;
            } else if (rawData.from?.image) {
              msg.senderImage = rawData.from.image;
            }
          } catch (e) {
            console.error(`Error extracting sender details from rawData: ${e}`);
          }
        }
        
        allMessages.push(msg);
      });
    } else {
      console.log("Twitter messages:", []);
    }
    
    // Process Facebook messages
    if (facebookData && typeof facebookData === 'object' && 'messages' in facebookData && Array.isArray((facebookData as any).messages)) {
      const rawMessages = (facebookData as any).messages;
      console.log(`Facebook messages:`, rawMessages);
      
      rawMessages.forEach((msg: any) => {
        if (msg.rawData && typeof msg.rawData === 'string') {
          try {
            if (msg.rawData.trim().startsWith('{') || msg.rawData.trim().startsWith('[')) {
              msg.rawData = JSON.parse(msg.rawData);
            }
          } catch (e) {
            console.error(`Could not parse rawData as JSON for message ${msg.id}: ${e}`);
          }
        }
        
        allMessages.push(msg);
      });
    } else {
      console.log("Facebook messages:", []);
    }
    
    // Process Instagram messages
    if (instagramData && typeof instagramData === 'object' && 'messages' in instagramData && Array.isArray((instagramData as any).messages)) {
      const rawMessages = (instagramData as any).messages;
      console.log(`Instagram messages:`, rawMessages);
      
      rawMessages.forEach((msg: any) => {
        if (msg.rawData && typeof msg.rawData === 'string') {
          try {
            if (msg.rawData.trim().startsWith('{') || msg.rawData.trim().startsWith('[')) {
              msg.rawData = JSON.parse(msg.rawData);
            }
          } catch (e) {
            console.error(`Could not parse rawData as JSON for message ${msg.id}: ${e}`);
          }
        }
        
        allMessages.push(msg);
      });
    } else {
      console.log("Instagram messages:", []);
    }
    
    return allMessages;
  }, [twitterData, facebookData, instagramData]);

  // Group messages by conversation and augment with rawData details
  const conversations = React.useMemo(() => {
    const grouped: Record<string, Message[]> = {};
    
    // Process each message, enriching with data from rawData field if needed
    messages.forEach(message => {
      const enrichedMessage = { ...message };
      
      // Process rawData to extract conversation details where missing
      if (message.rawData) {
        try {
          const rawData = message.rawData;
          
          // Extract conversationId if not already set
          if (!message.conversationId && typeof rawData === 'object') {
            enrichedMessage.conversationId = 
              rawData.conversationId || 
              `${rawData.senderId || ''}-${rawData.recipientId || ''}`;
          }
          
          // Extract message text if not already set
          if (!message.messageText && typeof rawData === 'object') {
            enrichedMessage.messageText = rawData.message || rawData.text || '';
          }
          
          // Extract sender info if not already set
          if (!enrichedMessage.senderName && typeof rawData === 'object') {
            if (rawData.senderDetails?.name) {
              enrichedMessage.senderName = rawData.senderDetails.name;
            } else if (rawData.from?.name) {
              enrichedMessage.senderName = rawData.from.name;
            }
          }
          
          // Extract sender image if not already set
          if (!enrichedMessage.senderImage && typeof rawData === 'object') {
            if (rawData.senderDetails?.profileImage) {
              enrichedMessage.senderImage = rawData.senderDetails.profileImage;
            } else if (rawData.from?.image) {
              enrichedMessage.senderImage = rawData.from.image;
            }
          }
          
          // Determine if message is from the user
          if (typeof enrichedMessage.isFromMe !== 'boolean' && typeof rawData === 'object') {
            enrichedMessage.isFromMe = 
              rawData.fromMe === true || 
              rawData.action === 'sent';
          }
          
          // Extract timestamp if not already set
          if (!enrichedMessage.messageTimestamp && typeof rawData === 'object') {
            enrichedMessage.messageTimestamp = rawData.created || rawData.timestamp || new Date().toISOString();
          }
        } catch (e) {
          // Silently handle rawData processing errors
        }
      }
      
      // Use conversation ID as the key, fallback to messageId if not available
      const key = enrichedMessage.conversationId || enrichedMessage.messageId || String(enrichedMessage.id);
      
      if (!grouped[key]) {
        grouped[key] = [];
      }
      
      grouped[key].push(enrichedMessage);
    });
    
    // Sort messages in each conversation by timestamp
    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) => {
        const dateA = new Date(a.messageTimestamp).getTime();
        const dateB = new Date(b.messageTimestamp).getTime();
        return dateA - dateB;
      });
    });
    

    
    return grouped;
  }, [messages]);

  // Simple date formatter
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleString();
  };

  // Get platform icon
  const PlatformIcon = ({ platform }: { platform: string }) => {
    switch (platform.toLowerCase()) {
      case 'twitter':
        return <Twitter className="h-4 w-4 text-blue-400" />;
      case 'facebook':
        return <Facebook className="h-4 w-4 text-blue-600" />;
      case 'instagram':
        return <Instagram className="h-4 w-4 text-pink-500" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);

  // Set the first conversation as selected when data loads
  useEffect(() => {
    if (Object.keys(conversations).length > 0 && !selectedConversation) {
      setSelectedConversation(Object.keys(conversations)[0]);
    }
  }, [conversations, selectedConversation]);
  
  // Handle sending a reply to a message
  const handleSendReply = async (e: React.FormEvent, conversationId: string) => {
    e.preventDefault();
    
    if (!replyText.trim() || !conversationId) return;
    
    // Get the platform from the conversation
    const currentConversation = conversations[conversationId];
    if (!currentConversation || currentConversation.length === 0) {
      toast({
        title: "Error sending reply",
        description: "Could not find the conversation to reply to.",
        variant: "destructive"
      });
      return;
    }
    
    const platform = currentConversation[0].platform;
    setIsReplying(true);
    
    try {
      const response = await fetch(`/api/social/reply/${conversationId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: replyText,
          platform
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send reply');
      }
      
      // Clear the reply text and refresh the messages to show our reply
      setReplyText('');
      toast({
        title: "Reply sent",
        description: `Your reply has been sent on ${platform}.`
      });
      
      // Refresh the conversation
      setTimeout(() => refetch(), 1000);
      
    } catch (error) {
      console.error('Error sending reply:', error);
      toast({
        title: "Error sending reply",
        description: String(error),
        variant: "destructive"
      });
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <div className="container py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Social Inbox</h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
              <Twitter className="h-4 w-4 text-blue-400 mr-1" />
              <span>Twitter</span>
            </Badge>
            <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
              <Facebook className="h-4 w-4 text-blue-600 mr-1" />
              <span>Facebook</span>
            </Badge>
            <Badge variant="outline" className="bg-pink-50 dark:bg-pink-900/20">
              <Instagram className="h-4 w-4 text-pink-500 mr-1" />
              <span>Instagram</span>
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCcw className="h-4 w-4 mr-1" />
            Refresh Inbox
          </Button>
          <Button 
            onClick={fetchAllPlatformMessages} 
            disabled={isFetchingAll}
            size="sm"
          >
            {isFetchingAll ? (
              <>
                <RefreshCcw className="h-4 w-4 mr-2 animate-spin" />
                Fetching Messages...
              </>
            ) : (
              <>
                <RefreshCcw className="h-4 w-4 mr-2" />
                Fetch New Messages
              </>
            )}
          </Button>
        </div>
      </div>
      
      <p className="text-muted-foreground mb-4">
        A consolidated view of your social media direct messages across Facebook, Instagram, and Twitter.
        Use the "Fetch From All Platforms" button to retrieve your latest messages.
      </p>
      
      {Object.keys(fetchStatus).length > 0 && (
        <Alert className="mb-6" variant={
          Object.values(fetchStatus).some(status => status.status === 'error') 
            ? "destructive" 
            : "default"
        }>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>API Fetch Results</AlertTitle>
          <AlertDescription>
            <div className="mt-2">
              {Object.entries(fetchStatus).map(([platform, status]) => (
                <div key={platform} className="flex items-center mb-1 text-sm">
                  <PlatformIcon platform={platform} />
                  <span className="mx-2">{platform.charAt(0).toUpperCase() + platform.slice(1)}:</span> 
                  <span>
                    {status.status === 'success' 
                      ? `${status.messageCount || 0} messages fetched successfully` 
                      : `Error: ${status.error || 'Unknown error'}`}
                  </span>
                </div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}
      
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-primary rounded-full border-t-transparent mx-auto mb-4"></div>
          <p>Loading messages...</p>
        </div>
      ) : isError ? (
        <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="text-red-600 dark:text-red-400">Error Loading Messages</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{String(error)}</p>
          </CardContent>
        </Card>
      ) : messages.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No Messages Found</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="mb-4">There are no social messages to display. You may need to:</p>
              <div className="text-left max-w-md mx-auto space-y-2 mb-6">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-primary text-white h-6 w-6 flex items-center justify-center text-xs">1</div>
                  <p>Make sure you have connected your social media accounts</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-primary text-white h-6 w-6 flex items-center justify-center text-xs">2</div>
                  <p>Click the "Fetch From All Platforms" button to retrieve latest messages</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-primary text-white h-6 w-6 flex items-center justify-center text-xs">3</div>
                  <p>Verify that your social accounts have direct messages to display</p>
                </div>
              </div>
              <div className="flex gap-2 justify-center">
                <Button onClick={() => refetch()}>Refresh DB</Button>
                <Button onClick={fetchAllPlatformMessages} variant="outline" disabled={isFetchingAll}>
                  {isFetchingAll ? 'Fetching...' : 'Fetch From All Platforms'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          <Card className="border shadow-sm">
            <CardHeader className="border-b bg-muted/10 pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-primary" />
                  Conversations ({Object.keys(conversations).length})
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={fetchAllPlatformMessages}
                    disabled={isFetchingAll}
                    className="h-8"
                  >
                    {isFetchingAll ? (
                      <>
                        <RefreshCcw className="h-3 w-3 mr-2 animate-spin" />
                        Fetching...
                      </>
                    ) : (
                      <>
                        <RefreshCcw className="h-3 w-3 mr-2" />
                        Fetch All Platforms
                      </>
                    )}
                  </Button>
                  <Badge variant="outline">{messages.length} messages</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex h-[65vh] overflow-hidden">
                {/* Conversation List - Left Side */}
                <div className="w-1/3 border-r">
                  <div className="border-b p-2 bg-muted/5">
                    <Input 
                      placeholder="Search conversations..." 
                      className="h-8 text-sm"
                      disabled
                    />
                  </div>
                  <ScrollArea className="h-[calc(65vh-40px)]">
                    {Object.entries(conversations).map(([convoId, msgs]) => {
                      // Get the sender info from the first non-self message
                      const senderMsg = msgs.find(m => !m.isFromMe);
                      const lastMsg = msgs[msgs.length - 1];
                      
                      return (
                        <div
                          key={convoId}
                          className={`p-3 border-b cursor-pointer hover:bg-muted/30 transition-colors ${
                            selectedConversation === convoId ? 'bg-muted/50 border-l-2 border-l-primary' : ''
                          }`}
                          onClick={() => setSelectedConversation(convoId)}
                        >
                          <div className="flex items-start gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={senderMsg?.senderImage || ""} />
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {(senderMsg?.senderName || "?")[0].toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h3 className="font-medium truncate">{senderMsg?.senderName || "Unknown User"}</h3>
                                <span className="text-xs text-muted-foreground whitespace-nowrap ml-1">
                                  {new Date(lastMsg.messageTimestamp).toLocaleDateString()}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-1 mt-1">
                                <Badge 
                                  variant="outline" 
                                  className={`h-5 px-1 flex items-center gap-1 ${
                                    lastMsg.platform === 'twitter' ? 'bg-blue-50 dark:bg-blue-900/20' :
                                    lastMsg.platform === 'facebook' ? 'bg-blue-50 dark:bg-blue-900/20' :
                                    lastMsg.platform === 'instagram' ? 'bg-pink-50 dark:bg-pink-900/20' : ''
                                  }`}
                                >
                                  <PlatformIcon platform={lastMsg.platform} />
                                  <span className="text-xs font-normal">{lastMsg.platform}</span>
                                </Badge>
                                
                                <p className="text-sm text-muted-foreground truncate ml-1">
                                  {lastMsg.messageText.substring(0, 28)}
                                  {lastMsg.messageText.length > 28 ? '...' : ''}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </ScrollArea>
                </div>
                
                {/* Message View - Right Side */}
                <div className="w-2/3 flex flex-col">
                  {selectedConversation && conversations[selectedConversation] ? (
                    <>
                      {/* Conversation Header */}
                      <div className="p-4 border-b bg-muted/5 flex justify-between items-center">
                        {(() => {
                          const msgs = conversations[selectedConversation];
                          const senderMsg = msgs.find(m => !m.isFromMe);
                          const platform = msgs[0].platform;
                          
                          return (
                            <>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={senderMsg?.senderImage || ""} />
                                  <AvatarFallback className="bg-primary/10 text-primary">
                                    {(senderMsg?.senderName || "?")[0].toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                
                                <div>
                                  <h3 className="font-medium">{senderMsg?.senderName || "Unknown User"}</h3>
                                  <Badge 
                                    variant="outline" 
                                    className={`mt-1 h-5 px-1 flex items-center gap-1 ${
                                      platform === 'twitter' ? 'bg-blue-50 dark:bg-blue-900/20' :
                                      platform === 'facebook' ? 'bg-blue-50 dark:bg-blue-900/20' :
                                      platform === 'instagram' ? 'bg-pink-50 dark:bg-pink-900/20' : ''
                                    }`}
                                  >
                                    <PlatformIcon platform={platform} />
                                    <span className="text-xs">
                                      {platform.charAt(0).toUpperCase() + platform.slice(1)}
                                    </span>
                                  </Badge>
                                </div>
                              </div>
                              
                              <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </>
                          );
                        })()}
                      </div>
                      
                      {/* Messages Display */}
                      <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                          {conversations[selectedConversation].map((message, index) => (
                            <div 
                              key={`${message.id}-${index}`} 
                              className={`flex ${message.isFromMe ? 'justify-end' : 'justify-start'}`}
                            >
                              {!message.isFromMe && (
                                <Avatar className="h-8 w-8 mr-2 mt-1 flex-shrink-0">
                                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                    {message.senderName ? message.senderName[0].toUpperCase() : '?'}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                              
                              <div className={`max-w-[70%] ${message.isFromMe ? 'text-right' : 'text-left'}`}>
                                <div className={`inline-block rounded-lg p-3 shadow-sm ${
                                  message.isFromMe 
                                    ? 'bg-primary text-primary-foreground rounded-tr-none' 
                                    : 'bg-muted/40 rounded-tl-none'
                                }`}>
                                  <p className="whitespace-pre-wrap break-words">{message.messageText}</p>
                                </div>
                                <div className="mt-1 text-xs text-muted-foreground px-1">
                                  {formatDate(message.messageTimestamp)}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                      
                      {/* Message Reply Form */}
                      <div className="border-t p-3 bg-muted/5">
                        <form onSubmit={(e) => handleSendReply(e, selectedConversation)} className="flex gap-2">
                          <Input
                            placeholder="Type your reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="flex-grow"
                          />
                          <Button 
                            type="submit" 
                            size="default"
                            disabled={isReplying || !replyText.trim()}
                          >
                            {isReplying ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <SendHorizontal className="h-4 w-4 mr-2" />
                                Send
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center p-4 max-w-md">
                        <div className="p-3 bg-primary/10 rounded-full inline-block mb-4">
                          <MessageCircle className="h-10 w-10 text-primary" />
                        </div>
                        <h3 className="text-xl font-medium mb-2">Select a conversation</h3>
                        <p className="text-muted-foreground mb-4">
                          Choose a conversation from the left sidebar to view your message history and send replies.
                        </p>
                        <Button variant="outline" onClick={fetchAllPlatformMessages} disabled={isFetchingAll} size="sm">
                          {isFetchingAll ? 'Fetching Messages...' : 'Refresh Messages'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}