import { Switch, Route, Redirect } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import AuthPage from "@/pages/auth-page";
import FeaturesPage from "@/pages/features-page";
import { ProtectedRoute } from "./lib/protected-route";
import { DashboardLayout } from "./components/layout/dashboard-layout";
import { SubscriptionGuard } from "./lib/subscription-guard";
import { useEffect } from "react";
import { initGA } from "./lib/analytics";
import { useAnalytics } from "./hooks/use-analytics";
import TextToSpeechPage from "@/pages/text-to-speech";
import VoiceCloningPage from "@/pages/voice-cloning";
import VideoCloningPage from "@/pages/video-cloning";
import MyVideosPage from "@/pages/my-videos";
import ContentResearchPage from "@/pages/content-research";
import CelebGhostwriterPage from "@/pages/celeb-ghostwriter";
import SocialDashboardPage from "@/pages/social-dashboard";
import AnalyticsPage from "@/pages/analytics-page";
import CreatorGamesPage from "@/pages/creator-games";
import ProfilePage from "@/pages/profile-page";
import PlansPage from "@/pages/plans-page";
import AIPodcastPage from "@/pages/ai-podcast";
import ConnectSocialsPage from "@/pages/connect-socials-page";
import UploadSchedulePage from "@/pages/upload-schedule-page";
import SocialAccountsPage from "@/pages/social-accounts-page";
import ContentCalendarPage from "@/pages/content-calendar-page";
import SocialAnalyticsPage from "@/pages/social-analytics-page";
import PostStatisticsPage from "@/pages/post-statistics-page";
import SocialMessagesPage from "@/pages/social-messages";
import MessagesDebugPage from "@/pages/messages-debug";
import MessagesViewPage from "@/pages/messages-view";
import ForgotPasswordPage from "@/pages/forgot-password-page";
import ResetPasswordPage from "@/pages/reset-password-page";
import ActiveAIAgentsPage from "@/pages/active-ai-agents-page";
import OperatingAgentsPage from "@/pages/operating-agents-page";
import CustomToolsPage from "@/pages/custom-tools-page";
import VideoToShortsPage from "@/pages/video-to-shorts-page";
import CustomImageModelPage from "@/pages/custom-image-model-page";
import CustomImageTrainerPage from "@/pages/custom-image-trainer-page";
import CreateNewModelPage from "@/pages/create-new-model-page";
import BusinessCompetitorAgentPage from "@/pages/business-competitor-agent-page";
import PerplexityCompetitorAgentPage from "@/pages/perplexity-competitor-agent-page";
import TikTokCompetitorAgentPage from "@/pages/tiktok-competitor-agent-page";
import TwitterCompetitorAgentPage from "@/pages/twitter-competitor-agent-page";
import PostCommentsPage from "@/pages/post-comments-page";
import PostAnalyticsPage from "@/pages/post-analytics-page";
import DemoPage from "@/pages/demo-page-new";
import HeygenVideoClonePage from "@/pages/heygen-video-clone-page";
import GrowthManagementPage from "@/pages/growth-management";
import CustomerManagementPage from "@/pages/customer-management";
import ReceptionistAgentPage from "@/pages/receptionist-agent";

function Router() {
  // Track page views when routes change
  useAnalytics();
  
  return (
    <Switch>
      {/* Root redirect to home */}
      <Route path="/">
        <Redirect to="/home" />
      </Route>

      {/* Public routes */}
      <Route path="/home" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/demo" component={DemoPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      <Route path="/features/:feature?" component={FeaturesPage} />

      {/* Protected routes with dashboard layout */}
      <ProtectedRoute
        path="/dashboard"
        component={() => (
          <DashboardLayout>
            <HomePage />
          </DashboardLayout>
        )}
      />

      {/* Social Media Features - Available to Core and Pro */}
      <ProtectedRoute
        path="/social-dashboard"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <SocialDashboardPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/connect-socials"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <ConnectSocialsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/upload-schedule"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <UploadSchedulePage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/content-calendar"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <ContentCalendarPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/post-comments"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <PostCommentsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/growth-management"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <GrowthManagementPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/customer-management"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <CustomerManagementPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/receptionist-agent"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <ReceptionistAgentPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />

      {/* Other Protected Routes */}
      <ProtectedRoute
        path="/text-to-speech"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <TextToSpeechPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/voice-cloning"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <VoiceCloningPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/video-cloning"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <VideoCloningPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/my-videos"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <MyVideosPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/content-research"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <ContentResearchPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/ghostwriter"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <CelebGhostwriterPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/analytics"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <AnalyticsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/creator-games"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <CreatorGamesPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/profile"
        component={() => (
          <DashboardLayout>
            <ProfilePage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/profile/plans"
        component={() => (
          <DashboardLayout>
            <PlansPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/plans"
        component={() => (
          <DashboardLayout>
            <PlansPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/ai-podcast"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <AIPodcastPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/social-accounts"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <SocialAccountsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/social-analytics"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <SocialAnalyticsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/post-statistics"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <PostStatisticsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/social-messages"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <SocialMessagesPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/messages-debug"
        component={() => (
          <DashboardLayout>
            <MessagesDebugPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/messages-view"
        component={() => (
          <DashboardLayout>
            <MessagesViewPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/active-ai-agents"
        component={() => (
          <DashboardLayout>
            <ActiveAIAgentsPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/operating-agents"
        component={() => (
          <DashboardLayout>
            <OperatingAgentsPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/custom-tools"
        component={() => (
          <DashboardLayout>
            <CustomToolsPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/video-to-shorts"
        component={() => (
          <DashboardLayout>
            <VideoToShortsPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/custom-image-model"
        component={() => (
          <DashboardLayout>
            <CustomImageModelPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/custom-image-trainer"
        component={() => (
          <DashboardLayout>
            <CustomImageTrainerPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/create-new-model"
        component={() => (
          <DashboardLayout>
            <CreateNewModelPage />
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/business-competitor-agent"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <BusinessCompetitorAgentPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/perplexity-competitor-agent"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <PerplexityCompetitorAgentPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/tiktok-competitor-agent"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <TikTokCompetitorAgentPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/twitter-competitor-agent"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <TwitterCompetitorAgentPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/post-comments"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <PostCommentsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/post-analytics"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <PostAnalyticsPage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <ProtectedRoute
        path="/video-clone"
        component={() => (
          <DashboardLayout>
            <SubscriptionGuard>
              <HeygenVideoClonePage />
            </SubscriptionGuard>
          </DashboardLayout>
        )}
      />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Initialize Google Analytics when app loads
  useEffect(() => {
    // Verify required environment variable is present
    if (!import.meta.env.VITE_GA_MEASUREMENT_ID) {
      console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    } else {
      initGA();
    }
  }, []);

  return (
    <>
      <Router />
      <Toaster />
    </>
  );
}

export default App;