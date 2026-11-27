export type CampaignRewardMode = 'percentage' | 'fixed';

export interface PlatformRewardRule {
  platformId: string;
  mode: CampaignRewardMode;
  ratePercent?: number;
  fixedAmountTry?: number;
  maxCapTry?: number;
}

export interface CardCampaign {
  id: string;
  bankName: string;
  cardName: string;
  badgeColor: string;
  appliesToAllPlatforms: boolean;
  defaultRatePercent: number;
  monthlyPoolCapTry: number | null;
  summaryRule: string;
  eligiblePlatformIds: string[];
  platformRules?: PlatformRewardRule[];
}
