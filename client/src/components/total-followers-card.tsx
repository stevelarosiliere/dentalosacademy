import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ArrowUp, ArrowDown } from "lucide-react";

interface PlatformStats {
  currentStats: {
    followerCount?: number;
  };
  previousStats?: {
    followerCount?: number;
  } | null;
}

interface TotalFollowersCardProps {
  analyticsData: Record<string, PlatformStats>;
}

export function TotalFollowersCard({ analyticsData }: TotalFollowersCardProps) {
  // Calculate total followers across all platforms
  const totalFollowers = Object.values(analyticsData).reduce((sum, platform) => {
    return sum + (platform.currentStats.followerCount || 0);
  }, 0);

  // Calculate previous total followers
  const previousTotalFollowers = Object.values(analyticsData).reduce((sum, platform) => {
    return sum + (platform.previousStats?.followerCount || 0);
  }, 0);

  // Calculate growth percentage
  const growthPercentage = previousTotalFollowers > 0
    ? ((totalFollowers - previousTotalFollowers) / previousTotalFollowers * 100).toFixed(1)
    : null;

  const renderGrowthIndicator = (growth: string | null) => {
    if (!growth) return null;
    const growthNum = parseFloat(growth);
    return (
      <span className={`text-sm ml-2 ${growthNum >= 0 ? 'text-green-500' : 'text-red-500'} flex items-center`}>
        {growthNum >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
        {Math.abs(growthNum)}%
      </span>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Users className="text-primary" />
          Total Social Reach
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2 text-sm font-medium mb-2">
            <Users className="h-4 w-4" />
            Total Followers Across All Platforms
          </div>
          <div className="text-3xl font-bold flex items-center">
            {totalFollowers.toLocaleString()}
            {renderGrowthIndicator(growthPercentage)}
          </div>
          <div className="mt-2 text-sm text-muted-foreground">
            Connected platforms: {Object.keys(analyticsData).length}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}