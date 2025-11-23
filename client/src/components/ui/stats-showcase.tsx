"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { LineChart, TrendingUp, Send } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface StatsShowcaseProps extends React.HTMLAttributes<HTMLDivElement> {}

export function StatsShowcase({ className, ...props }: StatsShowcaseProps) {
  const [showAfter, setShowAfter] = React.useState(true)

  const stats = {
    before: {
      followers: "172",
      revenue: "+4%",
      posts: "14"
    },
    after: {
      followers: "7,477",
      revenue: "+31%",
      posts: "171"
    }
  }

  const currentStats = showAfter ? stats.after : stats.before

  return (
    <div className={cn("w-full max-w-5xl mx-auto", className)} {...props}>
      <div className="flex justify-center items-center gap-2 mb-8">
        <Label htmlFor="stats-toggle" className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {showAfter ? "After Creator OS" : "Before Creator OS"}
        </Label>
        <Switch
          id="stats-toggle"
          checked={showAfter}
          onCheckedChange={setShowAfter}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
        <div className="relative overflow-hidden rounded-lg border bg-card p-6">
          <div className="flex items-center gap-4">
            <LineChart className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Followers Gained Per Month</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{currentStats.followers}</h3>
              <p className="text-xs text-muted-foreground dark:text-gray-400">Average growth rate</p>
            </div>
          </div>
          <div className="absolute -right-4 top-0 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
        </div>

        <div className="relative overflow-hidden rounded-lg border bg-card p-6">
          <div className="flex items-center gap-4">
            <TrendingUp className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Revenue Growth Per Month</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{currentStats.revenue}</h3>
              <p className="text-xs text-muted-foreground dark:text-gray-400">Month over month</p>
            </div>
          </div>
          <div className="absolute -right-4 top-0 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
        </div>

        <div className="relative overflow-hidden rounded-lg border bg-card p-6">
          <div className="flex items-center gap-4">
            <Send className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Posts Per Month</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{currentStats.posts}</h3>
              <p className="text-xs text-muted-foreground dark:text-gray-400">Consistent posting</p>
            </div>
          </div>
          <div className="absolute -right-4 top-0 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
        </div>
      </div>
    </div>
  )
}