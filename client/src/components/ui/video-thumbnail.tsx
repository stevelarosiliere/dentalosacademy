import { useState, useRef } from "react";
import { Play } from "lucide-react";

interface VideoThumbnailProps {
  src: string;
  className?: string;
  width?: number;
  height?: number;
  onPlay?: () => void;
}

export function VideoThumbnail({ 
  src, 
  className = "", 
  width = 192, 
  height = 342,
  onPlay 
}: VideoThumbnailProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showThumbnail, setShowThumbnail] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handlePlayClick = () => {
    setIsPlaying(true);
    setShowThumbnail(false);
    onPlay?.();
  };

  const handleVideoLoad = () => {
    // Set video to first frame when loaded
    if (videoRef.current) {
      videoRef.current.currentTime = 0.5;
    }
  };

  if (isPlaying) {
    return (
      <video 
        ref={videoRef}
        className={`object-cover rounded-lg ${className}`}
        width={width}
        height={height}
        controls
        autoPlay
        preload="metadata"
        onLoadedData={handleVideoLoad}
      >
        <source src={src} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    );
  }

  return (
    <div className="relative group cursor-pointer" onClick={handlePlayClick}>
      {/* Video element for thumbnail (paused at first frame) */}
      <video
        ref={videoRef}
        className={`object-cover rounded-lg ${className}`}
        width={width}
        height={height}
        preload="metadata"
        muted
        onLoadedData={handleVideoLoad}
        style={{ width, height }}
      >
        <source src={src} type="video/mp4" />
      </video>
      
      {/* Play button overlay */}
      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="bg-white/90 rounded-full p-3">
          <Play className="h-6 w-6 text-gray-900 fill-current" />
        </div>
      </div>
    </div>
  );
}