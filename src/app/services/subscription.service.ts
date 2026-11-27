import { Injectable, computed, effect, signal } from '@angular/core';
import { CARD_CAMPAIGNS, DEFAULT_USD_TRY_RATE, PLATFORM_PRESETS } from '../data/presets';
import { CardCampaign, CurrencyCode, PlatformPreset, Subscription } from '../interfaces';

const SUBSCRIPTIONS_STORAGE_KEY = 'burnrate_subscriptions_v1';
const CURRENCY_STORAGE_KEY = 'burnrate_currency_v1';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  readonly platformPresets = signal<PlatformPreset[]>(PLATFORM_PRESETS);
  readonly cardCampaigns = signal<CardCampaign[]>(CARD_CAMPAIGNS);
  readonly usdTryRate = signal<number>(DEFAULT_USD_TRY_RATE);

  readonly subscriptions = signal<Subscription[]>(this.loadSubscriptions());
  readonly currency = signal<CurrencyCode>(this.loadCurrency());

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
    Math.max(0, this.monthlyGrossTry() - this.monthlyCashbackTry())
  );

  constructor() {
    effect(() => {
      this.saveSubscriptions(this.subscriptions());
    });

    effect(() => {
      this.saveCurrency(this.currency());
    });
  }

  setCurrency(nextCurrency: CurrencyCode): void {
    this.currency.set(nextCurrency);
  }

  toggleCurrency(): void {
    this.currency.update((current) => (current === 'TRY' ? 'USD' : 'TRY'));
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
