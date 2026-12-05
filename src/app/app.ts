import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { BrandLogoComponent } from './components/brand-logo/brand-logo.component';
import { ClientWorkbenchComponent } from './components/client-workbench/client-workbench.component';
import { TaskDetailModalComponent } from './components/task-detail-modal/task-detail-modal.component';
import { TaskIconComponent } from './components/task-icon/task-icon.component';
import { TeamProductivityComponent } from './components/team-productivity/team-productivity.component';
import { TechWorkbenchComponent } from './components/tech-workbench/tech-workbench.component';
import { VisitorCounterComponent } from './components/visitor-counter/visitor-counter.component';
import { I18nDictionary, LanguageCode, ModalTab, ViewMode } from './models/nbfc-workflow.model';
import { WorkflowDataService } from './services/workflow-data.service';

@Component({
  selector: 'app-root',
  imports: [
    BrandLogoComponent,
    TaskIconComponent,
    VisitorCounterComponent,
    TaskDetailModalComponent,
    ClientWorkbenchComponent,
    TechWorkbenchComponent,
    TeamProductivityComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly workflowService = inject(WorkflowDataService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly flowSectionRef = viewChild<ElementRef<HTMLElement>>('flowSection');

  protected readonly workflowResource = this.workflowService.workflowResource;
  protected readonly workflow = computed(() => this.workflowResource.value() ?? null);

  protected readonly activeIndex = signal(0);
  protected readonly isPlaying = signal(false);
  protected readonly speed = signal<number>(1);
  protected readonly lang = signal<LanguageCode>('both');
  protected readonly viewMode = signal<ViewMode>('client');
  protected readonly modalOpen = signal(false);
  protected readonly modalIndex = signal(0);
  protected readonly modalTab = signal<ModalTab>('ops');
  protected readonly completedStepsByTask = signal<Record<number, number[]>>({});

  private playbackTimer: ReturnType<typeof setInterval> | null = null;

  protected readonly dict = computed<I18nDictionary | null>(() => {
    const data = this.workflow();
    if (!data) return null;
    return data.i18n[this.lang()];
  });

  protected readonly activeTask = computed(() => {
    const data = this.workflow();
    if (!data?.tasks.length) return null;
    return data.tasks[this.activeIndex()] ?? data.tasks[0];
  });

  protected readonly modalTask = computed(() => {
    const data = this.workflow();
    if (!data?.tasks.length) return null;
    return data.tasks[this.modalIndex()] ?? data.tasks[0];
  });

  protected readonly activeCompletedSteps = computed(() => {
    const task = this.activeTask();
    if (!task) return [];
    return this.completedStepsByTask()[task.id] ?? [];
  });

  protected readonly modalCompletedSteps = computed(() => {
    const task = this.modalTask();
    if (!task) return [];
    return this.completedStepsByTask()[task.id] ?? [];
  });

  protected readonly progressPercent = computed(() => {
    const tasks = this.workflow()?.tasks ?? [];
    if (tasks.length <= 1) return 0;
    return (this.activeIndex() / (tasks.length - 1)) * 100;
  });

  protected readonly intervalMs = computed(() => {
    const data = this.workflow();
    return data?.flowConfig.intervalsMs[String(this.speed())] ?? (this.speed() === 1 ? 2600 : 1300);
  });

  protected readonly intervalSecondsLabel = computed(
    () => `${(this.intervalMs() / 1000).toFixed(1)}s`,
  );

  protected readonly tickerText = computed(() => {
    const task = this.activeTask();
    if (!task) return '';
    const summary =
      this.viewMode() === 'client'
        ? this.lang() === 'hi'
          ? task.clientOutcomeHi
          : task.clientOutcomeEn
        : this.lang() === 'hi'
          ? task.shortHi
          : task.shortEn;
    return `${task.time} — ${summary}`;
  });

  constructor() {
    effect(() => {
      const data = this.workflow();
      if (data?.flowConfig.defaultLang) {
        this.lang.set(data.flowConfig.defaultLang);
      }
      if (data?.flowConfig.defaultViewMode) {
        this.viewMode.set(data.flowConfig.defaultViewMode);
      }
    });

    this.destroyRef.onDestroy(() => this.clearPlaybackTimer());
  }

  protected setLanguage(code: LanguageCode): void {
    this.lang.set(code);
  }

  protected setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
    if (mode === 'client' && this.modalTab() === 'ai') {
      this.modalTab.set('ops');
    }
  }

  protected selectStep(index: number): void {
    const len = this.workflow()?.tasks.length ?? 0;
    if (!len) return;
    this.activeIndex.set(((index % len) + len) % len);
  }

  protected prevStep(): void {
    this.selectStep(this.activeIndex() - 1);
  }

  protected nextStep(): void {
    this.selectStep(this.activeIndex() + 1);
  }

  protected resetFlow(): void {
    this.isPlaying.set(false);
    this.clearPlaybackTimer();
    this.activeIndex.set(0);
  }

  protected togglePlay(): void {
    const next = !this.isPlaying();
    this.isPlaying.set(next);
    if (next) {
      this.startPlaybackTimer();
      const el = this.flowSectionRef()?.nativeElement;
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } else {
      this.clearPlaybackTimer();
    }
  }

  protected toggleSpeed(): void {
    const speeds = this.workflow()?.flowConfig.speeds ?? [1, 2];
    const currentIdx = speeds.indexOf(this.speed());
    const nextSpeed = speeds[(currentIdx + 1) % speeds.length] ?? 1;
    this.speed.set(nextSpeed);
    if (this.isPlaying()) {
      this.startPlaybackTimer();
    }
  }

  protected toggleSubstepForTask(taskId: number, stepIndex: number): void {
    this.completedStepsByTask.update((current) => {
      const existing = current[taskId] ?? [];
      const next = existing.includes(stepIndex)
        ? existing.filter((i) => i !== stepIndex)
        : [...existing, stepIndex];
      return { ...current, [taskId]: next };
    });
  }

  protected completedCountForTask(taskId: number): number {
    return this.completedStepsByTask()[taskId]?.length ?? 0;
  }

  protected openTaskModal(index: number): void {
    this.selectStep(index);
    this.modalIndex.set(this.activeIndex());
    if (this.viewMode() === 'tech') {
      this.modalTab.set('ai');
    } else {
      this.modalTab.set('ops');
    }
    this.modalOpen.set(true);
  }

  protected closeTaskModal(): void {
    this.modalOpen.set(false);
  }

  protected setModalTab(tab: ModalTab): void {
    this.modalTab.set(tab);
  }

  protected prevModalTask(): void {
    const len = this.workflow()?.tasks.length ?? 0;
    if (!len) return;
    const next = (this.modalIndex() - 1 + len) % len;
    this.openTaskModal(next);
  }

  protected nextModalTask(): void {
    const len = this.workflow()?.tasks.length ?? 0;
    if (!len) return;
    const next = (this.modalIndex() + 1) % len;
    this.openTaskModal(next);
  }

  protected reloadData(): void {
    this.workflowResource.reload();
  }

  private startPlaybackTimer(): void {
    this.clearPlaybackTimer();
    this.playbackTimer = setInterval(() => {
      this.nextStep();
    }, this.intervalMs());
  }

  private clearPlaybackTimer(): void {
    if (this.playbackTimer) {
      clearInterval(this.playbackTimer);
      this.playbackTimer = null;
    }
  }
}
