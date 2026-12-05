import { Component, input } from '@angular/core';

@Component({
  selector: 'app-platform-icon',
  standalone: true,
  template: `
    <span
      class="inline-flex items-center justify-center shrink-0 rounded-[6px] overflow-hidden select-none"
      [class]="sizeClass()"
      aria-hidden="true"
    >
      @switch (platformId()) {
        @case ('netflix') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#141414" />
            <path d="M9.5 6.5h3.6v19H9.5v-19Z" fill="#B20710" />
            <path d="M18.9 6.5h3.6v19h-3.6v-19Z" fill="#B20710" />
            <path d="M9.5 6.5h3.7l9.3 19h-3.7l-9.3-19Z" fill="#E50914" />
          </svg>
        }

        @case ('spotify') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#1DB954" />
            <path
              d="M8.8 12.6c4.8-1.4 10.6-1.1 14.8 1.2"
              stroke="#FFFFFF"
              stroke-width="2.2"
              stroke-linecap="round"
            />
            <path
              d="M9.8 16.4c4-1.1 8.8-.8 12.4 1.1"
              stroke="#FFFFFF"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path
              d="M11 20c3.1-.8 6.8-.6 9.6.9"
              stroke="#FFFFFF"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        }

        @case ('youtube-premium') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#FF0000" />
            <rect x="5" y="8.5" width="22" height="15" rx="3.5" fill="#FFFFFF" fill-opacity="0.16" />
            <path d="M13 11.5v9l8-4.5-8-4.5Z" fill="#FFFFFF" />
          </svg>
        }

        @case ('disney-plus') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#0B3984" />
            <path
              d="M7.5 19.5c2.2-6 8.3-9.5 14.5-7.8"
              stroke="#60A5FA"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <path
              d="M8.5 12h4.2c3.2 0 5.3 1.9 5.3 5s-2.1 5-5.3 5H8.5V12Zm2.8 2.4v5.2h1.3c1.6 0 2.6-.9 2.6-2.6s-1-2.6-2.6-2.6h-1.3Z"
              fill="#FFFFFF"
            />
            <path d="M22.5 14v5M20 16.5h5" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="square" />
          </svg>
        }

        @case ('amazon-prime') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#00A8E1" />
            <path
              d="M11.5 10.5h5.2c2.3 0 3.8 1.3 3.8 3.2 0 1.9-1.5 3.2-3.8 3.2h-2.5v3.1h-2.7v-9.5Zm2.7 2.2v2.1h2.2c.9 0 1.4-.4 1.4-1.05 0-.65-.5-1.05-1.4-1.05h-2.2Z"
              fill="#FFFFFF"
            />
            <path
              d="M8.5 22.5c4.3 2.5 10.3 2.5 14.6-.2"
              stroke="#FFFFFF"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path d="M21.5 20.6l2.4.7-.5 2.4" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }

        @case ('icloud-plus') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#2563EB" />
            <path
              d="M22 21.5H10.3a3.8 3.8 0 0 1-.6-7.55 5.4 5.4 0 0 1 10.52-1.4A4.2 4.2 0 0 1 22 21.5Z"
              fill="#FFFFFF"
            />
            <path d="M23.5 9.5v4M21.5 11.5h4" stroke="#BFDBFE" stroke-width="1.8" stroke-linecap="square" />
          </svg>
        }

        @case ('google-one') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect x="0.5" y="0.5" width="31" height="31" rx="5.5" fill="#FFFFFF" stroke="#E2E8F0" />
            <path d="M16 7.5a8.5 8.5 0 0 1 6.01 2.49l-2.1 2.1A5.5 5.5 0 0 0 11.2 13l-2.6-2A8.5 8.5 0 0 1 16 7.5Z" fill="#EA4335" />
            <path d="M7.5 16c0-1.8.56-3.47 1.52-4.85l2.6 2a5.5 5.5 0 0 0 0 5.7l-2.6 2A8.46 8.46 0 0 1 7.5 16Z" fill="#FBBC05" />
            <path d="M16 24.5a8.5 8.5 0 0 1-7-3.65l2.6-2a5.5 5.5 0 0 0 8.15 1.15l2.45 1.9A8.48 8.48 0 0 1 16 24.5Z" fill="#34A853" />
            <path d="M24.3 16.2c0-.58-.05-1.14-.15-1.68H16v3.18h4.66a4 4 0 0 1-1.73 2.62l2.45 1.9c1.82-1.68 2.92-4.15 2.92-6.02Z" fill="#4285F4" />
          </svg>
        }

        @case ('claude-pro') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#D97757" />
            <path
              d="M16 7v18M7 16h18M9.6 9.6l12.8 12.8M22.4 9.6L9.6 22.4"
              stroke="#FFFFFF"
              stroke-width="2.1"
              stroke-linecap="round"
            />
            <circle cx="16" cy="16" r="2.8" fill="#D97757" />
            <circle cx="16" cy="16" r="1.4" fill="#FFFFFF" />
          </svg>
        }

        @case ('chatgpt-plus') {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#10A37F" />
            <circle cx="16" cy="16" r="6.8" stroke="#FFFFFF" stroke-width="1.8" stroke-dasharray="6 2.5" />
            <path d="M16 10.5l4.8 2.75v5.5L16 21.5l-4.8-2.75v-5.5L16 10.5Z" stroke="#FFFFFF" stroke-width="1.7" stroke-linejoin="round" />
            <circle cx="16" cy="16" r="2" fill="#FFFFFF" />
          </svg>
        }

        @default {
          <svg class="w-full h-full block" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#1E293B" />
            <rect x="9" y="10" width="14" height="12" rx="2" stroke="#FFFFFF" stroke-width="1.8" />
            <path d="M9 14.5h14" stroke="#10B981" stroke-width="1.8" />
          </svg>
        }
      }
    </span>
  `
})
export class PlatformIconComponent {
  readonly platformId = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  sizeClass(): string {
    switch (this.size()) {
      case 'sm':
        return 'w-7 h-7';
      case 'lg':
        return 'w-10 h-10';
      default:
        return 'w-8 h-8';
    }
  }
}
