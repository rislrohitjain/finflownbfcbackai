import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { I18nDictionary, LanguageCode, NbfcTask } from '../../models/nbfc-workflow.model';

@Component({
  selector: 'app-client-workbench',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (task(); as currentTask) {
      <section
        aria-label="Client interactive checklist and time saved estimator"
        data-testid="client-workbench"
        class="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-6"
      >
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div class="flex items-center gap-3">
            <span class="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-title-md tabular-nums">
              {{ currentTask.id }}
            </span>
            <div>
              <span class="font-mono text-label-sm text-light-primary">{{ currentTask.time }} · {{ currentTask.sla }}</span>
              <h3 class="font-headline text-title-lg text-light-on-surface">
                {{ lang() === 'hi' ? currentTask.titleHi : currentTask.titleEn }}
              </h3>
            </div>
          </div>
          <button
            type="button"
            (click)="openDetails.emit()"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <span class="material-symbols-outlined text-body-lg" aria-hidden="true">open_in_new</span>
            <span>{{ dict().inspectActive }}</span>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Left: Interactive Checklist -->
          <div class="lg:col-span-7 flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <h4 class="font-title text-title-md text-light-on-surface">{{ dict().clientChecklistTitle }}</h4>
              <span
                data-testid="client-checklist-progress"
                class="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-label-sm tabular-nums"
              >
                {{ completedSteps().length }}/{{ currentTask.substeps.length }} Done
              </span>
            </div>

            <div class="flex flex-col gap-2">
              @for (sub of currentTask.substeps; track sub.en; let idx = $index) {
                <button
                  type="button"
                  (click)="toggleStep.emit(idx)"
                  class="w-full text-left flex items-start gap-3 p-3 rounded-md border transition-colors duration-state-change"
                  [class]="
                    isDone(idx)
                      ? 'bg-success-container/60 border-success/40'
                      : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary'
                  "
                >
                  <span
                    class="w-6 h-6 rounded-full flex items-center justify-center font-mono text-label-sm shrink-0 mt-0.5"
                    [class]="isDone(idx) ? 'bg-success text-on-success' : 'bg-light-primary text-light-on-primary'"
                  >
                    @if (isDone(idx)) {
                      <span class="material-symbols-outlined text-body-md" aria-hidden="true">check</span>
                    } @else {
                      {{ idx + 1 }}
                    }
                  </span>
                  <div class="flex flex-col">
                    @if (lang() !== 'hi') {
                      <span
                        class="font-body text-body-md text-light-on-surface font-semibold"
                        [class.line-through]="isDone(idx)"
                      >
                        {{ sub.en }}
                      </span>
                    }
                    @if (lang() !== 'en') {
                      <span class="font-body text-body-md text-light-on-surface-variant">{{ sub.hi }}</span>
                    }
                  </div>
                </button>
              }
            </div>
          </div>

          <!-- Right: Friendly Business Outcome + Interactive Time-Saved Calculator -->
          <div class="lg:col-span-5 flex flex-col gap-4">
            <div class="p-4 rounded-md bg-success-container border border-light-outline-variant flex flex-col gap-2">
              <div class="flex items-center gap-2 text-on-success-container">
                <span class="material-symbols-outlined text-title-lg" aria-hidden="true">verified</span>
                <h4 class="font-title text-title-md">{{ dict().clientBenefitTitle }}</h4>
              </div>
              @if (lang() !== 'hi') {
                <p class="font-body text-body-md text-on-success-container font-semibold">
                  {{ currentTask.clientOutcomeEn }}
                </p>
              }
              @if (lang() !== 'en') {
                <p class="font-body text-body-md text-on-success-container opacity-90">
                  {{ currentTask.clientOutcomeHi }}
                </p>
              }
            </div>

            <!-- Interactive ROI / Time-Saved Slider -->
            <div class="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2">
                <h4 class="font-title text-title-md text-light-on-surface">{{ dict().roiTitle }}</h4>
                <span class="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-mono text-label-sm tabular-nums">
                  {{ filesPerDay() }} {{ dict().roiFilesLabel }}
                </span>
              </div>

              <input
                type="range"
                min="5"
                max="100"
                step="5"
                [value]="filesPerDay()"
                (input)="onVolumeChange($event)"
                aria-label="Loan files per day"
                data-testid="roi-slider"
                class="w-full accent-light-primary cursor-pointer"
              />

              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="p-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                  <p class="font-label text-label-sm text-light-on-surface-variant">Manual</p>
                  <p class="font-mono text-title-md text-light-on-surface tabular-nums">{{ manualHours() }}h</p>
                </div>
                <div class="p-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                  <p class="font-label text-label-sm text-light-on-surface-variant">With AI</p>
                  <p class="font-mono text-title-md text-light-primary tabular-nums">{{ aiHours() }}h</p>
                </div>
                <div class="p-2 rounded-md bg-success-container border border-light-outline-variant">
                  <p class="font-label text-label-sm text-on-success-container">{{ dict().roiSavedLabel }}</p>
                  <p class="font-mono text-title-md text-on-success-container tabular-nums" data-testid="roi-saved-hours">
                    {{ savedHours() }}h
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    }
  `,
})
export class ClientWorkbenchComponent {
  readonly task = input<NbfcTask | null>(null);
  readonly lang = input.required<LanguageCode>();
  readonly dict = input.required<I18nDictionary>();
  readonly completedSteps = input<number[]>([]);

  readonly toggleStep = output<number>();
  readonly openDetails = output<void>();

  protected readonly filesPerDay = signal(15);

  protected readonly manualHours = computed(() => {
    const t = this.task();
    if (!t) return '0.0';
    return ((t.manualMinutes * this.filesPerDay()) / 60).toFixed(1);
  });

  protected readonly aiHours = computed(() => {
    const t = this.task();
    if (!t) return '0.0';
    return ((t.aiMinutes * this.filesPerDay()) / 60).toFixed(1);
  });

  protected readonly savedHours = computed(() => {
    const t = this.task();
    if (!t) return '0.0';
    const diff = ((t.manualMinutes - t.aiMinutes) * this.filesPerDay()) / 60;
    return diff.toFixed(1);
  });

  protected isDone(index: number): boolean {
    return this.completedSteps().includes(index);
  }

  protected onVolumeChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.filesPerDay.set(value);
    }
  }
}
