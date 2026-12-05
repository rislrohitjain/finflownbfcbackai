import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { VisitorCounterService } from '../../services/visitor-counter.service';

@Component({
  selector: 'app-visitor-counter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative inline-flex items-center">
      <button
        type="button"
        (click)="toggleDetails()"
        [attr.aria-expanded]="detailsOpen()"
        aria-label="Frontend visitor counter"
        class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change text-light-on-surface"
      >
        <span class="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
          <span class="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
        </span>
        <span class="material-symbols-outlined text-body-lg text-light-primary" aria-hidden="true">visibility</span>
        <span class="font-label text-label-md text-light-on-surface-variant">{{ visitorLabel() }}:</span>
        <span class="font-mono text-label-md text-light-primary font-semibold tabular-nums" data-testid="visitor-total">
          {{ counter.totalVisits() }}
        </span>
      </button>

      @if (detailsOpen()) {
        <div
          role="region"
          aria-label="Visitor telemetry"
          class="absolute right-0 top-full mt-2 w-64 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-3.5 z-40 flex flex-col gap-2.5"
        >
          <div class="flex items-center justify-between border-b border-light-outline-variant pb-2">
            <span class="font-title text-title-md text-light-on-surface">Frontend Visitor Stats</span>
            <span class="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-label-sm">
              {{ counter.activeViewers() }} {{ liveLabel() }}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div class="p-2 rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <p class="font-label text-label-sm text-light-on-surface-variant">{{ visitorLabel() }}</p>
              <p class="font-mono text-title-md text-light-primary tabular-nums">{{ counter.totalVisits() }}</p>
            </div>
            <div class="p-2 rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <p class="font-label text-label-sm text-light-on-surface-variant">{{ todayLabel() }}</p>
              <p class="font-mono text-title-md text-success tabular-nums">{{ counter.todayVisits() }}</p>
            </div>
          </div>
          <div class="flex items-center justify-between text-label-sm font-mono text-light-on-surface-variant">
            <span>ID: {{ counter.visitorId() }}</span>
            <button
              type="button"
              (click)="simulateNewVisit()"
              class="text-light-primary hover:underline font-label text-label-sm"
            >
              +1 Visit
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class VisitorCounterComponent {
  readonly visitorLabel = input<string>('Visitors');
  readonly todayLabel = input<string>('Today');
  readonly liveLabel = input<string>('Live');

  protected readonly counter = inject(VisitorCounterService);
  protected readonly detailsOpen = signal(false);

  protected toggleDetails(): void {
    this.detailsOpen.update((open) => !open);
  }

  protected simulateNewVisit(): void {
    this.counter.recordVisit(true);
  }
}
