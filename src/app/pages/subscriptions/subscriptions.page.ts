import { Component, computed, inject } from '@angular/core';
import { PageHeaderComponent } from '../../components';
import { SubscriptionService } from '../../services/subscription.service';

@Component({
  selector: 'app-subscriptions-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <section class="br-wrap pb-16" aria-labelledby="subscriptions-heading">
      <app-page-header
        sectionLabel="Aboneliklerim"
        title="Platform paketleri ve ödeme kartı eşleşmeleri"
        subtitle="Netflix, Spotify, YouTube Premium, Claude Pro ve diğer aboneliklerinizi güncel Türkiye fiyatlarıyla yönetin ve her biri için en yüksek iadeyi veren kartı seçin."
        metaLabel="Hazır platform"
        [metaValue]="presetCountLabel()"
      />

      <div class="mt-8 p-6 bg-[#11161F] border border-[#1E293B] rounded-[6px]">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-[#10B981] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 10h18" />
            </svg>
            <h2 id="subscriptions-heading" class="text-[18px] font-medium text-[#F8FAFC] m-0">
              Abonelik listesi iskeleti
            </h2>
          </div>
          <span class="font-mono-num text-[13px] text-[#94A3B8]">
            {{ activeCurrency() }}
          </span>
        </div>
        <p class="mt-3 text-[15px] text-[#94A3B8] m-0">
          Abonelik ekleme formu ve platform listesi sonraki adımda bu alana eklenecektir.
        </p>
      </div>
    </section>
  `
})
export class SubscriptionsPage {
  private readonly subscriptionService = inject(SubscriptionService);

  readonly activeCurrency = this.subscriptionService.currency;
  readonly presetCountLabel = computed(
    () => `${this.subscriptionService.platformPresets().length} platform`
  );
}
