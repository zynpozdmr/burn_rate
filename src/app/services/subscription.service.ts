import { Injectable, computed, effect, signal } from '@angular/core';
import { CARD_CAMPAIGNS, DEFAULT_USD_TRY_RATE, PLATFORM_PRESETS } from '../data/presets';
import {
  CardCampaign,
  CurrencyCode,
  PlatformPreset,
  Subscription,
  SubscriptionCategory
} from '../interfaces';

const SUBSCRIPTIONS_STORAGE_KEY = 'burnrate_subscriptions_v1';
const CURRENCY_STORAGE_KEY = 'burnrate_currency_v1';

export const CATEGORY_LABELS: Record<SubscriptionCategory | 'other', string> = {
  streaming: 'Yayın',
  music: 'Müzik',
  ai: 'Yapay Zeka',
  cloud: 'Bulut',
  shopping: 'Alışveriş',
  other: 'Diğer'
};

export const DEMO_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'demo-netflix-premium',
    platformId: 'netflix',
    platformName: 'Netflix',
    planId: 'netflix-premium',
    planName: 'Premium',
    category: 'streaming',
    billingCycle: 'monthly',
    priceTry: 499.99,
    cardCampaignId: 'istanbulkart-plus',
    billingDay: 3,
    sharedCount: 2,
    weeklyHours: 6,
    active: true,
    createdAt: '2026-11-01T10:00:00.000Z'
  },
  {
    id: 'demo-spotify-duo',
    platformId: 'spotify',
    platformName: 'Spotify',
    planId: 'spotify-duo',
    planName: 'Duo',
    category: 'music',
    billingCycle: 'monthly',
    priceTry: 159,
    cardCampaignId: 'enpara-kredi-karti',
    billingDay: 10,
    sharedCount: 2,
    weeklyHours: 14,
    active: true,
    createdAt: '2026-11-01T10:00:00.000Z'
  },
  {
    id: 'demo-yt-premium',
    platformId: 'youtube-premium',
    platformName: 'YouTube Premium',
    planId: 'yt-bireysel',
    planName: 'Bireysel',
    category: 'streaming',
    billingCycle: 'monthly',
    priceTry: 119.99,
    cardCampaignId: 'papara-card',
    billingDay: 15,
    sharedCount: 1,
    weeklyHours: 10,
    active: true,
    createdAt: '2026-11-01T10:00:00.000Z'
  },
  {
    id: 'demo-disney-reklamsiz',
    platformId: 'disney-plus',
    platformName: 'Disney+',
    planId: 'disney-reklamsiz',
    planName: 'Reklamsız',
    category: 'streaming',
    billingCycle: 'monthly',
    priceTry: 449.90,
    cardCampaignId: 'hayat-finans-biz',
    billingDay: 20,
    sharedCount: 1,
    weeklyHours: 3,
    active: true,
    createdAt: '2026-11-01T10:00:00.000Z'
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

  /** IDs currently toggled off in the Dashboard "cancel simulation" UI */
  readonly simulatedCancelIds = signal<Set<string>>(new Set());

  /** Global Slide-over Drawer state (Add / Edit subscription) */
  readonly drawerOpen = signal<boolean>(false);
  readonly editingSubscriptionId = signal<string | null>(null);
  readonly drawerPreselectedPlatformId = signal<string | null>(null);

  /** Legacy compatibility alias if needed */
  readonly addPanelPlatformId = this.drawerPreselectedPlatformId;

  readonly activeSubscriptions = computed(() =>
    this.subscriptions().filter((item) => item.active)
  );

  /**
   * Monthly gross share after cost-splitting (before bank cashback).
   */
  readonly monthlyGrossTry = computed(() =>
    this.activeSubscriptions().reduce((total, item) => total + this.myMonthlyShareTry(item), 0)
  );

  /**
   * User's monthly cashback gain across all active subscriptions, respecting each card's monthly pool cap
   * and split proportionally when a subscription is shared.
   */
  readonly monthlyCashbackTry = computed(() => {
    const map = this.cashbackMapBySubId();
    let total = 0;
    for (const sub of this.activeSubscriptions()) {
      total += map.get(sub.id) ?? 0;
    }
    return total;
  });

  /**
   * User's net out-of-pocket monthly spend after cost-splitting and bank cashback.
   */
  readonly monthlyNetTry = computed(() =>
    Math.max(0, this.monthlyGrossTry() - this.monthlyCashbackTry())
  );

  /**
   * Per-subscription capped cashback share map (accounts for shared card pools).
   */
  readonly cashbackMapBySubId = computed(() => {
    const active = this.activeSubscriptions();
    const campaigns = this.cardCampaigns();
    const result = new Map<string, number>();

    for (const campaign of campaigns) {
      const cardSubs = active.filter((sub) => sub.cardCampaignId === campaign.id);
      if (cardSubs.length === 0) continue;

      const rawEntries = cardSubs.map((sub) => {
        const monthlyCost = this.toMonthlyTry(sub);
        const rawBillCashback = this.calculateSingleCashbackTry(sub.platformId, monthlyCost, campaign);
        const sharedCount = this.getSharedCount(sub);
        return {
          id: sub.id,
          rawBillCashback,
          userCashback: rawBillCashback / sharedCount
        };
      });

      const totalRawBill = rawEntries.reduce((sum, e) => sum + e.rawBillCashback, 0);
      const cap = campaign.monthlyPoolCapTry;

      if (cap !== null && totalRawBill > cap && totalRawBill > 0) {
        const ratio = cap / totalRawBill;
        for (const entry of rawEntries) {
          result.set(entry.id, entry.userCashback * ratio);
        }
      } else {
        for (const entry of rawEntries) {
          result.set(entry.id, entry.userCashback);
        }
      }
    }

    return result;
  });

  /** Cashback breakdown per card campaign: used pool vs cap */
  readonly cashbackByCard = computed(() => {
    const active = this.activeSubscriptions();
    const campaigns = this.cardCampaigns();

    return campaigns
      .map((campaign) => {
        const cardSubs = active.filter((sub) => sub.cardCampaignId === campaign.id);
        let raw = 0;
        for (const sub of cardSubs) {
          raw += this.calculateSingleCashbackTry(sub.platformId, this.toMonthlyTry(sub), campaign);
        }
        const capped =
          campaign.monthlyPoolCapTry !== null ? Math.min(raw, campaign.monthlyPoolCapTry) : raw;
        return { campaign, earned: capped, cap: campaign.monthlyPoolCapTry };
      })
      .filter((entry) => entry.earned > 0 || (entry.cap !== null && entry.cap > 0));
  });

  /** Next upcoming billing date across active subscriptions */
  readonly nextBillingSubscription = computed(() => {
    const active = this.activeSubscriptions();
    if (active.length === 0) return null;

    const withDays = active.map((sub) => ({
      sub,
      daysUntil: this.daysUntilBilling(sub.billingDay)
    }));
    withDays.sort((a, b) => a.daysUntil - b.daysUntil);
    return withDays[0] ?? null;
  });

  /** Category breakdown for donut chart: { category, label, amountTry, percent }[] */
  readonly categoryBreakdown = computed(() => {
    const active = this.activeSubscriptions();
    const total = this.monthlyNetTry();
    const fallbackTotal = this.monthlyGrossTry();
    const denom = total > 0 ? total : fallbackTotal;
    if (denom === 0) return [];

    const categoryMap: Record<string, number> = {};
    for (const sub of active) {
      const cat = this.getCategory(sub);
      const val = total > 0 ? this.myNetMonthlyTry(sub) : this.myMonthlyShareTry(sub);
      categoryMap[cat] = (categoryMap[cat] ?? 0) + val;
    }

    return Object.entries(categoryMap)
      .filter(([, amount]) => amount > 0)
      .map(([cat, amount]) => ({
        category: cat,
        label: CATEGORY_LABELS[cat as SubscriptionCategory | 'other'] ?? cat,
        amountTry: amount,
        percent: (amount / denom) * 100
      }))
      .sort((a, b) => b.amountTry - a.amountTry);
  });

  /** Simulated cancellation monthly net savings */
  readonly simulatedSavingsMonthly = computed(() => {
    const ids = this.simulatedCancelIds();
    return this.activeSubscriptions()
      .filter((s) => ids.has(s.id))
      .reduce((acc, s) => acc + this.myNetMonthlyTry(s), 0);
  });

  constructor() {
    effect(() => {
      this.saveSubscriptions(this.subscriptions());
    });

    effect(() => {
      this.saveCurrency(this.currency());
    });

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
    this.subscriptions.set(DEMO_SUBSCRIPTIONS.map((item) => ({ ...item })));
    this.simulatedCancelIds.set(new Set());
  }

  resetToDemo(): void {
    this.loadDemoData();
  }

  openAddDrawer(platformId: string | null = null): void {
    this.editingSubscriptionId.set(null);
    this.drawerPreselectedPlatformId.set(platformId);
    this.drawerOpen.set(true);
  }

  openEditDrawer(subscriptionId: string): void {
    this.drawerPreselectedPlatformId.set(null);
    this.editingSubscriptionId.set(subscriptionId);
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
    this.editingSubscriptionId.set(null);
    this.drawerPreselectedPlatformId.set(null);
  }

  /** Backward-compatible helper */
  openAddPanel(platformId: string | null): void {
    this.openAddDrawer(platformId);
  }

  toggleSimulatedCancel(id: string): void {
    this.simulatedCancelIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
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
    this.simulatedCancelIds.update((set) => {
      if (!set.has(id)) return set;
      const next = new Set(set);
      next.delete(id);
      return next;
    });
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

  getSharedCount(sub: Subscription): number {
    return Math.max(1, Math.min(6, Math.round(sub.sharedCount ?? 1)));
  }

  getWeeklyHours(sub: Subscription): number {
    return Math.max(0, sub.weeklyHours ?? 4);
  }

  getCategory(sub: Subscription): SubscriptionCategory | 'other' {
    if (sub.category) return sub.category;
    const preset = this.platformPresets().find((p) => p.id === sub.platformId);
    return preset?.category ?? 'other';
  }

  getCategoryLabel(sub: Subscription): string {
    const cat = this.getCategory(sub);
    return CATEGORY_LABELS[cat] ?? 'Diğer';
  }

  /** Total monthly plan bill in TRY (yearly converted to monthly) */
  monthlyTry(sub: Subscription): number {
    return this.toMonthlyTry(sub);
  }

  /** User's share before cashback (cost-splitting applied) */
  myMonthlyShareTry(sub: Subscription): number {
    return this.toMonthlyTry(sub) / this.getSharedCount(sub);
  }

  /** User's cashback share in TRY for a subscription (respecting pool caps) */
  cashbackShareForSub(sub: Subscription): number {
    return this.cashbackMapBySubId().get(sub.id) ?? 0;
  }

  /** User's net monthly cost after cost-splitting and cashback */
  myNetMonthlyTry(sub: Subscription): number {
    return Math.max(0, this.myMonthlyShareTry(sub) - this.cashbackShareForSub(sub));
  }

  /** Cost per usage hour in TRY/hour (net monthly / monthly hours) */
  hourlyCostTry(sub: Subscription): number {
    const weekly = this.getWeeklyHours(sub);
    if (weekly <= 0) return Infinity;
    const monthlyHours = weekly * 4.33;
    return this.myNetMonthlyTry(sub) / monthlyHours;
  }

  /** Days until next billing date (0..30) */
  daysUntilBilling(billingDay: number): number {
    const today = new Date();
    const currentDay = today.getDate();
    const daysInCurrentMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const clampedBillingDay = Math.min(Math.max(1, billingDay), daysInCurrentMonth);

    if (clampedBillingDay >= currentDay) {
      return clampedBillingDay - currentDay;
    }
    return daysInCurrentMonth - currentDay + billingDay;
  }

  private toMonthlyTry(sub: Subscription): number {
    return sub.billingCycle === 'yearly' ? sub.priceTry / 12 : sub.priceTry;
  }

  calculateSingleCashbackTry(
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
