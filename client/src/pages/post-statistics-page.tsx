import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { SiFacebook, SiInstagram, SiLinkedin, SiTiktok, SiYoutube } from "react-icons/si";
import { X, ExternalLink } from "lucide-react";
import { TikTokAnalyticsCard } from "@/components/tiktok-analytics-card";

export default function PostStatisticsPage() {
  const { toast } = useToast();
  const [postId, setPostId] = useState<string | null>(null);

  useEffect(() => {
    const storedPostId = sessionStorage.getItem('post_statistics_id');
    if (!storedPostId) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No post ID found"
      });
      return;
    }
    setPostId(storedPostId);
  }, [toast]);

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['/api/social/post-analytics', postId],
    queryFn: async () => {
      if (!postId) {
        throw new Error("No post ID available");
      }

      console.log('Getting statistics for post:', {
        ayrshare_id: postId,
      });

      // Store post analytics in unified table
      const response = await apiRequest("POST", `/api/social/post-analytics`, {
        postId: postId
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch post statistics:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        throw new Error("Failed to fetch post statistics");
      }

      const data = await response.json();
      console.log('Received post statistics response:', {
        postId,
        hasData: !!data,
        platforms: Object.keys(data || {}),
        rawResponse: data
      });
      return data;
    },
    enabled: !!postId,
  });

  useEffect(() => {
    if (error) {
      console.error('Query error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch statistics"
      });
    }
  }, [error, toast]);

  if (isLoading || !postId) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Post Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[400px] w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Map analytics from rawResponse for only the relevant platforms
  const facebook = stats?.rawResponse?.facebook;
  const instagram = stats?.rawResponse?.instagram;
  const linkedin = stats?.rawResponse?.linkedin;
  const tiktok = stats?.rawResponse?.tiktok;
  const youtube = stats?.rawResponse?.youtube;
  const twitter = Array.isArray(stats?.rawResponse?.twitter) ? stats.rawResponse.twitter[0] : stats?.rawResponse?.twitter;

  // Helper: get correct LinkedIn analytics fields
  const linkedinAnalytics = linkedin?.analytics || {};
  const linkedinImpressions = linkedinAnalytics.impressionCount ?? linkedinAnalytics.uniqueImpressionsCount ?? 0;
  const linkedinClicks = linkedinAnalytics.clickCount ?? 0;
  const linkedinLikes = linkedinAnalytics.likeCount ?? 0;
  const linkedinShares = linkedinAnalytics.shareCount ?? 0;

  // Helper: get correct Instagram analytics fields
  const ig = instagram?.analytics || {};
  const igReach = ig.reachCount ?? ig.reach ?? 0;
  const igImpressions = ig.impressionsCount ?? ig.impressions ?? 0;
  const igLikes = ig.likeCount ?? ig.likes ?? 0;
  const igComments = ig.commentsCount ?? ig.comments ?? 0;
  const igSaves = ig.savedCount ?? ig.saves ?? 0;
  const igShares = ig.sharesCount ?? ig.shares ?? 0;

  // Helper: get correct Facebook analytics fields
  const fb = facebook?.analytics || {};
  const fbImpressions = fb.impressions ?? fb.impressionsCount ?? 0;
  const fbComments = fb.commentsCount ?? fb.comments ?? 0;
  const fbLikes = fb.likeCount ?? fb.likes ?? 0;
  const fbShares = fb.sharesCount ?? fb.shares ?? 0;
  const fbClicks = fb.clicks ?? 0;

  // Helper: get correct Twitter analytics fields
  const tw = twitter?.analytics || {};
  const twProfileVisits = tw.nonPublicMetrics?.userProfileClicks ?? 0;
  const twImpressions = tw.nonPublicMetrics?.impressionCount ?? tw.organicMetrics?.impressionCount ?? 0;
  const twLikes = tw.publicMetrics?.likeCount ?? tw.organicMetrics?.likeCount ?? 0;
  const twRetweets = tw.publicMetrics?.retweetCount ?? tw.organicMetrics?.retweetCount ?? 0;

  // Helper: get correct TikTok analytics fields
  const tk = tiktok?.analytics || {};
  const tkViews = tk.videoViews ?? tk.views ?? 0;
  const tkLikes = tk.likeCount ?? tk.likes ?? 0;
  const tkComments = tk.commentsCount ?? tk.comments ?? 0;
  const tkShares = tk.shareCount ?? tk.shares ?? 0;
  const tkAvgViewDuration = tk.averageViewDuration ?? tk.avgViewDuration ?? null;

  // Helper: get correct YouTube analytics fields
  const yt = youtube?.analytics || {};
  const ytViews = yt.views ?? 0;
  const ytLikes = yt.likes ?? 0;
  const ytComments = yt.comments ?? 0;
  const ytSubscribersGained = yt.subscribersGained ?? 0;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Post Statistics</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* X/Twitter Stats Card */}
        <Card className="flex flex-col justify-between h-72 shadow-md border-2 border-blue-400">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <X className="w-5 h-5" />
              X Stats
            </CardTitle>
            {twitter?.postUrl && (
              <a href={twitter.postUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:text-blue-700">View Post</a>
            )}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {twitter ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Profile Visits</p>
                  <p className="text-2xl font-bold">{twProfileVisits}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Impressions</p>
                  <p className="text-2xl font-bold">{twImpressions}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Likes</p>
                  <p className="text-2xl font-bold">{twLikes}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Retweets</p>
                  <p className="text-2xl font-bold">{twRetweets}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No X data available</div>
            )}
          </CardContent>
        </Card>

        {/* Facebook Stats Card */}
        <Card className="flex flex-col justify-between h-72 shadow-md border-2 border-blue-600">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <SiFacebook className="w-5 h-5 text-blue-600" />
              Facebook Stats
            </CardTitle>
            {facebook?.postUrl && (
              <a href={facebook.postUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:text-blue-800">View Post</a>
            )}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {facebook ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Comments</p>
                  <p className="text-2xl font-bold">{fbComments}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Impressions</p>
                  <p className="text-2xl font-bold">{fbImpressions}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Likes</p>
                  <p className="text-2xl font-bold">{fbLikes}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Shares</p>
                  <p className="text-2xl font-bold">{fbShares}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Clicks</p>
                  <p className="text-2xl font-bold">{fbClicks}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No Facebook data available</div>
            )}
          </CardContent>
        </Card>

        {/* Instagram Stats Card */}
        <Card className="flex flex-col justify-between h-72 shadow-md border-2 border-pink-400">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <SiInstagram className="w-5 h-5 text-pink-600" />
              Instagram Stats
            </CardTitle>
            {instagram?.postUrl && (
              <a href={instagram.postUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-pink-600 hover:text-pink-800">View Post</a>
            )}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {instagram ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Reach</p>
                  <p className="text-2xl font-bold">{igReach}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Impressions</p>
                  <p className="text-2xl font-bold">{igImpressions}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Likes</p>
                  <p className="text-2xl font-bold">{igLikes}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Comments</p>
                  <p className="text-2xl font-bold">{igComments}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Saves</p>
                  <p className="text-2xl font-bold">{igSaves}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Shares</p>
                  <p className="text-2xl font-bold">{igShares}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No Instagram data available</div>
            )}
          </CardContent>
        </Card>

        {/* TikTok Stats Card */}
        <Card className="flex flex-col justify-between h-72 shadow-md border-2 border-black">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <SiTiktok className="w-5 h-5" />
              TikTok Stats
            </CardTitle>
            {tiktok?.postUrl && (
              <a href={tiktok.postUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-black hover:text-gray-700">View Post</a>
            )}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {tiktok ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Views</p>
                  <p className="text-2xl font-bold">{tkViews}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Likes</p>
                  <p className="text-2xl font-bold">{tkLikes}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Comments</p>
                  <p className="text-2xl font-bold">{tkComments}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Shares</p>
                  <p className="text-2xl font-bold">{tkShares}</p>
                </div>
                {tkAvgViewDuration !== null && (
                  <div className="space-y-2 col-span-2">
                    <p className="text-sm text-muted-foreground">Avg. View Duration (s)</p>
                    <p className="text-2xl font-bold">{tkAvgViewDuration}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No TikTok data available</div>
            )}
          </CardContent>
        </Card>

        {/* LinkedIn Stats Card */}
        <Card className="flex flex-col justify-between h-72 shadow-md border-2 border-blue-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <SiLinkedin className="w-5 h-5 text-blue-700" />
              LinkedIn Stats
            </CardTitle>
            {linkedin?.postUrl && (
              <a href={linkedin.postUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-700 hover:text-blue-900">View Post</a>
            )}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {linkedin ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Impressions</p>
                  <p className="text-2xl font-bold">{linkedinImpressions}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Clicks</p>
                  <p className="text-2xl font-bold">{linkedinClicks}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Likes</p>
                  <p className="text-2xl font-bold">{linkedinLikes}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Shares</p>
                  <p className="text-2xl font-bold">{linkedinShares}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No LinkedIn data available</div>
            )}
          </CardContent>
        </Card>

        {/* YouTube Stats Card */}
        <Card className="flex flex-col justify-between h-72 shadow-md border-2 border-red-600">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <SiYoutube className="w-5 h-5 text-red-600" />
              YouTube Stats
            </CardTitle>
            {youtube?.postUrl && (
              <a href={youtube.postUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-red-600 hover:text-red-800">View Post</a>
            )}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {youtube ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Views</p>
                  <p className="text-2xl font-bold">{ytViews}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Likes</p>
                  <p className="text-2xl font-bold">{ytLikes}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Comments</p>
                  <p className="text-2xl font-bold">{ytComments}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Subscribers Gained</p>
                  <p className="text-2xl font-bold">{ytSubscribersGained}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No YouTube data available</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}