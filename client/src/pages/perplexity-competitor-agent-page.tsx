import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Brain, Clock, Calendar, Tag, User, ExternalLink, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PerplexityYouTubeVideo {
  id: number;
  title: string;
  videoUrl: string;
  uploadDate: string;
  summary: string;
  channelName: string;
  views: number;
  likes: number;
  comments: number;
  duration: string;
  tags: string[];
  category: string;
}

interface PerplexityTikTokVideo {
  id: number;
  title: string;
  videoUrl: string;
  uploadDate: string;
  summary: string;
  channelName: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  duration: string;
  tags: string[];
  hashtags: string[];
  category: string;
}

interface PerplexityTwitterVideo {
  id: number;
  videoid: string;
  description: string;
  videocreateTime: string;
  videowebplayurl: string;
  playcount: number;
  collectcount: number;
  sharecount: number;
  commentcount: number;
  authorid: string;
  authoruniqueid: string;
  authornickname: string;
  hashtags: string;
  createdAt: string;
}

interface PerplexityStats {
  totalVideosAnalyzed: number;
  avgViews: number;
  totalChannels: number;
  totalCategories: number;
  topPerformingVideo: number;
  topVideoTitle: string;
}

export default function PerplexityCompetitorAgentPage() {
  const [activeTab, setActiveTab] = useState("youtube");
  const [playingYouTubeVideo, setPlayingYouTubeVideo] = useState<number | null>(null);
  const [hoveredYouTubeVideo, setHoveredYouTubeVideo] = useState<number | null>(null);
  const [playingTikTokVideo, setPlayingTikTokVideo] = useState<number | null>(null);
  const [hoveredTikTokVideo, setHoveredTikTokVideo] = useState<number | null>(null);
  const [playingTwitterVideo, setPlayingTwitterVideo] = useState<number | null>(null);
  const [hoveredTwitterVideo, setHoveredTwitterVideo] = useState<number | null>(null);

  // Fetch Perplexity YouTube competitor data
  const { data: youtubeData, isLoading: youtubeLoading } = useQuery<{data: PerplexityYouTubeVideo[]}>({
    queryKey: ['/api/perplexity-youtube-competitor-agent'],
    refetchInterval: 30000
  });

  // Fetch YouTube stats
  const { data: youtubeStats, isLoading: youtubeStatsLoading } = useQuery<PerplexityStats>({
    queryKey: ['/api/perplexity-youtube-competitor-agent/stats'],
    refetchInterval: 30000
  });

  // Fetch Perplexity TikTok competitor data
  const { data: tiktokData, isLoading: tiktokLoading } = useQuery<{data: PerplexityTikTokVideo[]}>({
    queryKey: ['/api/perplexity-tiktok-competitor-agent'],
    refetchInterval: 30000
  });

  // Fetch TikTok stats
  const { data: tiktokStats, isLoading: tiktokStatsLoading } = useQuery<PerplexityStats>({
    queryKey: ['/api/perplexity-tiktok-competitor-agent/stats'],
    refetchInterval: 30000
  });

  // Fetch Perplexity Twitter competitor data
  const { data: twitterData, isLoading: twitterLoading } = useQuery<{data: PerplexityTwitterVideo[]}>({
    queryKey: ['/api/perplexity-twitter-competitor-agent'],
    refetchInterval: 30000
  });

  // Fetch Twitter stats
  const { data: twitterStats, isLoading: twitterStatsLoading } = useQuery<PerplexityStats>({
    queryKey: ['/api/perplexity-twitter-competitor-agent/stats'],
    refetchInterval: 30000
  });

  // Get combined stats based on active tab
  const stats = activeTab === 'tiktok' ? tiktokStats : activeTab === 'twitter' ? twitterStats : youtubeStats;
  const statsLoading = activeTab === 'tiktok' ? tiktokStatsLoading : activeTab === 'twitter' ? twitterStatsLoading : youtubeStatsLoading;

  const formatNumber = (num: number | null) => {
    if (!num || num === 0) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDuration = (duration: string) => {
    // Convert duration from seconds to MM:SS or HH:MM:SS format
    const seconds = parseInt(duration);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getYouTubeVideoId = (url: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  };

  const getYouTubeThumbnail = (url: string) => {
    if (!url) return '/placeholder-video.jpg';
    const videoId = getYouTubeVideoId(url);
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : '/placeholder-video.jpg';
  };

  const getTwitterVideoThumbnail = (url: string) => {
    // For Twitter videos, use a placeholder since we can't extract thumbnails easily
    return '/placeholder-video.jpg';
  };

  const getTikTokVideoId = (url: string) => {
    const match = url.match(/\/video\/(\d+)/);
    return match ? match[1] : null;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Brain className="h-8 w-8 text-blue-500" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Perplexity Competitor Agent</h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          AI-powered YouTube, TikTok, and Twitter competitor research and trending content analysis
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600 dark:text-gray-400">Videos Analyzed</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {statsLoading ? (
                <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              ) : (
                stats?.totalVideosAnalyzed || 0
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600 dark:text-gray-400">Channels</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {statsLoading ? (
                <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              ) : (
                stats?.totalChannels || 0
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600 dark:text-gray-400">Categories</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {statsLoading ? (
                <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              ) : (
                stats?.totalCategories || 0
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="youtube" className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            YouTube
          </TabsTrigger>
          <TabsTrigger value="tiktok" className="flex items-center gap-2">
            <div className="w-4 h-4 bg-black rounded-full"></div>
            TikTok
          </TabsTrigger>
          <TabsTrigger value="twitter" className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            Twitter
          </TabsTrigger>
        </TabsList>

        <TabsContent value="youtube" className="space-y-4">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">YouTube Videos</h3>
            
            {youtubeLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-video bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : youtubeData?.data && youtubeData.data.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {youtubeData.data.map((video) => (
                  <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div 
                      className="aspect-video relative cursor-pointer"
                      onMouseEnter={() => setHoveredYouTubeVideo(video.id)}
                      onMouseLeave={() => setHoveredYouTubeVideo(null)}
                      onClick={() => setPlayingYouTubeVideo(playingYouTubeVideo === video.id ? null : video.id)}
                    >
                      {playingYouTubeVideo === video.id ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${getYouTubeVideoId(video.videoUrl)}?autoplay=1`}
                          title={video.title}
                          className="w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <>
                          <img
                            src={getYouTubeThumbnail(video.videoUrl)}
                            alt={video.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder-video.jpg';
                            }}
                          />
                          {(hoveredYouTubeVideo === video.id || playingYouTubeVideo === video.id) && (
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                              <div className="bg-red-600 text-white rounded-full p-3 transform hover:scale-110 transition-transform">
                                <Play className="h-8 w-8 ml-1" fill="white" />
                              </div>
                            </div>
                          )}
                          <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                            {formatDuration(video.duration)}
                          </div>
                        </>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-sm line-clamp-2 text-gray-900 dark:text-white">
                          {video.title}
                        </h4>
                        <a
                          href={video.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:text-blue-700 ml-2 flex-shrink-0"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <User className="h-4 w-4" />
                        <span>{video.channelName}</span>
                      </div>



                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(video.uploadDate)}</span>
                      </div>

                      <div className="mb-3">
                        <Badge variant="secondary" className="text-xs">
                          {video.category}
                        </Badge>
                      </div>

                      {video.tags && video.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {video.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              <Tag className="h-3 w-3 mr-1" />
                              {tag}
                            </Badge>
                          ))}
                          {video.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{video.tags.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}

                      {video.summary && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {video.summary}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">No YouTube videos found</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="tiktok" className="space-y-4">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">TikTok Videos</h3>
            
            {tiktokLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-[9/16] bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : tiktokData?.data && tiktokData.data.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {tiktokData.data.map((video) => (
                  <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div 
                      className="relative aspect-[9/16] bg-gray-100 dark:bg-gray-800 cursor-pointer"
                      onMouseEnter={() => setHoveredTikTokVideo(video.id)}
                      onMouseLeave={() => setHoveredTikTokVideo(null)}
                      onClick={() => setPlayingTikTokVideo(playingTikTokVideo === video.id ? null : video.id)}
                    >
                      {playingTikTokVideo === video.id ? (
                        <div className="w-full h-full">
                          <iframe
                            src={`https://www.tiktok.com/embed/v2/${getTikTokVideoId(video.videoUrl)}`}
                            className="w-full h-full"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <>
                          {/* TikTok video preview with thumbnail */}
                          <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors">
                            <div className="text-center">
                              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mb-2 mx-auto">
                                <div className="w-8 h-8 bg-white rounded-full"></div>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400">TikTok Video</p>
                            </div>
                          </div>
                          
                          {/* Play button overlay */}
                          {(hoveredTikTokVideo === video.id || playingTikTokVideo === video.id) && (
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                              <div className="bg-white text-black rounded-full p-3 transform hover:scale-110 transition-transform">
                                <Play className="h-8 w-8 ml-1" fill="black" />
                              </div>
                            </div>
                          )}
                          
                          {/* Video overlay info */}
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                            <div className="flex items-center gap-2 text-white text-sm">
                              <Clock className="w-4 h-4" />
                              <span>{video.duration}</span>
                            </div>
                          </div>
                          
                          {/* External link */}
                          <a 
                            href={video.videoUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-4 h-4 text-white" />
                          </a>
                        </>
                      )}
                    </div>
                    
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <h4 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
                          {video.title}
                        </h4>
                        
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <User className="w-4 h-4" />
                          <span>{video.channelName}</span>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {video.summary}
                        </p>
                        

                        
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {video.category}
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(video.uploadDate)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
                  <div className="w-8 h-8 bg-white rounded-full"></div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No TikTok Videos</h3>
                <p className="text-gray-500 dark:text-gray-400">No competitor TikTok content available yet</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="twitter" className="space-y-4">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Twitter Videos</h3>
            
            {twitterLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-video bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : twitterData?.data && twitterData.data.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {twitterData.data.map((video) => (
                  <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div 
                      className="aspect-video relative cursor-pointer"
                      onMouseEnter={() => setHoveredTwitterVideo(video.id)}
                      onMouseLeave={() => setHoveredTwitterVideo(null)}
                      onClick={() => setPlayingTwitterVideo(playingTwitterVideo === video.id ? null : video.id)}
                    >
                      {playingTwitterVideo === video.id ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${getYouTubeVideoId(video.videoUrl)}?autoplay=1`}
                          title={video.title}
                          className="w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <>
                          <img
                            src={getYouTubeThumbnail(video.videoUrl)}
                            alt={video.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder-video.jpg';
                            }}
                          />
                          {(hoveredTwitterVideo === video.id || playingTwitterVideo === video.id) && (
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                              <div className="bg-blue-600 text-white rounded-full p-3 transform hover:scale-110 transition-transform">
                                <Play className="h-8 w-8 ml-1" fill="white" />
                              </div>
                            </div>
                          )}
                          <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                            {formatDuration(video.duration)}
                          </div>
                        </>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-sm line-clamp-2 text-gray-900 dark:text-white">
                          {video.title}
                        </h4>
                        <a
                          href={video.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex-shrink-0 ml-2"
                          title="Open in Twitter"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <User className="w-4 h-4" />
                          <span>{video.channelName}</span>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {video.summary}
                        </p>
                        
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {video.category}
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(video.uploadDate)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <div className="w-8 h-8 bg-white rounded-full"></div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Twitter Videos</h3>
                <p className="text-gray-500 dark:text-gray-400">No competitor Twitter content available yet</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}