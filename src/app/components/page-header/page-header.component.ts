import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <header class="pt-12 pb-8 border-b border-[#1E293B]">
      <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div class="max-w-[680px]">
          <p class="text-[13px] font-medium text-[#10B981] mb-3 tracking-[0.01em]">
            {{ sectionLabel() }}
          </p>
          <h1 class="text-[32px] md:text-[44px] leading-[1.1] font-semibold tracking-[-0.03em] text-[#F8FAFC] m-0">
            {{ title() }}
          </h1>
          <p class="mt-4 text-[16px] leading-[1.6] text-[#94A3B8] max-w-[62ch]">
            {{ subtitle() }}
          </p>
        </div>

        <div class="inline-flex items-center gap-3 self-start md:self-auto px-4 py-3 bg-[#11161F] border border-[#1E293B] rounded-[6px]">
          <span class="w-2 h-2 rounded-[2px] bg-[#10B981]" aria-hidden="true"></span>
          <span class="text-[13px] font-medium text-[#94A3B8]">{{ metaLabel() }}</span>
          <span class="font-mono-num text-[14px] font-medium text-[#F8FAFC]">{{ metaValue() }}</span>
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
