import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Eye, Heart, MessageCircle, Share, Clock, Play } from "lucide-react";
import { useLocation } from "wouter";
import { SubscriptionGuard } from "@/lib/subscription-guard";
import { useState } from "react";

interface TikTokVideo {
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
  tags: string | null;
  category: string;
  shares: number;
  hashtags: string | null;
}

export default function TikTokCompetitorAgentPage() {
  const [, setLocation] = useLocation();

  // Fetch TikTok videos
  const { data: response, isLoading } = useQuery<{success: boolean, data: TikTokVideo[]}>({
    queryKey: ['/api/perplexity-tiktok-competitor-agent'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const videos = response?.data || [];
  const [playingVideo, setPlayingVideo] = useState<number | null>(null);
  const [hoveredVideo, setHoveredVideo] = useState<number | null>(null);

  // Format numbers for display
  const formatNumber = (num: number | null) => {
    if (!num || num === 0) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  // Extract TikTok video ID from URL for embedding
  const getTikTokVideoId = (url: string) => {
    const match = url.match(/\/video\/(\d+)/);
    return match ? match[1] : null;
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <SubscriptionGuard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setLocation('/active-ai-agents')}
              className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to AI Agents</span>
            </button>
          </div>
        </div>

        {/* Page Title */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-purple-600 bg-clip-text text-transparent">
            TikTok Competitor Agent
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            AI-powered TikTok competitor research and viral analysis. Track trending content, engagement metrics, and competitor strategies across the platform.
          </p>
        </div>

        {/* Videos Grid */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
              <p className="text-gray-400 mt-4">Loading TikTok competitor videos...</p>
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400">No TikTok competitor videos found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videos.map((video) => {
                const videoId = getTikTokVideoId(video.videoUrl);
                const isPlaying = playingVideo === video.id;
                const isHovered = hoveredVideo === video.id;

                return (
                  <div 
                    key={video.id} 
                    className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl overflow-hidden hover:border-pink-500/50 transition-all duration-300"
                    onMouseEnter={() => setHoveredVideo(video.id)}
                    onMouseLeave={() => setHoveredVideo(null)}
                  >
                    {/* Video Player Section */}
                    <div className="relative aspect-[9/16] bg-black group">
                      {videoId && (isPlaying || isHovered) ? (
                        <iframe
                          src={`https://www.tiktok.com/embed/v2/${videoId}?lang=en-US&autoplay=${isPlaying ? '1' : '0'}`}
                          className="absolute inset-0 w-full h-full"
                          allow="autoplay; encrypted-media"
                          allowFullScreen
                          frameBorder="0"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-pink-900/50 to-purple-900/50 flex items-center justify-center">
                          <div className="text-center">
                            <div 
                              className="w-16 h-16 bg-pink-600/80 rounded-full flex items-center justify-center mb-3 mx-auto cursor-pointer hover:bg-pink-500/80 transition-colors"
                              onClick={() => setPlayingVideo(playingVideo === video.id ? null : video.id)}
                            >
                              <Play className="w-8 h-8 text-white ml-1" />
                            </div>
                            <p className="text-sm text-gray-300">Click to play</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Duration overlay */}
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-xs flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{video.duration}</span>
                      </div>
                      
                      {/* External link */}
                      <a 
                        href={video.videoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="w-4 h-4 text-white" />
                      </a>
                    </div>
                    
                    {/* Video Info */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
                          {video.title}
                        </h3>
                        <div className="text-sm text-pink-400 font-medium">
                          {video.channelName}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {formatDate(video.uploadDate)}
                        </div>
                      </div>

                      {/* Engagement metrics in compact form */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center space-x-1">
                          <Eye className="w-3 h-3 text-blue-400" />
                          <span className="text-gray-300">{formatNumber(video.views)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Heart className="w-3 h-3 text-red-400" />
                          <span className="text-gray-300">{formatNumber(video.likes)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MessageCircle className="w-3 h-3 text-green-400" />
                          <span className="text-gray-300">{formatNumber(video.comments)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Share className="w-3 h-3 text-purple-400" />
                          <span className="text-gray-300">{formatNumber(video.shares)}</span>
                        </div>
                      </div>

                      {/* Category */}
                      {video.category && (
                        <div>
                          <span className="inline-block bg-pink-500/20 text-pink-400 px-2 py-1 rounded-full text-xs font-medium">
                            {video.category}
                          </span>
                        </div>
                      )}

                      {/* Summary - truncated for compact view */}
                      <p className="text-gray-400 text-xs leading-relaxed line-clamp-3">
                        {video.summary}
                      </p>

                      {/* Engagement rate */}
                      <div className="pt-2 border-t border-gray-800">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">Engagement</span>
                          <span className="text-pink-400 font-medium">
                            {video.views > 0 ? ((video.likes + video.comments + video.shares) / video.views * 100).toFixed(1) : '0.0'}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SubscriptionGuard>
  );
}