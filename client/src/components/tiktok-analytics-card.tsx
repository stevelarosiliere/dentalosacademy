import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { SiTiktok } from "react-icons/si";
import { Users, Play, Eye, TrendingUp, Globe, ArrowUp, ArrowDown, Timer, MapPin, Share, UserCheck, ExternalLink } from "lucide-react";

interface TikTokStats {
  followerCount: number;
  viewCount: number;
  engagementRate: string;
}

interface TikTokAnalyticsCardProps {
  data: {
    analytics: any;
    currentStats: TikTokStats;
    lastUpdated: string;
  };
}

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD', '#D4A5A5'];

export function TikTokAnalyticsCard({ data }: TikTokAnalyticsCardProps) {
  const { analytics: rawAnalytics, currentStats, lastUpdated } = data;

  // Parse the full analytics JSON
  const analytics = typeof rawAnalytics === 'string' ? JSON.parse(rawAnalytics) : rawAnalytics;

  // Calculate watch time percentage
  const watchTimePercentage = analytics.averageTimeWatched 
    ? (analytics.averageTimeWatched / analytics.videoDuration * 100).toFixed(1)
    : 0;

  // Format audience cities data for pie chart
  const audienceCitiesData = analytics.audienceCities?.map((city: any) => ({
    name: city.city_name || city.cityName || 'Unknown City',
    value: parseFloat(city.percentage)
  })) || [];

  // Format video retention data for line chart - Updated for chronological order
  const retentionData = (analytics.videoViewRetention || [])
    .map((point: any) => ({
      second: typeof point.second === 'string' ? parseInt(point.second) : point.second,
      retention: point.percentage ? parseFloat(point.percentage) * 100 : point * 100
    }))
    .sort((a: any, b: any) => a.second - b.second) // Sort by seconds in ascending order
    .map(point => ({
      ...point,
      second: `${point.second}s` // Add 's' suffix to indicate seconds
    }));

  // Format audience types data for horizontal bar chart
  const audienceTypeLabels: { [key: string]: string } = {
    'FOLLOWER_PERCENT': 'Followers',
    'NEW_VIEWER': 'New Viewers',
    'NON_FOLLOWER_PERCENT': 'Non-Followers',
    'RETURN_VIEWER': 'Returning Viewers'
  };

  // Expected order of audience types
  const audienceTypeOrder = ['FOLLOWER_PERCENT', 'NON_FOLLOWER_PERCENT', 'NEW_VIEWER', 'RETURN_VIEWER'];

  // Create a map of all types with their percentages
  const typePercentages = new Map(
    analytics.audienceTypes?.map((type: any) => [type.type, parseFloat(type.percentage) * 100]) || []
  );

  // Create the full dataset with all types, including those with 0%
  const audienceTypesData = audienceTypeOrder.map(type => ({
    name: audienceTypeLabels[type] || type,
    value: typePercentages.get(type) || 0
  }));

  return (
    <Card className="bg-amber-50/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2">
            <SiTiktok className="text-pink-500" />
            TikTok Analytics
          </CardTitle>
          {analytics.postUrl && (
            <a 
              href={analytics.postUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
            >
              View Post <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Grid - Now 4 columns */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-secondary/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Eye className="h-4 w-4" />
              Views
            </div>
            <div className="text-2xl font-bold">
              {analytics.videoViews?.toLocaleString() || 0}
            </div>
          </div>

          <div className="bg-secondary/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Share className="h-4 w-4" />
              Likes
            </div>
            <div className="text-2xl font-bold">
              {analytics.likes?.toLocaleString() || 0}
            </div>
          </div>

          <div className="bg-secondary/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Users className="h-4 w-4" />
              New Followers
            </div>
            <div className="text-2xl font-bold">
              {analytics.newFollowers?.toLocaleString() || 0}
            </div>
          </div>

          <div className="bg-secondary/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Timer className="h-4 w-4" />
              Avg. Watch Time
            </div>
            <div className="text-2xl font-bold">
              {analytics.averageTimeWatched?.toFixed(1)}s
            </div>
          </div>
        </div>

        {/* Grid for charts - 2 columns for better spacing */}
        <div className="grid grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-6">
            {/* Watch Time Progress */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Timer className="h-4 w-4" />
                Average Watch Time
              </h3>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Video Duration: {analytics.videoDuration?.toFixed(1)}s</span>
                  <span>{watchTimePercentage}% watched</span>
                </div>
                <Progress 
                  value={parseFloat(watchTimePercentage)} 
                  className="h-2 bg-gray-200"
                  indicatorClassName="bg-[#39FF14]"
                />
              </div>
            </div>

            {/* Top Cities Chart */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Top Cities
              </h3>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={audienceCitiesData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={180}
                      fill="#8884d8"
                      label={false}
                    >
                      {audienceCitiesData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => `${value.toFixed(1)}%`}
                      contentStyle={{
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '8px 12px',
                      }}
                      itemStyle={{
                        color: '#fff',
                      }}
                      labelStyle={{
                        color: '#fff',
                        fontWeight: 'bold',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Audience Types Chart */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <UserCheck className="h-4 w-4" />
                Audience Types
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={audienceTypesData}
                    layout="vertical"
                    margin={{ top: 20, right: 30, left: 35, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis 
                      dataKey="name" 
                      type="category"
                      width={120}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`${value.toFixed(1)}%`, 'Percentage']}
                    />
                    <Bar 
                      dataKey="value" 
                      fill="#45B7D1"
                      label={{ 
                        position: 'right',
                        formatter: (value: number) => `${value.toFixed(1)}%`,
                        fontSize: 11
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* View Retention Chart */}
            {retentionData.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">View Retention</h3>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart 
                      data={retentionData}
                      margin={{ top: 20, right: 30, left: 35, bottom: 35 }} 
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="second"
                        label={{ value: 'Video Duration (seconds)', position: 'bottom', offset: 20 }}
                      />
                      <YAxis 
                        label={{ value: 'Viewers Retained (%)', angle: -90, position: 'insideLeft' }}
                        domain={[0, 100]}
                      />
                      <Tooltip 
                        formatter={(value: number) => [`${value.toFixed(1)}%`, 'Retention']}
                        labelFormatter={(label) => `At ${label}`}
                      />
                      <Line
                        type="monotone"
                        dataKey="retention"
                        stroke="#4ECDC4"
                        strokeWidth={2}
                        name="Retention %"
                        dot={{ r: 4 }}
                        connectNulls
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-right">
          Last updated: {new Date(lastUpdated).toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );
}