import { useEffect, useState, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarBorder } from "@/components/ui/star-border";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  Twitter, 
  Facebook, 
  Instagram, 
  Linkedin, 
  Youtube, 
  TrendingUp, 
  Users, 
  Eye, 
  Heart,
  ExternalLink,
  RefreshCw,
  Plus,
  Minus,
  Zap,
  Activity,
  BarChart3,
  Calendar,
  Clock,
  Loader2
} from "lucide-react";
import { SiTiktok, SiX, SiFacebook, SiInstagram, SiLinkedin, SiYoutube, SiReddit, SiSnapchat } from "react-icons/si";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import creatorOSLogo from "@/assets/creator-os-logo.png";

// Modern loading skeleton component
function DashboardLoading() {
  return (
    <div className="container mx-auto px-6 py-8 max-w-7xl">
      <div className="animate-pulse space-y-8">
        {/* Header skeleton */}
        <div className="space-y-4">
          <div className="h-8 w-64 bg-muted rounded-lg" />
          <div className="h-4 w-96 bg-muted rounded" />
        </div>
        
        {/* Stats grid skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-xl" />
          ))}
        </div>
        
        {/* Platform cards skeleton */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

type SocialPlatform = {
  name: string;
  icon: any;
  colorIcon: any;
  connected: boolean;
  gradient: string;
  bgColor: string;
  textColor: string;
  displayName?: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  lastUpdated?: string;
  followers?: number;
  engagement?: number;
  posts?: number;
};

const platformConfigs = {
  twitter: { name: 'Twitter', icon: Twitter, colorIcon: SiX, gradient: 'from-blue-400 to-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-950/20', textColor: 'text-blue-600' },
  facebook: { name: 'Facebook', icon: Facebook, colorIcon: SiFacebook, gradient: 'from-blue-600 to-blue-800', bgColor: 'bg-blue-50 dark:bg-blue-950/20', textColor: 'text-blue-700' },
  instagram: { name: 'Instagram', icon: Instagram, colorIcon: SiInstagram, gradient: 'from-pink-500 via-purple-500 to-orange-500', bgColor: 'bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20', textColor: 'text-pink-600' },
  linkedin: { name: 'LinkedIn', icon: Linkedin, colorIcon: SiLinkedin, gradient: 'from-blue-700 to-blue-900', bgColor: 'bg-blue-50 dark:bg-blue-950/20', textColor: 'text-blue-800' },
  youtube: { name: 'YouTube', icon: Youtube, colorIcon: SiYoutube, gradient: 'from-red-500 to-red-700', bgColor: 'bg-red-50 dark:bg-red-950/20', textColor: 'text-red-600' },
  tiktok: { name: 'TikTok', icon: SiTiktok, colorIcon: SiTiktok, gradient: 'from-gray-800 to-black', bgColor: 'bg-gray-50 dark:bg-gray-950/20', textColor: 'text-gray-800' },
  reddit: { name: 'Reddit', icon: SiReddit, colorIcon: SiReddit, gradient: 'from-orange-500 to-red-600', bgColor: 'bg-orange-50 dark:bg-orange-950/20', textColor: 'text-orange-600' },
  snapchat: { name: 'Snapchat', icon: SiSnapchat, colorIcon: SiSnapchat, gradient: 'from-yellow-400 to-yellow-600', bgColor: 'bg-yellow-50 dark:bg-yellow-950/20', textColor: 'text-yellow-600' }
};

function DashboardContent() {
  const { user } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  const toggleCardExpansion = (platformName: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(platformName)) {
        newSet.delete(platformName);
      } else {
        newSet.add(platformName);
      }
      return newSet;
    });
  };

  const [socialPlatforms, setSocialPlatforms] = useState<SocialPlatform[]>([
    { ...platformConfigs.twitter, connected: false },
    { ...platformConfigs.facebook, connected: false },
    { ...platformConfigs.instagram, connected: false },
    { ...platformConfigs.linkedin, connected: false },
    { ...platformConfigs.youtube, connected: false },
    { ...platformConfigs.tiktok, connected: false },
    { ...platformConfigs.reddit, connected: false },
    { ...platformConfigs.snapchat, connected: false }
  ]);

  const { data: connectedAccounts, isLoading: isLoadingAccounts } = useQuery({
    queryKey: ["/api/social/accounts"],
    enabled: !!user
  });

  // Update platforms connection status when accounts data changes
  useEffect(() => {
    if (connectedAccounts && (connectedAccounts as any)?.connectedPlatforms) {
      setSocialPlatforms(platforms =>
        platforms.map(platform => {
          const connectedAccount = (connectedAccounts as any).connectedPlatforms.find(
            (acc: any) => acc.platform.toLowerCase() === platform.name.toLowerCase()
          );

          if (connectedAccount) {
            return {
              ...platform,
              connected: true,
              displayName: connectedAccount.displayName,
              username: connectedAccount.username,
              profileUrl: connectedAccount.profileUrl,
              userImage: connectedAccount.userImage,
              lastUpdated: connectedAccount.lastUpdated,
              // Mock analytics data for visual appeal
              followers: Math.floor(Math.random() * 50000) + 1000,
              engagement: Math.floor(Math.random() * 8) + 2,
              posts: Math.floor(Math.random() * 500) + 50
            };
          }
          return platform;
        })
      );
    }
  }, [connectedAccounts]);

  const handleConnect = (platformName: string) => {
    window.location.href = `/ayrshare?platform=${platformName.toLowerCase()}`;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ["/api/social/accounts"] });
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const connectedCount = socialPlatforms.filter(p => p.connected).length;
  const totalReach = socialPlatforms.reduce((acc, p) => acc + (p.followers || 0), 0);
  const avgEngagement = socialPlatforms.filter(p => p.connected).reduce((acc, p) => acc + (p.engagement || 0), 0) / connectedCount || 0;

  if (isLoadingAccounts) {
    return <DashboardLoading />;
  }

  return (
    <div className="container mx-auto px-6 py-8 max-w-7xl">
      <div className="space-y-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Social Dashboard</h1>
                <p className="text-muted-foreground">Manage and monitor your social media presence</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="gap-2"
            >
              <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
              Refresh
            </Button>
            <Button 
              onClick={() => handleConnect('')}
              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 gap-2"
            >
              <Plus className="h-4 w-4" />
              Connect Account
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Connected Accounts</p>
                  <p className="text-2xl font-bold">{connectedCount}</p>
                  <p className="text-xs text-muted-foreground">of 8 platforms</p>
                </div>
                <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900/50">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/50 dark:to-emerald-950/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Total Reach</p>
                  <p className="text-2xl font-bold">{totalReach.toLocaleString()}</p>
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <TrendingUp className="h-3 w-3" />
                    +12.5% this month
                  </div>
                </div>
                <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/50">
                  <Eye className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Avg. Engagement</p>
                  <p className="text-2xl font-bold">{avgEngagement.toFixed(1)}%</p>
                  <div className="flex items-center gap-1 text-xs text-purple-600">
                    <Heart className="h-3 w-3" />
                    Above average
                  </div>
                </div>
                <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900/50">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-950/50 dark:to-yellow-950/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Last Sync</p>
                  <p className="text-2xl font-bold">Now</p>
                  <div className="flex items-center gap-1 text-xs text-orange-600">
                    <Clock className="h-3 w-3" />
                    Live updates
                  </div>
                </div>
                <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900/50">
                  <img 
                    src={creatorOSLogo} 
                    alt="Creator OS" 
                    className="h-5 w-5 object-contain"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Social Media Platforms */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Connected Platforms</h2>
            <Badge variant="secondary" className="gap-1">
              <Activity className="h-3 w-3" />
              {connectedCount} Active
            </Badge>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {socialPlatforms.map((platform) => {
              const isExpanded = expandedCards.has(platform.name);
              const platformColor = platform.name === 'twitter' ? 'hsl(200, 90%, 56%)' : 
                                   platform.name === 'facebook' ? 'hsl(220, 90%, 56%)' :
                                   platform.name === 'instagram' ? 'hsl(320, 90%, 56%)' :
                                   platform.name === 'linkedin' ? 'hsl(200, 90%, 56%)' :
                                   platform.name === 'youtube' ? 'hsl(0, 90%, 56%)' :
                                   platform.name === 'tiktok' ? 'hsl(0, 0%, 20%)' :
                                   platform.name === 'reddit' ? 'hsl(15, 90%, 56%)' :
                                   'hsl(280, 90%, 56%)';
              return (
                <StarBorder 
                  key={platform.name} 
                  as="div" 
                  color={platformColor} 
                  speed="10s" 
                  className="w-full"
                >
                  <Card
                  className={cn(
                    "group transition-all duration-500 hover:shadow-lg border-0 shadow-sm overflow-hidden cursor-pointer",
                    "h-fit", // Let card height fit content
                    platform.connected 
                      ? "ring-2 ring-green-500/20 bg-white/10 backdrop-blur-sm dark:bg-gray-900/20" 
                      : "bg-white/5 backdrop-blur-sm hover:shadow-md hover:scale-[1.02] dark:bg-gray-900/10",
                    isExpanded && "lg:col-span-2 xl:col-span-2" // Remove fixed height for expanded
                  )}
                  onClick={() => platform.connected && toggleCardExpansion(platform.name)}
                >
                {platform.connected ? (
                  <>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn("p-2 rounded-xl", platform.bgColor)}>
                            <platform.colorIcon className={cn("h-4 w-4", platform.textColor)} />
                          </div>
                          <div>
                            <CardTitle className="text-base font-semibold">{platform.name}</CardTitle>
                            <Badge variant="secondary" className="gap-1 mt-0.5 text-xs">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                              Connected
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCardExpansion(platform.name);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            {isExpanded ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              platform.profileUrl && window.open(platform.profileUrl, '_blank');
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-2 pt-0 pb-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                          <AvatarImage src={platform.userImage} alt={platform.displayName} />
                          <AvatarFallback className={platform.textColor}>
                            {platform.displayName?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate text-sm">{platform.displayName}</p>
                          {platform.username && (
                            <p className="text-xs text-muted-foreground truncate">@{platform.username}</p>
                          )}
                        </div>
                      </div>

                      <Separator />

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium">{platform.followers?.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Followers</p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium">{platform.engagement}%</p>
                          <p className="text-xs text-muted-foreground">Engagement</p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium">{platform.posts}</p>
                          <p className="text-xs text-muted-foreground">Posts</p>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 pt-3 border-t">
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="space-y-1">
                              <p className="font-medium text-muted-foreground">Avg. Engagement</p>
                              <p className="text-lg font-semibold">{platform.engagement}%</p>
                            </div>
                            <div className="space-y-1">
                              <p className="font-medium text-muted-foreground">Growth Rate</p>
                              <div className="flex items-center gap-1">
                                <TrendingUp className="h-3 w-3 text-green-600" />
                                <span className="text-lg font-semibold text-green-600">+5.2%</span>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Recent Activity</p>
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span>Posts this week</span>
                                <span className="font-medium">12</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span>Avg. reach per post</span>
                                <span className="font-medium">{Math.round((platform.followers || 0) * 0.15).toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span>Best performing time</span>
                                <span className="font-medium">2-4 PM</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {platform.lastUpdated && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground pt-1 border-t">
                          <Calendar className="h-3 w-3" />
                          Last updated {formatDistanceToNow(new Date(platform.lastUpdated), { addSuffix: true })}
                        </div>
                      )}
                    </CardContent>
                  </>
                ) : (
                  <CardContent className="p-8 text-center space-y-4">
                    <div className={cn("w-16 h-16 mx-auto rounded-2xl flex items-center justify-center", platform.bgColor)}>
                      <platform.icon className={cn("h-8 w-8", platform.textColor)} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">{platform.name}</h3>
                      <p className="text-sm text-muted-foreground">Connect your {platform.name} account to start managing your content</p>
                    </div>
                    <Button
                      onClick={() => handleConnect(platform.name)}
                      className={cn("w-full bg-gradient-to-r", `${platform.gradient} hover:opacity-90`)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Connect {platform.name}
                    </Button>
                  </CardContent>
                )}
              </Card>
                </StarBorder>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SocialMediaDashboard() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}