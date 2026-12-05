import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { I18nDictionary, LanguageCode, ModalTab, NbfcTask, ViewMode } from '../../models/nbfc-workflow.model';

@Component({
  selector: 'app-task-detail-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialogRef
      id="task-detail-modal"
      aria-labelledby="modal-title"
      aria-describedby="modal-subtitle modal-body"
      (cancel)="onNativeClose($event)"
      (click)="onBackdropClick($event)"
      class="m-auto rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-xl p-0 max-w-3xl w-[94vw] sm:w-full max-h-[90vh] overflow-hidden"
    >
      @if (task(); as currentTask) {
        <div class="flex flex-col max-h-[90vh]">
          <!-- Modal Header -->
          <header class="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-light-outline-variant bg-light-surface-container-low">
            <div class="flex items-start gap-3">
              <div
                id="modal-step-badge"
                class="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-title-lg shrink-0 tabular-nums"
              >
                {{ currentTask.id }}
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span
                    id="modal-time-chip"
                    class="px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-primary tabular-nums"
                  >
                    {{ currentTask.time }}
                  </span>
                  <span
                    id="modal-sla-chip"
                    class="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums"
                  >
                    {{ currentTask.sla }}
                  </span>
                </div>
                <h2 id="modal-title" class="font-headline text-headline-md text-light-on-surface mt-1">
                  {{ lang() === 'hi' ? currentTask.titleHi : currentTask.titleEn }}
                </h2>
                <p id="modal-subtitle" class="font-body text-body-md text-light-on-surface-variant">
                  {{ lang() === 'en' ? 'Step ' + currentTask.id + ' of ' + totalTasks() : currentTask.titleHi }}
                </p>
              </div>
            </div>
            <button
              id="modal-close-btn"
              type="button"
              aria-label="Close dialog"
              (click)="closeModal.emit()"
              class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high shrink-0"
            >
              <span class="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
            </button>
          </header>

          <!-- Modal Tabs (Tech Team sees both Ops & AI Stack; Client sees clean SOP only) -->
          @if (viewMode() === 'tech') {
            <div class="px-5 sm:px-6 pt-4 border-b border-light-outline-variant bg-light-surface-container-lowest">
              <div
                role="tablist"
                aria-label="Task detail sections"
                class="inline-flex p-1 rounded-full bg-light-surface-container border border-light-outline-variant gap-1 mb-4"
              >
                <button
                  role="tab"
                  type="button"
                  id="modal-tab-ops"
                  [attr.aria-selected]="activeTab() === 'ops'"
                  aria-controls="modal-panel-ops"
                  (click)="tabChange.emit('ops')"
                  [class]="
                    activeTab() === 'ops'
                      ? 'px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change'
                      : 'px-4 py-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change'
                  "
                >
                  <span>{{ dict().tabOps }}</span>
                </button>
                <button
                  role="tab"
                  type="button"
                  id="modal-tab-ai"
                  [attr.aria-selected]="activeTab() === 'ai'"
                  aria-controls="modal-panel-ai"
                  (click)="tabChange.emit('ai')"
                  [class]="
                    activeTab() === 'ai'
                      ? 'px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change'
                      : 'px-4 py-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change'
                  "
                >
                  <span>{{ dict().tabAi }}</span>
                </button>
              </div>
            </div>
          }

          <!-- Modal Scrollable Body -->
          <div id="modal-body" class="p-5 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-5">
            @if (viewMode() === 'client' || activeTab() === 'ops') {
              <div role="tabpanel" id="modal-panel-ops" aria-labelledby="modal-tab-ops" class="flex flex-col gap-5">
                <div class="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                  <h3 class="font-title text-title-md text-light-on-surface mb-1">
                    {{ dict().modalRespHeading }}
                  </h3>
                  <p id="modal-ops-summary" class="font-body text-body-md text-light-on-surface">
                    {{ currentTask.opsSummaryEn }}
                  </p>
                  @if (lang() !== 'en') {
                    <p id="modal-ops-summary-hi" class="font-body text-body-md text-light-on-surface-variant mt-1.5">
                      {{ currentTask.opsSummaryHi }}
                    </p>
                  }
                </div>

                @if (viewMode() === 'client') {
                  <div class="p-4 rounded-md bg-success-container border border-light-outline-variant">
                    <h3 class="font-title text-title-md text-on-success-container mb-1">
                      {{ dict().clientBenefitTitle }}
                    </h3>
                    @if (lang() !== 'hi') {
                      <p class="font-body text-body-md text-on-success-container font-semibold">
                        {{ currentTask.clientOutcomeEn }}
                      </p>
                    }
                    @if (lang() !== 'en') {
                      <p class="font-body text-body-md text-on-success-container opacity-90 mt-1">
                        {{ currentTask.clientOutcomeHi }}
                      </p>
                    }
                  </div>
                }

                <div>
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <h3 class="font-title text-title-md text-light-on-surface">
                      {{ dict().modalStepsHeading }}
                    </h3>
                    <span
                      id="modal-sop-progress"
                      class="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-primary tabular-nums"
                    >
                      {{ completedSteps().length }}/{{ currentTask.substeps.length }} Done
                    </span>
                  </div>
                  <ol id="modal-substeps-list" class="flex flex-col gap-2.5">
                    @for (sub of currentTask.substeps; track sub.en; let idx = $index) {
                      <li>
                        <button
                          type="button"
                          (click)="toggleStep.emit(idx)"
                          class="w-full text-left flex items-start gap-3 p-3 rounded-md border transition-colors duration-state-change"
                          [class]="
                            isSubstepDone(idx)
                              ? 'bg-success-container/60 border-success/40'
                              : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary'
                          "
                        >
                          <span
                            class="w-6 h-6 rounded-full flex items-center justify-center font-mono text-label-sm shrink-0"
                            [class]="
                              isSubstepDone(idx)
                                ? 'bg-success text-on-success'
                                : 'bg-light-primary text-light-on-primary'
                            "
                          >
                            @if (isSubstepDone(idx)) {
                              <span class="material-symbols-outlined text-body-md" aria-hidden="true">check</span>
                            } @else {
                              {{ idx + 1 }}
                            }
                          </span>
                          <div class="flex flex-col">
                            @if (lang() !== 'hi') {
                              <span
                                class="font-body text-body-md text-light-on-surface font-semibold"
                                [class.line-through]="isSubstepDone(idx)"
                              >
                                {{ sub.en }}
                              </span>
                            }
                            @if (lang() !== 'en') {
                              <span class="font-body text-body-md text-light-on-surface-variant">
                                {{ sub.hi }}
                              </span>
                            }
                          </div>
                        </button>
                      </li>
                    }
                  </ol>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="p-4 rounded-md border border-light-outline-variant">
                    <h4 class="font-label text-label-md text-light-on-surface-variant mb-2">
                      {{ dict().modalToolsHeading }}
                    </h4>
                    <div id="modal-tools-list" class="flex flex-wrap gap-1.5">
                      @for (tool of currentTask.tools; track tool) {
                        <span class="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm">
                          {{ tool }}
                        </span>
                      }
                    </div>
                  </div>
                  <div class="p-4 rounded-md bg-light-error-container border border-light-outline-variant">
                    <h4 class="font-label text-label-md text-light-on-error-container mb-1">
                      {{ dict().modalRiskHeading }}
                    </h4>
                    <p id="modal-bottleneck" class="font-body text-body-md text-light-on-error-container">
                      {{ currentTask.bottleneck }}
                    </p>
                  </div>
                </div>
              </div>
            } @else {
              <div role="tabpanel" id="modal-panel-ai" aria-labelledby="modal-tab-ai" class="flex flex-col gap-5">
                <div class="p-4 rounded-md bg-success-container border border-light-outline-variant">
                  <h3 class="font-title text-title-md text-on-success-container mb-1">
                    {{ dict().modalAiGoalHeading }}
                  </h3>
                  <p id="modal-ai-summary" class="font-body text-body-md text-on-success-container">
                    {{ currentTask.aiSummaryEn }}
                  </p>
                  @if (lang() !== 'en') {
                    <p id="modal-ai-summary-hi" class="font-body text-body-md text-on-success-container mt-1.5 opacity-90">
                      {{ currentTask.aiSummaryHi }}
                    </p>
                  }
                </div>

                <div>
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 class="font-title text-title-md text-light-on-surface">
                      {{ dict().modalPipelineHeading }}
                    </h3>
                    <button
                      id="run-ai-sim-btn"
                      type="button"
                      (click)="runAiSimulation()"
                      [disabled]="simRunning()"
                      class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md hover:opacity-90 disabled:opacity-70 transition-colors duration-state-change"
                    >
                      <span
                        class="material-symbols-outlined text-body-lg"
                        aria-hidden="true"
                        style="font-variation-settings: 'FILL' 1"
                      >
                        {{ simRunning() ? 'hourglass_top' : 'play_circle' }}
                      </span>
                      <span id="run-ai-sim-label">
                        {{ simRunning() ? dict().runningAiSim : dict().runAiSim }}
                      </span>
                    </button>
                  </div>
                  <div id="modal-ai-pipeline" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    @for (stage of currentTask.aiPipeline; track stage.stage; let idx = $index) {
                      <div
                        class="p-3.5 rounded-md border transition-colors duration-flow-pulse"
                        [class]="
                          simStage() === idx
                            ? 'bg-warning-container border-light-secondary ring-2 ring-light-secondary/40'
                            : simStage() > idx
                              ? 'bg-success-container/70 border-success/40'
                              : 'bg-light-surface-container-low border-light-outline-variant'
                        "
                      >
                        <div class="flex items-center justify-between gap-2">
                          <p class="font-title text-title-md text-light-primary">{{ stage.stage }}</p>
                          @if (simStage() === idx) {
                            <span class="font-mono text-label-sm text-warning">RUNNING</span>
                          } @else if (simStage() > idx) {
                            <span class="font-mono text-label-sm text-success">DONE</span>
                          }
                        </div>
                        <p class="font-body text-body-md text-light-on-surface-variant mt-1">{{ stage.desc }}</p>
                      </div>
                    }
                  </div>
                </div>

                <div class="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                  <h4 class="font-label text-label-md text-light-on-surface-variant mb-2">
                    {{ dict().modalStackHeading }}
                  </h4>
                  <div id="modal-ai-stack" class="flex flex-wrap gap-1.5 mb-3">
                    @for (st of currentTask.aiStack; track st) {
                      <span class="px-2.5 py-1 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-sm text-light-primary">
                        {{ st }}
                      </span>
                    }
                  </div>
                  <pre
                    id="modal-ai-snippet"
                    class="p-3 rounded-DEFAULT bg-light-inverse-surface text-light-inverse-on-surface font-mono text-label-sm overflow-x-auto"
                  >{{ currentTask.snippet }}</pre>
                </div>
              </div>
            }
          </div>

          <!-- Modal Footer -->
          <footer class="flex items-center justify-between gap-3 p-4 sm:p-5 border-t border-light-outline-variant bg-light-surface-container-low">
            <button
              id="modal-prev-btn"
              type="button"
              (click)="prevTask.emit()"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container"
            >
              <span class="material-symbols-outlined text-body-lg" aria-hidden="true">arrow_back</span>
              <span>{{ dict().prevStep }}</span>
            </button>
            <button
              id="modal-next-btn"
              type="button"
              (click)="nextTask.emit()"
              class="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <span>{{ dict().nextStep }}</span>
              <span class="material-symbols-outlined text-body-lg" aria-hidden="true">arrow_forward</span>
            </button>
          </footer>
        </div>
      }
    </dialog>
  `,
})
export class TaskDetailModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly task = input<NbfcTask | null>(null);
  readonly totalTasks = input<number>(5);
  readonly lang = input.required<LanguageCode>();
  readonly viewMode = input.required<ViewMode>();
  readonly activeTab = input.required<ModalTab>();
  readonly dict = input.required<I18nDictionary>();
  readonly completedSteps = input<number[]>([]);

  readonly closeModal = output<void>();
  readonly tabChange = output<ModalTab>();
  readonly toggleStep = output<number>();
  readonly prevTask = output<void>();
  readonly nextTask = output<void>();

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogRef');
  private readonly destroyRef = inject(DestroyRef);

  protected readonly simRunning = signal(false);
  protected readonly simStage = signal(-1);
  private simTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      const dialog = this.dialogRef()?.nativeElement;
      if (!dialog) return;

      if (this.isOpen()) {
        if (!dialog.open && typeof dialog.showModal === 'function') {
          dialog.showModal();
        }
      } else if (dialog.open && typeof dialog.close === 'function') {
        dialog.close();
      }
    });

    effect(() => {
      this.task();
      this.stopSimulation();
    });

    this.destroyRef.onDestroy(() => this.stopSimulation());
  }

  protected isSubstepDone(stepIndex: number): boolean {
    return this.completedSteps().includes(stepIndex);
  }

  protected runAiSimulation(): void {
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
    }, 650);
  }

  private stopSimulation(): void {
    if (this.simTimer) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
    this.simRunning.set(false);
    this.simStage.set(-1);
  }

  protected onNativeClose(event: Event): void {
    event.preventDefault();
    this.closeModal.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (event.target === dialog) {
      this.closeModal.emit();
    }
  }
}
