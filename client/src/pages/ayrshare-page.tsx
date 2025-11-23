import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SiAirplayaudio, SiTiktok, SiInstagram, SiYoutube, SiX, SiFacebook, SiLinkedin, SiReddit, SiSnapchat } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Users, Info, CheckCircle2, History } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState, useEffect } from "react";
import { format } from 'date-fns';
import { ProFeatureCard } from "@/components/ui/pro-feature-card";
import { useAuth } from "@/hooks/use-auth";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

type FacebookAnalytics = {
  followerCount: number;
  pageImpressions: number;
  fanCount: number;
};

type AnalyticsData = {
  analytics: any;
  currentStats: {
    followerCount: number | null;
    viewCount: number | null;
    engagementRate: number | null;
    audienceData: any | null;
    // Facebook specific metrics
    pageImpressions?: number;
    fanCount?: number;
  };
  lastUpdated: string;
  status?: string;
  error?: string | null;
};

type ConnectedPlatform = {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  lastUpdated?: string;
  analytics?: AnalyticsData;
};

export default function AyrsharePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [detailsChecked, setDetailsChecked] = useState(false);
  const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatform[]>([]);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  // B2B app - All users have enterprise access
  const subscription = { planType: "enterprise" };
  const isPremium = true;

  if (!isPremium) {
    return (
      <ProFeatureCard
        title="Social Media Integration"
        description="Connect and manage all your social media accounts in one place. Streamline your content distribution across multiple platforms. Available for Pro and Enterprise users."
      />
    );
  }

  // Query to fetch initial connected accounts
  const { data: accountDetails } = useQuery({
    queryKey: ["/api/social/account-details"],
    enabled: !!user
  });

  // Update state when account details change
  useEffect(() => {
    if (accountDetails?.success && accountDetails.connectedPlatforms?.length > 0) {
      setConnectedPlatforms(accountDetails.connectedPlatforms);
      setDetailsChecked(true);
      if (accountDetails.lastSyncedAt) {
        setLastRefreshTime(new Date(accountDetails.lastSyncedAt));
      }
    }
  }, [accountDetails]);

  const getAccountDetailsMutation = useMutation({
    mutationFn: async () => {
      const [profileResponse, analyticsResponse] = await Promise.all([
        apiRequest("GET", "/api/social/account-details"),
        apiRequest("POST", "/api/social/analytics/social")
      ]);

      const profileData = await profileResponse.json();
      let analyticsData = null;

      try {
        analyticsData = await analyticsResponse.json();
        console.log('Analytics response:', analyticsData);
      } catch (e) {
        console.error('Error parsing analytics response:', e);
        throw new Error('Failed to parse analytics response');
      }

      return { profileData, analyticsData };
    },
    onSuccess: (data) => {
      setDetailsChecked(true);
      if (data.profileData.connectedPlatforms?.length > 0) {
        const updatedPlatforms = data.profileData.connectedPlatforms
          .map(platform => ({
            ...platform,
            analytics: data.analyticsData?.analytics?.[platform.platform.toLowerCase()]
          }));

        setConnectedPlatforms(updatedPlatforms);
        setLastRefreshTime(new Date());

        // Check for platform-specific analytics errors
        const analyticsErrors = Object.entries(data.analyticsData?.analytics || {})
          .filter(([_, data]) => data.error)
          .map(([platform, data]) => `${platform}: ${data.error}`);

        if (analyticsErrors.length > 0) {
          setAnalyticsError(analyticsErrors.join(', '));
          toast({
            title: "Analytics Warning",
            description: "Some analytics data may be incomplete due to API limitations.",
            variant: "warning",
          });
        } else {
          toast({
            title: "Success",
            description: `Successfully synced ${updatedPlatforms.length} social profiles!`,
          });
        }
      }

      queryClient.invalidateQueries({ queryKey: ["/api/social/account-details"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateProfileMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/social/generate-profile");
      return response.json();
    },
    onSuccess: () => {
      setHasProfile(true);
      toast({
        title: "Success",
        description: "Social profile generated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/social/account-details"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const connectSocialsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/social/connect");
      return response.json();
    },
    onSuccess: (data) => {
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: "Failed to connect social accounts: " + error.message,
        variant: "destructive",
      });
    },
  });

  // Helper function to get platform icon
  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'tiktok': return SiTiktok;
      case 'instagram': return SiInstagram;
      case 'youtube': return SiYoutube;
      case 'twitter': return SiX;
      case 'facebook': return SiFacebook;
      case 'linkedin': return SiLinkedin;
      case 'reddit': return SiReddit;
      case 'snapchat': return SiSnapchat;
      default: return null;
    }
  };

  // Helper function to format large numbers
  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };


  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col space-y-2 mb-6">
        <h1 className="text-2xl font-bold">Social Media Integration</h1>
        <p className="text-sm text-muted-foreground">
          Note: Analytics are only available for business/company accounts. Personal LinkedIn profiles do not support analytics tracking.
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SiAirplayaudio className="w-5 h-5" />
            Ayrshare Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-4">
            <p className="text-muted-foreground text-center max-w-md">
              Connect your social media accounts and manage your content across platforms with Ayrshare integration.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
              <Button
                onClick={() => generateProfileMutation.mutate()}
                size="lg"
                className="w-full"
                disabled={generateProfileMutation.isPending}
              >
                {generateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {hasProfile ? "Updating Profile..." : "Generating Profile..."}
                  </>
                ) : (
                  hasProfile ? "Update Social Accounts" : "Generate Social Profile"
                )}
              </Button>
              <Button
                onClick={() => connectSocialsMutation.mutate()}
                size="lg"
                className="w-full"
                variant="secondary"
                disabled={connectSocialsMutation.isPending}
              >
                {connectSocialsMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  "Connect Socials"
                )}
              </Button>
              <Button
                size="lg"
                className="w-full"
                variant="outline"
                onClick={() => getAccountDetailsMutation.mutate()}
                disabled={getAccountDetailsMutation.isPending}
              >
                {getAccountDetailsMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Syncing Profiles...
                  </>
                ) : (
                  <>
                    {detailsChecked ? (
                      <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                    ) : (
                      <Info className="mr-2 h-4 w-4" />
                    )}
                    Sync Social Profiles
                  </>
                )}
              </Button>
            </div>
            {lastRefreshTime && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
                <History className="w-4 h-4" />
                Last synced: {format(lastRefreshTime, "MMM d, yyyy 'at' h:mm a")}
              </div>
            )}
            {analyticsError && (
              <div className="text-sm text-yellow-600 dark:text-yellow-400 mt-2">
                Note: Some analytics data may be incomplete due to API limitations: {analyticsError}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {['linkedin', 'tiktok', 'instagram', 'youtube', 'twitter', 'facebook', 'reddit', 'snapchat'].map((platformId) => {
          const connected = connectedPlatforms.find(p => p.platform.toLowerCase() === platformId.toLowerCase());
          const Icon = getPlatformIcon(platformId);
          const analytics = connected?.analytics;

          return (
            <Card key={platformId} className={`${connected ? "border-primary" : ""}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {Icon && <Icon className={`w-5 h-5 ${connected ? "text-primary" : ""}`} />}
                  {platformId.charAt(0).toUpperCase() + platformId.slice(1)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {connected ? (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      {connected.userImage && (
                        <img
                          src={connected.userImage}
                          alt={`${connected.displayName}'s profile`}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium">{connected.displayName}</p>
                        {connected.username && (
                          <p className="text-sm text-muted-foreground">{connected.username}</p>
                        )}
                        {connected.profileUrl && (
                          <a
                            href={connected.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline"
                          >
                            View Profile
                          </a>
                        )}
                      </div>
                    </div>

                    {platformId === 'linkedin' && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Analytics not available for personal LinkedIn profiles
                      </p>
                    )}

                    {analytics && !analytics.error && platformId === 'facebook' && (
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <Card className="p-4">
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">Followers</p>
                            <p className="text-2xl font-semibold">
                              {formatNumber(analytics.currentStats.fanCount || 0)}
                            </p>
                          </div>
                        </Card>
                        <Card className="p-4">
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">Impressions</p>
                            <p className="text-2xl font-semibold">
                              {formatNumber(analytics.currentStats.pageImpressions || 0)}
                            </p>
                          </div>
                        </Card>
                      </div>
                    )}

                    {analytics && !analytics.error && platformId !== 'facebook' && platformId !== 'linkedin' && (
                      <>
                        {analytics.currentStats.followerCount !== null && (
                          <p className="text-sm">
                            Followers: {analytics.currentStats.followerCount.toLocaleString()}
                          </p>
                        )}
                        {analytics.currentStats.viewCount !== null && (
                          <p className="text-sm">
                            Views: {analytics.currentStats.viewCount.toLocaleString()}
                          </p>
                        )}
                        {analytics.currentStats.engagementRate !== null && (
                          <p className="text-sm">
                            Engagement: {Number(analytics.currentStats.engagementRate).toFixed(2)}%
                          </p>
                        )}
                      </>
                    )}

                    {analytics?.error && platformId !== 'linkedin' && (
                      <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2">
                        {analytics.error}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    {platformId === "linkedin"
                      ? "Connect your LinkedIn profile."
                      : platformId === "twitter"
                        ? "Post updates and engage with your Twitter audience."
                        : `Manage your ${platformId.charAt(0).toUpperCase() + platformId.slice(1)} content and distribution.`}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}