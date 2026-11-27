import { Component, computed, inject } from '@angular/core';
import { PageHeaderComponent } from '../../components';
import { SubscriptionService } from '../../services/subscription.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <section class="br-wrap pb-16" aria-labelledby="dashboard-heading">
      <app-page-header
        sectionLabel="Genel bakış"
        title="Aylık abonelik yükü ve cashback özeti"
        subtitle="Türkiye'deki dijital abonelik giderlerini, kart kampanya havuzlarından gelen nakit iadeleri ve net aylık yakım hızını tek ekranda takip edin."
        metaLabel="Aktif para birimi"
        [metaValue]="currencySummary()"
      />

      <div class="mt-8 p-6 bg-[#11161F] border border-[#1E293B] rounded-[6px]">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-[#10B981] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M4 17l5-5 4 4 7-7" stroke-linecap="square" />
              <path d="M15 9h5v5" stroke-linecap="square" />
            </svg>
            <h2 id="dashboard-heading" class="text-[18px] font-medium text-[#F8FAFC] m-0">
              Finansal özet iskeleti
            </h2>
          </div>
          <span class="font-mono-num text-[13px] text-[#94A3B8]">
            {{ subscriptionCount() }} aktif abonelik
          </span>
        </div>
        <p class="mt-3 text-[15px] text-[#94A3B8] m-0">
          Net aylık harcama ve kart optimizasyon kartları sonraki adımda bu alana eklenecektir.
        </p>
      </div>
    </section>
  `
})
export class DashboardPage {
  private readonly subscriptionService = inject(SubscriptionService);

  readonly subscriptionCount = computed(() => this.subscriptionService.activeSubscriptions().length);
  readonly currencySummary = computed(() => {
    const code = this.subscriptionService.currency();
    return code === 'TRY'
      ? 'TRY (₺)'
      : `USD ($ · 1$ = ${this.subscriptionService.usdTryRate().toFixed(2)}₺)`;
  });
}
