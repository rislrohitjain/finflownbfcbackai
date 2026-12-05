import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { I18nDictionary, LanguageCode, NbfcTask } from '../../models/nbfc-workflow.model';

@Component({
  selector: 'app-tech-workbench',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (task(); as currentTask) {
      <section
        aria-label="Tech team AI pipeline and payload workbench"
        data-testid="tech-workbench"
        class="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-5"
      >
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div class="flex items-center gap-3">
            <span class="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center font-mono text-title-md tabular-nums">
              0{{ currentTask.id }}
            </span>
            <div>
              <span class="font-mono text-label-sm text-light-primary">
                {{ dict().techWorkbenchTitle }} · {{ currentTask.time }}
              </span>
              <h3 class="font-headline text-title-lg text-light-on-surface">
                {{ lang() === 'hi' ? currentTask.titleHi : currentTask.titleEn }}
              </h3>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="runSimulation()"
              [disabled]="simRunning()"
              data-testid="tech-run-pipeline-btn"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md hover:opacity-90 disabled:opacity-70 transition-colors duration-state-change"
            >
              <span class="material-symbols-outlined text-body-lg" aria-hidden="true">
                {{ simRunning() ? 'hourglass_top' : 'play_circle' }}
              </span>
              <span>{{ simRunning() ? dict().runningAiSim : dict().runAiSim }}</span>
            </button>
            <button
              type="button"
              (click)="openDetails.emit()"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <span class="material-symbols-outlined text-body-lg" aria-hidden="true">terminal</span>
              <span>{{ dict().inspectActive }}</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <!-- Pipeline Stages -->
          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            @for (stage of currentTask.aiPipeline; track stage.stage; let idx = $index) {
              <div
                class="p-3.5 rounded-md border transition-colors duration-flow-pulse flex flex-col gap-1.5"
                [class]="
                  simStage() === idx
                    ? 'bg-warning-container border-light-secondary ring-2 ring-light-secondary/40'
                    : simStage() > idx
                      ? 'bg-success-container/70 border-success/40'
                      : 'bg-light-surface-container-low border-light-outline-variant'
                "
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="font-title text-title-md text-light-primary">{{ stage.stage }}</span>
                  @if (simStage() === idx) {
                    <span class="font-mono text-label-sm text-warning">RUNNING</span>
                  } @else if (simStage() > idx) {
                    <span class="font-mono text-label-sm text-success">DONE</span>
                  }
                </div>
                <p class="font-body text-body-md text-light-on-surface-variant">{{ stage.desc }}</p>
              </div>
            }
          </div>

          <!-- API / SQL / JSON Payload & Stack -->
          <div class="lg:col-span-5 p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <span class="font-label text-label-md text-light-on-surface-variant">{{ dict().modalStackHeading }}</span>
              <button
                type="button"
                (click)="copySnippet(currentTask.snippet)"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-primary hover:bg-light-surface-container"
              >
                <span class="material-symbols-outlined text-body-md" aria-hidden="true">
                  {{ copied() ? 'check' : 'content_copy' }}
                </span>
                <span>{{ copied() ? dict().copiedSnippet : dict().copySnippet }}</span>
              </button>
            </div>

            <div class="flex flex-wrap gap-1.5">
              @for (st of currentTask.aiStack; track st) {
                <span class="px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-primary">
                  {{ st }}
                </span>
              }
            </div>

            <pre class="p-3 rounded-DEFAULT bg-light-inverse-surface text-light-inverse-on-surface font-mono text-label-sm overflow-x-auto flex-1">{{ currentTask.snippet }}</pre>
          </div>
        </div>
      </section>
    }
  `,
})
export class TechWorkbenchComponent {
  readonly task = input<NbfcTask | null>(null);
  readonly lang = input.required<LanguageCode>();
  readonly dict = input.required<I18nDictionary>();

  readonly openDetails = output<void>();

  private readonly destroyRef = inject(DestroyRef);

  protected readonly simRunning = signal(false);
  protected readonly simStage = signal(-1);
  protected readonly copied = signal(false);

  private simTimer: ReturnType<typeof setInterval> | null = null;
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      this.task();
      this.stopSimulation();
    });

    this.destroyRef.onDestroy(() => {
      this.stopSimulation();
      if (this.copyTimer) clearTimeout(this.copyTimer);
    });
  }

  protected runSimulation(): void {
    const t = this.task();
    if (!t || this.simRunning()) return;
    this.stopSimulation();
    this.simRunning.set(true);
    this.simStage.set(0);

    const maxStages = t.aiPipeline.length;
    this.simTimer = setInterval(() => {
      const next = this.simStage() + 1;
      if (next >= maxStages) {
        this.simStage.set(maxStages);
        this.simRunning.set(false);
        if (this.simTimer) {
          clearInterval(this.simTimer);
          this.simTimer = null;
        }
      } else {
        this.simStage.set(next);
      }
    }, 550);
  }

  protected async copySnippet(snippet: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      // Clipboard may be unavailable in headless tests
    }
    this.copied.set(true);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copied.set(false), 1600);
  }

  private stopSimulation(): void {
    if (this.simTimer) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
    this.simRunning.set(false);
    this.simStage.set(-1);
  }
}
