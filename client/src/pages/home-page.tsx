import { Button } from "@/components/ui/button";
import {
  Loader2,
  Star,
  ChevronDown,
  ArrowRight,
  Menu,
  Sun,
  Moon,
  Send,
  Zap,
} from "lucide-react";
import { useLocation } from "wouter";
import React, { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import AnoAI from "@/components/ui/animated-shader-background";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { SiTiktok, SiYoutube, SiLinkedin, SiFacebook, SiInstagram, SiThreads, SiSnapchat, SiReddit } from "react-icons/si";
import { TbBrandX } from "react-icons/tb";
import { WordRotate } from "@/components/ui/word-rotate";
import { Testimonials } from "@/components/ui/testimonials";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StatsShowcase } from "@/components/ui/stats-showcase";
import { BackgroundGradient } from "@/components/ui/background-gradient";
import videoThumbnail from "../../../attached_assets/Untitled design (78)_1752352837135.png";
import creatorOSLogo from "@/assets/creator-os-logo.png";

function TopNavigation() {
  const [, navigate] = useLocation();

  return (
    <nav className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm transition-colors relative z-20">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">

          {/* Centered Logo */}
          <div className="flex items-center gap-2 absolute left-1/2 transform -translate-x-1/2">
            <img 
              src={creatorOSLogo} 
              alt="Dental OS Austin Logo" 
              className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
            />
            <span className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
              Dental OS Austin
            </span>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}

export default function HomePage() {
  const [location] = useLocation();
  const [, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors relative">
      <AnoAI />
      <TopNavigation />
      {/* Hero Section */}
      <section className="py-16 px-4 text-center relative z-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center space-y-4">
            <div className="flex justify-center mb-2">
              <img 
                src={creatorOSLogo} 
                alt="Dental OS Austin Logo" 
                className="h-96 w-96 object-contain"
              />
            </div>

            <div className="flex items-center justify-center gap-4">
              {user ? (
                <>
                  <RainbowButton
                    onClick={() => navigate("/upload-schedule")}
                    className="gap-2"
                  >
                    Enter <ArrowRight className="h-4 w-4" />
                  </RainbowButton>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900"
                    onClick={() => logoutMutation.mutate()}
                    disabled={logoutMutation.isPending}
                  >
                    {logoutMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      'Logout'
                    )}
                  </Button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <RainbowButton
                    onClick={() => navigate("/auth")}
                    className="gap-2"
                  >
                    Get Started <ArrowRight className="h-4 w-4" />
                  </RainbowButton>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
