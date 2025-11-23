import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarBorder } from "@/components/ui/star-border";
import { cn } from "@/lib/utils";
import { SiTiktok, SiInstagram, SiYoutube, SiLinkedin, SiX, SiFacebook } from "react-icons/si";
import { CheckCircle } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface TotalSocialStatsProps {
  totalFollowers: number;
  totalViews: number;
  totalLikes: number;
  totalPosts: number;
  socialAccounts?: any[];
  analytics?: any;
  className?: string;
}

const platformIcons = {
  tiktok: { icon: SiTiktok, color: "text-pink-500" },
  instagram: { icon: SiInstagram, color: "text-purple-500" },
  youtube: { icon: SiYoutube, color: "text-red-500" },
  linkedin: { icon: SiLinkedin, color: "text-blue-500" },
  twitter: { icon: SiX, color: "text-sky-500" },
  facebook: { icon: SiFacebook, color: "text-blue-600" },
};

export function TotalSocialStatsCard({
  totalFollowers,
  totalViews,
  totalLikes,
  totalPosts,
  socialAccounts = [],
  analytics = {},
  className
}: TotalSocialStatsProps) {
  return (
    <Card className={cn("h-full w-full", className)}>
      <div className="h-full p-4 flex flex-col gap-3">
        {/* Total Stats Section */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-2 place-items-start content-start">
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

        {/* Individual Platform Stats */}
        <div className="flex-1 grid grid-cols-2 gap-2">
          {socialAccounts.slice(0, 6).map((account) => {
            const platformData = platformIcons[account.platform as keyof typeof platformIcons];
            const IconComponent = platformData?.icon;
            const platformAnalytics = analytics[account.platform];
            
            return (
              <div key={account.platform} className="bg-muted/30 rounded-lg p-2 flex flex-col gap-1">
                <div className="flex items-center gap-1">
                  <div className="relative">
                    <Avatar className="w-4 h-4">
                      {account.userImage ? (
                        <AvatarImage src={account.userImage} alt={account.displayName} />
                      ) : (
                        <AvatarFallback className="bg-white">
                          {IconComponent && <IconComponent className="w-2 h-2" />}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <CheckCircle className="w-2 h-2 text-blue-500 absolute -top-0.5 -right-0.5" />
                  </div>
                  {IconComponent && <IconComponent className={cn("w-3 h-3", platformData.color)} />}
                </div>
                <div className="text-xs">
                  <p className="font-medium truncate">{account.displayName}</p>
                  <p className="text-muted-foreground">
                    {platformAnalytics?.followerCount?.toLocaleString() || '0'} followers
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
