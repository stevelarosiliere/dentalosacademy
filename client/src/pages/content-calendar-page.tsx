import { useState } from 'react';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, ExternalLink, Trash2, ChevronDown } from "lucide-react";
import { format, parseISO } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { SiLinkedin, SiYoutube, SiTiktok, SiFacebook, SiInstagram, SiAirplayaudio } from "react-icons/si";
import { FaTwitter } from "react-icons/fa";
import { FullScreenCalendar } from "@/components/ui/fullscreen-calendar";
import { ProFeatureCard } from "@/components/ui/pro-feature-card";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LoadingOverlay } from "@/components/ui/loading-overlay";

interface Post {
  id: string;
  post: string;
  platforms: string[];
  scheduleDate?: string;
  status: string;
  mediaUrls?: string[];
  errors?: any[];
  urls?: { [key: string]: string };
}

const PlatformIcon = ({ platform }: { platform: string }) => {
  switch (platform.toLowerCase()) {
    case 'linkedin':
      return <SiLinkedin className="h-3 w-3 text-[#0A66C2]" />;
    case 'twitter':
      return <FaTwitter className="h-3 w-3 text-[#1DA1F2]" />;
    case 'youtube':
      return <SiYoutube className="h-3 w-3 text-[#FF0000]" />;
    case 'tiktok':
      return <SiTiktok className="h-3 w-3 text-[#000000]" />;
    case 'facebook':
      return <SiFacebook className="h-3 w-3 text-[#1877F2]" />;
    case 'instagram':
      return <SiInstagram className="h-3 w-3 text-[#E4405F]" />;
    default:
      return null;
  }
};

const formatUTCDate = (isoString: string | undefined) => {
  if (!isoString) return "No schedule date";
  try {
    const date = parseISO(isoString);
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;

    const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    const day = date.getUTCDate();
    const year = date.getUTCFullYear();

    return `${month} ${day}, ${year}, ${hour12}:${minutes} ${ampm} UTC`;
  } catch (e) {
    console.error("Error formatting date:", e);
    return "Invalid date";
  }
};

export default function ContentCalendarPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [displayCount, setDisplayCount] = useState(10);
  const [isUploading, setIsUploading] = useState(false); // Added state for loading

  // Get current UTC time
  const now = new Date();
  const utcNow = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    now.getUTCHours(),
    now.getUTCMinutes(),
    now.getUTCSeconds()
  ));

  const handleDeletePost = async (postId: string) => {
    try {
      // Optimistically remove the post from UI first
      queryClient.setQueryData(["/api/social/post-history"], (oldData: Post[] | undefined) => {
        if (!oldData) return [];
        return oldData.filter(post => post.id !== postId);
      });

      const response = await apiRequest(`/api/social/posts/${postId}`, { method: "DELETE" });
      const data = await response.json();

      // Special handling for Instagram and TikTok manual deletion requirement
      if (response.status === 400 && data.error === "Manual deletion required") {
        toast({
          title: "Manual Deletion Required",
          description: data.details,
          variant: "warning",
        });
        return;
      }

      // Handle 404 case - post already deleted from platform
      if (response.status === 404) {
        toast({
          title: "Post Removed",
          description: "The post was already deleted from the platform",
        });
        return;
      }

      // Handle our special case where the server returns success but with a warning
      // about the post possibly being already deleted
      if (response.ok && data.warning && data.warning.includes("already been deleted")) {
        toast({
          title: "Success",
          description: "Post removed from feed. It may have already been deleted on the platform.",
        });
        return;
      }
      
      // Handle other errors but keep the post removed from UI
      if (!response.ok) {
        toast({
          title: "Note",
          description: "Post removed from feed. " + (data.error || "Could not delete from platform"),
        });
        return;
      }

      // Success case
      toast({
        title: "Success",
        description: "Post deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Note",
        description: error instanceof Error ?
          "Post removed from feed. " + error.message :
          "Post removed from feed. Could not delete from platform",
      });
    }
  };

  // B2B app - All users have enterprise access
  const subscription = { planType: "enterprise" };
  const isPremium = true;

  if (!isPremium) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Core or Pro Feature</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 gap-4">
              <SiAirplayaudio className="h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium text-center">
                Content calendar features are available on Core and Pro plans
              </p>
              <p className="text-sm text-muted-foreground text-center max-w-md">
                Upgrade to our Core or Pro plan to access our advanced content calendar features.
              </p>
              <Button onClick={() => window.location.href = "/home#pricing"}>
                Upgrade Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { data: posts = [], isLoading, isError } = useQuery<Post[]>({
    queryKey: ["/api/social/post-history"],
    queryFn: async () => {
      const response = await apiRequest("/api/social/post-history", { method: "GET" });
      if (!response.ok) {
        throw new Error("Failed to fetch post history");
      }
      return response.json();
    },
    staleTime: 30000, // Cache for 30 seconds
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
  });

  // Sort posts by schedule date
  const sortedPosts = posts?.sort((a, b) => {
    if (!a.scheduleDate && !b.scheduleDate) return 0;
    if (!a.scheduleDate) return 1;
    if (!b.scheduleDate) return -1;
    return new Date(b.scheduleDate).getTime() - new Date(a.scheduleDate).getTime();
  });

  // Get the posts to display based on current displayCount
  const displayedPosts = sortedPosts?.slice(0, displayCount);
  const hasMorePosts = sortedPosts && sortedPosts.length > displayCount;

  // Transform posts into calendar data
  const calendarData = posts?.reduce((acc: { day: Date; events: any[] }[], post) => {
    if (!post.scheduleDate) return acc;

    try {
      // Create a UTC date directly from the ISO string
      const utcDate = parseISO(post.scheduleDate);

      // Create a UTC date key for the day, maintaining UTC
      const utcDateKey = new Date(Date.UTC(
        utcDate.getUTCFullYear(),
        utcDate.getUTCMonth(),
        utcDate.getUTCDate(),
        0, 0, 0 // Set to start of UTC day
      ));

      const existingDayIndex = acc.findIndex(item =>
        item.day.toISOString().split('T')[0] === utcDateKey.toISOString().split('T')[0]
      );

      const event = {
        id: Math.random(),
        name: post.post,
        time: `${utcDate.getUTCHours() % 12 || 12}:${String(utcDate.getUTCMinutes()).padStart(2, '0')} ${utcDate.getUTCHours() >= 12 ? 'PM' : 'AM'} UTC`,
        datetime: post.scheduleDate,
        platforms: post.platforms,
        status: post.status,
        ayrshare_id: post.id
      };

      if (existingDayIndex > -1) {
        acc[existingDayIndex].events.push(event);
      } else {
        acc.push({
          day: utcDateKey,
          events: [event]
        });
      }

      return acc;
    } catch (error) {
      console.error("Error processing date:", error);
      return acc;
    }
  }, []) || [];

  return (
    <div className="flex flex-col gap-3 p-2">
      <LoadingOverlay isLoading={isUploading} /> {/* Added LoadingOverlay */}
      <Card className="bg-background dark:bg-zinc-950">
        <CardContent className="p-0">
          <FullScreenCalendar data={calendarData} currentUtcTime={utcNow} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-4">
          <CardTitle>All Posted Content (Showing {displayedPosts?.length} of {posts?.length} posts)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading ? (
              // Show loading skeletons while data loads
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="p-4">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                          <Skeleton className="h-3 w-1/3" />
                        </div>
                        <Skeleton className="h-6 w-16" />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          <Skeleton className="h-6 w-20" />
                          <Skeleton className="h-6 w-20" />
                        </div>
                        <Skeleton className="h-8 w-8" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : isError ? (
              // Show error state when data fails to load
              <div className="text-center py-8 space-y-4">
                <div className="text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No Post History Available</h3>
                  <p className="text-sm">Your post history will appear here once you start scheduling content.</p>
                </div>
              </div>
            ) : displayedPosts?.length ? (
              <>
                {displayedPosts.map((post) => (
                  <Card key={post.id} className="p-4 hover:bg-muted/50 transition-colors">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <p className="font-medium">{post.post}</p>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Clock className="mr-1 h-4 w-4" />
                            <span>Scheduled for: {formatUTCDate(post.scheduleDate)}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ID: {post.id}
                          </div>
                          {post.status === 'success' && post.urls && (
                            <div className="text-sm pt-1">
                              {Object.entries(post.urls).map(([platform, url]) => (
                                <a
                                  key={platform}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary hover:underline inline-flex items-center gap-1 hover:text-primary/80 block mb-1"
                                >
                                  <PlatformIcon platform={platform} />
                                  <span>View on {platform}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                        <span
                          className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                            post.status === "scheduled" || post.status === "pending"
                              ? "bg-amber-100 text-amber-800"
                              : post.status === "success"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                        >
                          {post.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          {post.platforms.map((platform) => (
                            <div
                              key={platform}
                              className="flex items-center gap-1 rounded-full bg-background px-2.5 py-0.5 text-xs font-medium border"
                            >
                              <PlatformIcon platform={platform} />
                              <span className="capitalize">{platform}</span>
                            </div>
                          ))}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                          onClick={() => handleDeletePost(post.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {post.mediaUrls && post.mediaUrls.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-2">
                          {post.mediaUrls.map((url, index) => {
                            // Check if it's an image URL
                            if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
                              return (
                                <div key={index} className="relative aspect-[9/16] rounded-md overflow-hidden">
                                  <img
                                    src={url}
                                    alt=""
                                    className="w-full h-full object-cover rounded-md"
                                  />
                                </div>
                              );
                            }
                            // Check if it's a video URL
                            else if (url.match(/\.(mp4|mov|webm)$/i)) {
                              return (
                                <div key={index} className="relative rounded-md overflow-hidden w-full">
                                  <video
                                    src={url}
                                    controls
                                    className="w-full rounded-md"
                                    controlsList="nodownload"
                                    playsInline
                                  >
                                    Your browser does not support the video tag.
                                  </video>
                                </div>
                              );
                            }
                            // Don't render anything for unsupported file types
                            return null;
                          })}
                        </div>
                      )}

                      {post.errors && post.errors.length > 0 && (
                        <div className="text-sm text-red-500 mt-2">
                          {post.errors.map((error, index) => (
                            <p key={index}>
                              {error.platform}: {error.message}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
                {hasMorePosts && (
                  <div className="flex justify-center pt-4">
                    <Button
                      variant="outline"
                      className="w-full max-w-sm"
                      onClick={() => setDisplayCount(prev => prev + 10)}
                    >
                      <ChevronDown className="mr-2 h-4 w-4" />
                      Load More ({sortedPosts.length - displayCount} remaining)
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No posts found
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}