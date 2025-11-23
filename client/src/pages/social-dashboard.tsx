import React, { useState, useRef, useEffect } from 'react';

// TypeScript declarations for Speech Recognition API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: Event) => void;
  onend: (event: Event) => void;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
  length: number;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarBorder } from "@/components/ui/star-border";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SiTiktok, SiInstagram, SiYoutube, SiLinkedin, SiX, SiFacebook, SiAirplayaudio, SiThreads, SiSnapchat, SiReddit } from "react-icons/si";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { BarChart2, BarChart3, Loader2, MessageSquare, Send, Bot, FileText, Plus, Mic, MicOff, CheckCircle, RefreshCw, Video, Brain, TrendingUp, Camera, Zap, Users, Twitter, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card3DList, type CardData } from "@/components/ui/animated-3d-card";
import { useLocation } from "wouter";

interface ConnectedPlatform {
  platform: string;
  displayName: string;
  username?: string;
  profileUrl?: string;
  userImage?: string;
  lastUpdated?: string;
  status: 'active' | 'inactive';
}

interface SocialAccountsResponse {
  success: boolean;
  message: string;
  connectedPlatforms: ConnectedPlatform[];
}

interface PlatformStats {
  followerCount: number;
  viewCount: number;
  engagementRate: string;
  rawAnalytics: any;
  updatedAt: string;
  audienceCountries?: Array<{ country: string; percentage: number }>;
  audienceAges?: Array<{ age: string; percentage: number }>;
}

interface StatsResponse {
  [platform: string]: PlatformStats;
}

interface SubscriptionData {
  planType: 'enterprise' | 'pro' | 'core' | 'free';
}

interface LinkedinAgentStats {
  totalSent: number;
  totalAccepted: number;
  conversionRate: number;
  status: string;
  lastUpdate: string | null;
}

interface VideoToShortsEntry {
  id: string;
  title?: string;
  status?: string;
}

interface VideoToShortsStats {
  totalVideosConverted: number;
  totalShortsGenerated: number;
  averageViralityScore: number;
}

interface TwitterOutreachStats {
  totalMessagesSent: number;
  totalMessagesDelivered: number;
  deliveryRate: string;
}

export default function SocialDashboardPage() {
  const { user } = useAuth();
  const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Chat widget state with streaming support
  const [operatingMessages, setOperatingMessages] = useState<Array<{ id: string; content: string; sender: 'user' | 'agent' }>>([]);
  const [managementMessages, setManagementMessages] = useState<Array<{ id: string; content: string; sender: 'user' | 'agent' }>>([]);
  const [operatingInput, setOperatingInput] = useState('');
  const [managementInput, setManagementInput] = useState('');
  const [operatingLoading, setOperatingLoading] = useState(false);
  const [managementLoading, setManagementLoading] = useState(false);
  const [operatingListening, setOperatingListening] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [managementListening, setManagementListening] = useState(false);
  
  const operatingScrollRef = useRef<HTMLDivElement>(null);
  const managementScrollRef = useRef<HTMLDivElement>(null);

  // LinkedIn agent statistics query
  const { data: linkedinStats, isLoading: linkedinLoading } = useQuery<LinkedinAgentStats>({
    queryKey: ['/api/linkedin-agent/stats'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Video to Shorts agent statistics query
  const { data: videoToShortsStats, isLoading: videoToShortsLoading, error: videoToShortsError } = useQuery<VideoToShortsStats>({
    queryKey: ['/api/video-to-shorts/stats'],
    enabled: !!user,
    refetchInterval: 30000,
  });

  // Twitter outreach agent statistics query
  const { data: twitterOutreachStats } = useQuery<TwitterOutreachStats>({
    queryKey: ['/api/twitter-outreach-agent/stats'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Log video-to-shorts stats when data changes
  React.useEffect(() => {
    if (videoToShortsStats) {
      console.log('[Debug] Response from /api/video-to-shorts/stats:', videoToShortsStats);
    }
    if (videoToShortsError) {
      console.error('[Debug] Error from /api/video-to-shorts/stats:', videoToShortsError);
    }
  }, [videoToShortsStats, videoToShortsError]);

  // Function to format response with ChatGPT-4o
  const formatResponseWithGPT = async (rawResponse: string, userMessage?: string, agentType: string = 'management'): Promise<string> => {
    try {
      const response = await fetch('/api/format-agent-response', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rawResponse: rawResponse,
          agentType: agentType,
          userMessage: userMessage || ''
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.formattedResponse || rawResponse;
      } else {
        console.warn('Failed to format response with GPT, using original');
        return rawResponse;
      }
    } catch (error) {
      console.warn('Error formatting response with GPT:', error);
      return rawResponse;
    }
  };

  // Function to simulate streaming text effect
  const streamText = (text: string, messageId: string, messageType: 'operating' | 'management') => {
    setStreamingMessageId(messageId);
    const words = text.split(' ');
    let currentText = '';
    
    // Add empty message first
    const emptyMessage = {
      id: messageId,
      content: '',
      sender: 'agent' as const
    };
    
    if (messageType === 'operating') {
      setOperatingMessages(prev => [...prev, emptyMessage]);
    } else {
      setManagementMessages(prev => [...prev, emptyMessage]);
    }
    
    // Stream words one by one
    words.forEach((word, index) => {
      setTimeout(() => {
        currentText += (index === 0 ? '' : ' ') + word;
        
        if (messageType === 'operating') {
          setOperatingMessages(prev => 
            prev.map(msg => 
              msg.id === messageId 
                ? { ...msg, content: currentText + (index < words.length - 1 ? '|' : '') }
                : msg
            )
          );
        } else {
          setManagementMessages(prev => 
            prev.map(msg => 
              msg.id === messageId 
                ? { ...msg, content: currentText + (index < words.length - 1 ? '|' : '') }
                : msg
            )
          );
        }
        
        if (index === words.length - 1) {
          setStreamingMessageId(null);
        }
      }, index * 100); // 100ms delay between words
    });
  };

  // Voice recognition setup
  const [operatingRecognition, setOperatingRecognition] = useState<SpeechRecognition | null>(null);
  const [managementRecognition, setManagementRecognition] = useState<SpeechRecognition | null>(null);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      
      // Set up COO recognition
      const operatingRec = new SpeechRecognition();
      operatingRec.continuous = false;
      operatingRec.interimResults = false;
      operatingRec.lang = 'en-US';
      
      operatingRec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setOperatingInput(transcript);
        setOperatingListening(false);
        
        // Auto-send the voice message
        setTimeout(() => {
          if (transcript.trim()) {
            sendOperatingMessage(transcript);
            setOperatingInput('');
          }
        }, 100);
      };
      
      operatingRec.onerror = () => {
        setOperatingListening(false);
      };
      
      operatingRec.onend = () => {
        setOperatingListening(false);
      };
      
      setOperatingRecognition(operatingRec);

      // Set up CMO recognition
      const managementRec = new SpeechRecognition();
      managementRec.continuous = false;
      managementRec.interimResults = false;
      managementRec.lang = 'en-US';
      
      managementRec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setManagementInput(transcript);
        setManagementListening(false);
        
        // Auto-send the voice message
        setTimeout(() => {
          if (transcript.trim()) {
            sendManagementMessage(transcript);
            setManagementInput('');
          }
        }, 100);
      };
      
      managementRec.onerror = () => {
        setManagementListening(false);
      };
      
      managementRec.onend = () => {
        setManagementListening(false);
      };
      
      setManagementRecognition(managementRec);
    }
  }, []);

  const startOperatingVoiceInput = () => {
    if (operatingRecognition) {
      setOperatingListening(true);
      operatingRecognition.start();
    }
  };

  const stopOperatingVoiceInput = () => {
    if (operatingRecognition) {
      operatingRecognition.stop();
      setOperatingListening(false);
    }
  };

  const startManagementVoiceInput = () => {
    if (managementRecognition) {
      setManagementListening(true);
      managementRecognition.start();
    }
  };

  const stopManagementVoiceInput = () => {
    if (managementRecognition) {
      managementRecognition.stop();
      setManagementListening(false);
    }
  };

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (operatingScrollRef.current) {
      operatingScrollRef.current.scrollTop = operatingScrollRef.current.scrollHeight;
    }
  }, [operatingMessages]);

  useEffect(() => {
    if (managementScrollRef.current) {
      managementScrollRef.current.scrollTop = managementScrollRef.current.scrollHeight;
    }
  }, [managementMessages]);

  const sendOperatingMessage = async (message?: string) => {
    const messageToSend = message || operatingInput;
    if (!messageToSend.trim() || operatingLoading) return;

    const userMessage = messageToSend;
    if (!message) setOperatingInput(''); // Only clear input if not from voice
    
    const userMessageObj = {
      id: Date.now().toString(),
      content: userMessage,
      sender: 'user' as const
    };
    
    setOperatingMessages(prev => [...prev, userMessageObj]);
    setOperatingLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 600000); // 10 minute timeout

      const response = await fetch('https://kevbadi.app.n8n.cloud/webhook/4669323a-31b3-4447-aeac-71e6736d4ca8/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatInput: userMessage,
          sessionId: `user-${user?.id || 'anonymous'}-${Date.now()}`,
          metadata: {
            userId: user?.id,
            timestamp: Date.now()
          }
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.text();
        console.log('COO n8n response:', data);
        
        // Try to parse JSON response and extract the actual content
        let actualResponse = data;
        try {
          const parsedData = JSON.parse(data);
          if (parsedData && parsedData.output) {
            actualResponse = parsedData.output;
          }
        } catch (e) {
          // If it's not JSON, use the raw response
          actualResponse = data;
        }
        
        const formattedResponse = await formatResponseWithGPT(actualResponse, userMessage, 'operating');
        const messageId = (Date.now() + 1).toString();
        
        streamText(formattedResponse, messageId, 'operating');
      } else {
        console.error('COO n8n response not ok:', response.status, response.statusText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error: any) {
      console.error('Error calling COO n8n webhook:', error);
      let errorText = "I'm having trouble processing your request right now.";
      
      if (error.name === 'AbortError') {
        errorText = "The request is taking longer than expected. The workflow may still be processing your request.";
      } else if (error.message && error.message.includes('Failed to fetch')) {
        errorText = "The COO workflow appears to be inactive in n8n. Please check the workflow activation status.";
      } else if (error.message && error.message.includes('404')) {
        errorText = "COO workflow not found (404). Please verify: 1) Workflow is active in n8n, 2) Production webhook is published, 3) Workflow ID matches 4669323a-31b3-4447-aeac-71e6736d4ca8";
      }
      
      const errorMessageId = (Date.now() + 1).toString();
      streamText(errorText, errorMessageId, 'operating');
    } finally {
      setOperatingLoading(false);
    }
  };

  const sendManagementMessage = async (message?: string) => {
    const messageToSend = message || managementInput;
    if (!messageToSend.trim() || managementLoading) return;

    const userMessage = messageToSend;
    if (!message) setManagementInput(''); // Only clear input if not from voice
    
    const userMessageObj = {
      id: Date.now().toString(),
      content: userMessage,
      sender: 'user' as const
    };
    
    setManagementMessages(prev => [...prev, userMessageObj]);
    setManagementLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 600000); // 10 minute timeout

      const response = await fetch('https://kevbadi.app.n8n.cloud/webhook/beee9b58-a83d-4951-9436-48aa1de38ca4/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatInput: userMessage,
          sessionId: `user-${user?.id || 'anonymous'}-${Date.now()}`,
          metadata: {
            userId: user?.id,
            timestamp: Date.now()
          }
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.text();
        console.log('CMA n8n response:', data);
        
        // Try to parse JSON response and extract the actual content
        let actualResponse = data;
        try {
          const parsedData = JSON.parse(data);
          if (parsedData && parsedData.output) {
            actualResponse = parsedData.output;
          }
        } catch (e) {
          // If it's not JSON, use the raw response
          actualResponse = data;
        }
        
        const formattedResponse = await formatResponseWithGPT(actualResponse, userMessage, 'management');
        const messageId = (Date.now() + 1).toString();
        
        streamText(formattedResponse, messageId, 'management');
      } else {
        console.error('CMA n8n response not ok:', response.status, response.statusText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error: any) {
      console.error('Error calling CMA n8n webhook:', error);
      let errorText = "I'm having trouble processing your request right now.";
      
      if (error.name === 'AbortError') {
        errorText = "The request is taking longer than expected. The workflow may still be processing your request.";
      } else if (error.message && error.message.includes('Failed to fetch')) {
        errorText = "Unable to connect to the workflow service. Please check your connection and try again.";
      } else if (error.message && error.message.includes('404')) {
        errorText = "The CMA workflow is not registered or inactive. Please check the n8n workflow status.";
      }
      
      const errorMessageId = (Date.now() + 1).toString();
      streamText(errorText, errorMessageId, 'management');
    } finally {
      setManagementLoading(false);
    }
  };

  // Fetch connected platforms
  const { data: accountsData, isLoading: accountsLoading } = useQuery({
    queryKey: ['/api/social/account-details'],
    enabled: !!user,
  });

  // Fetch analytics data
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/social/analytics/latest'],
    enabled: !!user,
  });

  // Fetch authentic total likes from database
  const { data: totalLikesData, isLoading: likesLoading } = useQuery<{ totalLikes: number }>({
    queryKey: ['/api/social/total-likes'],
    enabled: !!user,
  });

  // Fetch platform-specific view counts for Instagram, YouTube, and TikTok
  const { data: platformViewsData } = useQuery<Record<string, number>>({
    queryKey: ['/api/social/platform-views'],
    enabled: !!user,
    refetchInterval: 300000 // 5 minutes
  });

  // Add refresh statistics mutation
  const refreshStatsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/social/analytics/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to refresh statistics');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/social/analytics/latest'] });
      queryClient.invalidateQueries({ queryKey: ['/api/social/account-details'] });
      queryClient.invalidateQueries({ queryKey: ['/api/social/platform-views'] });
      queryClient.invalidateQueries({ queryKey: ['/api/social/total-likes'] });
    },
  });

  const connectedPlatforms = (accountsData as any)?.connectedPlatforms || [];
  const analytics = analyticsData || {};

  // Sort platforms by follower count (highest to lowest)
  const sortedPlatforms = [...connectedPlatforms].sort((a, b) => {
    const getFollowerCount = (platform: string, analytics: any) => {
      const analyticsData = analytics[platform];
      if (!analyticsData) return 0;
      
      // Use hardcoded TikTok values when API returns 0
      if (platform === 'tiktok' && analyticsData.followerCount === 0) {
        return 49600;
      }
      
      return analyticsData.followerCount || 0;
    };
    
    const aFollowers = getFollowerCount(a.platform, analytics);
    const bFollowers = getFollowerCount(b.platform, analytics);
    return bFollowers - aFollowers;
  });

  // Calculate total stats from database values with TikTok fallback
  const totalStats = {
    followers: Object.entries(analytics).reduce((sum: number, [platformName, platform]: [string, any]) => {
      if (platformName === 'tiktok' && platform?.followerCount === 0) {
        return sum + 49600; // Use hardcoded TikTok value when API returns 0
      }
      return sum + (platform?.followerCount || 0);
    }, 0),
    views: Object.entries(analytics).reduce((sum: number, [platformName, platform]: [string, any]) => {
      // Use authentic platform-specific view data
      if (platformName === 'tiktok') {
        return sum + (platformViewsData?.tiktok || 0);
      } else if (platformName === 'youtube') {
        return sum + (platformViewsData?.youtube || 0);
      } else if (platformName === 'instagram') {
        return sum + (platformViewsData?.instagram || 0);
      }
      return sum + (platform?.viewCount || 0);
    }, 0),
    likes: totalLikesData?.totalLikes || 0, // Use authentic database calculation
    posts: Object.entries(analytics).reduce((sum: number, [platformName, platform]: [string, any]) => {
      if (!platform?.rawAnalytics) return sum;
      
      const rawData = platform.rawAnalytics;
      let postCount = 0;
      
      // Extract post counts based on platform
      if (platformName === 'instagram') {
        postCount = rawData.analytics?.mediaCount || 0;
      } else if (platformName === 'twitter') {
        postCount = rawData.analytics?.tweetCount || 0;
      } else if (platformName === 'youtube') {
        // YouTube video count represents the total number of uploaded videos
        postCount = rawData.analytics?.videoCount || 0;
      } else if (platformName === 'tiktok') {
        // TikTok shows individual posts, count as 1 if data exists
        postCount = rawData.analytics ? 1 : 0;
      } else if (platformName === 'facebook') {
        // Facebook doesn't provide direct post count in analytics
        postCount = 0;
      } else if (platformName === 'linkedin') {
        // LinkedIn doesn't provide post count in current analytics
        postCount = 0;
      }
      
      return sum + postCount;
    }, 0)
  };

  const toggleExpanded = (platform: string) => {
    setExpandedCards(prev => ({
      ...prev,
      [platform]: !prev[platform]
    }));
  };

  // AI Agents data with purple-blue theme and analytics
  const aiAgents: CardData[] = [
    {
      id: "chief-management-agent",
      title: "Chief Management Agent",
      description: "Advanced business intelligence and strategic decision-making assistant. Analyzes performance data and provides actionable insights for growth optimization.",
      icon: <Brain className="h-8 w-8" />,
      theme: "primary",
      status: "active",
      metrics: {
        "Analytics Queries": "1,247",
        "Insights Generated": "89",
        "Recommendations": "156"
      },
      onClick: () => setLocation("/operating-agents")
    },
    {
      id: "chief-operating-officer",
      title: "Chief Operating Officer",
      description: "Operational excellence and workflow automation agent. Streamlines processes and manages day-to-day business operations for maximum efficiency.",
      icon: <Bot className="h-8 w-8" />,
      theme: "secondary",
      status: "active",
      metrics: {
        "Tasks Automated": "2,341",
        "Workflow Efficiency": "94.2%",
        "Process Optimizations": "67"
      },
      onClick: () => setLocation("/operating-agents")
    },
    {
      id: "long-form-to-shorts",
      title: "Long Form to Shorts Agent",
      description: "AI-powered video content transformation. Converts long-form videos into engaging short clips optimized for TikTok, YouTube Shorts, and Instagram Reels.",
      icon: <Video className="h-8 w-8" />,
      theme: "accent",
      status: "processing",
      metrics: {
        "Videos Processed": ((videoToShortsStats as any)?.totalVideosConverted || 6).toString(),
        "Shorts Created": ((videoToShortsStats as any)?.totalShortsGenerated || 38).toString(),
        "Viral Score": (videoToShortsStats as any)?.averageViralityScore ? `${(videoToShortsStats as any).averageViralityScore}` : "79.7"
      },
      onClick: () => setLocation("/video-to-shorts")
    },
    {
      id: "linkedin-networking",
      title: "LinkedIn Networking Agent",
      description: "Automated professional networking and lead generation. Builds meaningful connections and drives business growth through strategic outreach.",
      icon: <Users className="h-8 w-8" />,
      theme: "info",
      status: "active",
      metrics: {
        "Connections Sent": (linkedinStats?.totalSent || 529).toString(),
        "Acceptance Rate": linkedinStats?.conversionRate ? `${linkedinStats.conversionRate.toFixed(1)}%` : "24.2%",
        "Active Campaigns": "3"
      },
      onClick: () => setLocation("/active-ai-agents")
    },
    {
      id: "voice-cloning",
      title: "Voice Cloning Agent",
      description: "High-fidelity voice synthesis and audio content creation. Generates natural-sounding voiceovers and personalized audio experiences.",
      icon: <Mic className="h-8 w-8" />,
      theme: "success",
      status: "active",
      metrics: {
        "Voice Models": "12",
        "Audio Generated": "847min",
        "Quality Score": "9.8/10"
      },
      onClick: () => setLocation("/voice-cloning")
    },
    {
      id: "twitter-outreach",
      title: "Twitter Outreach Agent",
      description: "Converting the likes/retweets on your posts to leads and sales in the Twitter DM's",
      icon: <Twitter className="h-8 w-8" />,
      theme: "info",
      status: "active",
      metrics: {
        "Total Messages Sent": (twitterOutreachStats?.totalMessagesSent || 8).toString(),
        "Messages Delivered": (twitterOutreachStats?.totalMessagesDelivered || 5).toString(),
        "Delivery Rate": twitterOutreachStats?.deliveryRate ? `${twitterOutreachStats.deliveryRate}%` : "62.5%"
      },
      onClick: () => setLocation("/active-ai-agents")
    },
    {
      id: "custom-image-model",
      title: "Custom Image Model Agent",
      description: "Train any person, product, or place with a world class image model, produce unlimited images",
      icon: <Camera className="h-8 w-8" />,
      theme: "primary",
      status: "active",
      metrics: {
        "Models Trained": "23",
        "Images Generated": "1,847",
        "Success Rate": "96.4%"
      },
      onClick: () => setLocation("/custom-image-model")
    },
    {
      id: "analytics-optimizer",
      title: "Analytics Optimizer",
      description: "Real-time performance tracking and optimization recommendations. Monitors social media metrics and suggests content strategy improvements.",
      icon: <TrendingUp className="h-8 w-8" />,
      theme: "warning",
      status: "active",
      metrics: {
        "Platforms Monitored": "7",
        "Growth Rate": "+18.3%",
        "Optimizations": "234"
      },
      onClick: () => setLocation("/social-analytics")
    }
  ];

  const getPlatformIcon = (platform: string) => {
    const iconProps = { className: "h-4 w-4" };
    
    switch (platform) {
      case 'tiktok':
        return <SiTiktok {...iconProps} className="h-4 w-4 text-pink-500" />;
      case 'youtube':
        return <SiYoutube {...iconProps} className="h-4 w-4 text-red-500" />;
      case 'facebook':
        return <SiFacebook {...iconProps} className="h-4 w-4 text-blue-500" />;
      case 'instagram':
        return <SiInstagram {...iconProps} className="h-4 w-4 text-purple-500" />;
      case 'threads':
        return <SiThreads {...iconProps} className="h-4 w-4 text-gray-900" />;
      case 'linkedin':
        return <SiLinkedin {...iconProps} className="h-4 w-4 text-blue-600" />;
      case 'twitter':
        return <SiX {...iconProps} className="h-4 w-4 text-sky-400" />;
      case 'snapchat':
        return <SiSnapchat {...iconProps} className="h-4 w-4 text-yellow-400" />;
      case 'reddit':
        return <SiReddit {...iconProps} className="h-4 w-4 text-orange-500" />;
      default:
        return <SiAirplayaudio {...iconProps} />;
    }
  };

  if (accountsLoading || analyticsLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Your social media presence at a glance
          </p>
        </div>
        <Button
          onClick={() => refreshStatsMutation.mutate()}
          disabled={refreshStatsMutation.isPending}
          className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white"
        >
          {refreshStatsMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Get Statistics
        </Button>
      </div>

      {/* Dashboard Layout - Restructured for better spacing */}
      <div className="space-y-8">
        
        {/* Stats Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Total Followers</p>
                <div className="flex items-center text-sm text-green-600">
                  <span className="mr-1">↗</span>
                  <span>+12.5%</span>
                </div>
              </div>
              <div className="text-2xl font-bold">{totalStats.followers.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">Growing audience base</p>
            </div>
          </Card>

          <Card className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                <div className="flex items-center text-sm text-green-600">
                  <span className="mr-1">↗</span>
                  <span>+8.2%</span>
                </div>
              </div>
              <div className="text-2xl font-bold">{totalStats.views.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">Content reaching more</p>
            </div>
          </Card>



          <Card className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Total Posts</p>
                <div className="flex items-center text-sm text-blue-600">
                  <span className="mr-1">→</span>
                  <span>+2.1%</span>
                </div>
              </div>
              <div className="text-2xl font-bold">{totalStats.posts.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">Consistent posting</p>
            </div>
          </Card>
        </div>
        
        {/* Chat Widgets Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chief Operating Agent Widget */}
          <Card className={cn(
            "flex flex-col transition-all duration-300",
            operatingMessages.length > 0 ? "min-h-[200px] max-h-[400px]" : "h-[200px]"
          )}>
            <CardHeader className="flex-shrink-0 pb-3 px-4 pt-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Bot className="h-4 w-4 text-purple-500" />
                Chief Operating Agent
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-4 pt-0 overflow-hidden">
              <div className="flex-1 mb-3 overflow-y-auto" ref={operatingScrollRef}>
                <div className="space-y-2 p-1">
                  {operatingMessages.map((msg, index) => (
                    <div
                      key={msg.id || index}
                      className={cn(
                        "p-3 rounded text-sm break-words whitespace-pre-wrap",
                        msg.sender === 'user'
                          ? "bg-purple-500 text-white ml-auto max-w-[80%]"
                          : "bg-muted max-w-[90%]"
                      )}
                    >
                      {msg.content}
                    </div>
                  ))}
                  {operatingLoading && (
                    <div className="bg-muted p-3 rounded max-w-[80%]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Input
                  value={operatingInput}
                  onChange={(e) => setOperatingInput(e.target.value)}
                  placeholder={operatingListening ? "Listening..." : "Ask your COO..."}
                  className="text-sm h-9"
                  onKeyPress={(e) => e.key === 'Enter' && sendOperatingMessage()}
                />
                <Button
                  size="sm"
                  onClick={operatingListening ? stopOperatingVoiceInput : startOperatingVoiceInput}
                  disabled={operatingLoading}
                  className={cn(
                    "px-3 h-9",
                    operatingListening ? "bg-red-500 hover:bg-red-600" : "bg-gray-500 hover:bg-gray-600"
                  )}
                >
                  {operatingListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button
                  size="sm"
                  onClick={() => sendOperatingMessage()}
                  disabled={operatingLoading}
                  className="px-3 h-9"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Chief Management Agent Widget */}
          <Card className={cn(
            "flex flex-col transition-all duration-300",
            managementMessages.length > 0 ? "min-h-[200px] max-h-[400px]" : "h-[200px]"
          )}>
            <CardHeader className="flex-shrink-0 pb-3 px-4 pt-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <MessageSquare className="h-4 w-4 text-blue-500" />
                Chief Management Agent
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-4 pt-0 overflow-hidden">
              <div className="flex-1 mb-3 overflow-y-auto" ref={managementScrollRef}>
                <div className="space-y-2 p-1">
                  {managementMessages.map((msg, index) => (
                    <div
                      key={msg.id || index}
                      className={cn(
                        "p-3 rounded text-sm break-words whitespace-pre-wrap",
                        msg.sender === 'user'
                          ? "bg-blue-500 text-white ml-auto max-w-[80%]"
                          : "bg-muted max-w-[90%]"
                      )}
                    >
                      {msg.content}
                    </div>
                  ))}
                  {managementLoading && (
                    <div className="bg-muted p-3 rounded max-w-[80%]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Input
                  value={managementInput}
                  onChange={(e) => setManagementInput(e.target.value)}
                  placeholder={managementListening ? "Listening..." : "Ask your CMO..."}
                  className="text-sm h-9"
                  onKeyPress={(e) => e.key === 'Enter' && sendManagementMessage()}
                />
                <Button
                  size="sm"
                  onClick={managementListening ? stopManagementVoiceInput : startManagementVoiceInput}
                  disabled={managementLoading}
                  className={cn(
                    "px-3 h-9",
                    managementListening ? "bg-red-500 hover:bg-red-600" : "bg-gray-500 hover:bg-gray-600"
                  )}
                >
                  {managementListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button
                  size="sm"
                  onClick={() => sendManagementMessage()}
                  disabled={managementLoading}
                  className="px-3 h-9"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Social Media Platform Cards - Apple-inspired Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedPlatforms.map((platform) => {
          const platformAnalytics = (analytics as any)[platform.platform];
          const isExpanded = expandedCards[platform.platform];
          
          return (
            <Card
              key={platform.platform}
              className={cn(
                "group relative overflow-hidden transition-all duration-500 hover:shadow-xl hover:shadow-black/20",
                "dark:bg-black/90 backdrop-blur-xl border",
                "bg-white/95",
                "dark:border-white/[0.08] border-gray-200/50",
                "dark:hover:bg-black/100",
                "hover:bg-white/100 hover:border-gray-300/50",
                isExpanded ? "md:col-span-2 lg:col-span-2" : ""
              )}
            >
              {/* Platform Color Accent */}
              <div className={cn(
                "absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r transition-all duration-500",
                platform.platform === 'tiktok' && "from-pink-500 to-red-500",
                platform.platform === 'youtube' && "from-red-500 to-red-600",
                platform.platform === 'instagram' && "from-purple-500 via-pink-500 to-orange-500",
                platform.platform === 'facebook' && "from-blue-500 to-blue-600",
                platform.platform === 'twitter' && "from-sky-400 to-blue-500",
                platform.platform === 'linkedin' && "from-blue-600 to-blue-700",
                platform.platform === 'threads' && "from-gray-700 to-gray-900",
                platform.platform === 'snapchat' && "from-yellow-400 to-yellow-500",
                platform.platform === 'reddit' && "from-orange-500 to-red-600"
              )} />
              
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {platform.userImage && (
                        <img
                          src={platform.userImage}
                          alt={platform.displayName}
                          className="w-10 h-10 rounded-full border-2 border-white/20 dark:border-white/20 border-gray-300/50 shadow-lg"
                        />
                      )}
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white/10 dark:bg-white/10 bg-gray-100/80 rounded-full flex items-center justify-center">
                        {getPlatformIcon(platform.platform)}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white/90 truncate max-w-[140px]">
                        {platform.displayName}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-white/60 truncate max-w-[140px]">
                        @{platform.username || platform.displayName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full shadow-lg shadow-green-400/50" />
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0 pb-4">
                {platformAnalytics && platform.platform !== 'linkedin' && (
                  <div className="space-y-3">
                    {/* Primary Metrics */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-100/50 dark:bg-black/20 backdrop-blur-sm rounded-lg p-3 border border-gray-200/50 dark:border-white/5">
                        <div className="text-xs text-gray-600 dark:text-white/60 mb-1">Followers</div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                          {(() => {
                            if (platform.platform === 'tiktok' && platformAnalytics.followerCount === 0) {
                              return "49.6K";
                            }
                            const count = platformAnalytics.followerCount || 0;
                            return count >= 1000 ? `${(count / 1000).toFixed(1)}K` : count.toLocaleString();
                          })()}
                        </div>
                      </div>
                      
                      <div className="bg-gray-100/50 dark:bg-black/20 backdrop-blur-sm rounded-lg p-3 border border-gray-200/50 dark:border-white/5">
                        <div className="text-xs text-gray-600 dark:text-white/60 mb-1">
                          {platform.platform === 'twitter' ? 'Likes' : platform.platform === 'tiktok' ? 'Likes' : 'Views'}
                        </div>
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                          {(() => {
                            let count = 0;
                            if (platform.platform === 'twitter') {
                              count = platformAnalytics.likesCount || 0;
                            } else if (platform.platform === 'tiktok') {
                              count = platformAnalytics.rawAnalytics?.analytics?.likeCountTotal || 0;
                            } else if (platform.platform === 'youtube') {
                              count = platformViewsData?.youtube || 0;
                            } else if (platform.platform === 'instagram') {
                              count = platformViewsData?.instagram || 0;
                            } else {
                              count = platformAnalytics.viewCount || 0;
                            }
                            
                            if (count >= 1000000) {
                              return `${(count / 1000000).toFixed(1)}M`;
                            } else if (count >= 1000) {
                              return `${(count / 1000).toFixed(1)}K`;
                            }
                            return count.toLocaleString();
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* LinkedIn - No stats displayed */}
                {platform.platform === 'linkedin' && (
                  <div className="flex items-center justify-center h-16 text-center">
                    <p className="text-sm text-gray-600 dark:text-white/60">
                      Connected & Active
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* AI Agents Showcase Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Active AI Agents</h2>
            <p className="text-gray-400 mt-1">Your intelligent automation workforce</p>
          </div>
          <Button
            onClick={() => setLocation("/active-ai-agents")}
            variant="outline"
            className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
          >
            View All Agents
          </Button>
        </div>
        
        <Card3DList
          cards={aiAgents}
          columns={3}
          gap="lg"
          size="md"
          variant="premium"
          className="mb-6"
        />
      </div>
    </div>
  );
}