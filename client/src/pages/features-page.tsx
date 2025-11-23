import { useLocation, useNavigate } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FeaturesPage() {
  const [location, navigate] = useLocation();
  const feature = location.split("/")[2]; // Gets the feature from the URL

  const getFeatureContent = () => {
    switch (feature) {
      case "text-to-speech":
        return {
          title: "Text to Speech",
          description: "Convert your text into natural-sounding speech with advanced AI technology.",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Overview</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Creator OS's Text-to-Speech (TTS) system transforms written content into natural-sounding speech using both public and personal voice options. This feature stands out for its flexibility in handling various content lengths through a token-based system and multi-request capabilities.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Core Features</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-medium mb-2">Token-Based Generation System</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      The TTS engine operates on a token-based system, processing up to 1,200 tokens per generation request. This translates to approximately:
                    </p>
                    <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-300">
                      <li>800-900 words of regular prose</li>
                      <li>600-700 words with complex formatting</li>
                      <li>1000+ words of simple, conversational text</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xl font-medium mb-2">Voice Options</h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-lg font-medium mb-2">Public Voice Library</h4>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                          <li>Professional narration voices for documentaries and educational content</li>
                          <li>Character voices for storytelling and gaming</li>
                          <li>Multiple language options and accents</li>
                          <li>Emotional variation capabilities</li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-lg font-medium mb-2">Personal Voice Creation</h4>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                          <li>Voice cloning capabilities with proper authorization</li>
                          <li>Custom voice training options</li>
                          <li>Personal voice library management</li>
                          <li>Voice sharing settings and privacy controls</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Use Cases</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Storytelling & Creative Writing</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Audiobook creation</li>
                        <li>Interactive story experiences</li>
                        <li>Poetry and prose readings</li>
                        <li>Script readings</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Educational Content</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Course material narration</li>
                        <li>Language learning exercises</li>
                        <li>Educational video voiceovers</li>
                        <li>Interactive learning experiences</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Security & Privacy</h2>
                <Card>
                  <CardContent className="p-6">
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                      <li>End-to-end encryption for voice data</li>
                      <li>Secure storage of personal voices</li>
                      <li>Comprehensive access control management</li>
                      <li>Usage monitoring and logging capabilities</li>
                      <li>Customizable privacy settings for voice sharing</li>
                    </ul>
                  </CardContent>
                </Card>
              </section>
            </div>
          )
        };
      case "video-cloning":
        return {
          title: "Video Cloning",
          description: "Create professional videos with AI-powered cloning technology",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Overview</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Creator OS's Video Cloning system, powered by the innovative RPC2.0 model, enables users to generate authentic video content using any combination of video and voice clones. The system supports up to 750 characters per generation with multi-video capabilities, allowing for seamless creation of longer-form content up to 2000 characters in a single click.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Core Technology</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-medium mb-2">RPC2.0 Model</h3>
                    <p className="text-gray-600 dark:text-gray-300">
                      The proprietary RPC2.0 video generation model represents the cutting edge in synthetic media creation:
                    </p>
                    <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-300">
                      <li>Advanced facial movement synthesis</li>
                      <li>Precise lip-sync coordination</li>
                      <li>Natural gesture generation</li>
                      <li>Emotional expression mapping</li>
                      <li>High-fidelity output resolution</li>
                      <li>Real-time processing capabilities</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xl font-medium mb-2">Character Limit System</h3>
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                      <li>750 characters per individual generation</li>
                      <li>Up to 3 simultaneous video generations</li>
                      <li>Combined total of 2000 characters in one click</li>
                      <li>Automatic content optimization for length</li>
                      <li>Smart scene transitions between segments</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Content Types</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">User-Generated Content</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Social media content creation</li>
                        <li>Viral video production</li>
                        <li>Interactive storytelling</li>
                        <li>Fan content development</li>
                        <li>Community engagement materials</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">E-commerce</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Product demonstrations</li>
                        <li>Virtual try-ons</li>
                        <li>Customer testimonials</li>
                        <li>Brand ambassador videos</li>
                        <li>Sales presentations</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Security and Compliance</h2>
                <Card>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-medium mb-2">Content Verification</h3>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                          <li>Digital watermarking</li>
                          <li>Authentication systems</li>
                          <li>Usage tracking</li>
                          <li>Rights management</li>
                          <li>Content moderation</li>
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-xl font-medium mb-2">Privacy Protection</h3>
                        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                          <li>Secure processing</li>
                          <li>Data encryption</li>
                          <li>Usage permissions</li>
                          <li>Content restrictions</li>
                          <li>Rights clearance</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            </div>
          )
        };
      case "analytics":
        return {
          title: "YouTube Analytics",
          description: "Track and analyze your YouTube performance with comprehensive global channel tracking",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Overview</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Ready Player Create's YouTube Analytics system provides comprehensive tracking and analysis of any YouTube channel globally. Through our specialized API integration, users can monitor channel growth, subscriber counts, and view metrics over 30-day periods with unprecedented accuracy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Core Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Global Channel Tracking</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Track any YouTube channel worldwide</li>
                        <li>No channel owner authorization required</li>
                        <li>Real-time data updates</li>
                        <li>Historical data access</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">30-Day Analysis Window</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Subscriber growth/loss</li>
                        <li>Daily view counts</li>
                        <li>Engagement rates</li>
                        <li>Content performance</li>
                        <li>Posting frequency</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Data Visualization</h2>
                <Card>
                  <CardContent className="p-6">
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                      <li>Interactive growth charts</li>
                      <li>Subscriber trend analysis</li>
                      <li>View count graphs</li>
                      <li>Performance comparisons</li>
                      <li>Custom date range selection</li>
                    </ul>
                  </CardContent>
                </Card>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Practical Applications</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Competitor Analysis</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Track competitor growth</li>
                        <li>Identify successful content</li>
                        <li>Monitor posting strategies</li>
                        <li>Analyze audience engagement</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Market Research</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Identify niche leaders</li>
                        <li>Track industry trends</li>
                        <li>Measure market growth</li>
                        <li>Discover emerging creators</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Growth Strategy</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Benchmark performance</li>
                        <li>Set realistic goals</li>
                        <li>Track campaign success</li>
                        <li>Optimize posting times</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Creator Academy Support</h2>
                <Card>
                  <CardContent className="p-6">
                    <p className="mb-4 text-gray-600 dark:text-gray-300">Pro and Enterprise users receive:</p>
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                      <li>Expert analysis guidance</li>
                      <li>Strategy consultations</li>
                      <li>Trend interpretation</li>
                      <li>Performance optimization tips</li>
                    </ul>
                  </CardContent>
                </Card>
              </section>
            </div>
          )
        };
      case "creator-games":
        return {
          title: "Creator Games",
          description: "Monthly competition for Enterprise users to accelerate channel growth and engage with the community",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Overview</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  The Creator Games is an exclusive monthly competition for Enterprise users of Ready Player Create, designed to foster growth, encourage engagement, and build community within the Creator Academy. This unique feature transforms channel growth into an exciting competitive event, bringing together creators to challenge themselves and learn from each other.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Competition Structure</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Timeline</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Competition runs monthly from the 1st to the last day</li>
                        <li>Real-time tracking of subscriber growth</li>
                        <li>Daily leaderboard updates</li>
                        <li>End-of-month final rankings</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Eligibility</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Open to all Enterprise users</li>
                        <li>Automatic enrollment for qualified accounts</li>
                        <li>Active YouTube channel required</li>
                        <li>Creator Academy membership included</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Growth Tracking</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Metrics Monitored</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Net subscriber growth</li>
                        <li>Percentage growth rate</li>
                        <li>Daily growth velocity</li>
                        <li>Engagement metrics</li>
                        <li>Content consistency</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Leaderboard System</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Real-time rankings</li>
                        <li>Growth percentage display</li>
                        <li>Daily movement indicators</li>
                        <li>Achievement badges</li>
                        <li>Milestone celebrations</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Community Engagement</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Creator Academy Integration</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Access to growth strategies</li>
                        <li>Peer learning opportunities</li>
                        <li>Expert mentorship sessions</li>
                        <li>Strategy sharing workshops</li>
                        <li>Best practice discussions</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Networking Opportunities</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Monthly creator meetups</li>
                        <li>Strategy sharing sessions</li>
                        <li>Collaboration opportunities</li>
                        <li>Community challenges</li>
                        <li>Success story spotlights</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>
            </div>
          )
        };
      case "academy":
        return {
          title: "Creator Academy",
          description: "Intensive growth program to help content creators achieve their first 10,000 subscribers within 100 days",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Overview</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  The Creator Academy is an intensive growth program hosted on Skool.com, designed to help content creators achieve their first 10,000 subscribers within 100 days. While available to the public at $67/month, this valuable resource is included free of charge for all Pro and Enterprise Creator OS users.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Program Structure</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">100-Day Growth Framework</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Day-by-day content strategy</li>
                        <li>Milestone tracking</li>
                        <li>Growth acceleration techniques</li>
                        <li>Performance monitoring</li>
                        <li>Achievement checkpoints</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Learning Pathways</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Content strategy development</li>
                        <li>Audience growth tactics</li>
                        <li>Engagement optimization</li>
                        <li>Platform-specific techniques</li>
                        <li>Brand building essentials</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Core Curriculum</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Organic Growth Strategies</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Content optimization techniques</li>
                        <li>Trending topic identification</li>
                        <li>Audience retention tactics</li>
                        <li>Community building methods</li>
                        <li>Engagement optimization</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Platform Integration</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Video clone optimization</li>
                        <li>Voice synthesis implementation</li>
                        <li>Analytics interpretation</li>
                        <li>Multi-platform content adaptation</li>
                        <li>Asset management</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Additional Benefits</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Pro/Enterprise Advantages</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Complimentary access ($67/month value)</li>
                        <li>Priority support</li>
                        <li>Advanced features</li>
                        <li>Early access to updates</li>
                        <li>Exclusive resources</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Ongoing Support</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Regular strategy updates</li>
                        <li>Trend analysis</li>
                        <li>Tool optimization</li>
                        <li>Performance reviews</li>
                        <li>Growth consulting</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>
            </div>
          )
        };
      case "voice-cloning":
        return {
          title: "Voice Cloning",
          description: "Clone and customize voices with RPC Voice Clone 3.0 technology",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Overview</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Creator OS's Instant Voice Cloning feature, powered by RPC Voice Clone 3.0 and RPC Voice Clone Dialogue technology, enables users to create highly accurate voice replications from audio samples. This advanced system supports multiple use cases across the platform's features and offers tiered access based on subscription level.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Technology Stack</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">RPC Voice Clone 3.0</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Advanced voice synthesis engine</li>
                        <li>High-fidelity audio reproduction</li>
                        <li>Natural speech patterns</li>
                        <li>Emotional tone matching</li>
                        <li>Accent preservation</li>
                        <li>Multi-language support</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">RPC Voice Clone Dialogue (Coming Soon)</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Conversational voice synthesis</li>
                        <li>Dynamic response generation</li>
                        <li>Natural dialogue flow</li>
                        <li>Context-aware responses</li>
                        <li>Real-time voice adaptation</li>
                        <li>Interactive capabilities</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Subscription Tiers</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Free Users</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Access to public voice library</li>
                        <li>Pre-verified celebrity voices</li>
                        <li>Historical figure voices</li>
                        <li>Professional narrator voices</li>
                        <li>Character voice collections</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Pro Users</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>5 custom voice clones per month</li>
                        <li>Personal voice creation</li>
                        <li>Full customization options</li>
                        <li>Clone management tools</li>
                        <li>Voice library access</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Enterprise Users</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>20 custom voice clones per month</li>
                        <li>Priority processing</li>
                        <li>Advanced customization</li>
                        <li>Bulk clone creation</li>
                        <li>Premium support</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Integration Points</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Video Generation</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Seamless sync with video clones</li>
                        <li>Perfect lip-sync matching</li>
                        <li>Gesture synchronization</li>
                        <li>Emotional expression matching</li>
                        <li>Multi-take capability</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Voice Generation</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Standalone audio creation</li>
                        <li>Script-to-speech conversion</li>
                        <li>Multiple output formats</li>
                        <li>Custom pacing control</li>
                        <li>Tone adjustment</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Ghostwriting AI Integration</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Personality-matched writing</li>
                        <li>Voice-appropriate phrasing</li>
                        <li>Style consistency</li>
                        <li>Character maintenance</li>
                        <li>Context awareness</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Security Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Rights Management</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Usage permissions</li>
                        <li>Distribution control</li>
                        <li>Access restrictions</li>
                        <li>Audit tracking</li>
                        <li>Compliance monitoring</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Data Protection</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Secure storage</li>
                        <li>Encrypted processing</li>
                        <li>Access controls</li>
                        <li>Usage logging</li>
                        <li>Privacy safeguards</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>
            </div>
          )
        };
      case "ghostwriter":
        return {
          title: "Ghostwriting",
          description: "AI-powered content generation with personalized writing styles using finetuned Anthropic model",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Overview</h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Ready Player Create's Ghostwriting feature leverages a finetuned Anthropic model to transform user stories and scripts into personalized content that matches the writing style and cadence of selected voice personalities. With output capabilities ranging from 500 to 8,000 tokens, this tool enables creators to generate authentic, voice-matched content at scale.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Core Capabilities</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">AI Writing Engine</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Finetuned Anthropic model</li>
                        <li>Style and cadence matching</li>
                        <li>Personality preservation</li>
                        <li>Context awareness</li>
                        <li>Natural language flow</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Output Range</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Minimum: 500 tokens</li>
                        <li>Maximum: 8,000 tokens</li>
                        <li>Flexible length adjustment</li>
                        <li>Multi-part generation</li>
                        <li>Content optimization</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Voice Style Integration</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Style Matching</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Personality trait analysis</li>
                        <li>Speech pattern replication</li>
                        <li>Vocabulary adaptation</li>
                        <li>Tone consistency</li>
                        <li>Cadence matching</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Voice Library Compatibility</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Celebrity voice styles</li>
                        <li>Historical figures</li>
                        <li>Professional presenters</li>
                        <li>Character voices</li>
                        <li>Custom voice clones</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Content Types</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Script Writing</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Video scripts</li>
                        <li>Dialogue sequences</li>
                        <li>Presentation content</li>
                        <li>Character interactions</li>
                        <li>Narrative development</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Story Development</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Plot structures</li>
                        <li>Character development</li>
                        <li>Scene descriptions</li>
                        <li>Narrative arcs</li>
                        <li>Thematic elements</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:silver-gradient">Quality Control</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Style Verification</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Voice consistency check</li>
                        <li>Personality alignment</li>
                        <li>Tone matching</li>
                        <li>Language patterns</li>
                        <li>Expression accuracy</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-medium mb-3">Content Review</h3>
                      <ul className="list-disc list-inside text-gray-600 dark:text-gray-300">
                        <li>Grammar checking</li>
                        <li>Style consistency</li>
                        <li>Flow optimization</li>
                        <li>Context verification</li>
                        <li>Quality assurance</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>
            </div>
          )
        };
      case "content-research":
        return {
          title: "Content Research",
          description: "Research and analyze trending content",
        };
      case "social-integration":
        return {
          title: "Social Channel Integration",
          description: "Seamlessly connect and manage multiple social media channels with powerful integration tools",
          content: (
            <div className="space-y-8">
              <section>
                <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Multi-Platform Integration
                </h2>
                <p className="text-lg font-medium text-gray-700 dark:text-gray-200">
                  Connect and manage your content across all major social media platforms with our powerful integration tools. 
                  Streamline your workflow and maximize your reach with unified analytics and automated publishing.
                </p>
              </section>

              <section>
                <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Supported Platforms
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="border-2 border-purple-500 hover:scale-105 transition-transform duration-300">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold mb-3 text-purple-600">YouTube Integration</h3>
                      <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
                        <li>Channel analytics tracking</li>
                        <li>Video performance metrics</li>
                        <li>Automated content scheduling</li>
                        <li>Engagement monitoring</li>
                        <li>Comment management</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-2 border-blue-500 hover:scale-105 transition-transform duration-300">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold mb-3 text-blue-600">Twitter/X Integration</h3>
                      <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
                        <li>Tweet scheduling</li>
                        <li>Thread creation</li>
                        <li>Engagement analytics</li>
                        <li>Follower growth tracking</li>
                        <li>Hashtag performance</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-2 border-pink-500 hover:scale-105 transition-transform duration-300">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold mb-3 text-pink-600">Instagram Integration</h3>
                      <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
                        <li>Post scheduling</li>
                        <li>Story management</li>
                        <li>Reel optimization</li>
                        <li>Audience insights</li>
                        <li>Content performance</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Key Features
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="border-2 border-indigo-500 hover:shadow-xl transition-shadow duration-300">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold mb-3 text-indigo-600">Unified Dashboard</h3>
                      <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
                        <li>Cross-platform analytics</li>
                        <li>Performance comparisons</li>
                        <li>Content calendar</li>
                        <li>Engagement metrics</li>
                        <li>ROI tracking</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-2 border-indigo-500 hover:shadow-xl transition-shadow duration-300">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold mb-3 text-indigo-600">Automation Tools</h3>
                      <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
                        <li>Smart scheduling</li>
                        <li>Cross-posting</li>
                        <li>Content adaptation</li>
                        <li>Automated reporting</li>
                        <li>Performance optimization</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section>
                <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Advanced Analytics
                </h2>
                <Card className="border-2 border-violet-500 hover:shadow-xl transition-shadow duration-300">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-xl font-bold mb-3 text-violet-600">Performance Metrics</h3>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
                          <li>Cross-platform reach</li>
                          <li>Engagement rates</li>
                          <li>Audience growth</li>
                          <li>Content performance</li>
                          <li>ROI analysis</li>
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold mb-3 text-violet-600">Insights & Reports</h3>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-2">
                          <li>Custom reporting</li>
                          <li>Trend analysis</li>
                          <li>Competitive insights</li>
                          <li>Audience demographics</li>
                          <li>Content recommendations</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>
            </div>
          )
        };
      default:
        return {
          title: "Features",
          description: "Explore our features",
        };
    }
  };

  const content = getFeatureContent();

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="container mx-auto px-4 py-16 pb-32"> {/* Added padding bottom for sticky button */}
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate("/home")}
            className="mb-6 -ml-4 gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>

          <h1 className="text-4xl font-bold mb-6 text-gray-900 dark:silver-gradient">
            {content.title}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            {content.description}
          </p>

          {content.content ? (
            content.content
          ) : (
            <Card className="mb-8">
              <CardContent className="p-6">
                <p className="text-gray-600 dark:text-gray-300">
                  Detailed feature description will be added here.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Sticky Try Now button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm border-t border-gray-200 dark:border-gray-800">
        <div className="container mx-auto max-w-4xl flex justify-end">
          <RainbowButton onClick={() => navigate("/auth")} className="gap-2">
            Try Now <ArrowRight className="h-4 w-4" />
          </RainbowButton>
        </div>
      </div>
    </div>
  );
}