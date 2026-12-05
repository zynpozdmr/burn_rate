import { Component, computed, inject, signal } from '@angular/core';
import { PageHeaderComponent, PlatformIconComponent } from '../../components';
import { Subscription, SubscriptionCategory } from '../../interfaces';
import { CATEGORY_LABELS, SubscriptionService } from '../../services/subscription.service';

type CategoryFilter = 'all' | SubscriptionCategory;
type SortKey = 'net' | 'billing' | 'efficiency';

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'streaming', label: CATEGORY_LABELS['streaming'] },
  { id: 'music', label: CATEGORY_LABELS['music'] },
  { id: 'ai', label: CATEGORY_LABELS['ai'] },
  { id: 'cloud', label: CATEGORY_LABELS['cloud'] },
  { id: 'shopping', label: CATEGORY_LABELS['shopping'] }
];

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: 'net', label: 'Net Tutara Göre' },
  { id: 'billing', label: 'Yaklaşan Ödemeye Göre' },
  { id: 'efficiency', label: 'Verimliliğe Göre' }
];

@Component({
  selector: 'app-subscriptions-page',
  standalone: true,
  imports: [PageHeaderComponent, PlatformIconComponent],
  template: `
    <section class="br-wrap pb-20" aria-labelledby="subscriptions-heading">
      <app-page-header
        sectionLabel="Aboneliklerim"
        title="Tüm abonelikler ve ödeme eşleşmeleri"
        subtitle="Aboneliklerinizi kategoriye göre filtreleyin, kişi başı ortak kullanım payınızı ve saatlik verimliliğinizi karşılaştırın."
        metaLabel="Toplam aktif"
        [metaValue]="summaryMeta()"
      />

      <!-- Toolbar: Category Filters + Sort + Add CTA -->
      <div class="mt-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <!-- Category Filter Tabs -->
        <div
          class="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Kategori filtresi"
        >
          @for (tab of filterTabs; track tab.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedCategory() === tab.id"
              class="br-btn inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-[6px] border cursor-pointer whitespace-nowrap transition-colors"
              [class]="
                selectedCategory() === tab.id
                  ? 'bg-[#0F172A] text-[#FFFFFF] border-[#0F172A]'
                  : 'bg-[#FFFFFF] text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              "
              (click)="selectedCategory.set(tab.id)"
            >
              <span>{{ tab.label }}</span>
              <span
                class="font-mono-num text-[11px] px-1.5 py-0.2 rounded-[4px]"
                [class]="
                  selectedCategory() === tab.id
                    ? 'bg-[#FFFFFF]/15 text-[#FFFFFF]'
                    : 'bg-[#F1F5F9] text-[#64748B]'
                "
              >
                {{ countByCategory(tab.id) }}
              </span>
            </button>
          }
        </div>

        <!-- Sort + Add New -->
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] px-3 h-10">
            <label for="sub-sort-select" class="text-[12px] font-medium text-[#64748B] whitespace-nowrap">
              Sırala:
            </label>
            <select
              id="sub-sort-select"
              class="text-[13px] font-medium text-[#0F172A] bg-transparent border-0 outline-none cursor-pointer pr-1"
              [value]="sortBy()"
              (change)="onSortChange($event)"
            >
              @for (opt of sortOptions; track opt.id) {
                <option [value]="opt.id">{{ opt.label }}</option>
              }
            </select>
          </div>

          <button
            type="button"
            class="br-btn inline-flex items-center gap-1.5 px-4 h-10 bg-[#059669] hover:bg-[#047857] text-[#FFFFFF] text-[13px] font-semibold rounded-[6px] border border-[#059669] cursor-pointer whitespace-nowrap"
            (click)="openAdd()"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke-linecap="square" />
            </svg>
            <span>Yeni Abonelik Ekle</span>
          </button>
        </div>
      </div>

      <!-- Summary Strip for Filtered View -->
      <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] px-4 py-3 flex items-center justify-between">
          <span class="text-[12px] font-medium text-[#64748B]">Listelenen Aylık Pay</span>
          <span class="font-mono-num text-[15px] font-semibold text-[#0F172A]">
            {{ formatAmount(filteredGrossShare()) }}
          </span>
        </div>
        <div class="bg-[#ECFDF5] border border-[#059669]/25 rounded-[6px] px-4 py-3 flex items-center justify-between">
          <span class="text-[12px] font-medium text-[#059669]">Toplam Cashback İadesi</span>
          <span class="font-mono-num text-[15px] font-semibold text-[#059669]">
            −{{ formatAmount(filteredCashback()) }}
          </span>
        </div>
        <div class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] px-4 py-3 flex items-center justify-between">
          <span class="text-[12px] font-medium text-[#64748B]">Listelenen Net Gider</span>
          <span class="font-mono-num text-[15px] font-semibold text-[#0F172A]">
            {{ formatAmount(filteredNet()) }}
          </span>
        </div>
      </div>

      <!-- Subscription Table / List -->
      <div class="mt-5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] overflow-hidden">
        <div class="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <h2 id="subscriptions-heading" class="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#475569] m-0">
            Abonelik Listesi ({{ filteredSubscriptions().length }})
          </h2>
          <span class="text-[12px] text-[#64748B] hidden md:inline">
            Düzenlemek için satırdaki kalem simgesini kullanın
          </span>
        </div>

        @if (filteredSubscriptions().length === 0) {
          <div class="px-6 py-14 text-center">
            <p class="text-[15px] font-medium text-[#0F172A] m-0">
              Bu kategoride kayıtlı abonelik bulunmuyor.
            </p>
            <p class="mt-1.5 text-[13px] text-[#64748B] m-0">
              Yeni bir abonelik ekleyebilir veya kategori filtresini değiştirebilirsiniz.
            </p>
            <button
              type="button"
              class="br-btn mt-4 inline-flex items-center gap-1.5 px-4 h-9 text-[13px] font-medium text-[#FFFFFF] bg-[#0F172A] rounded-[6px] border-0 cursor-pointer"
              (click)="openAdd()"
            >
              + Yeni Abonelik Ekle
            </button>
          </div>
        } @else {
          <!-- Desktop Table -->
          <div class="hidden lg:block overflow-x-auto">
            <table class="w-full border-collapse text-left">
              <thead>
                <tr class="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  <th class="py-3 px-5">Platform / Paket</th>
                  <th class="py-3 px-4">Ortaklık</th>
                  <th class="py-3 px-4">Ödeme Kartı &amp; İade</th>
                  <th class="py-3 px-4">Fatura Günü</th>
                  <th class="py-3 px-4">Verimlilik</th>
                  <th class="py-3 px-4 text-right">Net Payım / Ay</th>
                  <th class="py-3 px-5 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E2E8F0]">
                @for (sub of filteredSubscriptions(); track sub.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <!-- Platform & Plan -->
                    <td class="py-3.5 px-5">
                      <div class="flex items-center gap-3">
                        <app-platform-icon [platformId]="sub.platformId" size="md" />
                        <div class="min-w-0">
                          <div class="flex items-center gap-2">
                            <span class="text-[14px] font-semibold text-[#0F172A]">
                              {{ sub.platformName }}
                            </span>
                            <span class="text-[11px] font-medium px-1.5 py-0.5 rounded-[4px] bg-[#F1F5F9] text-[#475569]">
                              {{ sub.planName }}
                            </span>
                          </div>
                          <span class="text-[11px] text-[#64748B]">
                            {{ categoryLabel(sub) }} · {{ sub.billingCycle === 'yearly' ? 'Yıllık' : 'Aylık' }}
                          </span>
                        </div>
                      </div>
                    </td>

                    <!-- Cost Splitting -->
                    <td class="py-3.5 px-4">
                      @if (sharedCount(sub) > 1) {
                        <span class="inline-flex items-center px-2 py-0.5 rounded-[4px] text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8]">
                          {{ sharedCount(sub) }} kişi ortak
                        </span>
                        <span class="block mt-0.5 font-mono-num text-[11px] text-[#64748B]">
                          Fatura: {{ formatAmount(monthlyTotal(sub)) }}
                        </span>
                      } @else {
                        <span class="text-[12px] text-[#64748B]">Bireysel (1 kişi)</span>
                      }
                    </td>

                    <!-- Card & Cashback -->
                    <td class="py-3.5 px-4">
                      <div class="inline-flex items-center gap-1.5">
                        <span
                          class="w-2 h-2 rounded-full shrink-0"
                          [style.background]="cardColor(sub.cardCampaignId)"
                        ></span>
                        <span class="text-[13px] font-medium text-[#0F172A]">
                          {{ cardName(sub.cardCampaignId) }}
                        </span>
                      </div>
                      @if (cashbackShare(sub) > 0) {
                        <span class="block font-mono-num text-[12px] font-medium text-[#059669]">
                          −{{ formatAmount(cashbackShare(sub)) }} iade
                        </span>
                      } @else {
                        <span class="block text-[11px] text-[#64748B]">İade yok</span>
                      }
                    </td>

                    <!-- Billing Day -->
                    <td class="py-3.5 px-4">
                      <span class="font-mono-num text-[13px] font-medium text-[#0F172A]">
                        Ayın {{ sub.billingDay }}. günü
                      </span>
                      <span class="block text-[11px] text-[#64748B]">
                        {{ daysUntil(sub.billingDay) === 0 ? 'Bugün ödeme' : daysUntil(sub.billingDay) + ' gün kaldı' }}
                      </span>
                    </td>

                    <!-- Efficiency -->
                    <td class="py-3.5 px-4">
                      <span class="font-mono-num text-[13px] font-medium text-[#0F172A]">
                        {{ formatHourly(sub) }}
                      </span>
                      <span class="block text-[11px] text-[#64748B]">
                        {{ weeklyHours(sub) }} saat/hafta
                      </span>
                    </td>

                    <!-- Net Cost -->
                    <td class="py-3.5 px-4 text-right">
                      <span class="font-mono-num text-[15px] font-semibold text-[#0F172A]">
                        {{ formatAmount(netShare(sub)) }}
                      </span>
                      @if (sharedCount(sub) > 1 || cashbackShare(sub) > 0) {
                        <span class="block font-mono-num text-[11px] text-[#64748B]">
                          Pay: {{ formatAmount(grossShare(sub)) }}
                        </span>
                      }
                    </td>

                    <!-- Actions -->
                    <td class="py-3.5 px-5 text-right">
                      @if (confirmDeleteId() === sub.id) {
                        <div class="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            class="br-btn px-2.5 h-8 text-[12px] font-semibold bg-[#DC2626] text-[#FFFFFF] border border-[#DC2626] rounded-[4px] cursor-pointer"
                            (click)="confirmDelete(sub.id)"
                          >
                            Silmeyi Onayla
                          </button>
                          <button
                            type="button"
                            class="br-btn px-2.5 h-8 text-[12px] font-medium bg-[#FFFFFF] text-[#475569] border border-[#CBD5E1] rounded-[4px] cursor-pointer"
                            (click)="cancelDelete()"
                          >
                            İptal
                          </button>
                        </div>
                      } @else {
                        <div class="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            class="br-btn inline-flex items-center gap-1 px-2.5 h-8 text-[12px] font-medium text-[#0F172A] bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-[4px] cursor-pointer"
                            [attr.aria-label]="sub.platformName + ' aboneliğini düzenle'"
                            (click)="openEdit(sub.id)"
                          >
                            <svg class="w-3.5 h-3.5 text-[#475569]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                              <path d="M12 20h9" stroke-linecap="square" />
                              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
                            </svg>
                            <span>Düzenle</span>
                          </button>
                          <button
                            type="button"
                            class="br-btn inline-flex items-center justify-center w-8 h-8 text-[#64748B] hover:text-[#DC2626] bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#FECACA] rounded-[4px] cursor-pointer"
                            [attr.aria-label]="sub.platformName + ' aboneliğini sil'"
                            (click)="askDelete(sub.id)"
                          >
                            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                              <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" stroke-linecap="square" />
                            </svg>
                          </button>
                        </div>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Mobile / Tablet Card List -->
          <ul class="lg:hidden divide-y divide-[#E2E8F0] m-0 p-0 list-none">
            @for (sub of filteredSubscriptions(); track sub.id) {
              <li class="p-4 space-y-3">
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <app-platform-icon [platformId]="sub.platformId" size="md" />
                    <div class="min-w-0">
                      <p class="text-[14px] font-semibold text-[#0F172A] m-0 truncate">
                        {{ sub.platformName }} · {{ sub.planName }}
                      </p>
                      <p class="text-[12px] text-[#64748B] m-0">
                        {{ cardName(sub.cardCampaignId) }}
                        @if (sharedCount(sub) > 1) {
                          · {{ sharedCount(sub) }} kişi ortak
                        }
                      </p>
                    </div>
                  </div>
                  <div class="text-right shrink-0">
                    <p class="font-mono-num text-[15px] font-semibold text-[#0F172A] m-0">
                      {{ formatAmount(netShare(sub)) }}
                    </p>
                    @if (cashbackShare(sub) > 0) {
                      <span class="font-mono-num text-[11px] text-[#059669]">
                        −{{ formatAmount(cashbackShare(sub)) }} iade
                      </span>
                    }
                  </div>
                </div>

                <div class="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
                  <span class="text-[12px] text-[#64748B]">
                    Ayın {{ sub.billingDay }}. günü ({{ daysUntil(sub.billingDay) }}g) · {{ formatHourly(sub) }}
                  </span>

                  @if (confirmDeleteId() === sub.id) {
                    <div class="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        class="px-2.5 h-7 text-[12px] font-semibold bg-[#DC2626] text-[#FFFFFF] rounded-[4px] border-0 cursor-pointer"
                        (click)="confirmDelete(sub.id)"
                      >
                        Sil
                      </button>
                      <button
                        type="button"
                        class="px-2.5 h-7 text-[12px] font-medium bg-[#F1F5F9] text-[#475569] rounded-[4px] border-0 cursor-pointer"
                        (click)="cancelDelete()"
                      >
                        Vazgeç
                      </button>
                    </div>
                  } @else {
                    <div class="inline-flex items-center gap-2">
                      <button
                        type="button"
                        class="px-2.5 h-7 text-[12px] font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-[4px] cursor-pointer"
                        (click)="openEdit(sub.id)"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        class="px-2.5 h-7 text-[12px] font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-[4px] cursor-pointer"
                        (click)="askDelete(sub.id)"
                      >
                        Sil
                      </button>
                    </div>
                  }
                </div>
              </li>
            }
          </ul>
        }
      </div>
    </section>
  `
})
export class SubscriptionsPage {
  private readonly svc = inject(SubscriptionService);

  readonly filterTabs = FILTER_TABS;
  readonly sortOptions = SORT_OPTIONS;

  readonly selectedCategory = signal<CategoryFilter>('all');
  readonly sortBy = signal<SortKey>('net');
  readonly confirmDeleteId = signal<string | null>(null);

  readonly summaryMeta = computed(
    () => `${this.svc.activeSubscriptions().length} abonelik · ${this.svc.formatAmount(this.svc.monthlyNetTry())}`
  );

  readonly filteredSubscriptions = computed(() => {
    const cat = this.selectedCategory();
    const sort = this.sortBy();
    const items = this.svc.subscriptions().filter((sub) => {
      if (cat === 'all') return true;
      return this.svc.getCategory(sub) === cat;
    });

    return [...items].sort((a, b) => {
      if (sort === 'net') {
        return this.svc.myNetMonthlyTry(b) - this.svc.myNetMonthlyTry(a);
      }
      if (sort === 'billing') {
        return this.svc.daysUntilBilling(a.billingDay) - this.svc.daysUntilBilling(b.billingDay);
      }
      return this.svc.hourlyCostTry(a) - this.svc.hourlyCostTry(b);
    });
  });

  readonly filteredGrossShare = computed(() =>
    this.filteredSubscriptions().reduce((acc, s) => acc + this.svc.myMonthlyShareTry(s), 0)
  );

  readonly filteredCashback = computed(() =>
    this.filteredSubscriptions().reduce((acc, s) => acc + this.svc.cashbackShareForSub(s), 0)
  );

  readonly filteredNet = computed(() =>
    this.filteredSubscriptions().reduce((acc, s) => acc + this.svc.myNetMonthlyTry(s), 0)
  );

  countByCategory(cat: CategoryFilter): number {
    const all = this.svc.subscriptions();
    if (cat === 'all') return all.length;
    return all.filter((s) => this.svc.getCategory(s) === cat).length;
  }

  onSortChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.sortBy.set(target.value as SortKey);
  }

  openAdd(): void {
    this.svc.openAddDrawer(null);
  }

  openEdit(id: string): void {
    this.confirmDeleteId.set(null);
    this.svc.openEditDrawer(id);
  }

  askDelete(id: string): void {
    this.confirmDeleteId.set(id);
  }

  cancelDelete(): void {
    this.confirmDeleteId.set(null);
  }

  confirmDelete(id: string): void {
    this.svc.removeSubscription(id);
    this.confirmDeleteId.set(null);
  }

  formatAmount = (val: number) => this.svc.formatAmount(val);
  monthlyTotal = (sub: Subscription) => this.svc.monthlyTry(sub);
  grossShare = (sub: Subscription) => this.svc.myMonthlyShareTry(sub);
  cashbackShare = (sub: Subscription) => this.svc.cashbackShareForSub(sub);
  netShare = (sub: Subscription) => this.svc.myNetMonthlyTry(sub);
  sharedCount = (sub: Subscription) => this.svc.getSharedCount(sub);
  weeklyHours = (sub: Subscription) => this.svc.getWeeklyHours(sub);
  daysUntil = (day: number) => this.svc.daysUntilBilling(day);
  categoryLabel = (sub: Subscription) => this.svc.getCategoryLabel(sub);

  formatHourly(sub: Subscription): string {
    const cost = this.svc.hourlyCostTry(sub);
    if (!Number.isFinite(cost)) return '—';
    return `${this.svc.formatAmount(cost)}/saat`;
  }

  cardName(cardId: string): string {
    return this.svc.cardCampaigns().find((c) => c.id === cardId)?.cardName ?? 'Diğer Kart';
  }

  cardColor(cardId: string): string {
    return this.svc.cardCampaigns().find((c) => c.id === cardId)?.badgeColor ?? '#64748B';
  }
}
