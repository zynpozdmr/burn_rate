import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CurrencyCode } from '../../interfaces';
import { SubscriptionService } from '../../services/subscription.service';

interface NavRouteItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="fixed inset-x-0 top-0 z-40 h-[72px] bg-[#FFFFFF] border-b border-[#E2E8F0]">
      <div class="br-wrap h-full flex items-center justify-between gap-4">
        <a class="skip-link" href="#main-content">İçeriğe atla</a>

        <!-- Sol: Özel SVG logolu BurnRate markası -->
        <a
          routerLink="/genel-bakis"
          class="inline-flex items-center gap-2.5 min-h-[44px] text-[#0F172A] no-underline rounded-[4px] focus-visible:outline-2 focus-visible:outline-[#059669]"
          aria-label="BurnRate ana sayfa"
          (click)="closeMobileMenu()"
        >
          <svg
            class="w-8 h-8 shrink-0"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="6" fill="#0F172A" />
            <path
              d="M9 22V10h6.2c2.5 0 4.1 1.25 4.1 3.3 0 1.45-.8 2.45-2.05 2.85 1.55.35 2.55 1.5 2.55 3.15 0 2.25-1.75 3.7-4.5 3.7H9Zm3-7.3h2.9c1.05 0 1.7-.5 1.7-1.35 0-.85-.65-1.35-1.7-1.35H12v2.7Zm0 4.9h3.2c1.15 0 1.85-.55 1.85-1.45 0-.95-.7-1.5-1.85-1.5H12v2.95Z"
              fill="#FFFFFF"
            />
            <path d="M22.5 9.5v13" stroke="#10B981" stroke-width="2.2" stroke-linecap="square" />
            <path d="M20 19.5l2.5 3 2.5-3" stroke="#10B981" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" />
          </svg>
          <span class="text-[20px] font-semibold tracking-[-0.02em] text-[#0F172A]">
            Burn<span class="text-[#059669]">Rate</span>
          </span>
        </a>

        <!-- Orta: Sayfa geçişleri -->
        <nav class="hidden md:flex items-center gap-2 h-full" aria-label="Ana gezinme">
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="is-active !text-[#0F172A]"
              [routerLinkActiveOptions]="{ exact: true }"
              ariaCurrentWhenActive="page"
              class="br-nav-link inline-flex items-center px-3 h-full text-[14px] font-medium text-[#64748B] hover:text-[#0F172A] no-underline whitespace-nowrap"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <!-- Sağ: + Yeni Abonelik, TRY / USD geçiş anahtarı ve mobil menü -->
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="hidden sm:inline-flex br-btn items-center gap-1.5 h-[40px] px-3.5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] text-[13px] font-medium rounded-[6px] border border-[#0F172A] cursor-pointer whitespace-nowrap"
            (click)="openNewSubscription()"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke-linecap="square" />
            </svg>
            <span>Yeni Abonelik</span>
          </button>

          <div
            class="inline-flex items-center h-[40px] p-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-[6px]"
            role="group"
            aria-label="Para birimi seçimi"
          >
            @for (code of currencies; track code) {
              <button
                type="button"
                (click)="selectCurrency(code)"
                [attr.aria-pressed]="currency() === code"
                class="br-btn font-mono-num inline-flex items-center justify-center gap-1 px-2.5 h-[30px] text-[12px] font-medium rounded-[4px] cursor-pointer border transition-colors"
                [class]="
                  currency() === code
                    ? 'bg-[#FFFFFF] text-[#0F172A] border-[#CBD5E1]'
                    : 'bg-transparent text-[#64748B] border-transparent hover:text-[#0F172A]'
                "
              >
                <span>{{ code === 'TRY' ? '₺' : '$' }}</span>
                <span>{{ code }}</span>
              </button>
            }
          </div>

          <button
            type="button"
            class="md:hidden br-btn inline-flex items-center justify-center w-[40px] h-[40px] bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] text-[#0F172A] cursor-pointer"
            [attr.aria-expanded]="mobileMenuOpen()"
            aria-controls="mobile-nav-sheet"
            aria-label="Gezinme menüsünü aç veya kapat"
            (click)="toggleMobileMenu()"
          >
            @if (mobileMenuOpen()) {
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="square" />
              </svg>
            } @else {
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="square" />
              </svg>
            }
          </button>
        </div>
      </div>

      <!-- Mobil tam ekran menü -->
      @if (mobileMenuOpen()) {
        <div
          id="mobile-nav-sheet"
          class="md:hidden fixed inset-x-0 top-[72px] bottom-0 z-30 bg-[#F8FAFC] border-t border-[#E2E8F0] px-6 py-6 flex flex-col gap-4"
        >
          <nav class="flex flex-col gap-2" aria-label="Mobil gezinme">
            @for (item of navItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="!text-[#059669] !border-[#059669]/40 !bg-[#ECFDF5]"
                [routerLinkActiveOptions]="{ exact: true }"
                ariaCurrentWhenActive="page"
                (click)="closeMobileMenu()"
                class="flex items-center justify-between h-[52px] px-4 text-[15px] font-medium text-[#0F172A] bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] no-underline"
              >
                <span>{{ item.label }}</span>
                <svg class="w-4 h-4 text-[#64748B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" stroke-linecap="square" />
                </svg>
              </a>
            }
          </nav>

          <button
            type="button"
            class="br-btn flex items-center justify-center gap-2 h-[48px] px-4 bg-[#0F172A] text-[#FFFFFF] text-[14px] font-medium rounded-[6px] border-0 cursor-pointer"
            (click)="openNewSubscription(); closeMobileMenu()"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke-linecap="square" />
            </svg>
            <span>Yeni Abonelik Ekle</span>
          </button>
        </div>
      }
    </header>
  `
})
export class NavbarComponent {
  private readonly subscriptionService = inject(SubscriptionService);

  readonly currency = this.subscriptionService.currency;
  readonly mobileMenuOpen = signal(false);
  readonly currencies: CurrencyCode[] = ['TRY', 'USD'];

  readonly navItems: NavRouteItem[] = [
    { label: 'Genel Bakış', path: '/genel-bakis' },
    { label: 'Aboneliklerim', path: '/aboneliklerim' },
    { label: 'Cüzdanım', path: '/cuzdanim' }
  ];

  selectCurrency(code: CurrencyCode): void {
    this.subscriptionService.setCurrency(code);
  }

  openNewSubscription(): void {
    this.subscriptionService.openAddDrawer(null);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeMobileMenu();
  }
}
