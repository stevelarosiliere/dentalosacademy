import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Crown, CheckCircle2, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function VideoCloning() {
  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-8">
      {/* Feature Access Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-purple-500" />
            Video Cloning Generation
          </CardTitle>
          <CardDescription>
            Create AI-powered video content with unlimited access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold">
                  <div className="flex items-center gap-2">
                    <span>Full Video Cloning Access</span>
                    <Badge variant="default" className="bg-purple-500">
                      Unlimited
                    </Badge>
                  </div>
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Generate unlimited video content with AI cloning technology
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm text-green-500">Available</span>
              </div>
            </div>

            {/* Feature Benefits */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">AI Video Generation</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Unlimited Generations</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">High-Quality Output</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Multiple Video Formats</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Information */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Information</CardTitle>
          <CardDescription>
            Your B2B account includes unlimited video cloning capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Monthly Usage</h4>
              <p className="text-sm">Unlimited - No restrictions</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Video Quality</h4>
              <p className="text-sm">Premium AI video generation included</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">File Formats</h4>
              <p className="text-sm">MP4, AVI, and other formats supported</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}