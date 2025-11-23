import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok, SiLinkedin, SiX } from "react-icons/si";
import { CheckCircle, Plus, Minus } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { ExpandableCardHeader } from "@/components/expandable-social-card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { cn } from '@/lib/utils';

// Platform icons mapping
const platformIcons = {
  facebook: {
    icon: SiFacebook,
    color: "text-blue-600",
    label: "Facebook"
  },
  twitter: {
    icon: SiX,
    color: "text-sky-500",
    label: "Twitter"
  },
  instagram: {
    icon: SiInstagram,
    color: "text-pink-600",
    label: "Instagram"
  },
  youtube: {
    icon: SiYoutube,
    color: "text-red-600",
    label: "YouTube"
  },
  tiktok: {
    icon: SiTiktok,
    color: "text-black dark:text-white",
    label: "TikTok"
  },
  linkedin: {
    icon: SiLinkedin,
    color: "text-blue-700",
    label: "LinkedIn"
  }
};

// Colors for the pie chart
const CHART_COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8',
  '#82CA9D', '#FF6B6B', '#A4DE6C', '#D0ED57', '#FFE4E1'
];

interface AudienceGenderAge {
  gender: string;
  age: string;
  percentage: number;
}

interface AudienceCountry {
  country: string;
  percentage: number;
}

interface SocialStatsCardProps {
  platform: 'facebook' | 'twitter' | 'instagram' | 'youtube' | 'tiktok' | 'linkedin';
  followers?: number;
  views?: number;
  engagement?: string;
  impressions?: number;
  pageViews?: number;
  pageFansCountry?: Array<{ country: string; percentage: number }>;
  averageViewDuration?: number;
  averageViewPercentage?: number;
  lastUpdated?: Date;
  audienceCountries?: Array<{ country: string; percentage: number }>;
  audienceGenderAge?: AudienceGenderAge[];
  audienceAges?: Array<{ age: string; percentage: number }>;
  className?: string;
  totalPosts?: number;
  bioLinkClicks?: number;
  profileViews?: number;
  totalLikes?: number;
  userImage?: string;
  displayName?: string;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export function SocialStatsCard({
  platform,
  followers = 0,
  views = 0,
  engagement = "0",
  impressions = 0,
  pageViews = 0,
  pageFansCountry = [],
  averageViewDuration = 0,
  averageViewPercentage = 0,
  lastUpdated,
  audienceCountries = [],
  audienceGenderAge = [],
  audienceAges = [],
  className,
  totalPosts = 0,
  bioLinkClicks = 0,
  profileViews = 0,
  totalLikes = 0,
  userImage,
  displayName,
  isExpanded = false,
  onToggleExpand
}: SocialStatsCardProps) {
  const config = platformIcons[platform];
  const Icon = config.icon;

  // If it's LinkedIn, show business page message
  if (platform === 'linkedin') {
    return (
      <Card className={cn("h-full flex flex-col border-0 bg-transparent", className)}>
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Icon className={`w-4 h-4 ${config.color}`} />
              {userImage && (
                <img 
                  src={userImage} 
                  alt={displayName || config.label}
                  className="w-6 h-6 rounded-full object-cover"
                />
              )}
            </div>
            <CardTitle className="text-sm font-medium">{displayName || config.label}</CardTitle>
            <CheckCircle className="w-4 h-4 text-blue-500" />
          </div>
          {onToggleExpand && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleExpand}
              className="h-8 w-8 p-0"
            >
              {isExpanded ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-center">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Icon className={`w-12 h-12 ${config.color} mb-4 opacity-50`} />
            <p className="text-xl font-semibold mb-2">Business Pages Only</p>
            <p className="text-sm text-muted-foreground">
              LinkedIn analytics integration is only available for business pages
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // If it's Twitter, show only followers
  if (platform === 'twitter') {
    return (
      <Card className={cn(
        "flex flex-col border-0 bg-transparent transition-all duration-300",
        isExpanded ? "h-auto" : "h-full",
        className
      )}>
        <ExpandableCardHeader
          platform={platform}
          displayName={displayName}
          userImage={userImage}
          Icon={Icon}
          iconColor={config.color}
          lastUpdated={lastUpdated}
          isExpanded={isExpanded}
          onToggleExpand={onToggleExpand!}
          hasExpandableData={true}
        />
        <CardContent className={cn("flex-1", isExpanded && "pb-6")}>
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Followers
              </p>
              <p className="text-2xl font-bold">
                {followers.toLocaleString()}
              </p>
            </div>
            
            {isExpanded && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Views
                    </p>
                    <p className="text-xl font-bold">
                      {views.toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Engagement Rate
                    </p>
                    <p className="text-xl font-bold">
                      {engagement}
                    </p>
                  </div>
                </div>
                
                {impressions !== undefined && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Impressions
                    </p>
                    <p className="text-xl font-bold">
                      {impressions.toLocaleString()}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // For Facebook card
  if (platform === 'facebook') {
    return (
      <Card className={cn(
        "flex flex-col border-0 bg-transparent transition-all duration-300",
        isExpanded ? "h-auto" : "h-full",
        className
      )}>
        <ExpandableCardHeader
          platform={platform}
          displayName={displayName}
          userImage={userImage}
          Icon={Icon}
          iconColor={config.color}
          lastUpdated={lastUpdated}
          isExpanded={isExpanded}
          onToggleExpand={onToggleExpand!}
          hasExpandableData={true}
        />
        <CardContent className={cn("flex-1 overflow-hidden", isExpanded && "pb-6")}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Followers
                </p>
                <p className="text-2xl font-bold">
                  {followers.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Page Views
                </p>
                <p className="text-2xl font-bold">
                  {pageViews.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Show chart only when expanded */}
            {isExpanded && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Countries Liking Your Page the Most
                </p>
                {pageFansCountry.length > 0 ? (
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pageFansCountry}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="percentage"
                          nameKey="country"
                          label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                        >
                          {pageFansCountry.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `${(Number(value) * 100).toFixed(1)}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[200px] flex flex-col items-center justify-center text-center p-4 bg-muted/10 rounded-lg">
                    <div className="w-16 h-16 mb-3 rounded-lg bg-muted/20 flex items-center justify-center">
                      <svg className="w-8 h-8 text-muted-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Country data will be available after 100 page engagements
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // For YouTube, show total likes
  if (platform === 'youtube') {
    return (
      <Card className={cn(
        "flex flex-col border-0 bg-transparent transition-all duration-300",
        isExpanded ? "h-auto" : "h-full",
        className
      )}>
        <ExpandableCardHeader
          platform={platform}
          displayName={displayName}
          userImage={userImage}
          Icon={Icon}
          iconColor={config.color}
          lastUpdated={lastUpdated}
          isExpanded={isExpanded}
          onToggleExpand={onToggleExpand!}
          hasExpandableData={true}
        />
        <CardContent className={cn("flex-1", isExpanded && "pb-6")}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Followers
                </p>
                <p className="text-2xl font-bold">
                  {followers.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                <p className="text-2xl font-bold">{views.toLocaleString()}</p>
              </div>
            </div>
            
            {isExpanded && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Likes
                    </p>
                    <p className="text-xl font-bold">
                      {totalLikes.toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Avg. View Duration
                    </p>
                    <p className="text-xl font-bold">
                      {averageViewDuration.toFixed(1)}s
                    </p>
                  </div>
                </div>

                {/* Average View Percentage Chart */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Average View Percentage
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-600 rounded-full"
                        style={{ width: `${averageViewPercentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">
                      {averageViewPercentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Process audience countries data for the pie chart
  const chartData = audienceCountries
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5)
    .map(item => ({
      name: item.country,
      value: item.percentage
    }));

  // Process audience ages data for the bar chart
  const ageRangeOrder = ["18-24", "25-34", "35-44", "45-54", "55+"];
  const ageData = [...audienceAges]
    .sort((a, b) => {
      const aIndex = ageRangeOrder.indexOf(a.age);
      const bIndex = ageRangeOrder.indexOf(b.age);
      return aIndex - bIndex;
    })
    .map(item => ({
      age: item.age,
      percentage: parseFloat(String(item.percentage || 0)) * 100
    }));

  // For Instagram card
  if (platform === 'instagram') {
    return (
      <Card className={cn("w-full h-full border-0 bg-transparent", className)}>
        <ExpandableCardHeader
          platform={platform}
          displayName={displayName}
          userImage={userImage}
          Icon={Icon}
          iconColor={config.color}
          lastUpdated={lastUpdated}
          isExpanded={isExpanded}
          onToggleExpand={onToggleExpand!}
          hasExpandableData={true}
        />
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Followers
              </p>
              <p className="text-2xl font-bold">
                {followers.toLocaleString()}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Impressions
              </p>
              <p className="text-2xl font-bold">
                {impressions.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Audience Charts Section */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            {/* Gender/Age Chart */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Audience Demographics
              </p>
              {audienceGenderAge.length > 0 ? (
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={audienceGenderAge.map(item => ({
                          name: `${item.gender} ${item.age}`,
                          value: item.percentage
                        }))}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                      >
                        {audienceGenderAge.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${(Number(value) * 100).toFixed(1)}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-center p-4 bg-muted/10 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Demographics data will be available after 100 engagements
                  </p>
                </div>
              )}
            </div>

            {/* Country Chart */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Countries Liking Your Page the Most
              </p>
              <div className="h-[200px] flex flex-col items-center justify-center text-center p-4 bg-muted/10 rounded-lg">
                <div className="w-16 h-16 mb-3 rounded-lg bg-muted/20 flex items-center justify-center">
                  <svg className="w-8 h-8 text-muted-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <p className="text-sm text-muted-foreground">
                  Country data will be available after 100 page engagements
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // For TikTok
  if (platform === 'tiktok') {
    return (
      <Card className={cn("w-full h-full border-0 bg-transparent", className)}>
        <ExpandableCardHeader
          platform={platform}
          displayName={displayName}
          userImage={userImage}
          Icon={Icon}
          iconColor={config.color}
          lastUpdated={lastUpdated}
          isExpanded={isExpanded}
          onToggleExpand={onToggleExpand!}
          hasExpandableData={true}
        />
        <CardContent>
          <div className="grid gap-2">
            {/* Followers and Total Posts Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Followers
                </p>
                <p className="text-2xl font-bold">
                  {followers.toLocaleString()}
                </p>
              </div>
              {platform === 'tiktok' && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Total Posts</p>
                  <p className="text-2xl font-bold">{totalPosts.toLocaleString()}</p>
                </div>
              )}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-4 mt-2">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                <p className="text-xl font-bold">{views.toLocaleString()}</p>
              </div>
              {platform === 'tiktok' && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Profile Views</p>
                  <p className="text-xl font-bold">{profileViews.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Last 60 days</p>
                </div>
              )}
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Total Likes
                </p>
                <p className="text-xl font-bold">{engagement}</p>
              </div>
            </div>

            {/* Bio Link Clicks (Only for TikTok) */}
            {bioLinkClicks > 0 && (
              <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg border border-green-200 dark:border-green-800">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">
                    Bio Link Clicks 🔗
                  </p>
                  <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                    {bioLinkClicks.toLocaleString()}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400">Last 60 days</p>
                </div>
              </div>
            )}

            {/* Charts Section (Only for TikTok) */}
            {platform === 'tiktok' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                {/* Audience Countries Chart */}
                {audienceCountries.length > 0 && (
                  <div className="flex flex-col items-center">
                    <p className="text-sm font-medium text-muted-foreground mb-4">
                      Top 5 Audience Countries
                    </p>
                    <div className="w-full h-[220px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            label={false}
                            outerRadius={85}
                            stroke="#000"
                            strokeWidth={2}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                                strokeWidth={2}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                return (
                                  <div className="bg-background/95 border rounded-lg p-2 shadow-lg">
                                    <p className="font-medium">{data.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {(data.value * 100).toFixed(1)}% of audience
                                    </p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Audience Age Split Chart */}
                {audienceAges.length > 0 && (
                  <div className="flex flex-col items-center">
                    <p className="text-sm font-medium text-muted-foreground mb-4">
                      Audience Age Split
                    </p>
                    <div className="w-full h-[220px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={ageData}
                          margin={{ top: 20, right: 30, left: 30, bottom: 20 }}
                          layout="vertical"
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            type="number"
                            domain={[0, 75]}
                            ticks={[0, 15, 30, 45, 60, 75]}
                            tickFormatter={(value) => `${value}%`}
                          />
                          <YAxis
                            dataKey="age"
                            type="category"
                            width={80}
                            tick={{ fontSize: 14 }}
                          />
                          <Tooltip
                            formatter={(value: number) => [`${value.toFixed(1)}%`, "Percentage"]}
                            labelFormatter={(label) => `Age: ${label}`}
                          />
                          <Bar
                            dataKey="percentage"
                            fill="#8884d8"
                            radius={[0, 4, 4, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Icon className={`w-4 h-4 ${config.color}`} />
          {config.label}
        </CardTitle>
        {lastUpdated && (
          <span className="text-xs text-muted-foreground">
            Updated: {format(new Date(lastUpdated), 'MMM d, h:mm a')}
          </span>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          {/* Followers and Total Posts Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Followers
              </p>
              <p className="text-2xl font-bold">
                {followers.toLocaleString()}
              </p>
            </div>
            {platform === 'tiktok' && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Total Posts</p>
                <p className="text-2xl font-bold">{totalPosts.toLocaleString()}</p>
              </div>
            )}
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-4 mt-2">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Total Views</p>
              <p className="text-xl font-bold">{views.toLocaleString()}</p>
            </div>
            {platform === 'tiktok' && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Profile Views</p>
                <p className="text-xl font-bold">{profileViews.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Last 60 days</p>
              </div>
            )}
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                {platform === 'youtube' ? 'Total Posts' : platform === 'tiktok' ? 'Total Likes' : 'Engagement'}
              </p>
              <p className="text-xl font-bold">{platform === 'youtube' ? engagement : engagement}</p>
            </div>
          </div>

          {/* Bio Link Clicks (Only for TikTok) */}
          {platform === 'tiktok' && bioLinkClicks > 0 && (
            <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg border border-green-200 dark:border-green-800">
              <div className="space-y-1">
                <p className="text-sm font-medium text-green-700 dark:text-green-300">
                  Bio Link Clicks 🔗
                </p>
                <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                  {bioLinkClicks.toLocaleString()}
                </p>
                <p className="text-xs text-green-600 dark:text-green-400">Last 60 days</p>
              </div>
            </div>
          )}

          {/* Charts Section (Only for TikTok) */}
          {platform === 'tiktok' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
              {/* Audience Countries Chart */}
              {audienceCountries.length > 0 && (
                <div className="flex flex-col items-center">
                  <p className="text-sm font-medium text-muted-foreground mb-4">
                    Top 5 Audience Countries
                  </p>
                  <div className="w-full h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          label={false}
                          outerRadius={85}
                          stroke="#000"
                          strokeWidth={2}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-background/95 border rounded-lg p-2 shadow-lg">
                                  <p className="font-medium">{data.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {(data.value * 100).toFixed(1)}% of audience
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Audience Age Split Chart */}
              {audienceAges.length > 0 && (
                <div className="flex flex-col items-center">
                  <p className="text-sm font-medium text-muted-foreground mb-4">
                    Audience Age Split
                  </p>
                  <div className="w-full h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={ageData}
                        margin={{ top: 20, right: 30, left: 30, bottom: 20 }}
                        layout="vertical"
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          type="number"
                          domain={[0, 75]}
                          ticks={[0, 15, 30, 45, 60, 75]}
                          tickFormatter={(value) => `${value}%`}
                        />
                        <YAxis
                          dataKey="age"
                          type="category"
                          width={80}
                          tick={{ fontSize: 14 }}
                        />
                        <Tooltip
                          formatter={(value: number) => [`${value.toFixed(1)}%`, "Percentage"]}
                          labelFormatter={(label) => `Age: ${label}`}
                        />
                        <Bar
                          dataKey="percentage"
                          fill="#8884d8"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}