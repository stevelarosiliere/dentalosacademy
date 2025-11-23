import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SmallTotalStatsCardProps {
  totalFollowers: number;
  totalViews: number;
  totalLikes: number;
  totalPosts: number;
  className?: string;
}

export function SmallTotalStatsCard({
  totalFollowers,
  totalViews,
  totalLikes,
  totalPosts,
  className
}: SmallTotalStatsCardProps) {
  return (
    <Card className={cn("p-4", className)}>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Followers</p>
          <p className="text-lg font-bold">{totalFollowers.toLocaleString()}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Views</p>
          <p className="text-lg font-bold">{totalViews.toLocaleString()}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Likes</p>
          <p className="text-lg font-bold">{totalLikes.toLocaleString()}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Posts</p>
          <p className="text-lg font-bold">{totalPosts.toLocaleString()}</p>
        </div>
      </div>
    </Card>
  );
}