import { useAuth } from "@/hooks/use-auth";
import { Crown } from "lucide-react";
import { Button } from "./button";
import { Card } from "./card";
import { useLocation } from "wouter";

interface ProFeatureCardProps {
  title: string;
  description: string;
}

export function ProFeatureCard({ title, description }: ProFeatureCardProps) {
  const [, setLocation] = useLocation();

  return (
    <Card className="p-6 max-w-xl mx-auto mt-8">
      <div className="flex flex-col items-center text-center space-y-4">
        <Crown className="w-8 h-8 text-yellow-500" />
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-gray-600 dark:text-gray-300">{description}</p>
        <Button 
          onClick={() => {
            setLocation("/home#pricing");
          }}
          className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
        >
          Upgrade to Pro
        </Button>
      </div>
    </Card>
  );
}