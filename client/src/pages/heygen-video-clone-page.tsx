import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Video, Play, Download, RefreshCw, CheckCircle, XCircle, Clock, Copy, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

// Form schema
const heygenVideoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  avatarId: z.string().min(1, "Avatar is required"),
  avatarStyle: z.string().default("normal"),
  voiceId: z.string().min(1, "Voice is required"),
  inputText: z.string().min(1, "Text content is required"),
  backgroundType: z.string().default("color"),
  backgroundValue: z.string().default("#008000"),
  width: z.number().default(1280),
  height: z.number().default(720),
});

type HeygenVideoForm = z.infer<typeof heygenVideoSchema>;

interface HeygenVideo {
  id: number;
  userId: number;
  videoId: string;
  title: string;
  description?: string;
  avatarId: string;
  avatarStyle: string;
  voiceId: string;
  inputText: string;
  backgroundType: string;
  backgroundValue: string;
  width: number;
  height: number;
  status: string;
  progress?: number;
  error?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  captionUrl?: string;
  gifUrl?: string;
  duration?: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

// Avatar and talking photo interfaces
interface HeygenAvatarGroup {
  id: string;
  name: string;
  created_at: number;
  num_looks: number;
  preview_image: string;
  group_type: string;
  train_status: string;
  default_voice_id: string;
}

interface HeygenVideoListItem {
  video_id: string;
  status: string;
  created_at: number;
  type: string;
  folder_id: string;
  video_title?: string;
}

interface HeygenVideoStatus {
  callback_id: string | null;
  caption_url: string | null;
  created_at: number;
  duration: number | null;
  error: any | null;
  gif_url: string | null;
  id: string;
  status: string;
  thumbnail_url: string | null;
  video_url: string | null;
  video_url_caption: string | null;
}

const VOICE_OPTIONS = [
  { value: "2d5b0e6cf36f460aa7fc47e3eee4ba54", label: "Professional Female" },
  { value: "bae1a62cb4cc4b4bbc8484bb6c8f7e7b", label: "Friendly Male" },
  { value: "7b2c1c2e8d7c4c6b9a8d1e2f3a4b5c6d", label: "Authoritative Female" },
  { value: "3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b", label: "Calm Male" },
];

const BACKGROUND_OPTIONS = [
  { value: "#008000", label: "Green" },
  { value: "#0066CC", label: "Blue" },
  { value: "#FFFFFF", label: "White" },
  { value: "#000000", label: "Black" },
  { value: "#FF6B6B", label: "Coral" },
  { value: "#4ECDC4", label: "Teal" },
];

// Video Player Component with Click-to-Play
const VideoPlayer = ({ videoId, title }: { videoId: string; title: string }) => {
  const [videoData, setVideoData] = useState<HeygenVideoStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showVideo, setShowVideo] = useState(false);

  const fetchVideoStatus = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/heygen-videos/status/${videoId}`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      setVideoData(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch video');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVideoStatus();
  }, [videoId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32 bg-gray-100 rounded">
        <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
        <span className="ml-2 text-sm">Loading video...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-32 bg-red-50 rounded border border-red-200">
        <AlertCircle className="h-6 w-6 text-red-500" />
        <span className="ml-2 text-sm text-red-600">{error}</span>
      </div>
    );
  }

  if (!videoData || !videoData.video_url) {
    return (
      <div className="flex items-center justify-center h-32 bg-gray-100 rounded">
        <Video className="h-6 w-6 text-gray-400" />
        <span className="ml-2 text-sm text-gray-600">Video not available</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!showVideo ? (
        <div className="relative">
          <div
            className="w-full h-48 bg-gray-900 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-800 transition-colors"
            style={{
              backgroundImage: videoData.thumbnail_url ? `url(${videoData.thumbnail_url})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
            onClick={() => setShowVideo(true)}
          >
            <div className="absolute inset-0 bg-black bg-opacity-40 rounded-lg flex items-center justify-center">
              <Play className="h-12 w-12 text-white" />
            </div>
          </div>
          <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
            {videoData.duration ? `${videoData.duration.toFixed(1)}s` : 'Unknown'}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <video
            controls
            autoPlay
            className="w-full rounded-lg shadow-sm"
            poster={videoData.thumbnail_url || undefined}
          >
            <source src={videoData.video_url} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowVideo(false)}
            className="w-full"
          >
            Hide Video
          </Button>
        </div>
      )}
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          Duration: {videoData.duration ? `${videoData.duration.toFixed(1)}s` : 'Unknown'}
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => window.open(videoData.video_url!, '_blank')}
        >
          <Play className="h-3 w-3 mr-1" />
          Open Video
        </Button>
      </div>
      
      <div className="text-xs text-gray-400">
        📅 Video URL expires in 7 days
      </div>
    </div>
  );
};

export default function HeygenVideoClonePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedVideo, setSelectedVideo] = useState<HeygenVideo | null>(null);

  console.log('[Frontend] HeygenVideoClonePage component mounted');

  // Form setup
  const form = useForm<HeygenVideoForm>({
    resolver: zodResolver(heygenVideoSchema),
    defaultValues: {
      title: "",
      description: "",
      avatarId: "",
      avatarStyle: "normal",
      voiceId: "",
      inputText: "",
      backgroundType: "color",
      backgroundValue: "#008000",
      width: 1280,
      height: 720,
    },
  });

  // Query to get HeyGen avatar groups (custom only)
  const { data: avatarGroupsData, isLoading: avatarGroupsLoading } = useQuery({
    queryKey: ["/api/heygen-avatar-groups"],
    queryFn: async () => {
      const response = await apiRequest("/api/heygen-avatar-groups", { method: "GET" });
      return response.json();
    },
  });



  // Query to get user's videos
  const { data: videosData, isLoading: videosLoading } = useQuery({
    queryKey: ["/api/heygen-videos"],
    queryFn: async () => {
      const response = await apiRequest("/api/heygen-videos", { method: "GET" });
      return response.json();
    },
  });

  // Query to get video stats
  const { data: statsData } = useQuery({
    queryKey: ["/api/heygen-videos/stats"],
    queryFn: async () => {
      const response = await apiRequest("/api/heygen-videos/stats", { method: "GET" });
      return response.json();
    },
  });

  // Query to get HeyGen videos list from API
  const { data: heygenVideosListData, isLoading: heygenVideosListLoading, error: heygenVideosListError } = useQuery({
    queryKey: ["/api/heygen-videos/list"],
    queryFn: async () => {
      console.log('[Frontend] Fetching HeyGen videos list...');
      const response = await fetch("/api/heygen-videos/list", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.log('[Frontend] HeyGen videos list error:', errorData);
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('[Frontend] HeyGen videos list response:', data);
      return data;
    },
  });

  // Mutation to create new video
  const createVideoMutation = useMutation({
    mutationFn: async (data: HeygenVideoForm) => {
      const response = await apiRequest("/api/heygen-videos", {
        method: "POST",
        body: data,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Video Generation Started",
        description: "Your HeyGen video is being created. Check the status in your video list.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/heygen-videos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/heygen-videos/stats"] });
      form.reset();
      setSelectedVideo(data.data);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create video",
        variant: "destructive",
      });
    },
  });

  // Mutation to check video status
  const checkStatusMutation = useMutation({
    mutationFn: async (videoId: number) => {
      const response = await apiRequest(`/api/heygen-videos/${videoId}/status`, {
        method: "POST",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/heygen-videos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/heygen-videos/stats"] });
      toast({
        title: "Status Updated",
        description: "Video status has been refreshed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to check video status",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: HeygenVideoForm) => {
    createVideoMutation.mutate(data);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "processing":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const videos = videosData?.data || [];
  const stats = statsData?.data || {};

  // Debug logging
  console.log('[Frontend] HeyGen videos list data:', heygenVideosListData);
  console.log('[Frontend] HeyGen videos list loading:', heygenVideosListLoading);
  console.log('[Frontend] HeyGen videos list error:', heygenVideosListError);

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">HeyGen Video Clone</h1>
          <p className="text-muted-foreground">
            Create AI-powered avatar videos with realistic voices and backgrounds
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Video className="h-5 w-5 text-purple-500" />
          <span className="text-sm font-medium">
            {stats.totalVideos || 0} videos generated
          </span>
        </div>
      </div>

      {/* Avatar Gallery and Video Creation Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Avatar Gallery */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-purple-500" />
              Available Avatars
            </CardTitle>
            <CardDescription>
              Choose from your custom avatar groups for video generation
            </CardDescription>
          </CardHeader>
          <CardContent>
            {avatarGroupsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                <span className="ml-2">Loading your custom avatar groups...</span>
              </div>
            ) : (
              avatarGroupsData?.data?.avatar_group_list && avatarGroupsData.data.avatar_group_list.length > 0 ? (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Your Custom Avatar Groups</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {avatarGroupsData.data.avatar_group_list.map((group: HeygenAvatarGroup) => (
                      <div
                        key={group.id}
                        className={cn(
                          "relative p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md",
                          form.watch("avatarId") === group.id
                            ? "border-purple-500 bg-purple-50"
                            : "border-gray-200 hover:border-gray-300"
                        )}
                        onClick={() => {
                          form.setValue("avatarId", group.id);
                          form.setValue("avatarStyle", group.name);
                        }}
                      >
                        <div className="aspect-square mb-3 overflow-hidden rounded-lg">
                          <img
                            src={group.preview_image}
                            alt={group.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="text-sm font-medium text-center mb-2">
                          {group.name}
                        </div>
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Badge variant="default" className="text-xs bg-purple-600">
                            {group.num_looks} Look{group.num_looks !== 1 ? 's' : ''}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {group.group_type}
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-500 text-center">
                          Status: {group.train_status || 'Ready'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No custom avatar groups found.</p>
                  <p className="text-sm mt-2">Create custom avatar groups in HeyGen to see them here.</p>
                </div>
              )
            )}
          </CardContent>
        </Card>

        {/* Video Creation Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-purple-500" />
              Create New Video
            </CardTitle>
            <CardDescription>
              Generate an AI avatar video with custom text and voice
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="title">Video Title</Label>
                <Input
                  id="title"
                  placeholder="Enter video title..."
                  {...form.register("title")}
                />
                {form.formState.errors.title && (
                  <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Enter video description..."
                  {...form.register("description")}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="avatarId">Avatar</Label>
                  <Select
                    value={form.watch("avatarId")}
                    onValueChange={(value) => form.setValue("avatarId", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select avatar" />
                    </SelectTrigger>
                    <SelectContent>
                      {avatarGroupsLoading ? (
                        <div className="p-2 text-center text-sm text-gray-500">Loading avatar groups...</div>
                      ) : (
                        avatarGroupsData?.data?.avatar_group_list?.map((group: HeygenAvatarGroup) => (
                          <SelectItem key={group.id} value={group.id}>
                            <div className="flex items-center gap-2">
                              <img 
                                src={group.preview_image} 
                                alt={group.name}
                                className="w-6 h-6 rounded-full object-cover"
                              />
                              <span>{group.name} ({group.num_looks} looks)</span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.avatarId && (
                    <p className="text-sm text-red-500">{form.formState.errors.avatarId.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="voiceId">Voice</Label>
                  <Select
                    value={form.watch("voiceId")}
                    onValueChange={(value) => form.setValue("voiceId", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select voice" />
                    </SelectTrigger>
                    <SelectContent>
                      {VOICE_OPTIONS.map((voice) => (
                        <SelectItem key={voice.value} value={voice.value}>
                          {voice.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.voiceId && (
                    <p className="text-sm text-red-500">{form.formState.errors.voiceId.message}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="inputText">Script Text</Label>
                <Textarea
                  id="inputText"
                  placeholder="Enter the text for your avatar to speak..."
                  className="min-h-[100px]"
                  {...form.register("inputText")}
                />
                {form.formState.errors.inputText && (
                  <p className="text-sm text-red-500">{form.formState.errors.inputText.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="backgroundValue">Background Color</Label>
                <Select
                  value={form.watch("backgroundValue")}
                  onValueChange={(value) => form.setValue("backgroundValue", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select background" />
                  </SelectTrigger>
                  <SelectContent>
                    {BACKGROUND_OPTIONS.map((bg) => (
                      <SelectItem key={bg.value} value={bg.value}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded border"
                            style={{ backgroundColor: bg.value }}
                          />
                          {bg.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="width">Width</Label>
                  <Input
                    id="width"
                    type="number"
                    {...form.register("width", { valueAsNumber: true })}
                  />
                </div>
                <div>
                  <Label htmlFor="height">Height</Label>
                  <Input
                    id="height"
                    type="number"
                    {...form.register("height", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createVideoMutation.isPending}
              >
                {createVideoMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Video...
                  </>
                ) : (
                  <>
                    <Video className="h-4 w-4 mr-2" />
                    Create Video
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Video List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Videos</CardTitle>
            <CardDescription>
              View your generated HeyGen videos from the API
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {heygenVideosListLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
                  <span className="ml-2">Loading your videos...</span>
                </div>
              ) : heygenVideosListData?.data?.videos && heygenVideosListData.data.videos.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-gray-600">
                      Total: {heygenVideosListData.data.total} videos
                    </span>
                    {heygenVideosListData.data.token && (
                      <span className="text-xs text-gray-500">
                        Has more videos...
                      </span>
                    )}
                  </div>
                  
                  {(() => {
                    // Filter videos from the past week
                    const oneWeekAgo = Date.now() / 1000 - (7 * 24 * 60 * 60);
                    const recentVideos = heygenVideosListData.data.videos.filter(
                      (video: HeygenVideoListItem) => video.created_at > oneWeekAgo
                    );
                    
                    if (recentVideos.length === 0) {
                      return (
                        <div className="text-center py-8 text-gray-500">
                          <Video className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                          <p className="text-lg font-medium">No recent videos</p>
                          <p className="text-sm mt-2">
                            Videos from the past 7 days will appear here.
                          </p>
                          <p className="text-xs mt-1 text-gray-400">
                            Video URLs expire after 7 days for security.
                          </p>
                        </div>
                      );
                    }
                    
                    return (
                      <div className="space-y-4">
                        <div className="text-sm text-gray-600">
                          Showing {recentVideos.length} videos from the past 7 days
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {recentVideos.map((video: HeygenVideoListItem) => (
                      <div
                        key={video.video_id}
                        className="border rounded-lg p-4 space-y-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-sm truncate">
                            {video.video_title || `Video ${video.video_id.substring(0, 8)}...`}
                          </h3>
                          <div className="flex items-center gap-2">
                            {video.status === "completed" && <CheckCircle className="h-4 w-4 text-green-500" />}
                            {video.status === "processing" && <Clock className="h-4 w-4 text-blue-500" />}
                            {video.status === "failed" && <AlertCircle className="h-4 w-4 text-red-500" />}
                            <Badge 
                              variant={video.status === "completed" ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {video.status}
                            </Badge>
                          </div>
                        </div>
                        
                        {/* Video Player for completed videos */}
                        {video.status === "completed" ? (
                          <VideoPlayer 
                            videoId={video.video_id} 
                            title={video.video_title || "Untitled Video"} 
                          />
                        ) : (
                          <div className="flex items-center justify-center h-32 bg-gray-100 rounded">
                            {video.status === "processing" && (
                              <>
                                <Clock className="h-6 w-6 text-blue-500" />
                                <span className="ml-2 text-sm text-gray-600">Video is processing...</span>
                              </>
                            )}
                            {video.status === "failed" && (
                              <>
                                <AlertCircle className="h-6 w-6 text-red-500" />
                                <span className="ml-2 text-sm text-gray-600">Video generation failed</span>
                              </>
                            )}
                            {video.status === "pending" && (
                              <>
                                <Clock className="h-6 w-6 text-yellow-500" />
                                <span className="ml-2 text-sm text-gray-600">Video is in queue...</span>
                              </>
                            )}
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-500 space-y-1">
                          <div>Created: {new Date(video.created_at * 1000).toLocaleDateString()}</div>
                          <div>Type: {video.type}</div>
                          <div>Video ID: {video.video_id}</div>
                          {video.folder_id && (
                            <div>Folder: {video.folder_id}</div>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                navigator.clipboard.writeText(video.video_id);
                                toast({
                                  title: "Copied!",
                                  description: "Video ID copied to clipboard",
                                });
                              }}
                            >
                              <Copy className="h-3 w-3 mr-1" />
                              Copy ID
                            </Button>
                          </div>
                        </div>
                      ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Video className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p className="text-lg font-medium">No videos found</p>
                  <p className="text-sm mt-2">Create your first video to see it here!</p>
                  {heygenVideosListError && (
                    <p className="text-xs text-red-500 mt-2">
                      Error loading videos: {heygenVideosListError.message}
                    </p>
                  )}
                  {heygenVideosListData && (
                    <p className="text-xs text-gray-400 mt-2">
                      Debug: {JSON.stringify(heygenVideosListData, null, 2)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}