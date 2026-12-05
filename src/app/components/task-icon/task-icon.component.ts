import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-task-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="inline-flex items-center justify-center rounded-lg shrink-0 border shadow-xs transition-transform duration-state-change"
      [class]="
        size() === 'lg'
          ? 'w-11 h-11 p-2'
          : size() === 'sm'
            ? 'w-8 h-8 p-1.5'
            : 'w-10 h-10 p-2'
      "
      [class.bg-light-secondary-container]="active()"
      [class.border-light-secondary]="active()"
      [class.bg-light-surface-container-low]="!active()"
      [class.border-light-outline-variant]="!active()"
      aria-hidden="true"
    >
      @switch (taskId()) {
        @case (1) {
          <!-- Loan Disbursement & KYC Shield Check -->
          <svg viewBox="0 0 24 24" fill="none" class="w-full h-full">
            <path
              d="M12 2.5L4.5 5.8V11.6C4.5 16.4 7.7 20.7 12 22C16.3 20.7 19.5 16.4 19.5 11.6V5.8L12 2.5Z"
              fill="#D7E3FF"
              stroke="#002857"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <path
              d="M8.8 12.2L11 14.4L15.4 9.8"
              stroke="#0B6B4D"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        }
        @case (2) {
          <!-- MIS Reporting & Portfolio Analytics -->
          <svg viewBox="0 0 24 24" fill="none" class="w-full h-full">
            <rect x="3" y="4" width="18" height="16" rx="3" fill="#D7E3FF" stroke="#002857" stroke-width="1.6" />
            <rect x="6.5" y="12.5" width="2.5" height="4.5" rx="0.8" fill="#002857" />
            <rect x="10.8" y="9.5" width="2.5" height="7.5" rx="0.8" fill="#1A3E72" />
            <rect x="15" y="7" width="2.5" height="10" rx="0.8" fill="#0B6B4D" />
          </svg>
        }
        @case (3) {
          <!-- PDD Vehicle RC & Collateral Vault -->
          <svg viewBox="0 0 24 24" fill="none" class="w-full h-full">
            <path
              d="M5 11L6.8 6.5C7.2 5.6 8 5 9 5H15C16 5 16.8 5.6 17.2 6.5L19 11V17.5C19 18.3 18.3 19 17.5 19H16.5C15.7 19 15 18.3 15 17.5V16.5H9V17.5C9 18.3 8.3 19 7.5 19H6.5C5.7 19 5 18.3 5 17.5V11Z"
              fill="#FFE8C7"
              stroke="#002857"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <circle cx="8" cy="13.5" r="1.2" fill="#002857" />
            <circle cx="16" cy="13.5" r="1.2" fill="#002857" />
            <path d="M7 10.5H17" stroke="#875200" stroke-width="1.4" stroke-linecap="round" />
          </svg>
        }
        @case (4) {
          <!-- Collection Reconciliation & Rupee Settlement -->
          <svg viewBox="0 0 24 24" fill="none" class="w-full h-full">
            <circle cx="12" cy="12" r="9" fill="#D6F5E8" stroke="#0B6B4D" stroke-width="1.6" />
            <path
              d="M8.5 8H15.5M8.5 11H15M12.5 8C14 8 14.8 9.2 14.5 10.7C14.2 12 13 12.8 11.2 12.8H9.5L14.2 17"
              stroke="#002857"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        }
        @default {
          <!-- RBI Compliance, Audit & Regulatory Seal -->
          <svg viewBox="0 0 24 24" fill="none" class="w-full h-full">
            <path
              d="M12 3L19 6.5V12C19 16.5 16 20 12 21.5C8 20 5 16.5 5 12V6.5L12 3Z"
              fill="#D7E3FF"
              stroke="#002857"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <circle cx="12" cy="12" r="3.5" fill="#FFA938" stroke="#002857" stroke-width="1.4" />
            <path d="M10.7 12L11.6 12.9L13.5 11" stroke="#002857" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      }
    </div>
  `,
})
export class TaskIconComponent {
  readonly taskId = input.required<number>();
  readonly active = input<boolean>(false);
  readonly size = input<'sm' | 'md' | 'lg'>('md');
}
