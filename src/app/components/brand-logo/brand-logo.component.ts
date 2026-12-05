import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="inline-flex items-center gap-2.5 shrink-0 select-none"
      aria-hidden="true"
    >
      <div [class]="size() === 'lg' ? 'w-12 h-12' : 'w-11 h-11'">
        <img
          src="/logo.svg"
          alt="FinFlow NBFC AI Logo"
          class="w-full h-full rounded-md drop-shadow-sm"
        />
      </div>
    </div>
  `,
})
export class BrandLogoComponent {
  readonly size = input<'md' | 'lg'>('md');
}
