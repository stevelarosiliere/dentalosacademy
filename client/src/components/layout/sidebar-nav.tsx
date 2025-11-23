import { Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  Mic2,
  MessagesSquare,
  Video,
  FileVideo,
  Search,
  GhostIcon,
  Layout,
  Trophy,
  LogOut,
  Loader2,
  Crown,
  User,
  Share2,
  Upload,
  Calendar,
  Settings,
  Check,
  X,
  Moon,
  Sun,
  Zap,
  Bot,
  Cpu,
  MessageCircle,
  TrendingUp,
  Users,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
// Removed subscription imports - B2B app with full access
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LucideIcon } from "lucide-react";
import creatorOSLogoNew from "@/assets/creator-os-logo-new.png";

interface Route {
  title: string;
  icon: LucideIcon;
  href: string;
}

export function SidebarNav({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { user, logoutMutation } = useAuth();
  // Removed subscription query - B2B app with full access for all users
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username || "");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const routes: Route[] = [
    {
      title: "Business Management",
      icon: TrendingUp,
      href: "/growth-management",
    },
    {
      title: "Customer Management",
      icon: Users,
      href: "/customer-management",
    },
    {
      title: "Receptionist Agent",
      icon: Headphones,
      href: "/receptionist-agent",
    },
    {
      title: "Social Dashboard",
      icon: Layout,
      href: "/social-dashboard",
    },
    {
      title: "Connect Socials",
      icon: Share2,
      href: "/connect-socials",
    },
    {
      title: "Upload & Schedule Posts",
      icon: Upload,
      href: "/upload-schedule",
    },
    {
      title: "Marketing Agents",
      icon: Bot,
      href: "/active-ai-agents",
    },
    {
      title: "Content Calendar",
      icon: Calendar,
      href: "/content-calendar",
    },
  ];

  // Reset username state when user changes
  useEffect(() => {
    setNewUsername(user?.username || "");
  }, [user?.username]);

  const updateUsernameMutation = useMutation({
    mutationFn: async (username: string) => {
      const response = await apiRequest("/api/user/username", { method: "PATCH", body: { username } });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/user"], data);
      toast({
        title: "Username updated",
        description: "Your username has been updated successfully.",
      });
      setIsEditing(false);
      setDropdownOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update username",
        variant: "destructive",
      });
    },
  });

  const handleUsernameUpdate = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!newUsername || newUsername.trim() === "") {
      toast({
        title: "Error",
        description: "Username cannot be empty",
        variant: "destructive",
      });
      return;
    }

    if (newUsername === user?.username) {
      toast({
        title: "No change",
        description: "Please enter a different username",
      });
      return;
    }

    updateUsernameMutation.mutate(newUsername);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setNewUsername(user?.username || "");
  };

  // Removed subscription loading check - B2B app with full access

  const UserSection = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <DropdownMenu 
          open={dropdownOpen} 
          onOpenChange={setDropdownOpen}
        >
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full flex items-center justify-start gap-2 px-2 h-auto hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <User className="h-5 w-5" />
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium text-foreground dark:text-white">{user?.username}</span>
                <div className="flex items-center gap-1">
                  <Crown className="h-3 w-3 text-yellow-500" />
                  <span className="text-xs text-muted-foreground dark:text-gray-400">
                    Full Access
                  </span>
                </div>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            align="end" 
            className="w-[200px] bg-white dark:bg-gray-900 z-[100]"
            onInteractOutside={(e) => {
              if (isEditing) {
                e.preventDefault();
              }
            }}
          >
            {isEditing ? (
              <form onSubmit={handleUsernameUpdate} className="p-2 space-y-2">
                <Input
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="New username"
                  className="h-8 bg-white dark:bg-gray-800"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      handleCancel();
                    }
                  }}
                />
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    size="sm"
                    className="w-full h-8"
                    disabled={updateUsernameMutation.isPending || !newUsername.trim() || newUsername === user?.username}
                  >
                    {updateUsernameMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    <span className="sr-only">Save username</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="w-full h-8"
                    onClick={handleCancel}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Cancel</span>
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <DropdownMenuItem
                  className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 text-foreground dark:text-white"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsEditing(true);
                    setNewUsername(user?.username || "");
                  }}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Change Username
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                  onClick={() => {
                    logoutMutation.mutate();
                    if (isMobile) {
                      onOpenChange(false);
                    }
                  }}
                  disabled={logoutMutation.isPending}
                >
                  {logoutMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="mr-2 h-4 w-4" />
                  )}
                  Logout
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        
        {/* Theme Toggle */}
        <ThemeToggle className="ml-2" />
      </div>
    </div>
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
          <SheetContent 
            side="left"
            className="p-0 h-full w-full overflow-hidden bg-white dark:bg-gray-900 border-r"
          >
            <nav className="flex flex-col h-full w-full bg-white dark:bg-gray-900">
              <div className="p-4 border-b border-border bg-white dark:bg-gray-900">
                <Link href="/social-dashboard" onClick={() => onOpenChange(false)}>
                  <div className="flex items-center gap-3 hover:opacity-80 cursor-pointer">
                    <img 
                      src={creatorOSLogoNew} 
                      alt="Dental OS Austin Logo" 
                      className="h-10 w-10 object-contain"
                    />
                    <h1 className="text-xl font-bold text-primary dark:text-white">
                      Dental OS Austin
                    </h1>
                  </div>
                </Link>
              </div>

              <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-900">
                <div className="flex flex-col gap-2 p-4">
                  {routes.map((route) => {
                    const Icon = route.icon;
                    return (
                      <Link 
                        key={route.href} 
                        href={route.href}
                        onClick={() => onOpenChange(false)}
                      >
                        <Button
                          variant="ghost"
                          className="w-full justify-start gap-2 h-12 text-base text-foreground dark:text-white dark:hover:text-white"
                        >
                          <Icon className="h-5 w-5" />
                          {route.title}
                        </Button>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 border-t border-border bg-white dark:bg-gray-900">
                <div className="flex flex-col space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-foreground dark:text-white">{user?.username}</span>
                        <div className="flex items-center gap-1">
                          <Crown className="h-3 w-3 text-yellow-500" />
                          <span className="text-xs text-muted-foreground dark:text-gray-400">
                            Full Access
                          </span>
                        </div>
                      </div>
                    </div>
                    <ThemeToggle className="ml-2" />
                  </div>
                  
                  {/* Logout button only shown in mobile view */}
                  <Button
                    variant="destructive"
                    className="w-full justify-center gap-2"
                    onClick={() => {
                      logoutMutation.mutate();
                      onOpenChange(false);
                    }}
                    disabled={logoutMutation.isPending}
                  >
                    {logoutMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}
                    Logout
                  </Button>
                </div>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      ) : (
        <nav className="hidden md:flex flex-col w-64 h-screen border-r bg-background dark:bg-zinc-950">
          <div className="p-4 border-b border-border">
            <Link href="/social-dashboard">
              <div className="flex items-center gap-3 hover:opacity-80 cursor-pointer">
                <img 
                  src={creatorOSLogoNew} 
                  alt="Dental OS Austin Logo" 
                  className="h-10 w-10 object-contain"
                />
                <h1 className="text-xl font-bold text-primary dark:text-white">
                  Dental OS Austin
                </h1>
              </div>
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="flex flex-col gap-2 p-4">
              {routes.map((route) => {
                const Icon = route.icon;
                return (
                  <Link key={route.href} href={route.href}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 h-12 text-base text-foreground dark:text-white dark:hover:text-white"
                    >
                      <Icon className="h-5 w-5" />
                      {route.title}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="p-4 border-t border-border">
            <UserSection />
          </div>
        </nav>
      )}
    </>
  );
}