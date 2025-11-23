import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarBorder } from "@/components/ui/star-border";
import { Link } from "wouter";
import { 
  Settings, 
  Wrench, 
  Code, 
  Database, 
  Globe,
  Cpu,
  Bot,
  Video
} from "lucide-react";
import creatorOSLogo from "@/assets/creator-os-logo.png";

export default function CustomToolsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Custom Tools</h2>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-emerald-600 border-emerald-200">
            Enterprise Access
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Video to Shorts Tool */}
        <StarBorder>
          <Card className="h-full hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-red-600" />
                <CardTitle className="text-lg">Video to Shorts</CardTitle>
              </div>
              <CardDescription>
                Convert YouTube videos to viral short-form content with KLAP AI
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Projects</span>
                  <span className="font-medium">2 Active</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shorts Created</span>
                  <span className="font-medium">6 Ready</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="text-xs bg-green-50 text-green-700">Live</Badge>
                </div>
              </div>
              <Link href="/video-to-shorts" className="w-full">
                <Button className="w-full">
                  <img 
                    src="/attached_assets/Craetor OS logo no background _1754961269021.png" 
                    alt="Creator OS" 
                    className="h-4 w-4 mr-2 object-contain"
                  />
                  Convert Videos
                </Button>
              </Link>
            </CardContent>
          </Card>
        </StarBorder>

        {/* Database Manager Tool */}
        <StarBorder>
          <Card className="h-full hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-lg">Database Manager</CardTitle>
              </div>
              <CardDescription>
                Direct database access and management tools for your Creator OS data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tables</span>
                  <span className="font-medium">12 Active</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Records</span>
                  <span className="font-medium">2.4k Total</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="text-xs">Ready</Badge>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Manage Database
              </Button>
            </CardContent>
          </Card>
        </StarBorder>

        {/* API Builder Tool */}
        <StarBorder>
          <Card className="h-full hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Code className="h-5 w-5 text-purple-600" />
                <CardTitle className="text-lg">API Builder</CardTitle>
              </div>
              <CardDescription>
                Create custom API endpoints and webhooks for your workflows
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Endpoints</span>
                  <span className="font-medium">8 Active</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Requests</span>
                  <span className="font-medium">1.2k Today</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="text-xs">Online</Badge>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                <Code className="h-4 w-4 mr-2" />
                Build APIs
              </Button>
            </CardContent>
          </Card>
        </StarBorder>

        {/* Automation Studio */}
        <StarBorder>
          <Card className="h-full hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <img 
                  src={creatorOSLogo} 
                  alt="Creator OS" 
                  className="h-5 w-5 object-contain"
                />
                <CardTitle className="text-lg">Automation Studio</CardTitle>
              </div>
              <CardDescription>
                Build custom automation workflows and triggers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Workflows</span>
                  <span className="font-medium">5 Running</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Executions</span>
                  <span className="font-medium">342 Today</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="text-xs">Active</Badge>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                <img 
                  src="/attached_assets/Craetor OS logo no background _1754961269021.png" 
                  alt="Creator OS" 
                  className="h-4 w-4 mr-2 object-contain"
                />
                Create Workflow
              </Button>
            </CardContent>
          </Card>
        </StarBorder>

        {/* Custom Integrations */}
        <StarBorder>
          <Card className="h-full hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-green-600" />
                <CardTitle className="text-lg">Custom Integrations</CardTitle>
              </div>
              <CardDescription>
                Connect external services and APIs to your platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Connections</span>
                  <span className="font-medium">12 Active</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Sync Rate</span>
                  <span className="font-medium">98.5%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="text-xs">Synced</Badge>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                <Globe className="h-4 w-4 mr-2" />
                Add Integration
              </Button>
            </CardContent>
          </Card>
        </StarBorder>

        {/* AI Model Manager */}
        <StarBorder>
          <Card className="h-full hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-indigo-600" />
                <CardTitle className="text-lg">AI Model Manager</CardTitle>
              </div>
              <CardDescription>
                Configure and manage AI models for your agents
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Models</span>
                  <span className="font-medium">6 Available</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Usage</span>
                  <span className="font-medium">2.8k Calls</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="text-xs">Ready</Badge>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                <Bot className="h-4 w-4 mr-2" />
                Manage Models
              </Button>
            </CardContent>
          </Card>
        </StarBorder>

        {/* System Monitor */}
        <StarBorder>
          <Card className="h-full hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-red-600" />
                <CardTitle className="text-lg">System Monitor</CardTitle>
              </div>
              <CardDescription>
                Monitor system performance and resource usage
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">CPU Usage</span>
                  <span className="font-medium">24%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Memory</span>
                  <span className="font-medium">1.2GB</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="text-xs">Healthy</Badge>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                <Cpu className="h-4 w-4 mr-2" />
                View Metrics
              </Button>
            </CardContent>
          </Card>
        </StarBorder>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Custom Tool Builder
            </CardTitle>
            <CardDescription>
              Create your own custom tools and utilities for your Creator OS workspace
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button className="flex-1">
                <Code className="h-4 w-4 mr-2" />
                Build Custom Tool
              </Button>
              <Button variant="outline" className="flex-1">
                <Settings className="h-4 w-4 mr-2" />
                Tool Templates
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}