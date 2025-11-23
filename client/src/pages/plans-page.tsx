import { PricingPlans } from "@/components/pricing-plans"

export default function PlansPage() {
  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-8">
      <h1 className="text-3xl font-bold">Subscription Plans</h1>
      <PricingPlans />
    </div>
  )
}