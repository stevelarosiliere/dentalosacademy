import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Crown, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-8">
      {/* Account Access Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Account Access
          </CardTitle>
          <CardDescription>
            Your B2B account information and access level
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold">
                  <div className="flex items-center gap-2">
                    <span>Full Access Account</span>
                    <Badge variant="default" className="bg-yellow-500">
                      Unlimited
                    </Badge>
                  </div>
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Complete access to all Creator OS features and tools
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm text-green-500">Active</span>
              </div>
            </div>

            {/* Feature Access */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Unlimited AI Agents</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Social Media Management</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Content Generation</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Analytics Dashboard</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Video Generation</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm">Priority Support</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>
            Manage your account settings and preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Account Type</h4>
              <p className="text-sm">B2B Enterprise Account</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Access Level</h4>
              <p className="text-sm">Full Platform Access</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Usage Limits</h4>
              <p className="text-sm">Unlimited usage across all features</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}