import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarBorder } from "@/components/ui/star-border";
import { 
  SiAirplayaudio, 
  SiTiktok, 
  SiInstagram, 
  SiYoutube, 
  SiX, 
  SiFacebook, 
  SiLinkedin 
} from "react-icons/si";
import { SiSnapchat } from "react-icons/si";
import { SiReddit } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Users, Info, CheckCircle2, History, Check } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface ConnectedPlatform {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  analytics?: any;
}

interface AccountDetails {
  success: boolean;
  hasProfile?: boolean;
  connectedPlatforms: ConnectedPlatform[];
  lastSyncedAt?: string;
}

export default function ConnectSocialsPage() {
  const { toast } = useToast();
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatform[]>([]);
  const [detailsChecked, setDetailsChecked] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [, setLocation] = useLocation();

  // B2B app - All users have enterprise access
  const subscription = { planType: "enterprise" };
  const isLoadingSubscription = false;

  // Query for getting account details
  const { data: accountDetails, isLoading: isLoadingDetails } = useQuery<AccountDetails>({
    queryKey: ['/api/social/account-details'],
    refetchInterval: 30000,
    enabled: subscription?.planType === 'enterprise' || 
            subscription?.planType === 'pro' || 
            subscription?.planType === 'core',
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

  // Refresh account information
  const refreshAccountMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('/api/social/refresh-account', { method: 'POST' });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/social/account-details'] });
      setLastRefreshTime(new Date());
      toast({
        title: 'Success',
        description: 'Account information refreshed successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to refresh account',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Generate profile for new users
  const generateProfileMutation = useMutation({
    mutationFn: async () => {
      setIsCreatingProfile(true);
      const response = await apiRequest('/api/social/generate-profile', { method: 'POST' });
      return response.json();
    },
    onSuccess: () => {
      setIsCreatingProfile(false);
      queryClient.invalidateQueries({ queryKey: ['/api/social/account-details'] });
      toast({
        title: 'Success',
        description: 'Social profile created successfully!',
      });
    },
    onError: (error: Error) => {
      setIsCreatingProfile(false);
      if (error.message.includes("Profile title already exists")) {
        toast({
          title: 'Profile Exists',
          description: 'You already have a social profile. You can proceed to connect your accounts.',
        });
      } else {
        toast({
          title: 'Profile generation failed',
          description: error.message,
          variant: 'destructive',
        });
      }
    },
    onSettled: () => {
      setIsCreatingProfile(false);
    }
  });

  // Generate JWT and redirect to SSO
  const connectSocialsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('/api/social/connect', { method: 'POST' });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      toast({
        title: 'Connection failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // If not a paid plan user, show upgrade message
  if (!isLoadingSubscription && 
      subscription?.planType !== 'enterprise' && 
      subscription?.planType !== 'pro' && 
      subscription?.planType !== 'core') {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Core & Pro Feature</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 gap-4">
              <SiAirplayaudio className="h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium text-center">
                Social media management features are available on Core and Pro plans
              </p>
              <p className="text-sm text-muted-foreground text-center max-w-md">
                Upgrade to our Core or Pro plan to connect and manage multiple social media accounts.
              </p>
              <Button onClick={() => setLocation("/home#pricing")}>
                Upgrade to Core
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoadingDetails) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const getPlatformIcon = (platformId: string) => {
    switch (platformId.toLowerCase()) {
      case 'tiktok': return SiTiktok;
      case 'instagram': return SiInstagram;
      case 'threads': return SiInstagram;
      case 'youtube': return SiYoutube;
      case 'twitter': return SiX;
      case 'facebook': return SiFacebook;
      case 'linkedin': return SiLinkedin;
      case 'snapchat': return SiSnapchat;
      case 'reddit': return SiReddit;
      default: return null;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <div className="container mx-auto p-6">
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle>Connect Social Media Accounts</CardTitle>
              <p className="text-sm text-muted-foreground">
                {accountDetails?.connectedPlatforms?.length || 0} accounts connected
              </p>
            </div>
            <div className="flex items-center gap-4">
              {connectedPlatforms.length > 0 && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refreshAccountMutation.mutate()}
                    disabled={refreshAccountMutation.isPending}
                  >
                    {refreshAccountMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <History className="h-4 w-4" />
                    )}
                    <span className="ml-2">Refresh Account</span>
                  </Button>
                  {lastRefreshTime && (
                    <span className="text-xs text-muted-foreground">
                      Last updated: {lastRefreshTime.toLocaleTimeString()}
                    </span>
                  )}
                </div>
              )}
              <div className="flex gap-2">
                {/* Always show both buttons */}
                <Button
                  variant="outline"
                  onClick={() => generateProfileMutation.mutate()}
                  disabled={isCreatingProfile}
                >
                  {isCreatingProfile ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Creating Profile...
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4 mr-2" />
                      Create Social Profile
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => connectSocialsMutation.mutate()}
                  disabled={connectSocialsMutation.isPending}
                >
                  {connectSocialsMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Connect Accounts
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {['linkedin', 'tiktok', 'instagram', 'threads', 'youtube', 'twitter', 'facebook', 'snapchat', 'reddit'].map((platformId) => {
          const connected = connectedPlatforms.find(p => p.platform.toLowerCase() === platformId.toLowerCase());
          const Icon = getPlatformIcon(platformId);
          const analytics = connected?.analytics;

          return (
            <Card key={platformId}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    {Icon && <Icon className="h-5 w-5 mr-2" />}
                    <CardTitle className="text-lg capitalize">{platformId === 'threads' ? 'Threads' : platformId}</CardTitle>
                  </div>
                  {connected && (
                    <div className="bg-yellow-400 rounded-full p-1">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
                {connected ? (
                  <div>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="flex-1">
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
                            <span className="font-medium">Followers:</span>{" "}
                            {formatNumber(analytics.currentStats.followerCount)}
                          </p>
                        )}
                        {analytics.currentStats.viewCount !== null && (
                          <p className="text-sm">
                            <span className="font-medium">Views:</span>{" "}
                            {formatNumber(analytics.currentStats.viewCount)}
                          </p>
                        )}
                        {analytics.currentStats.engagementRate !== null && (
                          <p className="text-sm">
                            <span className="font-medium">Engagement Rate:</span>{" "}
                            {analytics.currentStats.engagementRate}%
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
                        : platformId === "threads"
                          ? "Manage your Threads content and distribution."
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