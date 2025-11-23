import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Loader2 } from "lucide-react";
import {
  SiBluesky,
  SiFacebook,
  SiInstagram,
  SiLinkedin,
  SiPinterest,
  SiReddit,
  SiTelegram,
  SiTiktok,
  SiX,
  SiYoutube,
} from "react-icons/si";
import { FaMapMarker } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { AyrshareUserResponse } from "@shared/schema";

const platformIcons: Record<string, React.ComponentType<any>> = {
  bluesky: SiBluesky,
  facebook: SiFacebook,
  instagram: SiInstagram,
  linkedin: SiLinkedin,
  pinterest: SiPinterest,
  reddit: SiReddit,
  telegram: SiTelegram,
  tiktok: SiTiktok,
  twitter: SiX,
  youtube: SiYoutube,
  gmb: FaMapMarker,
};

export default function SocialAccountsPage() {
  const { toast } = useToast();

  const { data: accounts, isLoading } = useQuery<AyrshareUserResponse>({
    queryKey: ["/api/ayrshare/user"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/ayrshare/user");
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch Ayrshare user data: ${errorText}`);
      }
      return response.json();
    },
    onSettled: (data, error) => {
      if (error) {
        toast({
          title: "Error",
          description: "Failed to fetch social accounts: " + error.message,
          variant: "destructive",
        });
      }
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Connected Social Accounts</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {accounts?.displayNames?.map((account, index) => {
          const IconComponent = platformIcons[account.platform.toLowerCase()];
          const isActive = accounts.activeSocialAccounts?.includes(account.platform.toLowerCase());

          return (
            <Card key={index} className={`bg-card ${isActive ? 'border-primary' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  {IconComponent && (
                    <div className="flex-shrink-0">
                      <IconComponent className={`w-8 h-8 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {account.displayName}
                    </p>
                    {isActive ? (
                      <>
                        <p className="text-xs text-primary">
                          {account.username || 'Connected'}
                        </p>
                        {account.profileUrl && (
                          <a
                            href={account.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-muted-foreground hover:text-primary"
                          >
                            View Profile
                          </a>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Not Connected
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}