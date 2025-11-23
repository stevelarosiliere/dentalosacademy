import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Play, Heart, MessageCircle, Share2, Calendar, ExternalLink } from "lucide-react";

interface TikTokCompetitorData {
  id: number;
  videoId: string;
  desc: string;
  createTime: number;
  authorId: string;
  authorUniqueId: string;
  authorNickname: string;
  authorAvatarLarger: string;
  playCount: number;
  diggCount: number;
  commentCount: number;
  shareCount: number;
  videoDuration: number;
  videoWidth: number;
  videoHeight: number;
  videoRatio: string;
  videoCover: string;
  videoPlayAddr: string;
  videoDownloadAddr: string;
  musicId: string;
  musicTitle: string;
  musicAuthorName: string;
  musicPlayUrl: string;
  hashtags: any[];
}

interface YouTubeCompetitorData {
  id: number;
  videoId: string;
  title: string;
  thumbnail: string;
  duration: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: string;
  channelTitle: string;
  channelId: string;
  description: string;
}

interface TwitterCompetitorData {
  id: number;
  tweetId: string;
  text: string;
  authorUsername: string;
  authorName: string;
  retweetCount: number;
  likeCount: number;
  replyCount: number;
  createdAt: string;
  mediaUrls: string[];
  hashtags: string[];
}

export default function BusinessCompetitorAgentPage() {
  const [activeTab, setActiveTab] = useState("tiktok");

  // Fetch TikTok competitor data
  const { data: tiktokData, isLoading: tiktokLoading } = useQuery<{data: TikTokCompetitorData[]}>({
    queryKey: ['/api/business-competitor-agent'],
    refetchInterval: 30000
  });

  // Mock data for YouTube and Twitter (to be implemented)
  const youtubeData: YouTubeCompetitorData[] = [
    {
      id: 1,
      videoId: "dQw4w9WgXcQ",
      title: "Top Business Growth Strategies for 2024",
      thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
      duration: "12:34",
      viewCount: 1250000,
      likeCount: 45000,
      commentCount: 1200,
      publishedAt: "2024-01-15T10:30:00Z",
      channelTitle: "Business Insights Pro",
      channelId: "UCxxxxxxxxxxxxxxx",
      description: "Learn the latest business growth strategies..."
    }
  ];

  const twitterData: TwitterCompetitorData[] = [
    {
      id: 1,
      tweetId: "1234567890123456789",
      text: "Just launched our new AI-powered business analytics tool! 🚀 #BusinessInnovation #AI #Tech",
      authorUsername: "techstartup",
      authorName: "TechStartup Inc",
      retweetCount: 124,
      likeCount: 456,
      replyCount: 23,
      createdAt: "2024-01-20T14:30:00Z",
      mediaUrls: [],
      hashtags: ["BusinessInnovation", "AI", "Tech"]
    }
  ];

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatDate = (timestamp: number | string) => {
    const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : new Date(timestamp);
    return date.toLocaleDateString();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <TrendingUp className="h-8 w-8 text-green-500" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Business Competitor Agent</h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          Track and analyze competitor content across TikTok, YouTube, and Twitter platforms
        </p>
      </div>

      {/* Platform Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="tiktok" className="flex items-center gap-2">
            <span>📱</span> TikTok
          </TabsTrigger>
          <TabsTrigger value="youtube" className="flex items-center gap-2">
            <span>🎥</span> YouTube
          </TabsTrigger>
          <TabsTrigger value="twitter" className="flex items-center gap-2">
            <span>🐦</span> Twitter
          </TabsTrigger>
        </TabsList>

        {/* TikTok Content */}
        <TabsContent value="tiktok" className="space-y-4">
          <div className="grid gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">TikTok Competitor Videos</h2>
              <Badge variant="secondary">
                {tiktokData?.data?.length || 0} Videos Tracked
              </Badge>
            </div>
            
            {tiktokLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {tiktokData?.data?.map((video) => (
                  <Card key={video.id} className="hover:shadow-lg transition-shadow">
                    <div className="relative">
                      {video.videoCover ? (
                        <img 
                          src={video.videoCover} 
                          alt={video.desc}
                          className="w-full h-96 object-cover rounded-t-lg bg-gray-200"
                          style={{ aspectRatio: '9/16' }}
                        />
                      ) : (
                        <div className="w-full h-96 bg-gray-200 rounded-t-lg flex items-center justify-center" style={{ aspectRatio: '9/16' }}>
                          <Play className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <video 
                        src={video.videoPlayAddr} 
                        poster={video.videoCover}
                        controls
                        preload="metadata"
                        playsInline
                        muted
                        className="w-full h-96 object-cover rounded-t-lg bg-black absolute top-0 left-0 opacity-0 hover:opacity-100 transition-opacity"
                        style={{ aspectRatio: '9/16' }}
                        onError={(e) => {
                          console.error('Video playback error:', e);
                          e.currentTarget.style.display = 'none';
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = '1';
                        }}
                        onMouseLeave={(e) => {
                          if (e.currentTarget.paused) {
                            e.currentTarget.style.opacity = '0';
                          }
                        }}
                        onPlay={(e) => {
                          e.currentTarget.style.opacity = '1';
                        }}
                        onPause={(e) => {
                          e.currentTarget.style.opacity = '0';
                        }}
                      />
                      <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs pointer-events-none">
                        {Math.floor(video.videoDuration / 60)}:{(video.videoDuration % 60).toString().padStart(2, '0')}
                      </div>
                      <div className="absolute top-2 left-2 bg-black/80 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                        <Play className="h-3 w-3" />
                        Click to play
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-sm mb-2 line-clamp-2">{video.desc}</h3>
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
                        <span>@{video.authorUniqueId || 'unknown'}</span>
                        <span>{formatDate(video.createTime)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-1">
                          <Play className="h-3 w-3" />
                          {formatNumber(video.playCount)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          {formatNumber(video.diggCount)}
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" />
                          {formatNumber(video.commentCount)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Share2 className="h-3 w-3" />
                          {formatNumber(video.shareCount)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* YouTube Content */}
        <TabsContent value="youtube" className="space-y-4">
          <div className="grid gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">YouTube Competitor Videos</h2>
              <Badge variant="secondary">
                {youtubeData.length} Videos Tracked
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {youtubeData.map((video) => (
                <Card key={video.id} className="hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img 
                      src={video.thumbnail} 
                      alt={video.title}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                      {video.duration}
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm mb-2 line-clamp-2">{video.title}</h3>
                    <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
                      <span>{video.channelTitle}</span>
                      <span>{formatDate(video.publishedAt)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <Play className="h-3 w-3" />
                        {formatNumber(video.viewCount)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Heart className="h-3 w-3" />
                        {formatNumber(video.likeCount)}
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="h-3 w-3" />
                        {formatNumber(video.commentCount)}
                      </div>
                      <div className="flex items-center gap-1">
                        <ExternalLink className="h-3 w-3" />
                        <span>View</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="text-center py-8 text-gray-500">
              <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>YouTube competitor tracking coming soon...</p>
              <p className="text-sm">We'll track top performing videos from your competitors</p>
            </div>
          </div>
        </TabsContent>

        {/* Twitter Content */}
        <TabsContent value="twitter" className="space-y-4">
          <div className="grid gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Twitter Competitor Posts</h2>
              <Badge variant="secondary">
                {twitterData.length} Posts Tracked
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {twitterData.map((tweet) => (
                <Card key={tweet.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-sm">{tweet.authorName}</h3>
                        <p className="text-xs text-gray-600 dark:text-gray-400">@{tweet.authorUsername}</p>
                      </div>
                      <span className="text-xs text-gray-500">{formatDate(tweet.createdAt)}</span>
                    </div>
                    
                    <p className="text-sm mb-3 line-clamp-3">{tweet.text}</p>
                    
                    {tweet.hashtags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {tweet.hashtags.map((hashtag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            #{hashtag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <Heart className="h-3 w-3" />
                        {formatNumber(tweet.likeCount)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Share2 className="h-3 w-3" />
                        {formatNumber(tweet.retweetCount)}
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="h-3 w-3" />
                        {formatNumber(tweet.replyCount)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="text-center py-8 text-gray-500">
              <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Twitter competitor tracking coming soon...</p>
              <p className="text-sm">We'll track viral tweets and trending content from competitors</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}