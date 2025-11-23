import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { SidebarNav } from "./sidebar-nav";
import { Loader2, Menu } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import AnoAI from "@/components/ui/animated-shader-background";

const ENTERPRISE_ROUTES: string[] = [
  // Removed social media routes from enterprise-only restriction
];

const FEATURE_DESCRIPTIONS: Record<string, string> = {
  '/ayrshare': 'Connect and manage all your social media accounts in one place with Creator OS.',
  '/social-analytics': 'Get detailed analytics and insights across all your social media platforms.',
  '/content-calendar': 'Plan and organize your content with our advanced content calendar.',
  '/upload-schedule': 'Automate your content uploads with our intelligent scheduling system.',
  '/social': 'Access our comprehensive social media management suite.',
  '/social/post': 'Create and publish content across multiple platforms.',
  '/social/analytics': 'View detailed performance metrics for your social media content.',
  '/social/accounts': 'Manage your connected social media accounts.',
  '/social/scheduler': 'Schedule and automate your social media posts.'
};

const EnterpriseFeature = ({ title, description }: { title: string, description: string }) => (
  <div className="p-4 border rounded bg-gray-100">
    <h2 className="text-xl font-bold mb-2">{title}</h2>
    <p>{description}</p>
    <p>Upgrade to Enterprise to access this feature.</p>
  </div>
);

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logoutMutation } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  // B2B app - All users have enterprise access, no subscription checks needed

  const currentPath = location[0] || '';
  const requiresEnterprise = ENTERPRISE_ROUTES.some(route => currentPath.startsWith(route));

  // B2B app - Skip enterprise checks, all users have full access
  if (false && requiresEnterprise) {
    return (
      <div className="min-h-screen bg-background dark:bg-zinc-950">
        <div className="flex h-screen">
          <SidebarNav isOpen={sidebarOpen} onOpenChange={setSidebarOpen} />
          <main className="flex-1 overflow-y-auto bg-background dark:bg-zinc-950">
            <Button 
              variant="ghost" 
              size="icon"
              className="md:hidden m-4 dark:text-white dark:hover:bg-zinc-800"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="container mx-auto p-4 text-foreground dark:text-white">
              <EnterpriseFeature
                title={currentPath.substring(1).split('-').map(word =>
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
                description={FEATURE_DESCRIPTIONS[currentPath]}
              />
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background dark:bg-zinc-950 relative">
      <AnoAI />
      <div className="flex h-screen relative z-10">
        <SidebarNav isOpen={sidebarOpen} onOpenChange={setSidebarOpen} />
        <main className="flex-1 overflow-y-auto bg-transparent">
          <Button 
            variant="ghost" 
            size="icon"
            className="md:hidden m-4 dark:text-white dark:hover:bg-zinc-800 relative z-20"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="container mx-auto p-4 text-foreground dark:text-white relative z-20">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}