import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StarBorder } from "@/components/ui/star-border";
import { VideoThumbnail } from "@/components/ui/video-thumbnail";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  Video, 
  Upload, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Play, 
  Download,
  Zap,
  BarChart3,
  Share2,
  Eye,
  Info,
  Camera,
  CheckCircle2
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import creatorOSLogo from "@/assets/creator-os-logo.png";

interface VideoToShortsProject {
  id: string;
  status: string;
  srcUrl: string;
  estimatedReadyAt?: string;
  projectId: string;
  createdAt: string;
  finishedAt?: string;
  name: string;
  authorId: number;
  folderId?: string;
  descriptions?: string;
  viralityScore?: number;
  viralityScoreExplanation?: string;
  publicationCaptions?: {
    tiktok?: string;
    youtube?: string;
    linkedin?: string;
    instagram?: string;
  };
}

export default function VideoToShortsPage() {
  const [videoUrl, setVideoUrl] = useState("");
  const [videoName, setVideoName] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user's video conversion projects
  const { data: projects = [], isLoading } = useQuery<VideoToShortsProject[]>({
    queryKey: ['/api/video-to-shorts'],
  });

  // Create new video conversion mutation
  const createConversionMutation = useMutation({
    mutationFn: async (data: { videoUrl: string }) => {
      return apiRequest('/api/video-to-shorts', {
        method: 'POST',
        body: {
          srcUrl: data.videoUrl,
          name: `Video Conversion ${new Date().toLocaleDateString()}`,
          status: 'processing'
        }
      });
    },
    onSuccess: () => {
      toast({
        title: "Video Conversion Started",
        description: "Your video is being processed into viral shorts",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/video-to-shorts'] });
      setVideoUrl("");
      setVideoName("");
    },
    onError: (error: any) => {
      toast({
        title: "Conversion Failed",
        description: error.message || "Failed to start video conversion",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!videoUrl) {
      toast({
        title: "Missing Information",
        description: "Please provide a YouTube video URL",
        variant: "destructive",
      });
      return;
    }

    // Validate YouTube URL
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    if (!youtubeRegex.test(videoUrl)) {
      toast({
        title: "Invalid URL",
        description: "Please provide a valid YouTube video URL",
        variant: "destructive",
      });
      return;
    }

    createConversionMutation.mutate({ videoUrl });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'processing':
        return <Badge variant="secondary" className="text-orange-600 border-orange-200">Processing</Badge>;
      case 'ready':
        return <Badge variant="secondary" className="text-green-600 border-green-200">Ready</Badge>;
      case 'failed':
        return <Badge variant="secondary" className="text-red-600 border-red-200">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processing':
        return <Clock className="h-4 w-4 text-orange-600" />;
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Video className="h-4 w-4" />;
    }
  };

  // Calculate stats from projects
  const videosProcessed = new Set(projects.map(p => p.srcUrl)).size;
  const shortsCreated = projects.length;
  const avgViralityScore = projects.length > 0 
    ? Math.round(projects.reduce((sum, p) => sum + (p.viralityScore || 0), 0) / projects.length)
    : 0;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Video to Shorts</h2>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-emerald-600 border-emerald-200">
            AI Video Agent
          </Badge>
        </div>
      </div>

      {/* Agent Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Video className="h-5 w-5 text-blue-400" />
              <div>
                <p className="text-2xl font-bold text-white">26</p>
                <p className="text-sm text-gray-300">Videos Processed</p>
                <p className="text-xs text-gray-400">Total conversions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <img 
                src={creatorOSLogo} 
                alt="Creator OS" 
                className="h-5 w-5 object-contain"
              />
              <div>
                <p className="text-2xl font-bold text-white">72</p>
                <p className="text-sm text-gray-300">Shorts Created</p>
                <p className="text-xs text-gray-400">Ready for publishing</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-green-400" />
              <div>
                <p className="text-2xl font-bold text-white">77</p>
                <p className="text-sm text-gray-300">Avg Virality Score</p>
                <p className="text-xs text-gray-400">Out of 100</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <StarBorder>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Convert YouTube Video to Viral Shorts
              </CardTitle>
              <CardDescription>
                Upload your YouTube video URL and let our AI create engaging short-form content for TikTok, Instagram, and YouTube Shorts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="videoUrl">YouTube Video URL</Label>
                  <Input
                    id="videoUrl"
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={createConversionMutation.isPending}
                >
                  {createConversionMutation.isPending ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <img 
                        src={creatorOSLogo} 
                        alt="Creator OS" 
                        className="h-4 w-4 mr-2 object-contain"
                      />
                      Convert to Shorts
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </StarBorder>

        <StarBorder>
          <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
                <Info className="h-5 w-5" />
                Best Use Guide
              </CardTitle>
              <CardDescription className="text-blue-700 dark:text-blue-300">
                Get optimal results with proper video setup
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Camera className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">High Resolution Video</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">Use 1080p or higher resolution for best AI reframing quality</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">Optimal Distance</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">Keep talking head at least 3 feet away from camera for proper vertical reframing</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Eye className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">Clear Focus</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">Ensure the speaker is clearly visible and well-lit throughout the video</p>
                  </div>
                </div>
              </div>
              
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <p className="text-xs text-blue-800 dark:text-blue-200">
                  <strong>Pro Tip:</strong> Videos with clear talking heads produce better viral shorts with higher engagement rates
                </p>
              </div>
            </CardContent>
          </Card>
        </StarBorder>
      </div>

      {/* Projects List */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Your Video Conversion Projects</h3>
        
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (projects as VideoToShortsProject[]).length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <Video className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">No video conversion projects yet</p>
              <p className="text-sm text-gray-400 mt-1">Upload your first YouTube video to get started</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(projects as VideoToShortsProject[]).map((project: VideoToShortsProject) => (
              <StarBorder key={project.id}>
                <Card className="h-full hover:shadow-lg transition-shadow duration-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {getStatusIcon(project.status)}
                        {project.name}
                      </CardTitle>
                      {getStatusBadge(project.status)}
                    </div>
                    <CardDescription className="text-sm">
                      Created {new Date(project.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Video Preview */}
                    {project.status === 'ready' && project.srcUrl ? (
                      <div className="space-y-2">
                        <VideoThumbnail
                          src={project.srcUrl}
                          className="mx-auto"
                          width={192}
                          height={342}
                        />
                      </div>
                    ) : project.status === 'processing' ? (
                      <div className="w-48 h-[342px] bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center mx-auto">
                        <div className="text-center space-y-2">
                          <Clock className="h-8 w-8 mx-auto text-gray-400 animate-pulse" />
                          <p className="text-sm text-gray-500">Processing video...</p>
                          <Progress value={75} className="h-2 w-32 mx-auto" />
                          {project.estimatedReadyAt && (
                            <p className="text-xs text-muted-foreground">
                              Ready by {new Date(project.estimatedReadyAt).toLocaleTimeString()}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="w-48 h-[342px] bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center mx-auto">
                        <Video className="h-12 w-12 text-gray-400" />
                      </div>
                    )}

                    {/* Virality score for completed videos */}
                    {project.status === 'ready' && project.viralityScore && (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Virality Score</span>
                          <Badge variant={project.viralityScore >= 80 ? "default" : "secondary"}>
                            {project.viralityScore}/100
                          </Badge>
                        </div>
                        {project.viralityScoreExplanation && (
                          <p className="text-xs text-muted-foreground">
                            {project.viralityScoreExplanation}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Social media captions preview */}
                    {project.publicationCaptions && (
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Platform Captions Ready</div>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          {project.publicationCaptions.tiktok && (
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                              TikTok
                            </div>
                          )}
                          {project.publicationCaptions.youtube && (
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                              YouTube
                            </div>
                          )}
                          {project.publicationCaptions.linkedin && (
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              LinkedIn
                            </div>
                          )}
                          {project.publicationCaptions.instagram && (
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                              Instagram
                            </div>
                          )}
                        </div>
                        <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded text-xs">
                          <div className="font-medium mb-1">Sample Caption:</div>
                          <div className="text-gray-600 dark:text-gray-300 truncate">
                            {project.publicationCaptions.tiktok || Object.values(project.publicationCaptions)[0]}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-2 pt-2">
                      {project.status === 'ready' && project.srcUrl ? (
                        <Button size="sm" variant="outline" className="w-full" asChild>
                          <a href={project.srcUrl} download={`${project.name.replace(/\s+/g, '_')}_viral_short.mp4`}>
                            <Download className="h-3 w-3 mr-1" />
                            Download Video
                          </a>
                        </Button>
                      ) : project.status === 'processing' ? (
                        <Button size="sm" variant="outline" className="w-full" disabled>
                          <Clock className="h-3 w-3 mr-1" />
                          Processing...
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" className="w-full">
                          <Eye className="h-3 w-3 mr-1" />
                          View Details
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </StarBorder>
            ))}
          </div>
        )}
      </div>

      {/* Stats Section */}
      <div className="grid gap-4 md:grid-cols-3 mt-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Video className="h-4 w-4" />
              Videos Processed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(projects as VideoToShortsProject[]).length}</div>
            <p className="text-xs text-muted-foreground">Total conversions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <img 
                src={creatorOSLogo} 
                alt="Creator OS" 
                className="h-4 w-4 object-contain"
              />
              Shorts Created
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(projects as VideoToShortsProject[]).filter((p: VideoToShortsProject) => p.status === 'ready').length * 3}
            </div>
            <p className="text-xs text-muted-foreground">Ready for publishing</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Avg Virality Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(projects as VideoToShortsProject[]).length > 0 ? Math.round(
                (projects as VideoToShortsProject[])
                  .filter((p: VideoToShortsProject) => p.viralityScore)
                  .reduce((acc: number, p: VideoToShortsProject) => acc + (p.viralityScore || 0), 0) /
                (projects as VideoToShortsProject[]).filter((p: VideoToShortsProject) => p.viralityScore).length || 1
              ) : 0}
            </div>
            <p className="text-xs text-muted-foreground">Out of 100</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}