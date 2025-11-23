import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Video, AlertCircle, Download } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

interface VideoGeneration {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REJECTED' | 'CANCELED';
  sourceVideoUrl: string;
  outputVideoUrl: string | null;
  text: string;
  createdAt: string;
  updatedAt: string;
  userId: number;
}

export default function MyVideosPage() {
  // Fetch videos from our database
  const { data: videos, isLoading, error } = useQuery<VideoGeneration[]>({
    queryKey: ["/api/videos"],
    queryFn: async () => {
      const response = await fetch("/api/videos");
      if (!response.ok) {
        throw new Error("Failed to fetch videos");
      }
      return response.json();
    }
  });

  const handleDownload = async (video: VideoGeneration) => {
    if (!video.outputVideoUrl) return;

    try {
      const response = await fetch(video.outputVideoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `video-${video.id}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading video:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[200px] text-destructive">
        <AlertCircle className="h-6 w-6 mr-2" />
        <span>Failed to load videos</span>
      </div>
    );
  }

  const completedVideos = videos?.filter(video => video.status === 'COMPLETED') || [];

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">My Videos</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {completedVideos.length > 0 ? (
          completedVideos.map((video) => (
            <Card key={video.id} className="overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-lg truncate">Generated Video</span>
                  <span className="text-sm px-2 py-1 rounded-full bg-green-100 text-green-800">
                    {video.status}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {video.outputVideoUrl && (
                    <div className="aspect-video relative rounded-lg overflow-hidden bg-black group">
                      <video
                        src={video.outputVideoUrl}
                        controls
                        className="w-full h-full object-contain"
                      />
                      {/* Download button overlay */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="icon"
                          variant="secondary"
                          onClick={() => handleDownload(video)}
                          className="bg-black/50 hover:bg-black/75"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Video className="h-4 w-4" />
                    <span>Created {format(new Date(video.createdAt), 'PPp')}</span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {video.text || 'No description available'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No completed videos yet. Try creating one!
          </div>
        )}
      </div>
    </div>
  );
}