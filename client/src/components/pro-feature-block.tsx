import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown } from "lucide-react";
import { useLocation } from "wouter";

interface ProFeatureBlockProps {
  title: string;
  description: string;
}

export function ProFeatureBlock({ title, description }: ProFeatureBlockProps) {
  const [, navigate] = useLocation();

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Pro Feature
          </CardTitle>
          <CardDescription>
            {title}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            {description}
          </p>
          <Button 
            className="w-full"
            onClick={() => navigate("/#pricing")}
          >
            Upgrade to Pro
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}