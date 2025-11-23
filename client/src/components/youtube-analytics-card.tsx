import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, Video, Users, Percent } from "lucide-react";
import { SiYoutube } from "react-icons/si";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

const COLORS = ['#4ECDC4', '#e2e8f0'];

export function YouTubeAnalyticsCard() {
  const { data } = useQuery({
    queryKey: ['/api/social/youtube-stats']
  });

  const viewPercentageData = [
    { name: 'View Percentage', value: 54.02 },
    { name: 'Remaining', value: 45.98 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SiYoutube className="h-5 w-5 text-red-500" />
          YouTube Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {/* Subscribers */}
            <div className="bg-secondary/50 p-3 rounded-lg">
              <div className="flex items-center gap-1.5 text-sm font-medium mb-1">
                <Users className="h-4 w-4" />
                Subscribers
              </div>
              <div className="text-xl font-bold">
                {data?.follower_count?.toLocaleString() ?? '0'}
              </div>
            </div>

            {/* Views */}
            <div className="bg-secondary/50 p-3 rounded-lg">
              <div className="flex items-center gap-1.5 text-sm font-medium mb-1">
                <Play className="h-4 w-4" />
                Views
              </div>
              <div className="text-xl font-bold">
                {data?.view_count?.toLocaleString() ?? '0'}
              </div>
            </div>

            {/* Engagement */}
            <div className="bg-secondary/50 p-3 rounded-lg">
              <div className="flex items-center gap-1.5 text-sm font-medium mb-1">
                <Video className="h-4 w-4" />
                Engagement
              </div>
              <div className="text-xl font-bold">
                {data?.engagement_rate ?? '0'}%
              </div>
            </div>
          </div>

          {/* View Percentage Circle Chart */}
          <div className="bg-secondary/50 p-4 rounded-lg">
            <h3 className="text-sm font-medium flex items-center gap-1.5 mb-3">
              <Percent className="h-4 w-4" />
              Average View Percentage
            </h3>
            <div className="h-[160px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={viewPercentageData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={55}
                    startAngle={90}
                    endAngle={-270}
                  >
                    {viewPercentageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <div className="text-2xl font-bold">
                  54.02%
                </div>
                <div className="text-xs text-muted-foreground">Watched</div>
              </div>
            </div>
          </div>

          {/* Last updated timestamp */}
          <div className="text-xs text-muted-foreground text-right">
            Last updated: {data?.updated_at ? 
              format(new Date(data.updated_at), "MMM d, yyyy h:mm a") : 
              'Not available'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}