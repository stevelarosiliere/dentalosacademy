import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  Linkedin, 
  Search,
  MessageSquare,
  Mail,
  Smartphone,
} from 'lucide-react';
import { PixelCard } from '@/components/ui/pixel-card';

interface LinkedinAgentStats {
  totalSent: number;
  totalAccepted: number;
  conversionRate: number;
  status: string;
  lastUpdate: string | null;
}

interface InstagramWarmLeadsStats {
  totalPostsScraped: number;
  totalWarmLeadsScraped: number;
}

interface SmsAgentStats {
  totalSmsSent: number;
  totalDelivered: number;
  deliveryRate: string;
}

interface EmailOutboundStats {
  totalEmailsSent: number;
  totalOpened: number;
  openRate: string;
}

interface SendBlueAgentStats {
  totalMessagesSent: number;
  totalDelivered: number;
  deliveryRate: string;
}

export default function ActiveAIAgentsPage() {
  const [, setLocation] = useLocation();

  // Fetch LinkedIn agent stats with 30-second refresh
  const { data: linkedinStats, isLoading: linkedinLoading } = useQuery<LinkedinAgentStats>({
    queryKey: ['/api/linkedin-agent/stats'],
    refetchInterval: 30000
  });

  // Fetch Instagram Warm Leads stats with 30-second refresh
  const { data: instagramWarmLeadsStats, isLoading: instagramWarmLeadsLoading } = useQuery<InstagramWarmLeadsStats>({
    queryKey: ['/api/instagram-warm-leads/stats'],
    refetchInterval: 30000
  });

  // Fetch SMS Agent stats with 30-second refresh
  const { data: smsAgentStats, isLoading: smsAgentLoading } = useQuery<SmsAgentStats>({
    queryKey: ['/api/sms-agent/stats'],
    refetchInterval: 30000
  });

  // Fetch Email Outbound stats with 30-second refresh
  const { data: emailOutboundStats, isLoading: emailOutboundLoading } = useQuery<EmailOutboundStats>({
    queryKey: ['/api/email-outbound-agent/stats'],
    refetchInterval: 30000
  });

  // Fetch Send Blue Agent stats with 30-second refresh
  const { data: sendBlueStats, isLoading: sendBlueLoading } = useQuery<SendBlueAgentStats>({
    queryKey: ['/api/send-blue-agent/stats'],
    refetchInterval: 30000
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Marketing Agents</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Monitor and manage your AI-powered automation agents with real-time performance metrics
        </p>
      </div>

      {/* Agent Cards Grid */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Agent Performance Overview</h2>
        
        {/* Active Agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* LinkedIn Outreach Agent */}
          <div onClick={() => setLocation('/linkedin-outreach-agent')} className="cursor-pointer">
            <PixelCard variant="blue">
              <div className="text-center">
                <Linkedin className="h-8 w-8 mx-auto mb-3 text-blue-400" />
                <h3 className="text-xl font-bold mb-2">LinkedIn Outreach Agent</h3>
                <p className="text-xs opacity-70 mb-4 px-2">
                  Scrapes people locally, connects with them on LinkedIn, and once they connect, sends an automated message funnel to convert them into clients
                </p>
                
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="text-center">
                    {linkedinLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{linkedinStats?.totalSent || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Sent</div>
                  </div>
                  <div className="text-center">
                    {linkedinLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{linkedinStats?.totalAccepted || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Accepted</div>
                  </div>
                </div>
                
                <div className="text-center">
                  {linkedinLoading ? (
                    <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    <div className="text-xl font-bold">{linkedinStats?.conversionRate?.toFixed(1) || 0}%</div>
                  )}
                  <div className="text-xs opacity-70">Success Rate</div>
                </div>
              </div>
            </PixelCard>
          </div>

          {/* Instagram Warm Leads Scraper */}
          <div onClick={() => setLocation('/instagram-warm-leads-scraper')} className="cursor-pointer">
            <PixelCard variant="pink">
              <div className="text-center">
                <Search className="h-8 w-8 mx-auto mb-3 text-pink-400" />
                <h3 className="text-xl font-bold mb-2">Instagram Warm Leads Scraper</h3>
                <p className="text-xs opacity-70 mb-4 px-2">
                  Scrapes likes and comments from people locally to identify warm leads and potential patients
                </p>
                
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="text-center">
                    {instagramWarmLeadsLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{instagramWarmLeadsStats?.totalPostsScraped || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Posts Scraped</div>
                  </div>
                  <div className="text-center">
                    {instagramWarmLeadsLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{instagramWarmLeadsStats?.totalWarmLeadsScraped || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Warm Leads</div>
                  </div>
                </div>
              </div>
            </PixelCard>
          </div>

          {/* SMS Agent */}
          <div onClick={() => setLocation('/sms-agent')} className="cursor-pointer">
            <PixelCard variant="yellow">
              <div className="text-center">
                <MessageSquare className="h-8 w-8 mx-auto mb-3 text-yellow-400" />
                <h3 className="text-xl font-bold mb-2">SMS Agent</h3>
                <p className="text-xs opacity-70 mb-4 px-2">
                  Retargeting automation that reaches out to existing customers for promotions, appointment reminders, and special offers
                </p>
                
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="text-center">
                    {smsAgentLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{smsAgentStats?.totalSmsSent || 0}</div>
                    )}
                    <div className="text-xs opacity-70">SMS Sent</div>
                  </div>
                  <div className="text-center">
                    {smsAgentLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{smsAgentStats?.totalDelivered || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Delivered</div>
                  </div>
                </div>
                
                <div className="text-center">
                  {smsAgentLoading ? (
                    <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    <div className="text-xl font-bold">{smsAgentStats?.deliveryRate || "0%"}</div>
                  )}
                  <div className="text-xs opacity-70">Delivery Rate</div>
                </div>
              </div>
            </PixelCard>
          </div>

          {/* Email Outbound Agent */}
          <div onClick={() => setLocation('/email-outbound-agent')} className="cursor-pointer">
            <PixelCard variant="blue">
              <div className="text-center">
                <Mail className="h-8 w-8 mx-auto mb-3 text-green-400" />
                <h3 className="text-xl font-bold mb-2">Email Outbound Agent</h3>
                <p className="text-xs opacity-70 mb-4 px-2">
                  Automated email marketing and patient communication for engagement and retention
                </p>
                
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="text-center">
                    {emailOutboundLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{emailOutboundStats?.totalEmailsSent || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Emails Sent</div>
                  </div>
                  <div className="text-center">
                    {emailOutboundLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{emailOutboundStats?.totalOpened || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Opened</div>
                  </div>
                </div>
                
                <div className="text-center">
                  {emailOutboundLoading ? (
                    <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    <div className="text-xl font-bold">{emailOutboundStats?.openRate || "0%"}</div>
                  )}
                  <div className="text-xs opacity-70">Open Rate</div>
                </div>
              </div>
            </PixelCard>
          </div>

          {/* Send Blue Agent */}
          <div onClick={() => setLocation('/send-blue-agent')} className="cursor-pointer">
            <PixelCard variant="default">
              <div className="text-center">
                <Smartphone className="h-8 w-8 mx-auto mb-3 text-blue-400" />
                <h3 className="text-xl font-bold mb-2">Send Blue Agent</h3>
                <p className="text-xs opacity-70 mb-4 px-2">
                  Sends iMessages to local prospects whose emails were scraped for personalized outreach
                </p>
                
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="text-center">
                    {sendBlueLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{sendBlueStats?.totalMessagesSent || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Messages Sent</div>
                  </div>
                  <div className="text-center">
                    {sendBlueLoading ? (
                      <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <div className="text-2xl font-bold">{sendBlueStats?.totalDelivered || 0}</div>
                    )}
                    <div className="text-xs opacity-70">Delivered</div>
                  </div>
                </div>
                
                <div className="text-center">
                  {sendBlueLoading ? (
                    <div className="h-4 w-4 mx-auto animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    <div className="text-xl font-bold">{sendBlueStats?.deliveryRate || "0%"}</div>
                  )}
                  <div className="text-xs opacity-70">Delivery Rate</div>
                </div>
              </div>
            </PixelCard>
          </div>
        </div>
      </div>
    </div>
  );
}