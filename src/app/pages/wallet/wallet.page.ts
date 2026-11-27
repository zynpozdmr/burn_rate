import { Component, computed, inject } from '@angular/core';
import { PageHeaderComponent } from '../../components';
import { SubscriptionService } from '../../services/subscription.service';

@Component({
  selector: 'app-wallet-page',
  standalone: true,
  imports: [PageHeaderComponent],
  template: `
    <section class="br-wrap pb-16" aria-labelledby="wallet-heading">
      <app-page-header
        sectionLabel="Cüzdanım"
        title="Banka ve fintech kartı cashback havuzları"
        subtitle="İstanbulkart Plus, Enpara, Papara ve Hayat Finans kartlarının aylık iade oranlarını, havuz tavanlarını ve kalan geri ödeme kapasitesini görüntüleyin."
        metaLabel="Tanımlı kampanya"
        [metaValue]="campaignCountLabel()"
      />

      <div class="mt-8 p-6 bg-[#11161F] border border-[#1E293B] rounded-[6px]">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-[#10B981] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              <path d="M21 12a2 2 0 0 0-2-2h-4a2 2 0 0 0 0 4h4a2 2 0 0 0 2-2Z" />
            </svg>
            <h2 id="wallet-heading" class="text-[18px] font-medium text-[#F8FAFC] m-0">
              Kart kampanyaları iskeleti
            </h2>
          </div>
          <span class="font-mono-num text-[13px] text-[#94A3B8]">
            {{ activeCurrency() }}
          </span>
        </div>
        <p class="mt-3 text-[15px] text-[#94A3B8] m-0">
          Kart bazlı havuz kullanım çubukları ve kampanya optimizasyon motoru sonraki adımda bu alana eklenecektir.
        </p>
      </div>
    </section>
  `
})
export class WalletPage {
  private readonly subscriptionService = inject(SubscriptionService);

  readonly activeCurrency = this.subscriptionService.currency;
  readonly campaignCountLabel = computed(
    () => `${this.subscriptionService.cardCampaigns().length} kart profili`
  );
}
