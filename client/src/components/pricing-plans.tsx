import { useState } from "react";
import { Crown, Check, Loader2, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Define the feature type with optional highlight property
interface PlanFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

const plans = [
  {
    name: "Free",
    price: "$0",
    planType: "free" as const,
    priceId: "",
    yearlyPrice: "$0",
    features: [
      { text: "Basic Features", included: true },
    ] as PlanFeature[],
  },
  {
    name: "Core",
    price: "$50/month",
    planType: "core" as const,
    priceId: "core_monthly",
    yearlyPrice: "$500/year",
    features: [
      { text: "Core Features", included: true },
      { text: "Advanced Analytics", included: true },
    ] as PlanFeature[],
  },
  {
    name: "Pro",
    price: "$100/month",
    planType: "pro" as const,
    priceId: "pro_monthly",
    yearlyPrice: "$1000/year",
    features: [
      { text: "All Core Features", included: true },
      { text: "Priority Support", included: true },
      { text: "Advanced Tools", included: true },
    ] as PlanFeature[],
  },
  {
    name: "Enterprise",
    price: "$200/month",
    planType: "enterprise" as const,
    priceId: "enterprise_monthly",
    yearlyPrice: "$2000/year",
    features: [
      { text: "All Pro Features", included: true },
      { text: "Custom Integration", included: true },
      { text: "Dedicated Support", included: true },
      { text: "White Label Options", included: true },
    ] as PlanFeature[],
  },
];

export function PricingPlans() {
  const [loading, setLoading] = useState<string | null>(null);
  const [isYearly, setIsYearly] = useState(false);
  const { toast } = useToast();

  // B2B app - All users have full access, no subscription queries needed

  const handleUpgrade = async (plan: typeof plans[number]) => {
    if (plan.planType === "free") return;

    try {
      setLoading(plan.planType);

      // B2B app - All users have full access, skip subscription checks
      if (false) {
        const response = await fetch("/api/stripe/create-portal-session", {
          method: "POST",
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to create portal session");
        }

        const data = await response.json();
        if (!data.url) {
          throw new Error("No portal URL received from server");
        }

        window.location.href = data.url;
        return;
      }

      // B2B app notification
      toast({
        title: "B2B Account Access",
        description: "Your account already has full access to all features. Contact support for custom enterprise solutions.",
        variant: "default",
      });

    } catch (error) {
      console.error("Upgrade error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <section id="pricing" className="py-20 bg-muted/50 dark:bg-zinc-900/50">
      <div className="container mx-auto px-4">
        <Card className="bg-white dark:bg-zinc-900 border-none shadow-lg">
        <CardHeader className="text-center pb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Crown className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              B2B Enterprise Access
            </CardTitle>
          </div>
          <CardDescription className="text-lg max-w-2xl mx-auto">
            All B2B accounts include full platform access with unlimited features and priority support.
          </CardDescription>
          
          {/* Billing Toggle - Disabled for B2B */}
          <div className="flex items-center justify-center gap-4 mt-6 opacity-50">
            <span className={cn("text-sm", !isYearly && "font-semibold")}>Monthly</span>
            <button 
              disabled
              className="relative w-12 h-6 bg-gray-300 rounded-full cursor-not-allowed"
            >
              <div className="absolute w-5 h-5 bg-white rounded-full top-0.5 left-0.5 transition-transform" />
            </button>
            <span className={cn("text-sm", isYearly && "font-semibold")}>
              Yearly <span className="text-green-600 font-bold">(Save 17%)</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            B2B accounts have unlimited access - pricing shown for reference only
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 items-stretch">
            {plans.map((plan) => {
              // B2B app - All users have full access, show all plans as available
              const isCurrentPlan = plan.planType === "enterprise"; // Show enterprise as current
              const showUpgradeButton = false; // No upgrades needed for B2B

              return (
                <Card
                  key={plan.name}
                  className={`relative flex flex-col h-full ${plan.planType === "enterprise" ? "border-primary ring-2 ring-primary/20" : ""}`}
                >
                  {plan.planType === "enterprise" && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-sm rounded-full">
                      Your Plan
                    </div>
                  )}
                  
                  <CardHeader className="text-center">
                    <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-3xl font-bold">
                        {isYearly ? plan.yearlyPrice : plan.price}
                      </span>
                      {plan.planType !== "free" && (
                        <span className="text-muted-foreground">
                          /{isYearly ? "year" : "month"}
                        </span>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col">
                    <ul className="space-y-3 mb-6 flex-1">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2">
                          {feature.included ? (
                            <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          ) : (
                            <X className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                          )}
                          <span 
                            className={cn(
                              "text-sm",
                              !feature.included && "text-muted-foreground line-through",
                              feature.highlight && "font-semibold text-primary"
                            )}
                          >
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {isCurrentPlan ? (
                      <Button 
                        disabled
                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Current Plan
                      </Button>
                    ) : showUpgradeButton ? (
                      <Button
                        onClick={() => handleUpgrade(plan)}
                        disabled={loading === plan.planType}
                        className={cn(
                          "w-full",
                          plan.planType === "pro" && "bg-primary hover:bg-primary/90"
                        )}
                      >
                        {loading === plan.planType ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          `Get ${plan.name}`
                        )}
                      </Button>
                    ) : (
                      <Button 
                        disabled
                        variant="outline"
                        className="w-full opacity-50"
                      >
                        Included in B2B Access
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
          
          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground">
              All B2B accounts include enterprise-level features and support. 
              <br />
              Contact our sales team for custom enterprise solutions and volume discounts.
            </p>
          </div>
        </CardContent>
        </Card>
      </div>
    </section>
  );
}