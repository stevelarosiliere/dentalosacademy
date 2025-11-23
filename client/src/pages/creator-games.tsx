import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BadgeCheck } from "lucide-react";

export default function CreatorGamesPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Card className="relative overflow-hidden">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-4">
            <BadgeCheck className="h-12 w-12 text-primary animate-pulse" />
          </div>
          <CardTitle className="text-3xl">Creator Games Coming Soon!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-lg text-muted-foreground">
            We're working on an exciting new way for creators to compete and grow together.
            The Creator Games will launch soon with:
          </p>
          <ul className="text-left max-w-md mx-auto space-y-2">
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Monthly growth competitions
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Real-time leaderboards
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Creator achievements and rewards
            </li>
            <li className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Cross-platform challenges
            </li>
          </ul>
          <p className="text-sm text-muted-foreground mt-8">
            Stay tuned! We'll notify you as soon as the Creator Games are ready to begin.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}