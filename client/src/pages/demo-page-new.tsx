import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Heart, 
  MessageSquare,
  Plus,
  Mic,
  Send,
  BarChart3,
  ArrowLeft,
  Zap,
  Lock,
  Layout,
  Calendar,
  Share2,
  Upload,
  MessagesSquare,
  MessageSquareText,
  Bot,
  Cpu,
  Settings,
  Menu,
  X,
  Mail,
  Video,
  CreditCard,
  Activity,
  CheckSquare,
  Users2,
  Newspaper,
  Table
} from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { StarBorder } from "@/components/ui/star-border";
import AnoAI from "@/components/ui/animated-shader-background";
import { SiTiktok, SiYoutube, SiLinkedin, SiFacebook, SiInstagram, SiReddit, SiGoogle, SiSnapchat, SiThreads, SiSlack, SiDiscord } from "react-icons/si";
import { TbBrandX } from "react-icons/tb";
import { useState } from "react";
import creatorOSLogo from "@/assets/creator-os-logo.png";

export default function DemoPage() {
  const [, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState("dashboard");

  // Navigation routes
  const routes = [
    { title: "Dashboard", icon: Layout, href: "dashboard" },
    { title: "Content Calendar", icon: Calendar, href: "content-calendar" },
    { title: "Connect Socials", icon: Share2, href: "connect-socials" },
    { title: "Upload & Schedule Posts", icon: Upload, href: "upload-schedule" },
    { title: "Social Messages", icon: MessagesSquare, href: "social-messages" },
    { title: "Social Comments", icon: MessageSquareText, href: "social-comments" },
    { title: "Active AI Agents", icon: Bot, href: "active-ai-agents" },
    { title: "Operating Agents", icon: Cpu, href: "operating-agents" },
    { title: "Custom Tools", icon: Settings, href: "custom-tools" },
  ];

  // Mock data for demo
  const mockStats = {
    totalFollowers: 66545,
    totalViews: 3012734,
    totalLikes: 548985,
    totalPosts: 1067
  };

  const mockPlatforms = [
    {
      platform: "tiktok",
      displayName: "CreatorOS",
      username: "@creatorosai",
      followers: 49600,
      views: 2100000,
      icon: SiTiktok,
      color: "from-pink-500 to-pink-600",
      glowColor: "shadow-pink-500/20"
    },
    {
      platform: "youtube", 
      displayName: "Creator OS",
      username: "@CreatorOSAI",
      followers: 15700,
      views: 425597,
      icon: SiYoutube,
      color: "from-red-500 to-red-600",
      glowColor: "shadow-red-500/20"
    },
    {
      platform: "twitter",
      displayName: "Creator OS",
      username: "@CreatorOSAI", 
      followers: 1127,
      views: 45230,
      icon: TbBrandX,
      color: "from-sky-400 to-sky-500",
      glowColor: "shadow-sky-500/20"
    },
    {
      platform: "instagram",
      displayName: "Creator OS",
      username: "@creatorosai",
      followers: 14,
      views: 892,
      icon: SiInstagram,
      color: "from-[#1bf7da] to-[#1bf7da]",
      glowColor: "shadow-[#1bf7da]/20"
    },
    {
      platform: "facebook",
      displayName: "Creator OS",
      username: "CreatorOSAI",
      followers: 2,
      views: 156,
      icon: SiFacebook,
      color: "from-blue-600 to-blue-700",
      glowColor: "shadow-blue-500/20"
    },
    {
      platform: "linkedin",
      displayName: "Creator OS",
      username: "Creator OS",
      followers: 102,
      views: 3859,
      icon: SiLinkedin,
      color: "from-blue-600 to-blue-700",
      glowColor: "shadow-blue-500/20"
    },
    {
      platform: "reddit",
      displayName: "Creator OS",
      username: "u/CreatorOSAI",
      followers: 847,
      views: 12400,
      icon: SiReddit,
      color: "from-orange-500 to-red-500",
      glowColor: "shadow-orange-500/20"
    },
    {
      platform: "threads",
      displayName: "Creator OS",
      username: "@creatorosai",
      followers: 234,
      views: 5600,
      icon: SiThreads,
      color: "from-gray-800 to-black",
      glowColor: "shadow-gray-500/20"
    },
    {
      platform: "snapchat",
      displayName: "Creator OS",
      username: "creatorosai",
      followers: 512,
      views: 8900,
      icon: SiSnapchat,
      color: "from-yellow-400 to-yellow-500",
      glowColor: "shadow-yellow-500/20"
    },
    {
      platform: "google",
      displayName: "Creator OS Business",
      username: "Creator OS",
      followers: 78,
      views: 2340,
      icon: SiGoogle,
      color: "from-blue-500 to-green-500",
      glowColor: "shadow-blue-500/20"
    }
  ];

  const mockAgents = [
    {
      name: "LinkedIn Outreach Agent",
      status: "Active",
      metrics: { sent: 352, accepted: 94, rate: "26.7%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "we scrape your leads of your exact target market and send connection requests with a personalised message sequence 24/7"
    },
    {
      name: "Video to Shorts",
      status: "Active", 
      metrics: { processed: 12, created: 47, score: "78%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "turn your long form youtube videos to viral short form content with an AI reframe, AI analysis and AI virality score agent system"
    },
    {
      name: "Instagram Warm Lead Outbound Agent",
      status: "Active",
      metrics: { leads: 286, contacted: 178, converted: "31%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "scrapes likes and comments from your posts weekly, then sends 100 targeted DMs daily with your offer to warm leads"
    },
    {
      name: "Instagram Warm Lead Scraper Organic",
      status: "Active",
      metrics: { scraped: 1247, qualified: 423, score: "92%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "qualifies the leads that were scraped from the likes and comments by filtering with 5 unique datapoints"
    },
    {
      name: "Instagram Warm Lead Scraper Ads",
      status: "Active",
      metrics: { ads: 156, leads: 89, quality: "85%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "qualifies the leads that were scraped from the likes, comments, shares, follows, and page visits from your ad campaign, weekly"
    },
    {
      name: "YouTube Competitor Idea Scraper",
      status: "Active",
      metrics: { videos: 234, ideas: 67, trending: "94%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "checks all of your competitors posts for the day, puts the new uploads into a transcript scrape and breaks down the video concept in a summary with key learning points"
    },
    {
      name: "Instagram Competitor Idea Scraper",
      status: "Active",
      metrics: { posts: 578, concepts: 142, viral: "87%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "monitors your competitors' Instagram posts daily and extracts trending content concepts with viral potential analysis"
    },
    {
      name: "Google VEO 3 Content Machine",
      status: "Active",
      metrics: { videos: 45, renders: 127, quality: "96%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "generates high-quality video content using Google's VEO 3 AI model with automated scripting and visual optimization"
    },
    {
      name: "Inbound Phone Agent",
      status: "Active",
      metrics: { calls: 89, handled: 84, satisfaction: "95%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "handles all incoming business calls with AI-powered responses, appointment booking, and customer inquiry routing"
    },
    {
      name: "Inbound WhatsApp Agent",
      status: "Active",
      metrics: { messages: 234, responses: 228, resolved: "93%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "manages all WhatsApp business inquiries with automated responses, lead qualification, and escalation to sales team"
    },
    {
      name: "FAQ Chatbot Agent",
      status: "Active",
      metrics: { queries: 445, answered: 421, accuracy: "95%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "answers common customer questions instantly from your knowledge base with 24/7 availability and escalation protocols"
    },
    {
      name: "Short Form Competitor Idea Scraper",
      status: "Active",
      metrics: { clips: 892, ideas: 267, viral: "89%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "tracks competitors' TikTok, Instagram Reels, and YouTube Shorts daily to extract viral content patterns and trending hooks"
    },
    {
      name: "Podcast Outreach Agent",
      status: "Active",
      metrics: { pitches: 89, responses: 23, bookings: 8 },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "finds the exact people you want on your podcast, and invites them to be a guest, 24/7"
    },
    {
      name: "Facebook Messenger Agent",
      status: "Active",
      metrics: { messages: 147, responses: 142, resolved: "96%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "a conversational agent that has access to all your business tools needed to help customers that're inquiring about your products/services"
    },
    {
      name: "Twitter Outreach Agent", 
      status: "Active",
      metrics: { sent: 184, replies: 42, rate: "22.8%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "we scrape your leads of your exact target market and send DMs with a personalised message sequence 24/7"
    },
    {
      name: "Thumbnail Generator + LoRA Agent",
      status: "Active",
      metrics: { generated: 342, trained: 18, quality: "94%" },
      color: "from-[#1bf7da] to-[#1bf7da]",
      description: "creates custom thumbnails using trained LoRA models specific to your brand style, generates multiple variations daily with A/B testing capabilities"
    }
  ];

  const renderDashboardContent = () => (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="backdrop-blur-sm bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Total Followers</p>
                <p className="text-2xl font-bold text-foreground dark:text-white">{mockStats.totalFollowers.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-[#1bf7da]" />
            </div>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-sm bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Total Views</p>
                <p className="text-2xl font-bold text-foreground dark:text-white">{mockStats.totalViews.toLocaleString()}</p>
              </div>
              <Eye className="h-8 w-8 text-[#1bf7da]" />
            </div>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-sm bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Total Likes</p>
                <p className="text-2xl font-bold text-foreground dark:text-white">{mockStats.totalLikes.toLocaleString()}</p>
              </div>
              <Heart className="h-8 w-8 text-[#1bf7da]" />
            </div>
          </CardContent>
        </Card>
        <Card className="backdrop-blur-sm bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Total Posts</p>
                <p className="text-2xl font-bold text-foreground dark:text-white">{mockStats.totalPosts.toLocaleString()}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-[#1bf7da]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Operating Agents */}
      <div>
        <h2 className="text-2xl font-bold mb-6 text-foreground dark:text-white">Operating Agents</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Chief Operating Agent */}
          <Card className="backdrop-blur-sm bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground dark:text-white">Chief Operating Agent</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">Active</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="h-40 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 overflow-y-auto space-y-2">
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs text-right">
                  <strong>You:</strong> Show me today's email performance
                </div>
                <div className="bg-[#1bf7da]/20 dark:bg-[#1bf7da]/10 p-2 rounded text-xs">
                  <strong>COO:</strong> Email campaign sent to 2,847 subscribers. Open rate: 42.3% (above industry avg). Click rate: 8.7%. 127 hot leads identified for follow-up.
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input 
                  type="text" 
                  placeholder="Type your message..." 
                  className="flex-1 px-3 py-2 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-foreground dark:text-white placeholder:text-muted-foreground disabled:opacity-50"
                  disabled
                />
                <Button size="sm" disabled className="px-3 py-2 bg-[#1bf7da] text-black opacity-50">
                  <Send className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Chief Management Agent */}
          <Card className="backdrop-blur-sm bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground dark:text-white">Chief Management Agent</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">Active</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="h-40 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 overflow-y-auto space-y-2">
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs text-right">
                  <strong>You:</strong> What's our top performing agent this month?
                </div>
                <div className="bg-[#1bf7da]/20 dark:bg-[#1bf7da]/10 p-2 rounded text-xs">
                  <strong>CMO:</strong> LinkedIn Outreach Agent leads with 26.8% acceptance rate, 342 connections made. Instagram Lead Scraper follows with 92% qualification accuracy and 423 qualified leads.
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input 
                  type="text" 
                  placeholder="Type your message..." 
                  className="flex-1 px-3 py-2 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-foreground dark:text-white placeholder:text-muted-foreground disabled:opacity-50"
                  disabled
                />
                <Button size="sm" disabled className="px-3 py-2 bg-[#1bf7da] text-black opacity-50">
                  <Send className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Social Media Platforms */}
      <div>
        <h2 className="text-2xl font-bold mb-2 text-foreground dark:text-white">Connected Social Platforms</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0">
          {mockPlatforms.map((platform, index) => {
            const IconComponent = platform.icon;
            return (
              <Card key={index} className="h-full border border-border dark:border-gray-700 bg-background/80 dark:bg-gray-900/80 backdrop-blur-sm">
                  <CardContent className="p-4 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                          <IconComponent className="w-5 h-5 text-gray-600 dark:text-white" />
                        </div>
                        <div className="w-3 h-3 bg-[#1bf7da] rounded-full flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-white dark:bg-gray-900 rounded-full" />
                        </div>
                      </div>
                      <Plus className="h-4 w-4 text-muted-foreground dark:text-gray-400" />
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <div>
                        <h3 className="font-semibold text-foreground dark:text-white text-sm">{platform.displayName}</h3>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">{platform.username}</p>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground dark:text-gray-400">Followers</span>
                          <span className="text-foreground dark:text-white font-medium">{platform.followers.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground dark:text-gray-400">Views</span>
                          <span className="text-foreground dark:text-white font-medium">{platform.views.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderContentCalendar = () => {
    // All platforms with their colors and icons
    const platforms = [
      { platform: 'linkedin', post: 'Professional Update', icon: SiLinkedin, color: '#0077b5' },
      { platform: 'reddit', post: 'Community Discussion', icon: SiReddit, color: '#ff4500' },
      { platform: 'tiktok', post: 'Viral Content', icon: SiTiktok, color: '#ff0050' },
      { platform: 'google', post: 'Business Listing', icon: SiGoogle, color: '#4285f4' },
      { platform: 'youtube', post: 'Video Content', icon: SiYoutube, color: '#ff0000' },
      { platform: 'facebook', post: 'Social Update', icon: SiFacebook, color: '#1877f2' },
      { platform: 'instagram', post: 'Visual Story', icon: SiInstagram, color: '#e4405f' },
      { platform: 'twitter', post: 'Quick Update', icon: TbBrandX, color: '#1da1f2' },
      { platform: 'snapchat', post: 'Story Content', icon: SiSnapchat, color: '#fffc00' },
      { platform: 'threads', post: 'Thread Update', icon: SiThreads, color: '#000000' }
    ];

    // Generate posts for each day - every day gets 10+ posts across all platforms
    const generateDayPosts = (dayNumber: number) => {
      const dayPosts = [];
      const basePostsPerDay = 10;
      const extraPosts = dayNumber % 5; // Some days have more posts
      
      for (let i = 0; i < basePostsPerDay + extraPosts; i++) {
        const platform = platforms[i % platforms.length];
        const postVariations = [
          'Morning Update', 'Tutorial', 'Behind Scenes', 'Tips & Tricks', 'Product Launch',
          'Industry News', 'Client Success', 'Team Highlight', 'Educational Content', 'Trending Topic',
          'Live Session', 'Q&A', 'Case Study', 'How-To Guide', 'Weekly Recap'
        ];
        
        dayPosts.push({
          ...platform,
          post: postVariations[i % postVariations.length]
        });
      }
      
      return dayPosts;
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground dark:text-white">Content Calendar</h2>
          <Button disabled className="opacity-60 bg-[#1bf7da] text-black hover:bg-[#16d4b8]">
            + Schedule Post
          </Button>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {/* Calendar Header */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground dark:text-gray-400">
              {day}
            </div>
          ))}
          {/* Calendar Days */}
          {Array.from({ length: 35 }, (_, i) => {
            const dayNumber = (i % 30) + 1;
            const dayPosts = generateDayPosts(dayNumber);
            
            return (
              <Card key={i} className="aspect-square p-1 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700 overflow-hidden">
                <div className="text-xs text-muted-foreground dark:text-gray-400 mb-1">{dayNumber}</div>
                <div className="h-full flex flex-col">
                  {/* Platform Icons - Fill the entire day to show "full of posts" */}
                  <div className="flex-1 grid grid-cols-5 gap-0.5 content-start">
                    {dayPosts.slice(0, 20).map((post: any, postIndex: number) => {
                      const IconComponent = post.icon;
                      return (
                        <div
                          key={postIndex}
                          className="aspect-square rounded-sm flex items-center justify-center bg-[#1bf7da]/80"
                        >
                          <IconComponent className="w-3 h-3 text-black" />
                        </div>
                      );
                    })}
                  </div>
                  {/* Post count indicator */}
                  <div className="text-[7px] text-center text-[#1bf7da] font-medium mt-1">
                    7 platforms | 50 posts
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
        
        {/* Summary */}
        <div className="text-center">
          <div className="text-sm text-[#1bf7da] font-medium">
            10 platforms | 1500 posts
          </div>
        </div>
        
        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-xs">
          {platforms.map((platform, index) => {
            const IconComponent = platform.icon;
            return (
              <div key={index} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: platform.color }}
                >
                  <IconComponent className="w-2 h-2 text-white" />
                </div>
                <span className="text-muted-foreground dark:text-gray-400 capitalize">
                  {platform.platform}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderConnectSocials = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground dark:text-white">Connect Social Platforms</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {mockPlatforms.map((platform, index) => {
          const IconComponent = platform.icon;
          return (
            <Card key={index} className="p-6 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                    <IconComponent className="w-6 h-6 text-gray-600 dark:text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground dark:text-white">{platform.displayName}</h3>
                    <p className="text-sm text-muted-foreground dark:text-gray-400">{platform.username}</p>
                  </div>
                </div>
                <div className="w-6 h-6 bg-[#1bf7da] rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white dark:bg-gray-900 rounded-full"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Followers</span>
                  <span className="font-medium text-foreground dark:text-white">{platform.followers.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Status</span>
                  <span className="text-[#1bf7da] dark:text-[#1bf7da]">Connected</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );

  const renderUploadSchedule = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground dark:text-white">Upload & Schedule Posts</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-4 text-foreground dark:text-white">Upload Media</h3>
          <div className="border-2 border-dashed border-[#1bf7da]/50 dark:border-[#1bf7da]/30 rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-[#1bf7da]" />
            <p className="text-muted-foreground dark:text-gray-400 mb-2">Drop files here or click to upload</p>
            <p className="text-xs text-muted-foreground dark:text-gray-500">MP4 for videos, JPG, PNG, or WEBP for images</p>
            <Button disabled className="mt-4 opacity-60">Browse Files</Button>
          </div>
        </Card>
        <Card className="p-6 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-4 text-foreground dark:text-white">Post Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground dark:text-white">Caption</label>
              <Textarea disabled placeholder="Write your caption..." className="opacity-60" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground dark:text-white">Platforms</label>
              <div className="flex flex-wrap gap-2">
                {['TikTok', 'YouTube', 'Instagram', 'Threads', 'Twitter', 'LinkedIn', 'Reddit', 'Snapchat'].map(platform => (
                  <Badge key={platform} variant="secondary" className="bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]">
                    {platform}
                  </Badge>
                ))}
              </div>
            </div>
            <Button disabled className="w-full opacity-60 bg-[#1bf7da] text-black hover:bg-[#16d4b8]">
              Schedule Post
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderActiveAIAgents = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground dark:text-white">Active AI Agents</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockAgents.map((agent, index) => (
          <StarBorder key={index} className="p-4">
            <Card className="h-full border-0 bg-transparent">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm text-foreground dark:text-white">{agent.name}</h3>
                  <Badge variant="secondary" className="text-xs bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]">
                    {agent.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 gap-3 mb-4">
                  {Object.entries(agent.metrics).map(([key, value], metricIndex) => (
                    <div key={key} className="relative">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-muted-foreground dark:text-gray-400 capitalize">{key}</span>
                        <span className="text-sm font-bold bg-gradient-to-r from-[#1bf7da] to-[#16d4b8] bg-clip-text text-transparent">
                          {value}
                        </span>
                      </div>
                      <div className="w-full bg-muted dark:bg-gray-800 rounded-full h-1.5">
                        <div 
                          className="bg-gradient-to-r from-[#1bf7da] to-[#16d4b8] h-1.5 rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${typeof value === 'string' && value.includes('%') 
                              ? parseInt(value.replace('%', ''))
                              : Math.min((parseInt(String(value).replace(/[^\d]/g, '')) / 1000) * 100, 100)
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                {agent.description && (
                  <div className="mt-3 pt-3 border-t border-muted dark:border-gray-700">
                    <p className="text-xs text-muted-foreground dark:text-gray-400 italic">
                      {agent.description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </StarBorder>
        ))}
      </div>
    </div>
  );

  const renderSocialMessages = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground dark:text-white">Social Messages</h2>
      
      {/* Instagram Messages Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-foreground dark:text-white flex items-center gap-2">
              <SiInstagram className="w-5 h-5 text-[#1bf7da]" />
              Instagram Conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { name: "John Smith", time: "2m ago", preview: "Thanks for the quick response!" },
              { name: "Emily Davis", time: "15m ago", preview: "Love your latest post!" },
              { name: "Alex Johnson", time: "1h ago", preview: "When is the next launch?" }
            ].map((conv, i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/50 dark:bg-gray-800/50 cursor-pointer hover:bg-muted dark:hover:bg-gray-800">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm text-foreground dark:text-white">{conv.name}</span>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">{conv.time}</span>
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400 truncate">{conv.preview}</div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-foreground dark:text-white">John Smith - Instagram</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-4 h-64 overflow-y-auto">
              <div className="flex justify-start">
                <div className="bg-muted dark:bg-gray-800 p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-foreground dark:text-white">Hi! I saw your recent post about the new product launch. Very impressive!</p>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">10:30 AM</span>
                </div>
              </div>
              <div className="flex justify-end">
                <div className="bg-[#1bf7da] p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-black">Thank you! We're really excited about it. Would you like to know more details?</p>
                  <span className="text-xs text-black/70">10:32 AM</span>
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-muted dark:bg-gray-800 p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-foreground dark:text-white">Thanks for the quick response!</p>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">10:35 AM</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Input disabled placeholder="Type your message..." className="opacity-60" />
              <Button disabled className="opacity-60">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Facebook Messages Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-foreground dark:text-white flex items-center gap-2">
              <SiFacebook className="w-5 h-5 text-blue-500" />
              Facebook Conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { name: "Sarah Johnson", time: "5m ago", preview: "Perfect! Looking forward to it." },
              { name: "Mike Brown", time: "20m ago", preview: "Can you send me the details?" },
              { name: "Lisa Wilson", time: "2h ago", preview: "Great customer service!" }
            ].map((conv, i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/50 dark:bg-gray-800/50 cursor-pointer hover:bg-muted dark:hover:bg-gray-800">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm text-foreground dark:text-white">{conv.name}</span>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">{conv.time}</span>
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400 truncate">{conv.preview}</div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-foreground dark:text-white">Sarah Johnson - Facebook</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-4 h-64 overflow-y-auto">
              <div className="flex justify-start">
                <div className="bg-muted dark:bg-gray-800 p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-foreground dark:text-white">When will the new product be available? I'm very interested in purchasing.</p>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">2:15 PM</span>
                </div>
              </div>
              <div className="flex justify-end">
                <div className="bg-[#1bf7da] p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-black">Great question! We're launching next month. I'll add you to our early access list.</p>
                  <span className="text-xs text-black/70">2:18 PM</span>
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-muted dark:bg-gray-800 p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-foreground dark:text-white">Perfect! Looking forward to it.</p>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">2:20 PM</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Input disabled placeholder="Type your message..." className="opacity-60" />
              <Button disabled className="opacity-60">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Twitter Messages Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-foreground dark:text-white flex items-center gap-2">
              <TbBrandX className="w-5 h-5 text-sky-500" />
              Twitter Conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { name: "David Chen", time: "3m ago", preview: "Maybe a joint webinar? I'll send you some ideas." },
              { name: "Rachel Adams", time: "30m ago", preview: "Loved your latest thread!" },
              { name: "Tom Garcia", time: "1h ago", preview: "Let's connect and discuss" }
            ].map((conv, i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/50 dark:bg-gray-800/50 cursor-pointer hover:bg-muted dark:hover:bg-gray-800">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm text-foreground dark:text-white">{conv.name}</span>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">{conv.time}</span>
                </div>
                <div className="text-xs text-muted-foreground dark:text-gray-400 truncate">{conv.preview}</div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-foreground dark:text-white">David Chen - Twitter</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-4 h-64 overflow-y-auto">
              <div className="flex justify-start">
                <div className="bg-muted dark:bg-gray-800 p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-foreground dark:text-white">Loved your thread about AI automation! Would love to collaborate.</p>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">4:45 PM</span>
                </div>
              </div>
              <div className="flex justify-end">
                <div className="bg-[#1bf7da] p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-black">Thanks! I'd be interested. What kind of collaboration did you have in mind?</p>
                  <span className="text-xs text-black/70">4:47 PM</span>
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-muted dark:bg-gray-800 p-3 rounded-lg max-w-xs">
                  <p className="text-sm text-foreground dark:text-white">Maybe a joint webinar? I'll send you some ideas.</p>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">4:50 PM</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Input disabled placeholder="Type your message..." className="opacity-60" />
              <Button disabled className="opacity-60">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderSocialComments = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground dark:text-white">Social Comments</h2>
        <div className="flex gap-2 flex-wrap">
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiTiktok className="w-3 h-3" />
            TikTok
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiYoutube className="w-3 h-3" />
            YouTube
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiInstagram className="w-3 h-3" />
            Instagram
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiFacebook className="w-3 h-3" />
            Facebook
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <TbBrandX className="w-3 h-3" />
            Twitter
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiLinkedin className="w-3 h-3" />
            LinkedIn
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiReddit className="w-3 h-3" />
            Reddit
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiThreads className="w-3 h-3" />
            Threads
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiSnapchat className="w-3 h-3" />
            Snapchat
          </div>
          <div className="bg-[#1bf7da] text-black px-3 py-1 rounded-full text-sm flex items-center gap-1">
            <SiGoogle className="w-3 h-3" />
            Google
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          {
            platform: "TikTok",
            platformIcon: SiTiktok,
            post: "10 AI Tools That Will Change Your Business",
            comments: [
              { user: "@techguru2024", comment: "This is amazing! Which one do you recommend for beginners?", time: "5m ago", replies: 2 },
              { user: "@startuplife", comment: "Already using 3 of these. Game changers!", time: "12m ago", replies: 0 },
              { user: "@aiexpert", comment: "Great list! You should add Claude to this.", time: "25m ago", replies: 1 }
            ]
          },
          {
            platform: "YouTube",
            platformIcon: SiYoutube,
            post: "How I Grew My Business with AI Automation",
            comments: [
              { user: "BusinessGrowth101", comment: "This video just saved me 10 hours a week!", time: "1h ago", replies: 3 },
              { user: "EntrepreneurMike", comment: "Can you make a tutorial on the LinkedIn automation?", time: "2h ago", replies: 1 },
              { user: "AINewbie", comment: "Just subscribed! This content is gold.", time: "3h ago", replies: 0 }
            ]
          },
          {
            platform: "Instagram",
            platformIcon: SiInstagram,
            post: "Behind the Scenes: AI Content Creation",
            comments: [
              { user: "@creativestudio", comment: "The process looks so smooth! What tools do you use?", time: "30m ago", replies: 1 },
              { user: "@designerlife", comment: "This workflow is incredible. Thanks for sharing!", time: "45m ago", replies: 0 },
              { user: "@contentcreator", comment: "Game changer for my agency!", time: "1h ago", replies: 2 }
            ]
          },
          {
            platform: "Facebook",
            platformIcon: SiFacebook,
            post: "5 Ways AI is Transforming Small Business",
            comments: [
              { user: "Sarah Johnson", comment: "Finally someone explains this in simple terms!", time: "20m ago", replies: 4 },
              { user: "Mike Chen", comment: "Implementing these strategies next week.", time: "35m ago", replies: 1 },
              { user: "Lisa Williams", comment: "Shared with my whole team. Thank you!", time: "50m ago", replies: 0 }
            ]
          }
        ].map((postData, index) => (
          <Card key={index} className="bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da] flex items-center gap-1">
                  <postData.platformIcon className="w-3 h-3" />
                  {postData.platform}
                </Badge>
                <CardTitle className="text-lg text-foreground dark:text-white">{postData.post}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {postData.comments.map((comment, i) => (
                <div key={i} className="border-l-2 border-[#1bf7da]/50 dark:border-[#1bf7da]/30 pl-4 py-2">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-foreground dark:text-white">{comment.user}</span>
                      <postData.platformIcon className="w-4 h-4 text-[#1bf7da]" />
                    </div>
                    <span className="text-xs text-muted-foreground dark:text-gray-400">{comment.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground dark:text-gray-300 mb-2">{comment.comment}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled className="opacity-60 text-xs">
                      Reply ({comment.replies})
                    </Button>
                    <Button size="sm" variant="outline" disabled className="opacity-60 text-xs">
                      <Heart className="h-3 w-3 mr-1" />
                      Like
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderOperatingAgents = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground dark:text-white">Operating Agents</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          {
            name: "Chief Operating Agent",
            description: "Real-time business operations and analytics",
            status: "Active",
            lastActive: "2 minutes ago"
          },
          {
            name: "Chief Management Agent", 
            description: "Strategic planning and team coordination",
            status: "Active",
            lastActive: "5 minutes ago"
          }
        ].map((agent, index) => (
          <Card key={index} className="bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg text-foreground dark:text-white">{agent.name}</CardTitle>
                <Badge variant="secondary" className="bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]">
                  {agent.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground dark:text-gray-400">{agent.description}</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="h-32 bg-muted/50 dark:bg-gray-800/50 rounded-lg p-3 text-sm overflow-y-auto">
                  <div className="space-y-2">
                    <div className="text-right">
                      <div className="bg-[#1bf7da] text-black p-2 rounded-lg inline-block max-w-xs text-xs">
                        Show me today's key metrics
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="bg-muted dark:bg-gray-700 p-2 rounded-lg inline-block max-w-xs text-xs text-foreground dark:text-white">
                        {index === 0 
                          ? "Hello! I'm your Chief Operating Agent. I can help you streamline operations, optimize workflows, and automate processes. What would you like to work on?"
                          : "Hello! I'm your Chief Management Agent. I can assist with strategic planning, team coordination, and decision-making processes. How can I help you today?"
                        }
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input disabled placeholder="Message..." className="opacity-60" />
                  <Button size="sm" disabled className="opacity-60">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Available Tools/Statistics Section - Bottom */}
                <div className="border-t pt-3">
                  <p className="text-xs text-muted-foreground dark:text-gray-400 mb-2">
                    {index === 0 ? "Available Tools" : "Available Statistics"}
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {index === 0 ? (
                      // Chief Operating Agent - Available Tools
                      [
                        { icon: Mail, label: "Gmail", color: "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400" },
                        { icon: Calendar, label: "Calendar", color: "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400" },
                        { icon: Video, label: "Zoom", color: "bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" },
                        { icon: CreditCard, label: "Stripe", color: "bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400" },
                        { icon: Activity, label: "Health", color: "bg-pink-100 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400" },
                        { icon: CheckSquare, label: "To Do", color: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400" },
                        { icon: Users2, label: "Contacts", color: "bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]" },
                        { icon: Newspaper, label: "News", color: "bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400" },
                        { Component: SiSlack, label: "Slack", color: "bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]" },
                        { Component: SiDiscord, label: "Discord", color: "bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400" }
                      ].map((tool, toolIndex) => {
                        const IconComponent = tool.icon || tool.Component;
                        return (
                          <div key={toolIndex} className="flex flex-col items-center text-center">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tool.color}`}>
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <span className="text-xs text-muted-foreground dark:text-gray-400 mt-1">{tool.label}</span>
                          </div>
                        );
                      })
                    ) : (
                      // Chief Management Agent - Available Statistics
                      [
                        { icon: Table, label: "LinkedIn Agent", color: "bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" },
                        { icon: Table, label: "Instagram Agent", color: "bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]" },
                        { icon: Table, label: "Video to Shorts", color: "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400" },
                        { icon: Table, label: "Inbound Call Agent", color: "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400" },
                        { icon: Table, label: "WhatsApp Agent", color: "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400" },
                        { icon: Table, label: "YouTube Scraper", color: "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400" },
                        { icon: Table, label: "Podcast Agent", color: "bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400" },
                        { icon: Table, label: "FAQ Chatbot", color: "bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400" },
                        { icon: Table, label: "VEO 3 Machine", color: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400" },
                        { icon: Table, label: "Twitter Agent", color: "bg-sky-100 text-sky-600 dark:bg-sky-900/20 dark:text-sky-400" }
                      ].map((stat, statIndex) => (
                        <div key={statIndex} className="flex flex-col items-center text-center">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                            <Table className="w-4 h-4" />
                          </div>
                          <span className="text-xs text-muted-foreground dark:text-gray-400 mt-1">{stat.label}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                
                {/* Example Prompts Section */}
                <div className="mt-4 pt-3 border-t border-muted dark:border-gray-700">
                  <p className="text-xs font-bold text-muted-foreground dark:text-gray-400 mb-2">Example Prompts</p>
                  <div className="space-y-1">
                    {index === 0 ? (
                      // Chief Operating Agent prompts
                      <>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"send an email to my marketing team saying to talk about the new airtop api integration"</span>
                        </p>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"tell me all the leads that have been added to my hot leads this week?"</span>
                        </p>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"what is my whop strap health stats for the month?"</span>
                        </p>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"add daniel.jones@email.com to the stripe customer list, and send him an invoice due today for the creator OS system"</span>
                        </p>
                      </>
                    ) : (
                      // Chief Management Agent prompts
                      <>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"tell me the overall new stats from all the agents and tables today"</span>
                        </p>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"how many inbound calls did the office get today?"</span>
                        </p>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"what are the linkedin outreach agent stats for the month, what are the projections, how is it performing compared to other months?"</span>
                        </p>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">
                          <span className="font-bold">"how is the website traffic to conversion rate today"</span>
                        </p>
                      </>
                    )}
                  </div>
                </div>
                
                <p className="text-xs text-muted-foreground dark:text-gray-500">Last active: {agent.lastActive}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderCustomTools = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground dark:text-white">Custom Tools</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { name: "Database Manager", icon: "🗄️", description: "Manage and query your data", usage: "234 queries today" },
          { name: "API Builder", icon: "🔗", description: "Create custom API endpoints", usage: "12 APIs active" },
          { name: "Automation Studio", icon: "⚙️", description: "Build workflow automations", usage: "45 workflows running" },
          { name: "Custom Integrations", icon: "🔌", description: "Connect external services", usage: "8 integrations active" },
          { name: "AI Model Manager", icon: "🤖", description: "Train and deploy AI models", usage: "3 models training" },
          { name: "System Monitor", icon: "📊", description: "Monitor system performance", usage: "99.9% uptime" }
        ].map((tool, index) => (
          <StarBorder key={index} className="p-4">
            <Card className="h-full border-0 bg-transparent">
              <CardContent className="p-4">
                <div className="text-center mb-4">
                  <div className="text-3xl mb-2">{tool.icon}</div>
                  <h3 className="font-semibold text-sm text-foreground dark:text-white">{tool.name}</h3>
                </div>
                <p className="text-xs text-muted-foreground dark:text-gray-400 text-center mb-3">{tool.description}</p>
                <div className="text-center">
                  <Badge variant="secondary" className="text-xs bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]">
                    {tool.usage}
                  </Badge>
                </div>
                <Button disabled className="w-full mt-3 opacity-60 bg-[#1bf7da] text-black text-xs">
                  Launch Tool
                </Button>
              </CardContent>
            </Card>
          </StarBorder>
        ))}
      </div>
    </div>
  );

  const renderPlaceholderPage = (title: string) => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground dark:text-white">{title}</h2>
      <Card className="backdrop-blur-sm bg-background/80 dark:bg-gray-900/80 border-border dark:border-gray-700">
        <CardContent className="p-8 text-center">
          <Settings className="w-16 h-16 mx-auto mb-4 text-[#1bf7da]" />
          <h3 className="text-lg font-semibold mb-2 text-foreground dark:text-white">Demo Page</h3>
          <p className="text-muted-foreground dark:text-gray-400 mb-4">
            This is a preview of the {title} page. All functionality is disabled in demo mode.
          </p>
          <Button disabled className="opacity-60 bg-muted dark:bg-gray-800 text-muted-foreground dark:text-gray-500">
            View Full Feature
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "dashboard":
        return renderDashboardContent();
      case "content-calendar":
        return renderContentCalendar();
      case "connect-socials":
        return renderConnectSocials();
      case "upload-schedule":
        return renderUploadSchedule();
      case "active-ai-agents":
        return renderActiveAIAgents();
      case "social-messages":
        return renderSocialMessages();
      case "social-comments":
        return renderSocialComments();
      case "operating-agents":
        return renderOperatingAgents();
      case "custom-tools":
        return renderCustomTools();
      default:
        const currentRoute = routes.find(r => r.href === currentPage);
        return renderPlaceholderPage(currentRoute?.title || "Page");
    }
  };

  return (
    <div className="min-h-screen bg-background dark:bg-gray-950 text-foreground dark:text-white relative flex">
      <AnoAI />
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-background/95 dark:bg-gray-900/95 backdrop-blur-sm border-r border-border dark:border-gray-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-border dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-white dark:bg-zinc-800 rounded-lg flex items-center justify-center">
                <img 
                  src={creatorOSLogo} 
                  alt="Creator OS Logo" 
                  className="h-6 w-6 object-contain"
                />
              </div>
              <span className="text-lg font-bold text-foreground dark:text-white">Creator OS</span>
              <Badge variant="secondary" className="ml-auto text-xs bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
                DEMO
              </Badge>
            </div>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {routes.map((route) => {
              const IconComponent = route.icon;
              return (
                <button
                  key={route.href}
                  onClick={() => setCurrentPage(route.href)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    currentPage === route.href
                      ? "bg-[#1bf7da]/20 text-[#1bf7da] dark:bg-[#1bf7da]/10 dark:text-[#1bf7da]"
                      : "text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white hover:bg-muted/50 dark:hover:bg-gray-800/50"
                  )}
                >
                  <IconComponent className="h-4 w-4" />
                  {route.title}
                </button>
              );
            })}
          </nav>
          <div className="p-4 border-t border-border dark:border-gray-800">
            <Button
              variant="outline"
              onClick={() => navigate("/")}
              className="w-full gap-2 border-border dark:border-gray-700 text-foreground dark:text-white hover:bg-muted dark:hover:bg-gray-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top header */}
        <div className="sticky top-0 z-30 border-b border-border dark:border-gray-700 bg-background/95 dark:bg-gray-900/95 backdrop-blur-sm">
          <div className="flex items-center justify-between p-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden text-foreground dark:text-white hover:bg-muted dark:hover:bg-gray-800"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-semibold capitalize text-foreground dark:text-white">
                {routes.find(r => r.href === currentPage)?.title || "Dashboard"}
              </h1>
            </div>
            <Badge variant="secondary" className="bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
              <Lock className="h-3 w-3 mr-1" />
              DEMO MODE
            </Badge>
          </div>
        </div>

        {/* Page content */}
        <div className="p-6 bg-background/50 dark:bg-gray-950/80 min-h-screen">
          {renderCurrentPage()}
        </div>
      </div>


    </div>
  );
}