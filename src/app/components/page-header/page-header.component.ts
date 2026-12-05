import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <header class="pt-10 pb-7 border-b border-[#E2E8F0]">
      <div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div class="max-w-[680px]">
          <p class="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#059669] mb-2.5 m-0">
            {{ sectionLabel() }}
          </p>
          <h1 class="text-[28px] md:text-[36px] leading-[1.12] font-semibold tracking-[-0.025em] text-[#0F172A] m-0">
            {{ title() }}
          </h1>
          <p class="mt-3 text-[15px] leading-[1.6] text-[#475569] max-w-[62ch] m-0">
            {{ subtitle() }}
          </p>
        </div>

        <div class="inline-flex items-center gap-3 self-start md:self-auto px-4 py-2.5 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px]">
          <span class="w-2 h-2 rounded-[2px] bg-[#059669]" aria-hidden="true"></span>
          <span class="text-[13px] font-medium text-[#64748B]">{{ metaLabel() }}</span>
          <span class="font-mono-num text-[14px] font-semibold text-[#0F172A]">{{ metaValue() }}</span>
        </div>
      </div>
    </header>
  `
})
export class PageHeaderComponent {
  readonly sectionLabel = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly metaLabel = input.required<string>();
  readonly metaValue = input.required<string>();
}
