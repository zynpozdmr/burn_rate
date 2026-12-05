import { BillingCycle, SubscriptionCategory } from './package-plan.interface';

export interface Subscription {
  id: string;
  platformId: string;
  platformName: string;
  planId: string;
  planName: string;
  category?: SubscriptionCategory;
  billingCycle: BillingCycle;
  priceTry: number;
  cardCampaignId: string;
  billingDay: number;
  sharedCount?: number;
  weeklyHours?: number;
  active: boolean;
  createdAt: string;
}
