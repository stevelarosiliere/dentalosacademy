import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SiTiktok, SiInstagram, SiYoutube, SiLinkedin, SiX, SiFacebook } from "react-icons/si";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { YouTubeAnalyticsCard } from "@/components/youtube-analytics-card";
import { ProFeatureCard } from "@/components/ui/pro-feature-card";
import { useQuery } from "@tanstack/react-query";

// Platform icons mapping
const platformIcons: Record<string, React.ComponentType<any>> = {
  tiktok: SiTiktok,
  instagram: SiInstagram,
  youtube: SiYoutube,
  linkedin: SiLinkedin,
  twitter: SiX,
  facebook: SiFacebook,
};

interface ConnectedPlatform {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  lastUpdated?: string;
  status: 'active' | 'inactive';
}

export default function SocialAnalyticsPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  // B2B app - All users have enterprise access
  const subscription = { planType: "enterprise" };
  const isPremium = true;

  if (!isPremium) {
    return (
      <ProFeatureCard
        title="Social Analytics Dashboard"
        description="Get detailed analytics and insights for all your social media platforms. Track engagement, growth, and performance metrics. Available for Pro and Enterprise users."
      />
    );
  }

  // Query to fetch connected social accounts
  const { data: connectedPlatforms } = useQuery<ConnectedPlatform[]>({
    queryKey: ["/api/social/account-details"],
    enabled: !!user
  });

  return (
    <div className="space-y-6 bg-background">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Social Analytics</h1>
        <p className="text-muted-foreground">
          Your social media performance overview
        </p>
      </div>

      {/* Connected Social Accounts Section */}
      <Card className="dark:bg-zinc-900 dark:border-zinc-800">
        <CardHeader className="dark:border-zinc-800">
          <CardTitle className="text-xl dark:text-white">Connected Social Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          {connectedPlatforms && connectedPlatforms.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {connectedPlatforms.map((account) => {
                const IconComponent = platformIcons[account.platform.toLowerCase()];
                return (
                  <Card
                    key={account.platform}
                    className="dark:bg-zinc-900 dark:border-zinc-800"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        {account.userImage ? (
                          <img
                            src={account.userImage}
                            alt={`${account.displayName}'s profile`}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : IconComponent && (
                          <div className="flex-shrink-0">
                            <IconComponent className={cn(
                              "w-8 h-8",
                              account.platform === 'twitter' && "text-sky-500",
                              account.platform === 'youtube' && "text-red-500",
                              account.platform === 'tiktok' && "text-pink-500",
                              account.platform === 'facebook' && "text-blue-600",
                              account.platform === 'linkedin' && "text-blue-500",
                              "dark:text-white"
                            )} />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium dark:text-white truncate">
                            {account.displayName}
                          </p>
                          {account.username && (
                            <p className="text-xs text-muted-foreground dark:text-zinc-400">
                              @{account.username}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground dark:text-zinc-400 capitalize">
                            {account.platform}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 dark:text-white">
              <p className="text-muted-foreground dark:text-zinc-400 mb-4">No social accounts connected</p>
              <button onClick={() => navigate("/ayrshare")}
                className="dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700">
                Connect Social Accounts
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <YouTubeAnalyticsCard />
      </div>
    </div>
  );
}