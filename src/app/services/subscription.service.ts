import { Injectable, computed, effect, signal } from '@angular/core';
import { CARD_CAMPAIGNS, DEFAULT_USD_TRY_RATE, PLATFORM_PRESETS } from '../data/presets';
import { CardCampaign, CurrencyCode, PlatformPreset, Subscription } from '../interfaces';

const SUBSCRIPTIONS_STORAGE_KEY = 'burnrate_subscriptions_v1';
const CURRENCY_STORAGE_KEY = 'burnrate_currency_v1';

/** IDs of subscriptions the user is "simulating cancellation" for in the dashboard */
export const DEMO_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'demo-netflix-premium',
    platformId: 'netflix',
    platformName: 'Netflix',
    planId: 'netflix-premium',
    planName: 'Premium',
    billingCycle: 'monthly',
    priceTry: 499.99,
    cardCampaignId: 'istanbulkart-plus',
    billingDay: 3,
    active: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'demo-spotify-duo',
    platformId: 'spotify',
    platformName: 'Spotify',
    planId: 'spotify-duo',
    planName: 'Duo',
    billingCycle: 'monthly',
    priceTry: 159,
    cardCampaignId: 'enpara-kredi-karti',
    billingDay: 10,
    active: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'demo-yt-premium',
    platformId: 'youtube-premium',
    platformName: 'YouTube Premium',
    planId: 'yt-bireysel',
    planName: 'Bireysel',
    billingCycle: 'monthly',
    priceTry: 119.99,
    cardCampaignId: 'papara-card',
    billingDay: 15,
    active: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'demo-disney-reklamsiz',
    platformId: 'disney-plus',
    platformName: 'Disney+',
    planId: 'disney-reklamsiz',
    planName: 'Reklamsız',
    billingCycle: 'monthly',
    priceTry: 449.90,
    cardCampaignId: 'hayat-finans-biz',
    billingDay: 20,
    active: true,
    createdAt: new Date().toISOString()
  }
];

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  readonly platformPresets = signal<PlatformPreset[]>(PLATFORM_PRESETS);
  readonly cardCampaigns = signal<CardCampaign[]>(CARD_CAMPAIGNS);
  readonly usdTryRate = signal<number>(DEFAULT_USD_TRY_RATE);

  readonly subscriptions = signal<Subscription[]>(this.loadSubscriptions());
  readonly currency = signal<CurrencyCode>(this.loadCurrency());

  /** IDs currently toggled off in the "cancel simulation" UI */
  readonly simulatedCancelIds = signal<Set<string>>(new Set());

  /** Signal emitted when user wants to open the add-subscription side panel */
  readonly addPanelPlatformId = signal<string | null>(null);

  readonly activeSubscriptions = computed(() =>
    this.subscriptions().filter((item) => item.active)
  );

  readonly monthlyGrossTry = computed(() =>
    this.activeSubscriptions().reduce((total, item) => total + this.toMonthlyTry(item), 0)
  );

  readonly monthlyCashbackTry = computed(() => {
    const active = this.activeSubscriptions();
    const campaigns = this.cardCampaigns();
    let totalCashback = 0;

    for (const campaign of campaigns) {
      const cardSubs = active.filter((sub) => sub.cardCampaignId === campaign.id);
      if (cardSubs.length === 0) continue;

      let cardRawCashback = 0;
      for (const sub of cardSubs) {
        const monthlyCost = this.toMonthlyTry(sub);
        cardRawCashback += this.calculateSingleCashbackTry(sub.platformId, monthlyCost, campaign);
      }

      if (campaign.monthlyPoolCapTry !== null) {
        totalCashback += Math.min(cardRawCashback, campaign.monthlyPoolCapTry);
      } else {
        totalCashback += cardRawCashback;
      }
    }

    return totalCashback;
  });

  readonly monthlyNetTry = computed(() =>
    Math.max(0, this.monthlyGrossTry() - this.monthlyCashbackTry()
  ));

  /** Cashback breakdown per card campaign: used pool vs cap */
  readonly cashbackByCard = computed(() => {
    const active = this.activeSubscriptions();
    const campaigns = this.cardCampaigns();

    return campaigns.map((campaign) => {
      const cardSubs = active.filter((sub) => sub.cardCampaignId === campaign.id);
      let raw = 0;
      for (const sub of cardSubs) {
        raw += this.calculateSingleCashbackTry(sub.platformId, this.toMonthlyTry(sub), campaign);
      }
      const capped = campaign.monthlyPoolCapTry !== null
        ? Math.min(raw, campaign.monthlyPoolCapTry)
        : raw;
      return { campaign, earned: capped, cap: campaign.monthlyPoolCapTry };
    }).filter((entry) => entry.earned > 0 || (entry.cap !== null && entry.cap > 0));
  });

  /** Next upcoming billing date across active subscriptions */
  readonly nextBillingSubscription = computed(() => {
    const today = new Date();
    const todayDay = today.getDate();
    const active = this.activeSubscriptions();
    if (active.length === 0) return null;

    const withDays = active.map((sub) => {
      let daysUntil = sub.billingDay - todayDay;
      if (daysUntil <= 0) daysUntil += 30;
      return { sub, daysUntil };
    });
    withDays.sort((a, b) => a.daysUntil - b.daysUntil);
    return withDays[0] ?? null;
  });

  /** Category breakdown for donut chart: { label, amountTry, percent }[] */
  readonly categoryBreakdown = computed(() => {
    const active = this.activeSubscriptions();
    const total = this.monthlyGrossTry();
    if (total === 0) return [];

    const categoryMap: Record<string, number> = {};
    const labelMap: Record<string, string> = {
      streaming: 'Yayın', music: 'Müzik', cloud: 'Bulut', ai: 'Yapay Zeka', shopping: 'Alışveriş'
    };
    for (const sub of active) {
      const preset = this.platformPresets().find((p) => p.id === sub.platformId);
      const cat = preset?.category ?? 'other';
      categoryMap[cat] = (categoryMap[cat] ?? 0) + this.toMonthlyTry(sub);
    }

    return Object.entries(categoryMap).map(([cat, amount]) => ({
      category: cat,
      label: labelMap[cat] ?? cat,
      amountTry: amount,
      percent: (amount / total) * 100
    }));
  });

  /** Simulated cancellation savings: cancelled subs that are toggled off */
  readonly simulatedSavingsMonthly = computed(() => {
    const ids = this.simulatedCancelIds();
    return this.activeSubscriptions()
      .filter((s) => ids.has(s.id))
      .reduce((acc, s) => acc + this.toMonthlyTry(s), 0);
  });

  constructor() {
    effect(() => {
      this.saveSubscriptions(this.subscriptions());
    });

    effect(() => {
      this.saveCurrency(this.currency());
    });

    // Load demo data on first ever visit (empty storage)
    if (this.subscriptions().length === 0) {
      this.loadDemoData();
    }
  }

  setCurrency(nextCurrency: CurrencyCode): void {
    this.currency.set(nextCurrency);
  }

  toggleCurrency(): void {
    this.currency.update((current) => (current === 'TRY' ? 'USD' : 'TRY'));
  }

  loadDemoData(): void {
    this.subscriptions.set([...DEMO_SUBSCRIPTIONS]);
    this.simulatedCancelIds.set(new Set());
  }

  resetToDemo(): void {
    this.loadDemoData();
  }

  openAddPanel(platformId: string | null): void {
    this.addPanelPlatformId.set(platformId);
  }

  toggleSimulatedCancel(id: string): void {
    this.simulatedCancelIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) { next.delete(id); } else { next.add(id); }
      return next;
    });
  }

  addSubscription(subscription: Subscription): void {
    this.subscriptions.update((items) => [...items, subscription]);
  }

  updateSubscription(id: string, patch: Partial<Subscription>): void {
    this.subscriptions.update((items) =>
      items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  removeSubscription(id: string): void {
    this.subscriptions.update((items) => items.filter((item) => item.id !== id));
  }

  toggleSubscriptionActive(id: string): void {
    this.subscriptions.update((items) =>
      items.map((item) => (item.id === id ? { ...item, active: !item.active } : item))
    );
  }

  convertFromTry(amountTry: number): number {
    if (this.currency() === 'USD') {
      return amountTry / this.usdTryRate();
    }
    return amountTry;
  }

  formatAmount(amountTry: number): string {
    const code = this.currency();
    const converted = this.convertFromTry(amountTry);
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(converted);
  }

  private toMonthlyTry(sub: Subscription): number {
    return sub.billingCycle === 'yearly' ? sub.priceTry / 12 : sub.priceTry;
  }

  /** Public helper: monthly cost in TRY for a subscription */
  monthlyTry(sub: Subscription): number {
    return this.toMonthlyTry(sub);
  }

  private calculateSingleCashbackTry(
    platformId: string,
    monthlyCostTry: number,
    campaign: CardCampaign
  ): number {
    const specificRule = campaign.platformRules?.find((r) => r.platformId === platformId);
    if (specificRule) {
      if (specificRule.mode === 'fixed') {
        return Math.min(monthlyCostTry, specificRule.fixedAmountTry ?? 0);
      }
      const raw = monthlyCostTry * ((specificRule.ratePercent ?? 0) / 100);
      return specificRule.maxCapTry !== undefined ? Math.min(raw, specificRule.maxCapTry) : raw;
    }

    const isEligible =
      campaign.appliesToAllPlatforms || campaign.eligiblePlatformIds.includes(platformId);
    if (!isEligible || campaign.defaultRatePercent <= 0) {
      return 0;
    }

    return monthlyCostTry * (campaign.defaultRatePercent / 100);
  }

  private loadSubscriptions(): Subscription[] {
    try {
      const raw = globalThis.localStorage?.getItem(SUBSCRIPTIONS_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Subscription[]) : [];
    } catch {
      return [];
    }
  }

  private saveSubscriptions(items: Subscription[]): void {
    try {
      globalThis.localStorage?.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode errors cleanly
    }
  }

  private loadCurrency(): CurrencyCode {
    try {
      const raw = globalThis.localStorage?.getItem(CURRENCY_STORAGE_KEY);
      return raw === 'USD' ? 'USD' : 'TRY';
    } catch {
      return 'TRY';
    }
  }

  private saveCurrency(code: CurrencyCode): void {
    try {
      globalThis.localStorage?.setItem(CURRENCY_STORAGE_KEY, code);
    } catch {
      // Ignore storage quota or private-mode errors cleanly
    }
  }
}
