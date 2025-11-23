
import { Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";

interface EnterpriseFeatureProps {
  title: string;
  description: string;
}

export function EnterpriseFeature({ title, description }: EnterpriseFeatureProps) {
  const [, navigate] = useLocation();

  return (
    <Card className="border-2 border-purple-500/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="h-5 w-5 text-yellow-500" />
          Enterprise Feature
        </CardTitle>
        <CardDescription>{title}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground">
          {description}
        </p>
        <Button
          className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
          onClick={() => navigate("/plans")}
        >
          Upgrade to Enterprise
        </Button>
      </CardContent>
    </Card>
  );
}
