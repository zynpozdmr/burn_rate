import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BillingCycle, PlatformPreset, Subscription, SubscriptionCategory } from '../../interfaces';
import { CATEGORY_LABELS, SubscriptionService } from '../../services/subscription.service';
import { PlatformIconComponent } from '../platform-icon/platform-icon.component';

const CATEGORY_OPTIONS: { id: SubscriptionCategory; label: string }[] = [
  { id: 'streaming', label: CATEGORY_LABELS['streaming'] },
  { id: 'music', label: CATEGORY_LABELS['music'] },
  { id: 'ai', label: CATEGORY_LABELS['ai'] },
  { id: 'cloud', label: CATEGORY_LABELS['cloud'] },
  { id: 'shopping', label: CATEGORY_LABELS['shopping'] }
];

@Component({
  selector: 'app-subscription-drawer',
  standalone: true,
  imports: [FormsModule, PlatformIconComponent],
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 z-50 flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-[2px] transition-opacity"
          (click)="close()"
          aria-hidden="true"
        ></div>

        <!-- Slide-over Panel -->
        <aside
          class="br-drawer-enter relative z-10 w-full max-w-[520px] h-full bg-[#FFFFFF] border-l border-[#E2E8F0] flex flex-col overflow-hidden"
        >
          <!-- Drawer Header -->
          <div class="px-6 py-5 border-b border-[#E2E8F0] flex items-center justify-between gap-4 bg-[#FFFFFF]">
            <div>
              <span class="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#059669]">
                {{ isEditMode() ? 'Abonelik Düzenle' : 'Yeni Abonelik' }}
              </span>
              <h2 id="drawer-title" class="mt-0.5 text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em] m-0">
                {{ isEditMode() ? customPlatformName() || 'Aboneliği Güncelle' : 'Abonelik ve kart eşleştir' }}
              </h2>
            </div>

            <button
              type="button"
              class="br-btn inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1] cursor-pointer"
              aria-label="Paneli kapat"
              (click)="close()"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="square" />
              </svg>
            </button>
          </div>

          <!-- Scrollable Form Body -->
          <form
            id="subscription-drawer-form"
            class="flex-1 overflow-y-auto px-6 py-6 space-y-6"
            (ngSubmit)="save()"
          >
            <!-- 1. Mode Switch: Hazır Platform vs Özel Abonelik -->
            <div>
              <div class="flex items-center justify-between mb-2.5">
                <label class="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#475569]">
                  Platform Seçimi
                </label>
                <div class="inline-flex p-0.5 bg-[#F1F5F9] border border-[#E2E8F0] rounded-[6px]">
                  <button
                    type="button"
                    class="px-2.5 py-1 text-[12px] font-medium rounded-[4px] border-0 cursor-pointer transition-colors"
                    [class]="!isCustomMode() ? 'bg-[#FFFFFF] text-[#0F172A] border border-[#CBD5E1]' : 'bg-transparent text-[#64748B]'"
                    (click)="setCustomMode(false)"
                  >
                    Hazır Platform
                  </button>
                  <button
                    type="button"
                    class="px-2.5 py-1 text-[12px] font-medium rounded-[4px] border-0 cursor-pointer transition-colors"
                    [class]="isCustomMode() ? 'bg-[#FFFFFF] text-[#0F172A] border border-[#CBD5E1]' : 'bg-transparent text-[#64748B]'"
                    (click)="setCustomMode(true)"
                  >
                    Özel Abonelik
                  </button>
                </div>
              </div>

              @if (!isCustomMode()) {
                <!-- Preset Platform Grid -->
                <div class="grid grid-cols-3 gap-2">
                  @for (preset of presets(); track preset.id) {
                    <button
                      type="button"
                      class="br-btn flex items-center gap-2 p-2.5 rounded-[6px] border text-left cursor-pointer transition-colors"
                      [class]="
                        selectedPlatformId() === preset.id
                          ? 'bg-[#ECFDF5] border-[#059669] text-[#0F172A]'
                          : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                      "
                      (click)="selectPresetPlatform(preset)"
                    >
                      <app-platform-icon [platformId]="preset.id" size="sm" />
                      <span class="text-[12px] font-medium truncate">{{ preset.name }}</span>
                    </button>
                  }
                </div>

                <!-- Package Plans for selected preset -->
                @if (selectedPreset(); as preset) {
                  <div class="mt-4">
                    <label class="block text-[12px] font-semibold uppercase tracking-[0.06em] text-[#475569] mb-2">
                      Paket Planı ({{ preset.name }})
                    </label>
                    <div class="grid grid-cols-2 gap-2">
                      @for (plan of preset.plans; track plan.id) {
                        <button
                          type="button"
                          class="br-btn flex items-center justify-between px-3 py-2.5 rounded-[6px] border cursor-pointer transition-colors"
                          [class]="
                            selectedPlanId() === plan.id
                              ? 'bg-[#0F172A] border-[#0F172A] text-[#FFFFFF]'
                              : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A] hover:border-[#CBD5E1]'
                          "
                          (click)="selectPlan(plan.id)"
                        >
                          <span class="text-[13px] font-medium truncate">{{ plan.name }}</span>
                          <span
                            class="font-mono-num text-[12px] shrink-0 ml-2"
                            [class]="selectedPlanId() === plan.id ? 'text-[#CBD5E1]' : 'text-[#64748B]'"
                          >
                            {{ formatAmount(plan.billingCycle === 'yearly' ? plan.priceTry / 12 : plan.priceTry) }}
                          </span>
                        </button>
                      }
                    </div>
                  </div>
                }
              } @else {
                <!-- Custom Subscription Fields -->
                <div class="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] space-y-3">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label for="custom-platform-name" class="block text-[12px] font-medium text-[#475569] mb-1">
                        Platform / Servis Adı
                      </label>
                      <input
                        id="custom-platform-name"
                        type="text"
                        name="customPlatformName"
                        [ngModel]="customPlatformName()"
                        (ngModelChange)="customPlatformName.set($event)"
                        placeholder="Örn: BluTV, Gain, MUBI"
                        class="w-full h-9 px-3 text-[13px] text-[#0F172A] bg-[#FFFFFF] border border-[#CBD5E1] rounded-[6px]"
                        required
                      />
                    </div>
                    <div>
                      <label for="custom-plan-name" class="block text-[12px] font-medium text-[#475569] mb-1">
                        Paket Adı
                      </label>
                      <input
                        id="custom-plan-name"
                        type="text"
                        name="customPlanName"
                        [ngModel]="customPlanName()"
                        (ngModelChange)="customPlanName.set($event)"
                        placeholder="Örn: Standart, Aylık"
                        class="w-full h-9 px-3 text-[13px] text-[#0F172A] bg-[#FFFFFF] border border-[#CBD5E1] rounded-[6px]"
                      />
                    </div>
                  </div>

                  <div class="grid grid-cols-3 gap-3">
                    <div>
                      <label for="custom-category" class="block text-[12px] font-medium text-[#475569] mb-1">
                        Kategori
                      </label>
                      <select
                        id="custom-category"
                        name="selectedCategory"
                        [ngModel]="selectedCategory()"
                        (ngModelChange)="selectedCategory.set($event)"
                        class="w-full h-9 px-2.5 text-[13px] text-[#0F172A] bg-[#FFFFFF] border border-[#CBD5E1] rounded-[6px]"
                      >
                        @for (cat of categoryOptions; track cat.id) {
                          <option [value]="cat.id">{{ cat.label }}</option>
                        }
                      </select>
                    </div>
                    <div>
                      <label for="custom-cycle" class="block text-[12px] font-medium text-[#475569] mb-1">
                        Döngü
                      </label>
                      <select
                        id="custom-cycle"
                        name="billingCycle"
                        [ngModel]="billingCycle()"
                        (ngModelChange)="billingCycle.set($event)"
                        class="w-full h-9 px-2.5 text-[13px] text-[#0F172A] bg-[#FFFFFF] border border-[#CBD5E1] rounded-[6px]"
                      >
                        <option value="monthly">Aylık</option>
                        <option value="yearly">Yıllık</option>
                      </select>
                    </div>
                    <div>
                      <label for="custom-price" class="block text-[12px] font-medium text-[#475569] mb-1">
                        Tutar (₺)
                      </label>
                      <input
                        id="custom-price"
                        type="number"
                        min="0"
                        step="0.01"
                        name="priceTry"
                        [ngModel]="priceTry()"
                        (ngModelChange)="priceTry.set(toNumber($event))"
                        class="font-mono-num w-full h-9 px-2.5 text-[13px] text-[#0F172A] bg-[#FFFFFF] border border-[#CBD5E1] rounded-[6px]"
                        required
                      />
                    </div>
                  </div>
                </div>
              }
            </div>

            <!-- 2. Cost-Splitting (1 to 6 people) -->
            <div class="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px]">
              <div class="flex items-center justify-between gap-2 mb-3">
                <div>
                  <label class="block text-[12px] font-semibold uppercase tracking-[0.06em] text-[#475569]">
                    Ortak Kullanım / Bölüşüm
                  </label>
                  <span class="text-[12px] text-[#64748B]">
                    Toplam tutar kaç kişi arasında paylaşılıyor?
                  </span>
                </div>
                <span class="font-mono-num text-[12px] font-semibold px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E2E8F0] text-[#0F172A]">
                  {{ sharedCount() }} kişi
                </span>
              </div>

              <div class="grid grid-cols-6 gap-1.5" role="group" aria-label="Ortak kişi sayısı">
                @for (n of shareCounts; track n) {
                  <button
                    type="button"
                    class="br-btn font-mono-num h-9 text-[13px] font-semibold rounded-[6px] border cursor-pointer transition-colors"
                    [class]="
                      sharedCount() === n
                        ? 'bg-[#0F172A] border-[#0F172A] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                    "
                    [attr.aria-pressed]="sharedCount() === n"
                    (click)="sharedCount.set(n)"
                  >
                    {{ n }}
                  </button>
                }
              </div>

              <!-- Live Cost-Splitting Breakdown -->
              <div class="mt-3 pt-3 border-t border-[#E2E8F0] grid grid-cols-3 gap-2">
                <div>
                  <span class="block text-[11px] text-[#64748B]">Aylık Fatura</span>
                  <span class="font-mono-num text-[13px] font-medium text-[#0F172A]">
                    {{ formatAmount(monthlyBillTry()) }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] text-[#64748B]">Kişi Başı Payım</span>
                  <span class="font-mono-num text-[13px] font-semibold text-[#0F172A]">
                    {{ formatAmount(myGrossShareTry()) }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] text-[#059669]">Net Çıktım</span>
                  <span class="font-mono-num text-[13px] font-semibold text-[#059669]">
                    {{ formatAmount(myNetShareTry()) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 3. Payment Card & Cashback Preview -->
            <div>
              <label class="block text-[12px] font-semibold uppercase tracking-[0.06em] text-[#475569] mb-2">
                Ödeme Yapılan Kart Kampanyası
              </label>
              <div class="space-y-2">
                @for (item of cardPreviews(); track item.campaign.id) {
                  <button
                    type="button"
                    class="br-btn w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[6px] border text-left cursor-pointer transition-colors"
                    [class]="
                      selectedCardId() === item.campaign.id
                        ? 'bg-[#ECFDF5] border-[#059669] text-[#0F172A]'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A] hover:border-[#CBD5E1]'
                    "
                    (click)="selectedCardId.set(item.campaign.id)"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span
                        class="w-2.5 h-2.5 rounded-full shrink-0"
                        [style.background]="item.campaign.badgeColor"
                      ></span>
                      <div class="min-w-0">
                        <p class="text-[13px] font-semibold text-[#0F172A] m-0 truncate">
                          {{ item.campaign.cardName }}
                        </p>
                        <p class="text-[11px] text-[#64748B] m-0 truncate">
                          {{ item.campaign.summaryRule }}
                        </p>
                      </div>
                    </div>

                    <div class="text-right shrink-0">
                      @if (item.estimatedCashback > 0) {
                        <span class="font-mono-num text-[12px] font-semibold text-[#059669]">
                          −{{ formatAmount(item.estimatedCashback) }}
                        </span>
                        <span class="block text-[10px] text-[#059669]">iade/ay</span>
                      } @else {
                        <span class="font-mono-num text-[12px] text-[#64748B]">%0</span>
                      }
                    </div>
                  </button>
                }
              </div>
            </div>

            <!-- 4. Billing Day & Weekly Usage Hours -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="drawer-billing-day" class="block text-[12px] font-semibold uppercase tracking-[0.06em] text-[#475569] mb-1.5">
                  Fatura Günü (1 - 31)
                </label>
                <div class="flex items-center gap-2">
                  <input
                    id="drawer-billing-day"
                    type="number"
                    min="1"
                    max="31"
                    name="billingDay"
                    [ngModel]="billingDay()"
                    (ngModelChange)="updateBillingDay($event)"
                    class="font-mono-num w-full h-10 px-3 text-[14px] text-[#0F172A] bg-[#FFFFFF] border border-[#CBD5E1] rounded-[6px]"
                  />
                  <span class="text-[12px] text-[#64748B] whitespace-nowrap">Her ayın {{ billingDay() }}. günü</span>
                </div>
              </div>

              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label for="drawer-weekly-hours" class="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#475569]">
                    Haftalık Kullanım
                  </label>
                  <span class="font-mono-num text-[12px] font-medium text-[#0F172A]">
                    {{ weeklyHours() }} saat/hf
                  </span>
                </div>
                <input
                  id="drawer-weekly-hours"
                  type="range"
                  min="1"
                  max="40"
                  step="1"
                  name="weeklyHours"
                  [ngModel]="weeklyHours()"
                  (ngModelChange)="weeklyHours.set(toNumber($event))"
                  class="w-full accent-[#059669] cursor-pointer"
                />
                <p class="mt-1 text-[11px] text-[#64748B] m-0">
                  Verimlilik:
                  <span class="font-mono-num font-medium text-[#0F172A]">
                    {{ hourlyCostPreview() }}
                  </span>
                </p>
              </div>
            </div>

            @if (formError()) {
              <p class="text-[13px] font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] px-3 py-2 m-0">
                {{ formError() }}
              </p>
            }
          </form>

          <!-- Drawer Footer -->
          <div class="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3">
            <button
              type="button"
              class="br-btn px-4 h-10 text-[13px] font-medium text-[#475569] bg-[#FFFFFF] border border-[#CBD5E1] rounded-[6px] hover:text-[#0F172A] cursor-pointer"
              (click)="close()"
            >
              Vazgeç
            </button>

            <button
              type="submit"
              form="subscription-drawer-form"
              class="br-btn inline-flex items-center gap-2 px-5 h-10 text-[13px] font-semibold text-[#FFFFFF] bg-[#0F172A] hover:bg-[#1E293B] border border-[#0F172A] rounded-[6px] cursor-pointer"
            >
              <span>{{ isEditMode() ? 'Değişiklikleri Kaydet' : 'Aboneliği Ekle' }}</span>
              <span class="font-mono-num text-[12px] text-[#CBD5E1]">
                ({{ formatAmount(myNetShareTry()) }}/ay)
              </span>
            </button>
          </div>
        </aside>
      </div>
    }
  `
})
export class SubscriptionDrawerComponent {
  private readonly svc = inject(SubscriptionService);

  readonly isOpen = this.svc.drawerOpen;
  readonly presets = this.svc.platformPresets;
  readonly categoryOptions = CATEGORY_OPTIONS;
  readonly shareCounts = [1, 2, 3, 4, 5, 6];

  readonly isCustomMode = signal(false);
  readonly selectedPlatformId = signal<string>('netflix');
  readonly selectedPlanId = signal<string>('netflix-standart');
  readonly customPlatformName = signal<string>('Netflix');
  readonly customPlanName = signal<string>('Standart');
  readonly selectedCategory = signal<SubscriptionCategory>('streaming');
  readonly billingCycle = signal<BillingCycle>('monthly');
  readonly priceTry = signal<number>(389.99);
  readonly selectedCardId = signal<string>('istanbulkart-plus');
  readonly billingDay = signal<number>(15);
  readonly sharedCount = signal<number>(1);
  readonly weeklyHours = signal<number>(5);
  readonly formError = signal<string | null>(null);

  readonly isEditMode = computed(() => this.svc.editingSubscriptionId() !== null);

  readonly selectedPreset = computed<PlatformPreset | undefined>(() =>
    this.presets().find((p) => p.id === this.selectedPlatformId())
  );

  readonly monthlyBillTry = computed(() =>
    this.billingCycle() === 'yearly' ? this.priceTry() / 12 : this.priceTry()
  );

  readonly myGrossShareTry = computed(() =>
    this.monthlyBillTry() / Math.max(1, this.sharedCount())
  );

  readonly estimatedBillCashbackTry = computed(() => {
    const campaign = this.svc.cardCampaigns().find((c) => c.id === this.selectedCardId());
    if (!campaign) return 0;
    const platformKey = this.isCustomMode() ? 'custom' : this.selectedPlatformId();
    const raw = this.svc.calculateSingleCashbackTry(platformKey, this.monthlyBillTry(), campaign);
    return campaign.monthlyPoolCapTry !== null ? Math.min(raw, campaign.monthlyPoolCapTry) : raw;
  });

  readonly myCashbackShareTry = computed(() =>
    this.estimatedBillCashbackTry() / Math.max(1, this.sharedCount())
  );

  readonly myNetShareTry = computed(() =>
    Math.max(0, this.myGrossShareTry() - this.myCashbackShareTry())
  );

  readonly cardPreviews = computed(() => {
    const platformKey = this.isCustomMode() ? 'custom' : this.selectedPlatformId();
    const monthly = this.monthlyBillTry();
    const shareDiv = Math.max(1, this.sharedCount());

    return this.svc.cardCampaigns().map((campaign) => {
      const raw = this.svc.calculateSingleCashbackTry(platformKey, monthly, campaign);
      const capped =
        campaign.monthlyPoolCapTry !== null ? Math.min(raw, campaign.monthlyPoolCapTry) : raw;
      return {
        campaign,
        estimatedCashback: capped / shareDiv
      };
    });
  });

  readonly hourlyCostPreview = computed(() => {
    const hours = this.weeklyHours() * 4.33;
    if (hours <= 0) return '—';
    return `${this.svc.formatAmount(this.myNetShareTry() / hours)}/saat`;
  });

  constructor() {
    effect(() => {
      const open = this.svc.drawerOpen();
      if (!open) return;

      this.formError.set(null);
      const editId = this.svc.editingSubscriptionId();
      if (editId) {
        const existing = this.svc.subscriptions().find((s) => s.id === editId);
        if (existing) {
          this.hydrateFromSubscription(existing);
          return;
        }
      }

      const preselectedId = this.svc.drawerPreselectedPlatformId() ?? 'netflix';
      const preset = this.presets().find((p) => p.id === preselectedId) ?? this.presets()[0];
      if (preset) {
        this.isCustomMode.set(false);
        this.selectPresetPlatform(preset);
        this.sharedCount.set(1);
        this.billingDay.set(15);
        this.weeklyHours.set(5);
        this.pickBestCardForPlatform(preset.id, this.monthlyBillTry());
      }
    });
  }

  setCustomMode(custom: boolean): void {
    this.isCustomMode.set(custom);
    this.formError.set(null);
    if (custom && !this.isEditMode()) {
      this.customPlatformName.set('');
      this.customPlanName.set('Aylık');
      this.priceTry.set(199);
      this.billingCycle.set('monthly');
      this.selectedCategory.set('streaming');
    } else if (!custom) {
      const preset = this.selectedPreset() ?? this.presets()[0];
      if (preset) this.selectPresetPlatform(preset);
    }
  }

  selectPresetPlatform(preset: PlatformPreset): void {
    this.isCustomMode.set(false);
    this.selectedPlatformId.set(preset.id);
    this.customPlatformName.set(preset.name);
    this.selectedCategory.set(preset.category);

    const firstPlan = preset.plans[0];
    if (firstPlan) {
      this.selectedPlanId.set(firstPlan.id);
      this.customPlanName.set(firstPlan.name);
      this.priceTry.set(firstPlan.priceTry);
      this.billingCycle.set(firstPlan.billingCycle);
    }

    if (!this.isEditMode()) {
      const monthly = firstPlan
        ? firstPlan.billingCycle === 'yearly'
          ? firstPlan.priceTry / 12
          : firstPlan.priceTry
        : 0;
      this.pickBestCardForPlatform(preset.id, monthly);
    }
  }

  selectPlan(planId: string): void {
    const plan = this.selectedPreset()?.plans.find((p) => p.id === planId);
    if (!plan) return;
    this.selectedPlanId.set(plan.id);
    this.customPlanName.set(plan.name);
    this.priceTry.set(plan.priceTry);
    this.billingCycle.set(plan.billingCycle);
  }

  updateBillingDay(val: unknown): void {
    const n = Math.round(Number(val) || 1);
    this.billingDay.set(Math.min(31, Math.max(1, n)));
  }

  toNumber(val: unknown): number {
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  formatAmount(amountTry: number): string {
    return this.svc.formatAmount(amountTry);
  }

  save(): void {
    const name = this.customPlatformName().trim();
    if (!name) {
      this.formError.set('Lütfen bir platform veya servis adı girin.');
      return;
    }
    if (this.priceTry() <= 0) {
      this.formError.set('Lütfen 0 TL üzerinde geçerli bir tutar girin.');
      return;
    }

    const editId = this.svc.editingSubscriptionId();
    const isCustom = this.isCustomMode();

    const payload: Omit<Subscription, 'id' | 'createdAt'> = {
      platformId: isCustom ? 'custom' : this.selectedPlatformId(),
      platformName: name,
      planId: isCustom ? 'custom-plan' : this.selectedPlanId(),
      planName: this.customPlanName().trim() || 'Standart',
      category: this.selectedCategory(),
      billingCycle: this.billingCycle(),
      priceTry: this.priceTry(),
      cardCampaignId: this.selectedCardId(),
      billingDay: this.billingDay(),
      sharedCount: this.sharedCount(),
      weeklyHours: Math.max(1, this.weeklyHours()),
      active: true
    };

    if (editId) {
      this.svc.updateSubscription(editId, payload);
    } else {
      const id =
        typeof globalThis.crypto?.randomUUID === 'function'
          ? globalThis.crypto.randomUUID()
          : `sub-${Date.now()}`;
      this.svc.addSubscription({
        id,
        createdAt: new Date().toISOString(),
        ...payload
      });
    }

    this.close();
  }

  close(): void {
    this.svc.closeDrawer();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen()) {
      this.close();
    }
  }

  private hydrateFromSubscription(sub: Subscription): void {
    const isPreset = this.presets().some((p) => p.id === sub.platformId);
    this.isCustomMode.set(!isPreset);
    this.selectedPlatformId.set(isPreset ? sub.platformId : 'custom');
    this.selectedPlanId.set(sub.planId);
    this.customPlatformName.set(sub.platformName);
    this.customPlanName.set(sub.planName);
    this.selectedCategory.set(
      (sub.category as SubscriptionCategory) ?? this.svc.getCategory(sub) ?? 'streaming'
    );
    this.billingCycle.set(sub.billingCycle);
    this.priceTry.set(sub.priceTry);
    this.selectedCardId.set(sub.cardCampaignId);
    this.billingDay.set(sub.billingDay);
    this.sharedCount.set(this.svc.getSharedCount(sub));
    this.weeklyHours.set(this.svc.getWeeklyHours(sub));
  }

  private pickBestCardForPlatform(platformId: string, monthlyCost: number): void {
    let bestCardId = 'other-card';
    let bestCashback = -1;

    for (const campaign of this.svc.cardCampaigns()) {
      const raw = this.svc.calculateSingleCashbackTry(platformId, monthlyCost, campaign);
      const capped =
        campaign.monthlyPoolCapTry !== null ? Math.min(raw, campaign.monthlyPoolCapTry) : raw;
      if (capped > bestCashback) {
        bestCashback = capped;
        bestCardId = campaign.id;
      }
    }
    this.selectedCardId.set(bestCardId);
  }
}
