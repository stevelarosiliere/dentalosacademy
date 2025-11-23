import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BadgeCheck } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Card className="relative overflow-hidden">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-4">
            <BadgeCheck className="h-12 w-12 text-primary animate-pulse" />
          </div>
          <CardTitle className="text-3xl">Analytics Coming Soon!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-lg text-muted-foreground">
            We're building powerful analytics tools to help you understand your content's performance.
            Coming soon with features like:
          </p>
          <ul className="text-left max-w-md mx-auto space-y-2">
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Cross-platform analytics integration
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Advanced performance metrics
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Audience insights and demographics
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Custom reports and exports
            </li>
          </ul>
          <p className="text-sm text-muted-foreground mt-8">
            Stay tuned! We'll notify you as soon as these analytics features are ready.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}