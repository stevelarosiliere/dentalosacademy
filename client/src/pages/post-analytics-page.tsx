import { useState, useEffect } from 'react';
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, ExternalLink, MessageCircle, Eye, Heart, Share2, Play, Image, TrendingUp, BarChart3, Users, Activity, RefreshCw, MessageSquare } from "lucide-react";
import { format, parseISO } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { SiLinkedin, SiYoutube, SiTiktok, SiFacebook, SiInstagram } from "react-icons/si";
import { FaTwitter } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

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

interface PostAnalytics {
  postId: string;
  platforms: {
    platform: string;
    platformPostId: string;
    postUrl: string;
    metrics: {
      views: number;
      likes: number;
      comments: number;
      shares: number;
      impressions: number;
      reach: number;
      engagementRate: number;
    };
    lastUpdated: string;
    status: string;
  }[];
}

const PlatformIcon = ({ platform }: { platform: string }) => {
  switch (platform.toLowerCase()) {
    case 'linkedin':
      return <SiLinkedin className="h-4 w-4 text-[#0A66C2]" />;
    case 'twitter':
      return <FaTwitter className="h-4 w-4 text-[#1DA1F2]" />;
    case 'youtube':
      return <SiYoutube className="h-4 w-4 text-[#FF0000]" />;
    case 'tiktok':
      return <SiTiktok className="h-4 w-4 text-[#000000]" />;
    case 'facebook':
      return <SiFacebook className="h-4 w-4 text-[#1877F2]" />;
    case 'instagram':
      return <SiInstagram className="h-4 w-4 text-[#E4405F]" />;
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

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'success':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'failed':
    case 'error':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

const isVideoFile = (url: string) => {
  return url.match(/\.(mp4|webm|ogg|avi|mov|wmv|flv|mkv)$/i);
};

const isImageFile = (url: string) => {
  return url.match(/\.(jpg|jpeg|png|gif|bmp|svg|webp)$/i);
};

const MediaPreview = ({ url }: { url: string }) => {
  if (isVideoFile(url)) {
    return (
      <div className="relative group">
        <video
          src={url}
          className="w-full h-48 object-cover rounded-lg"
          controls={false}
          muted
          preload="metadata"
        />
        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
          <Play className="h-8 w-8 text-white" />
        </div>
      </div>
    );
  } else if (isImageFile(url)) {
    return (
      <img
        src={url}
        alt="Post media"
        className="w-full h-48 object-cover rounded-lg"
      />
    );
  }
  return (
    <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
      <Image className="h-8 w-8 text-gray-400" />
    </div>
  );
};

const PostAnalyticsCard = ({ post }: { post: any }) => {
  const { toast } = useToast();
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  
  // Use analytics data from the post (already fetched by the API)
  const analytics = post.analytics || [];
  
  const handleViewPost = (platform: string) => {
    const url = post.urls?.[platform];
    if (url) {
      window.open(url, '_blank');
    } else {
      toast({
        title: "URL not available",
        description: `No URL available for ${platform}`,
        variant: "destructive",
      });
    }
  };

  const handleGetAnalytics = async () => {
    if (post.status !== 'success') {
      toast({
        title: "Analytics not available",
        description: "Analytics are only available for successfully posted content",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingAnalytics(true);
    try {
      toast({
        title: "Fetching Analytics...",
        description: "Getting performance data from Ayrshare API",
      });

      const response = await apiRequest(`/api/post-analytics/fetch/${post.id}`, {
        method: 'POST',
        body: { platforms: post.platforms }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch analytics');
      }

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Analytics Updated",
          description: `Performance data fetched for ${data.updatedPlatforms} platforms`,
        });
        
        // Refresh the page data to show updated analytics
        window.location.reload();
      } else {
        // Handle case where analytics data is not available yet
        if (data.postFound) {
          toast({
            title: "Analytics Not Available Yet",
            description: data.message || "Analytics data hasn't been provided by the social platforms yet. Please try again later.",
            variant: "default",
          });
        } else {
          throw new Error(data.error || 'Unknown error occurred');
        }
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to fetch analytics',
        variant: "destructive",
      });
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const handleGetComments = async () => {
    if (post.status !== 'success') {
      toast({
        title: "Comments not available",
        description: "Comments are only available for successfully posted content",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingComments(true);
    try {
      toast({
        title: "Fetching Comments...",
        description: "Getting comments from Ayrshare API",
      });

      const response = await apiRequest(`/api/post-comments/fetch/${post.id}`, {
        method: 'POST',
        body: { platforms: post.platforms }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch comments');
      }

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Comments Retrieved",
          description: `Comments fetched for ${data.updatedPlatforms || 0} platforms`,
        });
        
        // Log the comments data for now (could be displayed in a modal later)
        console.log('Comments data:', data);
      } else {
        // Handle case where comments data is not available yet
        if (data.postFound) {
          toast({
            title: "Comments Not Available Yet",
            description: data.message || "Comments data hasn't been provided by the social platforms yet. Please try again later.",
            variant: "default",
          });
        } else {
          throw new Error(data.error || 'Unknown error occurred');
        }
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to fetch comments',
        variant: "destructive",
      });
    } finally {
      setIsLoadingComments(false);
    }
  };

  const getTotalEngagement = () => {
    if (!analytics || analytics.length === 0) return 0;
    return analytics.reduce((total: number, analyticsItem: any) => 
      total + (analyticsItem.likes || 0) + (analyticsItem.comments || 0) + (analyticsItem.shares || 0), 0
    );
  };

  const getTotalViews = () => {
    if (!analytics || analytics.length === 0) return 0;
    return analytics.reduce((total: number, analyticsItem: any) => total + (analyticsItem.views || 0), 0);
  };

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-200 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <Badge className={getStatusColor(post.status)}>
            {post.status}
          </Badge>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <Clock className="h-4 w-4 mr-1" />
            {formatUTCDate(post.scheduleDate)}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {post.platforms.map((platform) => (
            <div key={platform} className="flex items-center gap-1">
              <PlatformIcon platform={platform} />
              <span className="text-sm text-gray-600 dark:text-gray-300 capitalize">
                {platform}
              </span>
            </div>
          ))}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col">
        {/* Media Preview */}
        {post.mediaUrls && post.mediaUrls.length > 0 && (
          <div className="mb-4">
            <MediaPreview url={post.mediaUrls[0]} />
            {post.mediaUrls.length > 1 && (
              <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                +{post.mediaUrls.length - 1} more media files
              </div>
            )}
          </div>
        )}
        
        {/* Post Content */}
        <div className="flex-1 mb-4">
          <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed line-clamp-4">
            {post.post || "No content available"}
          </p>
        </div>

        {/* Analytics Overview */}
        {analytics && analytics.length > 0 && (
          <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Performance Overview
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-blue-500" />
                <span className="text-gray-600 dark:text-gray-300">Views:</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {formatNumber(getTotalViews())}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-green-500" />
                <span className="text-gray-600 dark:text-gray-300">Engagement:</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {formatNumber(getTotalEngagement())}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Platform-specific Analytics */}
        {analytics && analytics.length > 0 && (
          <div className="mb-4 space-y-3">
            {analytics.map((analyticsItem: any) => (
              <div key={analyticsItem.platform} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <PlatformIcon platform={analyticsItem.platform} />
                    <span className="font-medium text-gray-900 dark:text-gray-100 capitalize">
                      {analyticsItem.platform}
                    </span>
                  </div>
                  {analyticsItem.postUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(analyticsItem.postUrl, '_blank')}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Eye className="h-3 w-3 text-blue-500" />
                    <span className="text-gray-600 dark:text-gray-300">
                      {formatNumber(analyticsItem.views || 0)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="h-3 w-3 text-red-500" />
                    <span className="text-gray-600 dark:text-gray-300">
                      {formatNumber(analyticsItem.likes || 0)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="h-3 w-3 text-purple-500" />
                    <span className="text-gray-600 dark:text-gray-300">
                      {formatNumber(analyticsItem.comments || 0)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Actions */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              onClick={handleGetAnalytics}
              disabled={isLoadingAnalytics || post.status !== 'success'}
            >
              {isLoadingAnalytics ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <TrendingUp className="h-4 w-4" />
              )}
              {analytics && analytics.length > 0 ? 'Refresh Analytics' : 'Get Analytics'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              onClick={handleGetComments}
              disabled={isLoadingComments || post.status !== 'success'}
            >
              {isLoadingComments ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <MessageSquare className="h-4 w-4" />
              )}
              Get Comments
            </Button>
          </div>
          
          {post.errors && post.errors.length > 0 && (
            <div className="text-xs text-red-600 dark:text-red-400">
              {post.errors.length} platform error{post.errors.length > 1 ? 's' : ''}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default function PostAnalyticsPage() {
  const { toast } = useToast();
  const [postsToLoad, setPostsToLoad] = useState(20);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const { data: posts = [], isLoading, error, refetch } = useQuery({
    queryKey: ['/api/social/post-history', postsToLoad, refreshCounter],
    queryFn: async () => {
      const response = await apiRequest('/api/social/post-history', { method: "GET" });
      if (!response.ok) {
        throw new Error("Failed to fetch post history");
      }
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Filter to only show successful posts for analytics
  const allPosts = posts || [];
  const successfulPosts = allPosts.filter((post: any) => post.status === 'success');
  const totalPosts = allPosts.length;
  const totalWithAnalytics = 0; // Will be updated when analytics are fetched

  const handleLoadMore = () => {
    setPostsToLoad(prev => prev + 20);
  };

  const handleRefresh = () => {
    setRefreshCounter(prev => prev + 1);
    refetch();
    toast({
      title: "Refreshing",
      description: "Fetching latest post analytics data",
    });
  };

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center text-red-600 dark:text-red-400">
          <p>Error loading posts: {error instanceof Error ? error.message : 'Unknown error'}</p>
          <Button onClick={() => refetch()} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              Post Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Track performance and engagement across all your social media posts
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Posts
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {totalPosts}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Successful Posts
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {successfulPosts.length}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Analytics Available
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {totalWithAnalytics}
                </p>
              </div>
              <Activity className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Posts Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="h-96">
              <CardContent className="p-6">
                <Skeleton className="w-full h-48 mb-4" />
                <Skeleton className="w-3/4 h-4 mb-2" />
                <Skeleton className="w-1/2 h-4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : successfulPosts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 dark:text-gray-600 mb-4">
            <BarChart3 className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            No analytics available
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Successfully posted content will appear here with analytics data
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {successfulPosts.slice(0, postsToLoad).map((post: any) => (
              <PostAnalyticsCard key={post.ayrsharePostId || post.id} post={post} />
            ))}
          </div>

          {/* Load More Button */}
          {successfulPosts.length > postsToLoad && (
            <div className="mt-8 text-center">
              <Button
                onClick={handleLoadMore}
                variant="outline"
                size="lg"
                className="flex items-center gap-2"
              >
                <Users className="h-4 w-4" />
                Load More Posts
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}