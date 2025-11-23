import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, ExternalLink, Calendar, User, Hash, TrendingUp, MessageSquare, Share2, Heart, Eye } from 'lucide-react';
import { useLocation } from 'wouter';

interface TwitterCompetitorPost {
  id: number;
  videoid: string;
  description: string;
  createtime: number;
  authorid: string;
  authoruniqueid: string;
  authornickname: string;
  authoravatarlarger?: string;
  playcount: number;
  diggcount: number;
  commentcount: number;
  sharecount: number;
  videoduration: number;
  videowidth?: number;
  videoheight?: number;
  videoratio?: string;
  videocover?: string;
  videoplayaddr?: string;
  videodownloadaddr?: string;
  musicid?: string;
  musictitle?: string;
  musicauthor?: string;
  musicplayurl?: string;
  hashtags?: any[];
  mentions?: any[];
  effectstickers?: any[];
  itemcommentstatus?: string;
  privateitem?: boolean;
  forfriend?: boolean;
  officalitem?: boolean;
  shareenabled?: boolean;
  duetenabled?: boolean;
  stitchenabled?: boolean;
  videourl?: string;
  createdat: string;
  updatedat?: string;
}

interface TwitterCompetitorStats {
  totalVideosAnalyzed: number;
  avgViews: number;
  totalChannels: number;
  totalCategories: number;
  topPerformingVideo: number;
  topVideoTitle: string;
}

export default function TwitterCompetitorAgentPage() {
  const [, setLocation] = useLocation();
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch Twitter competitor posts
  const { data: posts, isLoading: postsLoading } = useQuery<TwitterCompetitorPost[]>({
    queryKey: ['/api/perplexity-twitter-competitor-agent', refreshKey],
    refetchInterval: 30000,
  });

  // Fetch Twitter competitor stats
  const { data: stats, isLoading: statsLoading } = useQuery<TwitterCompetitorStats>({
    queryKey: ['/api/perplexity-twitter-competitor-agent/stats', refreshKey],
    refetchInterval: 30000,
  });

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num: number | null | undefined): string => {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getEngagementRate = (likes: number, retweets: number, replies: number, views: number): number => {
    if (!views) return 0;
    return ((likes + retweets + replies) / views) * 100;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/active-ai-agents')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to AI Agents</span>
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Twitter Competitor Agent</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                AI-powered Twitter competitor analysis and trending post tracking
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex space-x-2">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                <MessageSquare className="h-3 w-3 mr-1" />
                Twitter
              </Badge>
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                <TrendingUp className="h-3 w-3 mr-1" />
                Trending
              </Badge>
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                <Hash className="h-3 w-3 mr-1" />
                Analysis
              </Badge>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Posts Analyzed</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? (
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"></div>
                ) : (
                  stats?.totalVideosAnalyzed || 0
                )}
              </div>
              <p className="text-xs text-muted-foreground">Twitter research posts</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Engagement</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? (
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"></div>
                ) : (
                  formatNumber(stats?.totalChannels || 0)
                )}
              </div>
              <p className="text-xs text-muted-foreground">Total interactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? (
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"></div>
                ) : (
                  formatNumber(stats?.avgViews || 0)
                )}
              </div>
              <p className="text-xs text-muted-foreground">Per post views</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Post</CardTitle>
              <Share2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? (
                  <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"></div>
                ) : (
                  formatNumber(stats?.topPerformingVideo || 0)
                )}
              </div>
              <p className="text-xs text-muted-foreground">Engagement score</p>
            </CardContent>
          </Card>
        </div>

        {/* Posts Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Twitter Research Posts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {postsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                      </div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="space-y-4">
                {posts.map((post) => (
                  <div key={post.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {post.authornickname}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            @{post.authoruniqueid}
                          </span>
                          <span className="text-gray-400 dark:text-gray-500">·</span>
                          <span className="text-gray-500 dark:text-gray-400 text-sm">
                            {formatDate(post.createdat)}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Video ID: {post.videoid}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-3">
                          {post.description}
                        </p>
                        {post.videocover && (
                          <div className="mb-3">
                            <img 
                              src={post.videocover} 
                              alt="Video thumbnail" 
                              className="w-full max-w-md h-48 object-cover rounded-lg"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                      </div>
                      <div className="ml-4 flex flex-col items-end space-y-2">
                        {post.videourl && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(post.videourl, '_blank')}
                            className="flex items-center space-x-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>View</span>
                          </Button>
                        )}
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {getEngagementRate(post.diggcount, post.sharecount, post.commentcount, post.playcount).toFixed(1)}% 
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            engagement
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Engagement Metrics */}
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                          <Heart className="h-4 w-4" />
                          <span className="text-sm">{formatNumber(post.diggcount)}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                          <Share2 className="h-4 w-4" />
                          <span className="text-sm">{formatNumber(post.sharecount)}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                          <MessageSquare className="h-4 w-4" />
                          <span className="text-sm">{formatNumber(post.commentcount)}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                          <Eye className="h-4 w-4" />
                          <span className="text-sm">{formatNumber(post.playcount)}</span>
                        </div>
                      </div>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {post.hashtags && post.hashtags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {post.hashtags && post.hashtags.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{post.hashtags.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="font-medium mb-2">No Twitter research posts found</h3>
                <p className="text-sm">
                  Twitter competitor analysis posts will appear here when the agent runs.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}