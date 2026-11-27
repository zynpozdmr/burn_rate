export type BillingCycle = 'monthly' | 'yearly';

export type CurrencyCode = 'TRY' | 'USD';

export type SubscriptionCategory = 'streaming' | 'music' | 'cloud' | 'ai' | 'shopping';

export interface PackagePlan {
  id: string;
  name: string;
  priceTry: number;
  billingCycle: BillingCycle;
}

export interface PlatformPreset {
  id: string;
  name: string;
  category: SubscriptionCategory;
  brandColor: string;
  plans: PackagePlan[];
}
