import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="relative inline-flex items-center justify-center shrink-0 select-none"
      [class]="size() === 'lg' ? 'w-12 h-12' : 'w-11 h-11'"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="w-full h-full drop-shadow-sm"
      >
        <defs>
          <linearGradient id="finflowCrestBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#002857" />
            <stop offset="55%" stop-color="#0F3567" />
            <stop offset="100%" stop-color="#1A3E72" />
          </linearGradient>
          <linearGradient id="finflowGold" x1="16" y1="28" x2="52" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFB865" />
            <stop offset="100%" stop-color="#FFA938" />
          </linearGradient>
          <linearGradient id="finflowEmerald" x1="38" y1="18" x2="45" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#108862" />
            <stop offset="100%" stop-color="#0B6B4D" />
          </linearGradient>
        </defs>

        <!-- Outer Fintech Crest -->
        <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#finflowCrestBg)" />
        <rect
          x="4"
          y="4"
          width="56"
          height="56"
          rx="14"
          stroke="#AAC7FF"
          stroke-opacity="0.32"
          stroke-width="1.5"
        />

        <!-- Subtle Ledger Grid Line -->
        <line x1="14" y1="49" x2="50" y2="49" stroke="#D7E3FF" stroke-opacity="0.35" stroke-width="1.5" stroke-linecap="round" />

        <!-- Three Rising NBFC Portfolio Columns -->
        <rect x="16" y="34" width="7.5" height="14" rx="2" fill="#D7E3FF" />
        <rect x="27.2" y="26" width="7.5" height="22" rx="2" fill="#FFFFFF" />
        <rect
          x="38.5"
          y="18"
          width="7.5"
          height="30"
          rx="2"
          fill="url(#finflowEmerald)"
          stroke="#D6F5E8"
          stroke-width="1.1"
        />

        <!-- Growth Vector & Gold AI Spark -->
        <path
          d="M15.5 27.5L27.5 19.5L35.5 21.5L47.5 12.5"
          stroke="url(#finflowGold)"
          stroke-width="2.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M49.5 8.5L51.2 12.6L55.3 14.3L51.2 16L49.5 20.1L47.8 16L43.7 14.3L47.8 12.6L49.5 8.5Z"
          fill="url(#finflowGold)"
        />
      </svg>
    </div>
  `,
})
export class BrandLogoComponent {
  readonly size = input<'md' | 'lg'>('md');
}
