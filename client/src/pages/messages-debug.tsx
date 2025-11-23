import * as React from "react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient"; 
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Simple debug component to show Twitter messages
export default function MessagesDebugPage() {
  const [rawResponse, setRawResponse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Direct query to the database endpoint
  const twitterQuery = useQuery({
    queryKey: ["/api/social/db/twitter"],
    queryFn: () => apiRequest("GET", "/api/social/db/twitter")
  });
  
  // Extract the messages data
  const messages = React.useMemo(() => {
    if (!twitterQuery.data) return [];
    
    if (twitterQuery.data && typeof twitterQuery.data === 'object' && 'messages' in twitterQuery.data && Array.isArray((twitterQuery.data as any).messages)) {
      console.log(`Found ${(twitterQuery.data as any).messages.length} messages`);
      return (twitterQuery.data as any).messages;
    }
    
    return [];
  }, [twitterQuery.data]);

  // Function to fetch messages directly from the API
  const fetchTwitterMessages = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/social/twitter?status=active");
      const text = await response.text();
      
      try {
        const data = JSON.parse(text);
        setRawResponse(data);
        toast({
          title: "Messages fetched",
          description: "Raw response data has been updated"
        });
      } catch (e) {
        setRawResponse({ error: "Failed to parse JSON", rawText: text.substring(0, 500) });
        toast({
          title: "Error parsing response",
          description: "See the raw response for details",
          variant: "destructive"
        });
      }
    } catch (error) {
      setRawResponse({ error: String(error) });
      toast({
        title: "Error fetching messages",
        description: String(error),
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-2">Twitter Messages Debug Page</h1>
      <p className="text-muted-foreground mb-6">
        Simplified interface to debug message loading issues.
      </p>
      
      <div className="flex gap-4 mb-6">
        <Button 
          variant="default" 
          onClick={() => twitterQuery.refetch()}
          disabled={twitterQuery.isFetching}
        >
          {twitterQuery.isFetching ? "Loading from DB..." : "Refresh DB Messages"}
        </Button>
        <Button 
          variant="outline" 
          onClick={fetchTwitterMessages}
          disabled={isLoading}
        >
          {isLoading ? "Loading from API..." : "Fetch from Twitter API"}
        </Button>
      </div>
      
      <Tabs defaultValue="db" className="w-full">
        <TabsList>
          <TabsTrigger value="db">Database Messages</TabsTrigger>
          <TabsTrigger value="api">API Response</TabsTrigger>
          <TabsTrigger value="display">Message Display</TabsTrigger>
        </TabsList>
        
        <TabsContent value="db" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Database Query Result</CardTitle>
            </CardHeader>
            <CardContent>
              {twitterQuery.isLoading ? (
                <p>Loading messages from database...</p>
              ) : twitterQuery.isError ? (
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md">
                  <h3 className="text-red-600 dark:text-red-400 font-bold">Error</h3>
                  <p>{String(twitterQuery.error)}</p>
                </div>
              ) : (
                <div>
                  <div className="bg-muted p-3 rounded-md mb-4">
                    <p className="font-mono text-sm mb-1">Query key: ["/api/social/db/twitter"]</p>
                    <p className="font-mono text-sm mb-1">Data status: {twitterQuery.data ? "Data present" : "No data"}</p>
                    <p className="font-mono text-sm mb-1">Message count: {messages.length}</p>
                  </div>
                  
                  <pre className="bg-gray-50 dark:bg-gray-900 p-4 rounded-md overflow-auto max-h-[400px] text-xs">
                    {JSON.stringify(twitterQuery.data, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="api" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Raw API Response</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p>Fetching data from API...</p>
              ) : !rawResponse ? (
                <p>Click "Fetch from Twitter API" to load the raw API response.</p>
              ) : (
                <pre className="bg-gray-50 dark:bg-gray-900 p-4 rounded-md overflow-auto max-h-[400px] text-xs">
                  {JSON.stringify(rawResponse, null, 2)}
                </pre>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="display" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Message Display ({messages.length} messages)</CardTitle>
            </CardHeader>
            <CardContent>
              {twitterQuery.isLoading ? (
                <p>Loading messages...</p>
              ) : messages.length === 0 ? (
                <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-md">
                  <h3 className="text-amber-600 dark:text-amber-400 font-bold">No Messages Found</h3>
                  <p>There are no messages to display. Try refreshing the data.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message: any) => (
                    <div key={message.id} className="border rounded-lg p-4">
                      <div className="flex items-start gap-3 mb-2">
                        <Avatar>
                          <AvatarImage src={message.senderImage || ""} />
                          <AvatarFallback>{message.senderName?.charAt(0) || "U"}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-bold">{message.senderName || "Unknown User"}</h3>
                          <p className="text-sm text-muted-foreground">
                            {message.platform} | {new Date(message.messageTimestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2">{message.messageText}</p>
                      
                      <div className="mt-4 pt-4 border-t">
                        <h4 className="text-sm font-bold mb-2">Message Details</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <p><span className="font-bold">ID:</span> {message.id}</p>
                          <p><span className="font-bold">Conversation ID:</span> {message.conversationId}</p>
                          <p><span className="font-bold">Message ID:</span> {message.messageId}</p>
                          <p><span className="font-bold">From Me:</span> {message.isFromMe ? "Yes" : "No"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}