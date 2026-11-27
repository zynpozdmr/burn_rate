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
    <header class="fixed inset-x-0 top-0 z-40 h-[72px] bg-[#090C10] border-b border-[#1E293B]">
      <div class="br-wrap h-full flex items-center justify-between gap-4">
        <a class="skip-link" href="#main-content">İçeriğe atla</a>

        <!-- Sol: Özel SVG logolu BurnRate markası -->
        <a
          routerLink="/genel-bakis"
          class="inline-flex items-center gap-2.5 min-h-[44px] text-[#F8FAFC] no-underline rounded-[4px] focus-visible:outline-2 focus-visible:outline-[#10B981]"
          aria-label="BurnRate ana sayfa"
          (click)="closeMobileMenu()"
        >
          <svg
            class="w-8 h-8 shrink-0"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="6" fill="#11161F" />
            <rect x="0.5" y="0.5" width="31" height="31" rx="5.5" stroke="#1E293B" />
            <path
              d="M9 22V10h6.2c2.5 0 4.1 1.25 4.1 3.3 0 1.45-.8 2.45-2.05 2.85 1.55.35 2.55 1.5 2.55 3.15 0 2.25-1.75 3.7-4.5 3.7H9Zm3-7.3h2.9c1.05 0 1.7-.5 1.7-1.35 0-.85-.65-1.35-1.7-1.35H12v2.7Zm0 4.9h3.2c1.15 0 1.85-.55 1.85-1.45 0-.95-.7-1.5-1.85-1.5H12v2.95Z"
              fill="#F8FAFC"
            />
            <path d="M22.5 9.5v13" stroke="#10B981" stroke-width="2.2" stroke-linecap="square" />
            <path d="M20 19.5l2.5 3 2.5-3" stroke="#10B981" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" />
          </svg>
          <span class="text-[20px] font-semibold tracking-[-0.02em] text-[#F8FAFC]">
            Burn<span class="text-[#10B981]">Rate</span>
          </span>
        </a>

        <!-- Orta: Sayfa geçişleri -->
        <nav class="hidden md:flex items-center gap-2 h-full" aria-label="Ana gezinme">
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="is-active !text-[#F8FAFC]"
              [routerLinkActiveOptions]="{ exact: true }"
              ariaCurrentWhenActive="page"
              class="br-nav-link inline-flex items-center px-3 h-full text-[15px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] no-underline whitespace-nowrap"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <!-- Sağ: Anlık TRY / USD geçiş anahtarı ve mobil menü -->
        <div class="flex items-center gap-2">
          <div
            class="inline-flex items-center h-[44px] p-1 bg-[#11161F] border border-[#1E293B] rounded-[6px]"
            role="group"
            aria-label="Para birimi seçimi"
          >
            @for (code of currencies; track code) {
              <button
                type="button"
                (click)="selectCurrency(code)"
                [attr.aria-pressed]="currency() === code"
                class="br-btn font-mono-num inline-flex items-center justify-center gap-1.5 px-3 h-[34px] text-[13px] font-medium rounded-[4px] cursor-pointer border transition-colors"
                [class]="
                  currency() === code
                    ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40'
                    : 'bg-transparent text-[#94A3B8] border-transparent hover:text-[#F8FAFC]'
                "
              >
                <span>{{ code === 'TRY' ? '₺' : '$' }}</span>
                <span>{{ code }}</span>
              </button>
            }
          </div>

          <button
            type="button"
            class="md:hidden br-btn inline-flex items-center justify-center w-[44px] h-[44px] bg-[#11161F] border border-[#1E293B] rounded-[6px] text-[#F8FAFC] cursor-pointer"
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
          class="md:hidden fixed inset-x-0 top-[72px] bottom-0 z-30 bg-[#090C10] border-t border-[#1E293B] px-6 py-6"
        >
          <nav class="flex flex-col gap-2" aria-label="Mobil gezinme">
            @for (item of navItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="!text-[#10B981] !border-[#10B981]/40 !bg-[#11161F]"
                [routerLinkActiveOptions]="{ exact: true }"
                ariaCurrentWhenActive="page"
                (click)="closeMobileMenu()"
                class="flex items-center justify-between h-[56px] px-4 text-[16px] font-medium text-[#F8FAFC] border border-[#1E293B] rounded-[6px] no-underline"
              >
                <span>{{ item.label }}</span>
                <svg class="w-4 h-4 text-[#94A3B8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" stroke-linecap="square" />
                </svg>
              </a>
            }
          </nav>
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
