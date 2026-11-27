import { BillingCycle } from './package-plan.interface';

export interface Subscription {
  id: string;
  platformId: string;
  platformName: string;
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  priceTry: number;
  cardCampaignId: string;
  billingDay: number;
  active: boolean;
  createdAt: string;
}
