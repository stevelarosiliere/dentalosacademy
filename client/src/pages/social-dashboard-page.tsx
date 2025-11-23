import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpIcon, ArrowDownIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";

function calculateGrowth(current: number, previous: number): { percentage: number; isPositive: boolean } {
  if (!previous) return { percentage: 0, isPositive: true };
  const growth = ((current - previous) / previous) * 100;
  return { percentage: Math.abs(growth), isPositive: growth >= 0 };
}

export default function SocialDashboardPage() {
  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['/api/social/analytics/last'],
    refetchInterval: 300000 // Refresh every 5 minutes
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <Card className="w-full">
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2">Loading analytics data...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-red-500">Error Loading Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              {error instanceof Error ? error.message : "Failed to load analytics data"}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-black dark:text-white">Social Dashboard</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Track your social media performance across all platforms
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Object.entries(analytics || {}).map(([platform, data]: [string, any]) => {
          // Calculate growth metrics
          const followerGrowth = data.previousStats ? 
            calculateGrowth(data.currentStats?.followerCount, data.previousStats?.followerCount) : 
            null;
          const viewGrowth = data.previousStats ? 
            calculateGrowth(data.currentStats?.viewCount, data.previousStats?.viewCount) : 
            null;
          const engagementGrowth = data.previousStats ? 
            calculateGrowth(
              parseFloat(data.currentStats?.engagementRate), 
              parseFloat(data.previousStats?.engagementRate)
            ) : 
            null;

          return (
            <Card key={platform} className="w-full">
              <CardHeader>
                <CardTitle className="capitalize">{platform}</CardTitle>
                {data.lastUpdated && (
                  <p className="text-sm text-muted-foreground">
                    Last updated: {format(new Date(data.lastUpdated), "MMM d, yyyy h:mm a")}
                  </p>
                )}
              </CardHeader>
              <CardContent>
                {data.status === "error" ? (
                  <p className="text-red-500">{data.message || "Error loading analytics"}</p>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p>Followers</p>
                      <div className="text-right">
                        <p className="font-semibold">{data.currentStats?.followerCount?.toLocaleString() || "N/A"}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <p>Views</p>
                      <div className="text-right">
                        <p className="font-semibold">{data.currentStats?.viewCount?.toLocaleString() || "N/A"}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <p>Engagement Rate</p>
                      <div className="text-right">
                        <p className="font-semibold">{data.currentStats?.engagementRate || "N/A"}%</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}