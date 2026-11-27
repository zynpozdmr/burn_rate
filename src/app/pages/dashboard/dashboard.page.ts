import { Component, computed, inject } from '@angular/core';
import { SubscriptionService } from '../../services/subscription.service';
import { Subscription } from '../../interfaces';
import { PLATFORM_ICONS } from './platform-icons';

/* ─── Category colour palette ─── */
const CAT_COLORS: Record<string, string> = {
  streaming: '#E50914',
  music:     '#1DB954',
  cloud:     '#3B82F6',
  ai:        '#D97757',
  shopping:  '#00A8E1',
  other:     '#64748B'
};

/* ─── Platforms shown in the showcase strip ─── */
const SHOWCASE_PLATFORM_IDS = [
  'netflix', 'spotify', 'youtube-premium', 'claude-pro',
  'icloud-plus', 'amazon-prime', 'disney-plus', 'google-one'
];

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [],
  template: `
    <section class="br-wrap pb-20" aria-labelledby="dashboard-heading">

      <!-- ══════════════════════════════════════
           Page header + Demo Reset button
      ════════════════════════════════════════ -->
      <div class="pt-10 pb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#10B981]">
            Genel Bakış
          </span>
          <h1 id="dashboard-heading"
              class="mt-1 text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-[#F8FAFC] leading-tight m-0">
            Aylık abonelik yükü
          </h1>
          <p class="mt-1.5 text-[15px] text-[#64748B] m-0 max-w-[560px]">
            Türkiye'deki dijital abonelik giderleri, kart kampanya iadeleri ve net yakım hızı.
          </p>
        </div>
        <button
          type="button"
          class="br-btn inline-flex items-center gap-2 px-4 h-9 text-[13px] font-medium text-[#94A3B8] border border-[#1E293B] rounded-[6px] hover:text-[#F8FAFC] hover:border-[#334155] cursor-pointer bg-transparent whitespace-nowrap shrink-0"
          (click)="resetDemo()"
          aria-label="Demo verilerini sıfırla"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="M1 4v6h6M23 20v-6h-6" stroke-linecap="square"/>
            <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15" stroke-linecap="square"/>
          </svg>
          Demo Verilerini Sıfırla
        </button>
      </div>

      <!-- ══════════════════════════════════════
           1. 4-KPI Summary Cards
      ════════════════════════════════════════ -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8" role="list" aria-label="KPI özet kartları">

        <!-- Net Gider -->
        <article
          class="col-span-1 bg-[#11161F] border border-[#1E293B] rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#334155] transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-medium text-[#64748B] leading-tight">Aylık Net Gider</span>
            <svg class="w-4 h-4 text-[#334155] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="2"/>
              <path d="M2 10h20" stroke-linecap="square"/>
            </svg>
          </div>
          <div>
            <p class="font-mono-num text-[28px] font-semibold text-[#F8FAFC] leading-none m-0 tabular-nums">
              {{ formatNet() }}
            </p>
            <p class="mt-1.5 text-[12px] text-[#64748B] m-0">
              Brüt: <span class="text-[#94A3B8]">{{ formatGross() }}</span>
            </p>
          </div>
          @if (hasSubscriptions()) {
            <div class="mt-auto pt-2 border-t border-[#1E293B]">
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-[#64748B]">{{ subscriptionCount() }} abonelik</span>
                <span class="text-[#64748B]">aktif</span>
              </div>
            </div>
          }
        </article>

        <!-- Yıllık Projeksiyon -->
        <article
          class="col-span-1 bg-[#11161F] border border-[#1E293B] rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#334155] transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-medium text-[#64748B] leading-tight">Yıllık Projeksiyon</span>
            <svg class="w-4 h-4 text-[#334155] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M4 17l5-5 4 4 7-7" stroke-linecap="square"/>
              <path d="M15 9h5v5" stroke-linecap="square"/>
            </svg>
          </div>
          <div>
            <p class="font-mono-num text-[28px] font-semibold text-[#F8FAFC] leading-none m-0 tabular-nums">
              {{ formatYearly() }}
            </p>
            <p class="mt-1.5 text-[12px] text-[#64748B] m-0">
              Net × 12 ay
            </p>
          </div>
        </article>

        <!-- Cashback Kazancın -->
        <article
          class="col-span-1 bg-[#0D1F18] border border-[#10B981]/25 rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#10B981]/50 transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-medium text-[#10B981]/80 leading-tight">Cashback Kazancın</span>
            <svg class="w-4 h-4 text-[#10B981]/50 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke-linecap="square"/>
            </svg>
          </div>
          <div>
            <p class="font-mono-num text-[28px] font-semibold text-[#10B981] leading-none m-0 tabular-nums">
              {{ formatCashback() }}
            </p>
            <p class="mt-1.5 text-[12px] text-[#10B981]/60 m-0">
              bu ay · kart kampanyaları
            </p>
          </div>
          @if (cashbackRate() > 0) {
            <div class="mt-auto pt-2 border-t border-[#10B981]/15">
              <span class="text-[11px] text-[#10B981]/70">
                %{{ cashbackRate().toFixed(1) }} iade oranı
              </span>
            </div>
          }
        </article>

        <!-- Yaklaşan İlk Ödeme -->
        <article
          class="col-span-1 bg-[#11161F] border border-[#1E293B] rounded-[6px] p-5 flex flex-col gap-3 hover:border-[#334155] transition-colors"
          role="listitem"
        >
          <div class="flex items-start justify-between">
            <span class="text-[12px] font-medium text-[#64748B] leading-tight">Yaklaşan İlk Ödeme</span>
            <svg class="w-4 h-4 text-[#334155] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <path d="M16 2v4M8 2v4M3 10h18" stroke-linecap="square"/>
            </svg>
          </div>
          @if (nextBilling()) {
            <div>
              <p class="font-mono-num text-[28px] font-semibold text-[#F8FAFC] leading-none m-0 tabular-nums">
                {{ nextBilling()!.daysUntil }} gün
              </p>
              <p class="mt-1.5 text-[12px] text-[#64748B] m-0 truncate">
                {{ nextBilling()!.sub.platformName }} · {{ nextBilling()!.sub.planName }}
              </p>
            </div>
            <div class="mt-auto pt-2 border-t border-[#1E293B]">
              <span class="font-mono-num text-[12px] text-[#94A3B8]">
                {{ formatAmount(nextBilling()!.sub.priceTry) }}
              </span>
            </div>
          } @else {
            <p class="text-[15px] text-[#64748B] m-0">Abonelik yok</p>
          }
        </article>

      </div>

      <!-- ══════════════════════════════════════
           2. Platform Showcase Strip
      ════════════════════════════════════════ -->
      <div class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-[14px] font-semibold text-[#94A3B8] m-0 uppercase tracking-[0.08em]">
            Hızlı Ekle
          </h2>
          <span class="text-[12px] text-[#64748B]">Platforma tıkla → panel açılır</span>
        </div>

        <div class="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          @for (item of showcasePlatforms(); track item.id) {
            <button
              type="button"
              class="br-btn group relative flex flex-col items-center justify-center gap-2 py-3.5 px-2 bg-[#11161F] border border-[#1E293B] rounded-[6px] cursor-pointer hover:border-[#334155] hover:bg-[#161D29] transition-colors"
              [attr.aria-label]="item.name + ' aboneliği ekle'"
              (click)="requestAddPanel(item.id)"
            >
              <!-- + badge -->
              <span
                class="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded-full bg-[#1E293B] group-hover:bg-[#10B981]/20 group-hover:text-[#10B981] text-[#64748B] transition-colors"
                aria-hidden="true"
              >
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M12 5v14M5 12h14" stroke-linecap="square"/>
                </svg>
              </span>

              <!-- Platform Icon -->
              <span class="w-8 h-8 flex items-center justify-center" aria-hidden="true"
                    [innerHTML]="item.iconSvg"></span>

              <span class="text-[11px] font-medium text-[#94A3B8] text-center leading-tight">
                {{ item.shortName }}
              </span>
            </button>
          }
        </div>
      </div>

      <!-- ══════════════════════════════════════
           3. Analiz: Subscription List + Donut
      ════════════════════════════════════════ -->
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">

        <!-- Left: Active Subscription List -->
        <div class="bg-[#11161F] border border-[#1E293B] rounded-[6px] overflow-hidden">
          <div class="px-5 py-4 border-b border-[#1E293B] flex items-center justify-between">
            <h2 class="text-[14px] font-semibold text-[#F8FAFC] m-0">Aktif Abonelikler</h2>
            <span class="font-mono-num text-[12px] text-[#64748B]">{{ subscriptionCount() }} adet</span>
          </div>

          @if (!hasSubscriptions()) {
            <div class="px-5 py-10 text-center">
              <svg class="w-10 h-10 mx-auto mb-3 text-[#1E293B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="2"/>
                <path d="M2 10h20" stroke-linecap="square"/>
              </svg>
              <p class="text-[14px] text-[#64748B] m-0">Henüz abonelik eklenmedi</p>
            </div>
          } @else {
            <ul class="divide-y divide-[#1E293B] m-0 p-0 list-none" aria-label="Abonelik listesi">
              @for (sub of activeSubscriptionList(); track sub.id) {
                <li class="px-5 py-4 flex items-center gap-4 group">

                  <!-- Platform icon -->
                  <span
                    class="w-9 h-9 shrink-0 flex items-center justify-center rounded-[6px] border border-[#1E293B]"
                    [style.background]="platformBg(sub.platformId)"
                    aria-hidden="true"
                    [innerHTML]="platformIcon(sub.platformId)"
                  ></span>

                  <!-- Info -->
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-[14px] font-medium text-[#F8FAFC] truncate">
                        {{ sub.platformName }}
                      </span>
                      <span class="text-[11px] px-1.5 py-0.5 rounded bg-[#1E293B] text-[#64748B] font-medium">
                        {{ sub.planName }}
                      </span>
                      <!-- Card badge -->
                      <span
                        class="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                        [style.background]="cardBadgeBg(sub.cardCampaignId)"
                        [style.color]="cardBadgeColor(sub.cardCampaignId)"
                      >
                        {{ cardShortName(sub.cardCampaignId) }}
                      </span>
                    </div>
                    <div class="flex items-center gap-3 mt-0.5">
                      <span class="font-mono-num text-[12px] text-[#94A3B8]">
                        {{ formatAmount(monthlyTry(sub)) }}/ay
                      </span>
                      @if (cashbackForSub(sub) > 0) {
                        <span class="text-[12px] text-[#10B981]">
                          −{{ formatAmount(cashbackForSub(sub)) }} iade
                        </span>
                      }
                      <!-- Hourly efficiency: cost per day  -->
                      <span class="text-[11px] text-[#475569] hidden sm:inline">
                        {{ (monthlyTry(sub) / 30).toFixed(1) }}₺/gün
                      </span>
                    </div>
                  </div>

                  <!-- Net cost -->
                  <div class="text-right shrink-0">
                    <p class="font-mono-num text-[14px] font-semibold text-[#F8FAFC] m-0 tabular-nums">
                      {{ formatAmount(monthlyTry(sub) - cashbackForSub(sub)) }}
                    </p>
                    <p class="text-[11px] text-[#64748B] m-0">net/ay</p>
                  </div>

                  <!-- Cancel simulation toggle -->
                  <div class="shrink-0 ml-1" [attr.aria-label]="'İptal simülasyonu: ' + sub.platformName">
                    <button
                      type="button"
                      class="relative inline-flex h-5 w-9 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-[#10B981]"
                      [class]="simCancelled(sub.id)
                        ? 'bg-[#E50914]/40'
                        : 'bg-[#10B981]/30'"
                      role="switch"
                      [attr.aria-checked]="!simCancelled(sub.id)"
                      (click)="toggleCancel(sub.id)"
                      [attr.title]="simCancelled(sub.id) ? 'Simülasyonu kaldır' : 'İptal simüle et'"
                    >
                      <span
                        class="pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform"
                        [class]="simCancelled(sub.id) ? 'translate-x-0' : 'translate-x-4'"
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
          <div class="bg-[#11161F] border border-[#1E293B] rounded-[6px] p-5">
            <h2 class="text-[14px] font-semibold text-[#F8FAFC] m-0 mb-4">Kategori Dağılımı</h2>

            @if (hasSubscriptions()) {
              <div class="flex items-center gap-4">
                <!-- SVG donut -->
                <svg
                  viewBox="0 0 120 120"
                  class="w-[100px] h-[100px] shrink-0"
                  role="img"
                  [attr.aria-label]="'Kategori dağılımı pasta grafiği'"
                >
                  @for (arc of donutArcs(); track arc.category; let i = $index) {
                    <circle
                      cx="60" cy="60" r="44"
                      fill="none"
                      [attr.stroke]="arc.color"
                      stroke-width="20"
                      [attr.stroke-dasharray]="arc.dashArray"
                      [attr.stroke-dashoffset]="arc.dashOffset"
                      [attr.stroke-linecap]="'butt'"
                    />
                  }
                  <!-- Centre hole cover -->
                  <circle cx="60" cy="60" r="34" fill="#11161F"/>
                  <!-- Centre text -->
                  <text x="60" y="56" text-anchor="middle" class="font-mono-num" font-size="10" fill="#94A3B8" font-family="monospace">NET/AY</text>
                  <text x="60" y="70" text-anchor="middle" font-size="9" fill="#64748B" font-family="monospace">{{ categoryCount() }} kat.</text>
                </svg>

                <!-- Legend -->
                <ul class="flex-1 m-0 p-0 list-none flex flex-col gap-1.5">
                  @for (item of categoryBreakdown(); track item.category) {
                    <li class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span
                          class="w-2 h-2 rounded-full shrink-0"
                          [style.background]="categoryColor(item.category)"
                        ></span>
                        <span class="text-[12px] text-[#94A3B8] truncate">{{ item.label }}</span>
                      </div>
                      <span class="font-mono-num text-[12px] text-[#F8FAFC] shrink-0 tabular-nums">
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
          <div class="bg-[#11161F] border border-[#1E293B] rounded-[6px] p-5">
            <div class="flex items-center gap-2 mb-1">
              <svg class="w-4 h-4 text-[#E50914] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 8v4M12 16h.01" stroke-linecap="square"/>
              </svg>
              <h2 class="text-[14px] font-semibold text-[#F8FAFC] m-0">İptal Etsem Ne Olur?</h2>
            </div>
            <p class="text-[12px] text-[#64748B] mb-5 m-0">
              Sol listede toggle'ı kapat → kümülatif tasarruf anlık güncellenir.
            </p>

            @if (simulatedCount() > 0) {
              <div class="space-y-3">
                <!-- 1-year -->
                <div class="bg-[#090C10] border border-[#1E293B] rounded-[6px] p-4">
                  <span class="text-[11px] text-[#64748B] uppercase tracking-[0.08em]">1 Yıl Tasarruf</span>
                  <p class="font-mono-num text-[22px] font-semibold text-[#10B981] m-0 tabular-nums">
                    {{ formatAmount(simulatedSavings() * 12) }}
                  </p>
                  <p class="text-[12px] text-[#64748B] m-0">
                    {{ simulatedCount() }} abonelik iptal → {{ formatAmount(simulatedSavings()) }}/ay
                  </p>
                </div>

                <!-- 3-year -->
                <div class="bg-[#090C10] border border-[#1E293B] rounded-[6px] p-4">
                  <span class="text-[11px] text-[#64748B] uppercase tracking-[0.08em]">3 Yıl Tasarruf</span>
                  <p class="font-mono-num text-[22px] font-semibold text-[#10B981] m-0 tabular-nums">
                    {{ formatAmount(simulatedSavings() * 36) }}
                  </p>
                  <p class="text-[12px] text-[#64748B] m-0">
                    Yatırım olarak değerlendirilseydi
                  </p>
                </div>
              </div>
            } @else {
              <div class="bg-[#090C10] border border-[#1E293B] rounded-[6px] p-5 text-center">
                <svg class="w-7 h-7 mx-auto mb-2 text-[#1E293B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <path d="M9 12h6M12 9v6" stroke-linecap="square"/>
                  <circle cx="12" cy="12" r="10"/>
                </svg>
                <p class="text-[13px] text-[#64748B] m-0">
                  Sol listede bir aboneliği kapat<br>simülasyon başlar.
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

  /* ─── Computed wrappers ─── */
  readonly hasSubscriptions = computed(() => this.svc.activeSubscriptions().length > 0);
  readonly subscriptionCount = computed(() => this.svc.activeSubscriptions().length);
  readonly activeSubscriptionList = computed(() => this.svc.activeSubscriptions());
  readonly nextBilling = computed(() => this.svc.nextBillingSubscription());
  readonly categoryBreakdown = computed(() => this.svc.categoryBreakdown());
  readonly simulatedSavings = computed(() => this.svc.simulatedSavingsMonthly());
  readonly simulatedCount = computed(() => this.svc.simulatedCancelIds().size);
  readonly categoryCount = computed(() => this.svc.categoryBreakdown().length);

  readonly cashbackRate = computed(() => {
    const gross = this.svc.monthlyGrossTry();
    return gross > 0 ? (this.svc.monthlyCashbackTry() / gross) * 100 : 0;
  });

  /* ─── Showcase platforms ─── */
  readonly showcasePlatforms = computed(() => {
    const presets = this.svc.platformPresets();
    return SHOWCASE_PLATFORM_IDS
      .map((id) => {
        const p = presets.find((pr) => pr.id === id);
        if (!p) return null;
        return {
          id: p.id,
          name: p.name,
          shortName: p.name.replace(' Premium', '').replace(' Plus', '+').replace('Amazon ', ''),
          iconSvg: PLATFORM_ICONS[p.id] ?? defaultIcon(p.name[0])
        };
      })
      .filter(Boolean) as { id: string; name: string; shortName: string; iconSvg: string }[];
  });

  /* ─── Donut arcs (clockwise SVG circle trick) ─── */
  readonly donutArcs = computed(() => {
    const items = this.svc.categoryBreakdown();
    const circumference = 2 * Math.PI * 44; // r=44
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

  /* ─── Format helpers ─── */
  formatNet = () => this.svc.formatAmount(this.svc.monthlyNetTry());
  formatGross = () => this.svc.formatAmount(this.svc.monthlyGrossTry());
  formatCashback = () => this.svc.formatAmount(this.svc.monthlyCashbackTry());
  formatYearly = () => this.svc.formatAmount(this.svc.monthlyNetTry() * 12);
  formatAmount = (v: number) => this.svc.formatAmount(v);
  monthlyTry = (sub: Subscription) => this.svc.monthlyTry(sub);

  /* ─── Platform helpers ─── */
  platformIcon(platformId: string): string {
    return PLATFORM_ICONS[platformId] ?? defaultIcon('?');
  }

  platformBg(platformId: string): string {
    const preset = this.svc.platformPresets().find((p) => p.id === platformId);
    return preset ? preset.brandColor + '18' : '#1E293B';
  }

  /* ─── Card helpers ─── */
  cardBadgeBg(cardId: string): string {
    const c = this.svc.cardCampaigns().find((c) => c.id === cardId);
    return c ? c.badgeColor + '25' : '#1E293B';
  }

  cardBadgeColor(cardId: string): string {
    const c = this.svc.cardCampaigns().find((c) => c.id === cardId);
    return c ? c.badgeColor : '#64748B';
  }

  cardShortName(cardId: string): string {
    const c = this.svc.cardCampaigns().find((c) => c.id === cardId);
    if (!c) return 'Kart';
    const name = c.cardName;
    if (name.includes('İstanbulkart')) return 'İstKart+';
    if (name.includes('Enpara')) return 'Enpara';
    if (name.includes('Papara')) return 'Papara';
    if (name.includes('Hayat')) return 'HF Biz';
    return name.split(' ')[0];
  }

  /* ─── Cashback for a single sub (simplified: use service internals via public method) ─── */
  cashbackForSub(sub: Subscription): number {
    const campaign = this.svc.cardCampaigns().find((c) => c.id === sub.cardCampaignId);
    if (!campaign) return 0;
    const cost = this.svc.monthlyTry(sub);
    // Simplified per-sub cashback (ignores pool cap split across subs — good enough for display)
    const specificRule = campaign.platformRules?.find((r) => r.platformId === sub.platformId);
    if (specificRule) {
      if (specificRule.mode === 'fixed') return Math.min(cost, specificRule.fixedAmountTry ?? 0);
      const raw = cost * ((specificRule.ratePercent ?? 0) / 100);
      return specificRule.maxCapTry !== undefined ? Math.min(raw, specificRule.maxCapTry) : raw;
    }
    const eligible = campaign.appliesToAllPlatforms || campaign.eligiblePlatformIds.includes(sub.platformId);
    if (!eligible || campaign.defaultRatePercent <= 0) return 0;
    return cost * (campaign.defaultRatePercent / 100);
  }

  /* ─── Category colour ─── */
  categoryColor(category: string): string {
    return CAT_COLORS[category] ?? CAT_COLORS['other'];
  }

  /* ─── Simulation ─── */
  simCancelled(id: string): boolean {
    return this.svc.simulatedCancelIds().has(id);
  }

  toggleCancel(id: string): void {
    this.svc.toggleSimulatedCancel(id);
  }

  /* ─── Panel intent ─── */
  requestAddPanel(platformId: string): void {
    this.svc.openAddPanel(platformId);
    // Panel will be built in Step 3; signal is wired up and ready
  }

  /* ─── Demo reset ─── */
  resetDemo(): void {
    this.svc.resetToDemo();
  }
}

function defaultIcon(letter: string): string {
  return `<svg viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="6" fill="#1E293B"/><text x="16" y="21" text-anchor="middle" font-size="14" fill="#94A3B8" font-family="monospace">${letter}</text></svg>`;
}
