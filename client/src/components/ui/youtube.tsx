import { cn } from "@/lib/utils";

interface YouTubeProps {
  videoId: string;
  className?: string;
}

export function YouTube({ videoId, className }: YouTubeProps) {
  return (
    <div className={cn("relative w-full pt-[56.25%]", className)}>
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        className="absolute top-0 left-0 w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
