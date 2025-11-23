import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SiX } from "react-icons/si";
import { Users, MessageCircle, Repeat2, Heart, TrendingUp, ArrowUp, ArrowDown } from "lucide-react";

interface TwitterStats {
  followerCount?: number;
  viewCount?: number;
  engagementRate?: string;
}

interface TwitterAnalytics {
  analytics: {
    followersCount?: number;
    viewCount?: number;
    tweetCount?: number;
    retweetCount?: number;
    likeCount?: number;
    impressions?: number;
  };
  currentStats: TwitterStats;
  previousStats?: TwitterStats | null;
  lastUpdated: string;
}

interface TwitterAnalyticsCardProps {
  data: {
    analytics: TwitterAnalytics['analytics'];
    currentStats: TwitterStats;
    previousStats?: TwitterStats | null;
    lastUpdated: string;
  };
  growth?: {
    followerGrowth: { percentage: number; isPositive: boolean; } | null;
    viewGrowth: { percentage: number; isPositive: boolean; } | null;
    engagementGrowth: { percentage: number; isPositive: boolean; } | null;
  };
}

export function TwitterAnalyticsCard({ data, growth }: TwitterAnalyticsCardProps) {
  const { analytics = {}, currentStats = {}, previousStats, lastUpdated } = data;

  const renderGrowthIndicator = (growthData: { percentage: number; isPositive: boolean; } | null) => {
    if (!growthData) return null;
    return (
      <span className={`text-sm ml-2 ${growthData.isPositive ? 'text-green-500' : 'text-red-500'} flex items-center`}>
        {growthData.isPositive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
        {Math.abs(growthData.percentage).toFixed(1)}%
      </span>
    );
  };

  // Generate engagement data for the chart
  const engagementData = [
    { name: 'Retweets', value: analytics.retweetCount || 0 },
    { name: 'Likes', value: analytics.likeCount || 0 },
    { name: 'Views', value: analytics.viewCount || 0 },
  ];

  return (
    <Card className="bg-amber-50/10">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <SiX className="text-blue-500" />
          Twitter Analytics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-secondary/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Users className="h-4 w-4" />
              Followers
            </div>
            <div className="text-2xl font-bold flex items-center">
              {(currentStats.followerCount || 0).toLocaleString()}
              {growth && renderGrowthIndicator(growth.followerGrowth)}
            </div>
          </div>

          <div className="bg-secondary/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <MessageCircle className="h-4 w-4" />
              Total Tweets
            </div>
            <div className="text-2xl font-bold">
              {(analytics.tweetCount || 0).toLocaleString()}
            </div>
          </div>

          <div className="bg-secondary/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <TrendingUp className="h-4 w-4" />
              Impressions
            </div>
            <div className="text-2xl font-bold flex items-center">
              {(analytics.impressions || 0).toLocaleString()}
              {growth && renderGrowthIndicator(growth.viewGrowth)}
            </div>
          </div>
        </div>

        {/* Engagement Chart */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Engagement Overview</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Count"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-right">
          Last updated: {new Date(lastUpdated).toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );
}