import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformIconComponent } from '../../components';
import { Subscription } from '../../interfaces';
import { SubscriptionService } from '../../services/subscription.service';

const CAT_COLORS: Record<string, string> = {
  streaming: '#DC2626',
  music: '#059669',
  cloud: '#2563EB',
  ai: '#D97757',
  shopping: '#0284C7',
  other: '#64748B'
};

const SHOWCASE_PLATFORM_IDS = [
  'netflix',
  'spotify',
  'youtube-premium',
  'chatgpt-plus',
  'claude-pro',
  'icloud-plus',
  'amazon-prime',
  'disney-plus',
  'google-one'
];

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, PlatformIconComponent],
  template: `
    <section class="br-wrap pb-20" aria-labelledby="dashboard-heading">

      <!-- ══════════════════════════════════════
           Editorial Page Header + Actions
      ════════════════════════════════════════ -->
      <div class="pt-10 pb-7 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span class="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#059669]">
            Genel Bakış
          </span>
          <h1 id="dashboard-heading"
              class="mt-1.5 text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0F172A] leading-[1.12] m-0">
            Aylık abonelik yükü ve iade özeti
          </h1>
          <p class="mt-2 text-[15px] text-[#475569] m-0 max-w-[580px]">
            Ortak kullanım bölüşümü ve banka cashback kampanyaları düşüldükten sonraki net aylık yakım hızınız.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            class="br-btn inline-flex items-center gap-2 px-3.5 h-9 text-[13px] font-medium text-[#475569] bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] hover:text-[#0F172A] hover:border-[#CBD5E1] cursor-pointer whitespace-nowrap"
            (click)="resetDemo()"
            aria-label="Demo verilerini sıfırla"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M1 4v6h6M23 20v-6h-6" stroke-linecap="square" />
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15" stroke-linecap="square" />
            </svg>
            Demo Verilerini Sıfırla
          </button>

          <button
            type="button"
            class="br-btn inline-flex items-center gap-1.5 px-4 h-9 text-[13px] font-semibold text-[#FFFFFF] bg-[#0F172A] hover:bg-[#1E293B] border border-[#0F172A] rounded-[6px] cursor-pointer whitespace-nowrap"
            (click)="openNewDrawer()"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke-linecap="square" />
            </svg>
            Yeni Abonelik Ekle
          </button>
        </div>
      </div>

      <!-- ══════════════════════════════════════
           1. 4-KPI Summary Cards
      ════════════════════════════════════════ -->
      <div class="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-9" role="list" aria-label="KPI özet kartları">

        <!-- Aylık Net Gider -->
        <article
          class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#CBD5E1] transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#64748B]">Aylık Net Gider</span>
            <svg class="w-4 h-4 text-[#94A3B8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" stroke-linecap="square" />
            </svg>
          </div>
          <div>
            <p class="font-mono-num text-[28px] font-semibold text-[#0F172A] leading-none m-0">
              {{ formatNet() }}
            </p>
            <p class="mt-2 text-[12px] text-[#64748B] m-0">
              Payım (Brüt): <span class="font-mono-num text-[#475569] font-medium">{{ formatGross() }}</span>
            </p>
          </div>
          @if (hasSubscriptions()) {
            <div class="mt-auto pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between text-[11px]">
              <span class="text-[#64748B]">{{ subscriptionCount() }} aktif abonelik</span>
              <a routerLink="/aboneliklerim" class="font-medium text-[#059669] no-underline hover:underline">
                Tümünü yönet →
              </a>
            </div>
          }
        </article>

        <!-- Yıllık Projeksiyon -->
        <article
          class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#CBD5E1] transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#64748B]">Yıllık Projeksiyon</span>
            <svg class="w-4 h-4 text-[#94A3B8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M4 17l5-5 4 4 7-7" stroke-linecap="square" />
              <path d="M15 9h5v5" stroke-linecap="square" />
            </svg>
          </div>
          <div>
            <p class="font-mono-num text-[28px] font-semibold text-[#0F172A] leading-none m-0">
              {{ formatYearly() }}
            </p>
            <p class="mt-2 text-[12px] text-[#64748B] m-0">
              Mevcut hızla 12 aylık toplam net yük
            </p>
          </div>
        </article>

        <!-- Cashback Kazancın -->
        <article
          class="bg-[#ECFDF5] border border-[#059669]/25 rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#059669]/45 transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#059669]">Cashback Kazancın</span>
            <svg class="w-4 h-4 text-[#059669]/70 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke-linecap="square" />
            </svg>
          </div>
          <div>
            <p class="font-mono-num text-[28px] font-semibold text-[#059669] leading-none m-0">
              {{ formatCashback() }}
            </p>
            <p class="mt-2 text-[12px] text-[#047857] m-0">
              bu ay banka kampanyalarından iade
            </p>
          </div>
          @if (cashbackRate() > 0) {
            <div class="mt-auto pt-2.5 border-t border-[#059669]/15">
              <span class="font-mono-num text-[11px] font-medium text-[#047857]">
                %{{ cashbackRate().toFixed(1) }} efektif geri kazanım
              </span>
            </div>
          }
        </article>

        <!-- Yaklaşan İlk Ödeme -->
        <article
          class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#CBD5E1] transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#64748B]">Yaklaşan İlk Ödeme</span>
            <svg class="w-4 h-4 text-[#94A3B8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" stroke-linecap="square" />
            </svg>
          </div>
          @if (nextBilling(); as next) {
            <div>
              <p class="font-mono-num text-[28px] font-semibold text-[#0F172A] leading-none m-0">
                {{ next.daysUntil === 0 ? 'Bugün' : next.daysUntil + ' gün' }}
              </p>
              <p class="mt-2 text-[12px] text-[#475569] font-medium m-0 truncate">
                {{ next.sub.platformName }} · {{ next.sub.planName }}
              </p>
            </div>
            <div class="mt-auto pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between">
              <span class="text-[11px] text-[#64748B]">Ayın {{ next.sub.billingDay }}. günü</span>
              <span class="font-mono-num text-[12px] font-semibold text-[#0F172A]">
                {{ formatAmount(netForSub(next.sub)) }}
              </span>
            </div>
          } @else {
            <p class="text-[15px] text-[#64748B] m-0">Abonelik yok</p>
          }
        </article>

      </div>

      <!-- ══════════════════════════════════════
           2. Platform Showcase Strip (Hızlı Ekle)
      ════════════════════════════════════════ -->
      <div class="mb-9">
        <div class="flex items-center justify-between mb-3.5">
          <h2 class="text-[12px] font-semibold text-[#475569] m-0 uppercase tracking-[0.08em]">
            Hızlı Platform Ekle
          </h2>
          <span class="text-[12px] text-[#64748B]">Platform seç → sağdan ekleme paneli açılır</span>
        </div>

        <div class="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
          @for (item of showcasePlatforms(); track item.id) {
            <button
              type="button"
              class="br-btn group relative flex flex-col items-center justify-center gap-2 py-3.5 px-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] cursor-pointer hover:border-[#059669] hover:bg-[#F8FAFC] transition-colors"
              [attr.aria-label]="item.name + ' aboneliği ekle'"
              (click)="requestAddPanel(item.id)"
            >
              <span
                class="absolute top-1.5 right-1.5 w-5 h-5 flex items-center justify-center rounded-full bg-[#F1F5F9] group-hover:bg-[#059669] group-hover:text-[#FFFFFF] text-[#64748B] transition-colors"
                aria-hidden="true"
              >
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                  <path d="M12 5v14M5 12h14" stroke-linecap="square" />
                </svg>
              </span>

              <app-platform-icon [platformId]="item.id" size="md" />

              <span class="text-[11px] font-medium text-[#0F172A] text-center leading-tight truncate w-full px-1">
                {{ item.shortName }}
              </span>
            </button>
          }
        </div>
      </div>

      <!-- ══════════════════════════════════════
           3. Analiz: Subscription List + Donut & Simulator
      ════════════════════════════════════════ -->
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">

        <!-- Left: Active Subscription List -->
        <div class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] overflow-hidden">
          <div class="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
            <h2 class="text-[14px] font-semibold text-[#0F172A] m-0">Aktif Abonelikler</h2>
            <span class="font-mono-num text-[12px] text-[#64748B]">{{ subscriptionCount() }} adet</span>
          </div>

          @if (!hasSubscriptions()) {
            <div class="px-5 py-12 text-center">
              <p class="text-[14px] text-[#64748B] m-0">Henüz aktif abonelik eklenmedi.</p>
              <button
                type="button"
                class="br-btn mt-4 px-4 h-9 text-[13px] font-medium text-[#FFFFFF] bg-[#0F172A] rounded-[6px] border-0 cursor-pointer"
                (click)="openNewDrawer()"
              >
                + İlk Aboneliği Ekle
              </button>
            </div>
          } @else {
            <ul class="divide-y divide-[#E2E8F0] m-0 p-0 list-none" aria-label="Abonelik listesi">
              @for (sub of activeSubscriptionList(); track sub.id) {
                <li class="px-5 py-4 flex items-center gap-3.5 hover:bg-[#F8FAFC] transition-colors">

                  <app-platform-icon [platformId]="sub.platformId" size="md" />

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        class="text-[14px] font-semibold text-[#0F172A] hover:text-[#059669] bg-transparent border-0 p-0 cursor-pointer text-left truncate"
                        (click)="openEdit(sub.id)"
                      >
                        {{ sub.platformName }}
                      </button>
                      <span class="text-[11px] px-1.5 py-0.5 rounded-[4px] bg-[#F1F5F9] text-[#475569] font-medium">
                        {{ sub.planName }}
                      </span>
                      <span
                        class="text-[10px] px-1.5 py-0.5 rounded-[4px] font-semibold"
                        [style.background]="cardBadgeBg(sub.cardCampaignId)"
                        [style.color]="cardBadgeColor(sub.cardCampaignId)"
                      >
                        {{ cardShortName(sub.cardCampaignId) }}
                      </span>
                      @if (sharedCount(sub) > 1) {
                        <span class="text-[10px] px-1.5 py-0.5 rounded-[4px] bg-[#EFF6FF] text-[#1D4ED8] font-semibold">
                          {{ sharedCount(sub) }} kişi
                        </span>
                      }
                    </div>
                    <div class="flex items-center gap-3 mt-1 flex-wrap">
                      <span class="font-mono-num text-[12px] text-[#64748B]">
                        Payım: {{ formatAmount(grossShare(sub)) }}
                      </span>
                      @if (cashbackForSub(sub) > 0) {
                        <span class="font-mono-num text-[12px] font-medium text-[#059669]">
                          −{{ formatAmount(cashbackForSub(sub)) }} iade
                        </span>
                      }
                      <span class="font-mono-num text-[11px] text-[#64748B] hidden sm:inline">
                        {{ hourlyEfficiency(sub) }}
                      </span>
                    </div>
                  </div>

                  <!-- Net cost -->
                  <div class="text-right shrink-0">
                    <p class="font-mono-num text-[14px] font-semibold text-[#0F172A] m-0">
                      {{ formatAmount(netForSub(sub)) }}
                    </p>
                    <p class="text-[11px] text-[#64748B] m-0">net/ay</p>
                  </div>

                  <!-- Cancel simulation toggle -->
                  <div class="shrink-0 ml-1" [attr.aria-label]="'İptal simülasyonu: ' + sub.platformName">
                    <button
                      type="button"
                      class="relative inline-flex h-5 w-9 cursor-pointer rounded-full border border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-[#059669]"
                      [class]="simCancelled(sub.id) ? 'bg-[#DC2626]' : 'bg-[#059669]'"
                      role="switch"
                      [attr.aria-checked]="!simCancelled(sub.id)"
                      (click)="toggleCancel(sub.id)"
                      [attr.title]="simCancelled(sub.id) ? 'Simülasyonu kaldır' : 'İptal simüle et'"
                    >
                      <span
                        class="pointer-events-none inline-block h-4 w-4 rounded-full bg-[#FFFFFF] transform transition-transform"
                        [class]="simCancelled(sub.id) ? 'translate-x-0.5' : 'translate-x-4'"
                      ></span>
                    </button>
                  </div>
                </li>
              }
            </ul>
          }
        </div>

        <!-- Right: Donut chart + Cancel Simulator -->
        <div class="flex flex-col gap-4">

          <!-- Donut chart -->
          <div class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] p-5">
            <h2 class="text-[14px] font-semibold text-[#0F172A] m-0 mb-4">Kategori Dağılımı</h2>

            @if (hasSubscriptions()) {
              <div class="flex items-center gap-4">
                <svg
                  viewBox="0 0 120 120"
                  class="w-[104px] h-[104px] shrink-0 -rotate-90"
                  role="img"
                  aria-label="Kategori dağılımı grafiği"
                >
                  @for (arc of donutArcs(); track arc.category) {
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      [attr.stroke]="arc.color"
                      stroke-width="18"
                      [attr.stroke-dasharray]="arc.dashArray"
                      [attr.stroke-dashoffset]="arc.dashOffset"
                      stroke-linecap="butt"
                    />
                  }
                  <circle cx="60" cy="60" r="34" fill="#FFFFFF" />
                </svg>

                <ul class="flex-1 m-0 p-0 list-none flex flex-col gap-2">
                  @for (item of categoryBreakdown(); track item.category) {
                    <li class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2 min-w-0">
                        <span
                          class="w-2.5 h-2.5 rounded-[2px] shrink-0"
                          [style.background]="categoryColor(item.category)"
                        ></span>
                        <span class="text-[12px] font-medium text-[#475569] truncate">{{ item.label }}</span>
                      </div>
                      <span class="font-mono-num text-[12px] font-semibold text-[#0F172A] shrink-0">
                        %{{ item.percent.toFixed(0) }}
                      </span>
                    </li>
                  }
                </ul>
              </div>
            } @else {
              <div class="text-center py-6">
                <p class="text-[13px] text-[#64748B] m-0">Veri yok</p>
              </div>
            }
          </div>

          <!-- Cancel Simulator -->
          <div class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] p-5">
            <div class="flex items-center gap-2 mb-1">
              <svg class="w-4 h-4 text-[#059669] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" stroke-linecap="square" />
              </svg>
              <h2 class="text-[14px] font-semibold text-[#0F172A] m-0">İptal Etsem Ne Olur?</h2>
            </div>
            <p class="text-[12px] text-[#64748B] mb-4 m-0">
              Sol listede anahtarı kapatarak 1 ve 3 yıllık kümülatif tasarrufu anlık simüle edin.
            </p>

            @if (simulatedCount() > 0) {
              <div class="space-y-2.5">
                <div class="bg-[#ECFDF5] border border-[#059669]/25 rounded-[6px] p-3.5">
                  <span class="text-[11px] font-semibold text-[#047857] uppercase tracking-[0.06em]">1 Yıl Tasarruf</span>
                  <p class="font-mono-num text-[22px] font-semibold text-[#059669] mt-0.5 mb-0">
                    {{ formatAmount(simulatedSavings() * 12) }}
                  </p>
                  <p class="text-[12px] text-[#047857] mt-0.5 mb-0">
                    {{ simulatedCount() }} abonelik iptal → {{ formatAmount(simulatedSavings()) }}/ay
                  </p>
                </div>

                <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-3.5">
                  <span class="text-[11px] font-semibold text-[#64748B] uppercase tracking-[0.06em]">3 Yıl Kümülatif</span>
                  <p class="font-mono-num text-[22px] font-semibold text-[#0F172A] mt-0.5 mb-0">
                    {{ formatAmount(simulatedSavings() * 36) }}
                  </p>
                  <p class="text-[12px] text-[#64748B] mt-0.5 mb-0">
                    36 aylık toplam net nakit koruma
                  </p>
                </div>
              </div>
            } @else {
              <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-5 text-center">
                <p class="text-[13px] text-[#64748B] m-0">
                  Sol listede bir aboneliğin anahtarını kapattığınızda tasarruf hesabı burada görünür.
                </p>
              </div>
            }
          </div>

        </div>
      </div>

    </section>
  `
})
export class DashboardPage {
  private readonly svc = inject(SubscriptionService);

  readonly hasSubscriptions = computed(() => this.svc.activeSubscriptions().length > 0);
  readonly subscriptionCount = computed(() => this.svc.activeSubscriptions().length);
  readonly activeSubscriptionList = computed(() => this.svc.activeSubscriptions());
  readonly nextBilling = computed(() => this.svc.nextBillingSubscription());
  readonly categoryBreakdown = computed(() => this.svc.categoryBreakdown());
  readonly simulatedSavings = computed(() => this.svc.simulatedSavingsMonthly());
  readonly simulatedCount = computed(() => this.svc.simulatedCancelIds().size);

  readonly cashbackRate = computed(() => {
    const gross = this.svc.monthlyGrossTry();
    return gross > 0 ? (this.svc.monthlyCashbackTry() / gross) * 100 : 0;
  });

  readonly showcasePlatforms = computed(() => {
    const presets = this.svc.platformPresets();
    return SHOWCASE_PLATFORM_IDS.map((id) => {
      const p = presets.find((pr) => pr.id === id);
      if (!p) return null;
      return {
        id: p.id,
        name: p.name,
        shortName: p.name
          .replace(' Premium', '')
          .replace(' Plus', '+')
          .replace('Amazon ', '')
      };
    }).filter(Boolean) as { id: string; name: string; shortName: string }[];
  });

  readonly donutArcs = computed(() => {
    const items = this.svc.categoryBreakdown();
    const circumference = 2 * Math.PI * 44;
    let offset = 0;
    return items.map((item) => {
      const dash = (item.percent / 100) * circumference;
      const arc = {
        category: item.category,
        color: CAT_COLORS[item.category] ?? CAT_COLORS['other'],
        dashArray: `${dash} ${circumference - dash}`,
        dashOffset: circumference - offset
      };
      offset += dash;
      return arc;
    });
  });

  formatNet = () => this.svc.formatAmount(this.svc.monthlyNetTry());
  formatGross = () => this.svc.formatAmount(this.svc.monthlyGrossTry());
  formatCashback = () => this.svc.formatAmount(this.svc.monthlyCashbackTry());
  formatYearly = () => this.svc.formatAmount(this.svc.monthlyNetTry() * 12);
  formatAmount = (v: number) => this.svc.formatAmount(v);

  sharedCount = (sub: Subscription) => this.svc.getSharedCount(sub);
  grossShare = (sub: Subscription) => this.svc.myMonthlyShareTry(sub);
  cashbackForSub = (sub: Subscription) => this.svc.cashbackShareForSub(sub);
  netForSub = (sub: Subscription) => this.svc.myNetMonthlyTry(sub);

  hourlyEfficiency(sub: Subscription): string {
    const cost = this.svc.hourlyCostTry(sub);
    if (!Number.isFinite(cost)) return '—';
    return `${this.svc.formatAmount(cost)}/saat`;
  }

  cardBadgeBg(cardId: string): string {
    const c = this.svc.cardCampaigns().find((item) => item.id === cardId);
    return c ? `${c.badgeColor}18` : '#F1F5F9';
  }

  cardBadgeColor(cardId: string): string {
    const c = this.svc.cardCampaigns().find((item) => item.id === cardId);
    return c ? c.badgeColor : '#475569';
  }

  cardShortName(cardId: string): string {
    const c = this.svc.cardCampaigns().find((item) => item.id === cardId);
    if (!c) return 'Kart';
    const name = c.cardName;
    if (name.includes('İstanbulkart')) return 'İstKart+';
    if (name.includes('Enpara')) return 'Enpara';
    if (name.includes('Papara')) return 'Papara';
    if (name.includes('Hayat')) return 'HF Biz';
    return name.split(' ')[0];
  }

  categoryColor(category: string): string {
    return CAT_COLORS[category] ?? CAT_COLORS['other'];
  }

  simCancelled(id: string): boolean {
    return this.svc.simulatedCancelIds().has(id);
  }

  toggleCancel(id: string): void {
    this.svc.toggleSimulatedCancel(id);
  }

  openNewDrawer(): void {
    this.svc.openAddDrawer(null);
  }

  requestAddPanel(platformId: string): void {
    this.svc.openAddDrawer(platformId);
  }

  openEdit(id: string): void {
    this.svc.openEditDrawer(id);
  }

  resetDemo(): void {
    this.svc.resetToDemo();
  }
}
