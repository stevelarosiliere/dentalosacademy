import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";

interface SubscriptionGuardProps {
  children: ReactNode;
  requiredPlan?: string;
  fallback?: ReactNode;
}

export function SubscriptionGuard({ 
  children, 
  requiredPlan, 
  fallback 
}: SubscriptionGuardProps) {
  const { user } = useAuth();

  // B2B app - All users have full access, no subscription checks needed
  if (!user) {
    return fallback || <div>Please log in to access this feature.</div>;
  }

  // Grant access to all authenticated users
  return <>{children}</>;
}