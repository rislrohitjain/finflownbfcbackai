import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import {
  I18nDictionary,
  LanguageCode,
  NbfcTask,
  TeamProductivityConfig,
} from '../../models/nbfc-workflow.model';
import { TaskIconComponent } from '../task-icon/task-icon.component';

@Component({
  selector: 'app-team-productivity',
  imports: [DecimalPipe, TaskIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-labelledby="team-productivity-heading"
      data-testid="team-productivity-section"
      class="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-6"
    >
      <!-- Header & Controls -->
      <div class="flex flex-wrap items-start justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div class="flex flex-col gap-1.5 max-w-2xl">
          <div class="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">
            <span class="material-symbols-outlined text-body-md" aria-hidden="true">groups</span>
            <span>{{ dict().teamSectionBadge }}</span>
          </div>
          <h2 id="team-productivity-heading" class="font-headline text-headline-md text-light-on-surface">
            {{ dict().teamSectionHeading }}
          </h2>
          <p class="font-body text-body-md text-light-on-surface-variant">
            {{ dict().teamSectionSubheading }}
          </p>
        </div>

        <!-- Interactive Team Size & Working Days Controls -->
        <div class="flex flex-wrap items-center gap-3 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-3.5">
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between gap-3">
              <span class="font-label text-label-sm text-light-on-surface-variant">{{ dict().teamSizeLabel }}</span>
              <span
                class="font-mono text-label-md text-light-primary font-semibold tabular-nums"
                data-testid="team-size-readout"
              >
                {{ teamSize() }}
              </span>
            </div>
            <div class="flex items-center gap-1.5">
              @for (preset of config().teamPresets; track preset) {
                <button
                  type="button"
                  (click)="teamSize.set(preset)"
                  class="px-2.5 py-1 rounded-full font-mono text-label-sm tabular-nums transition-colors duration-state-change"
                  [class]="
                    teamSize() === preset
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  "
                >
                  {{ preset }}
                </button>
              }
            </div>
          </div>

          <div class="h-10 w-px bg-light-outline-variant hidden sm:block"></div>

          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between gap-3">
              <span class="font-label text-label-sm text-light-on-surface-variant">{{ dict().teamDaysLabel }}</span>
              <span
                class="font-mono text-label-md text-light-primary font-semibold tabular-nums"
                data-testid="team-days-readout"
              >
                {{ workingDays() }}
              </span>
            </div>
            <div class="flex items-center gap-1.5">
              @for (dayPreset of config().workingDayPresets; track dayPreset) {
                <button
                  type="button"
                  (click)="workingDays.set(dayPreset)"
                  class="px-2.5 py-1 rounded-full font-mono text-label-sm tabular-nums transition-colors duration-state-change"
                  [class]="
                    workingDays() === dayPreset
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  "
                >
                  {{ dayPreset }}d
                </button>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- 4 Monthly Summary KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
          <span class="font-label text-label-md text-light-on-surface-variant">{{ dict().teamManualMonthLabel }}</span>
          <p class="font-headline text-headline-md text-light-on-surface tabular-nums" data-testid="team-manual-hours">
            {{ totalManualHoursMonth() | number: '1.0-0' }} hrs
          </p>
          <span class="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
            {{ teamSize() }} × {{ config().manualHoursPerPersonPerDay }}h × {{ workingDays() }}d
          </span>
        </div>

        <div class="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
          <span class="font-label text-label-md text-light-on-surface-variant">{{ dict().teamAiMonthLabel }}</span>
          <p class="font-headline text-headline-md text-light-primary tabular-nums" data-testid="team-ai-hours">
            {{ totalAiHoursMonth() | number: '1.0-0' }} hrs
          </p>
          <span class="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
            {{ teamSize() }} × {{ config().aiHoursPerPersonPerDay }}h × {{ workingDays() }}d
          </span>
        </div>

        <div class="p-4 rounded-md bg-success-container border border-success/30 flex flex-col gap-1">
          <span class="font-label text-label-md text-on-success-container">{{ dict().teamSavedMonthLabel }}</span>
          <p class="font-headline text-headline-md text-on-success-container tabular-nums" data-testid="team-saved-hours">
            {{ savedHoursMonth() | number: '1.0-0' }} hrs
          </p>
          <span class="font-mono text-label-sm text-on-success-container tabular-nums">
            {{ savingsPercent() | number: '1.0-1' }}% {{ dict().teamThroughputSuffix }}
          </span>
        </div>

        <div class="p-4 rounded-md bg-warning-container border border-light-secondary/30 flex flex-col gap-1">
          <span class="font-label text-label-md text-on-warning-container">{{ dict().teamDaysUnlockedLabel }}</span>
          <p class="font-headline text-headline-md text-on-warning-container tabular-nums" data-testid="team-workdays-unlocked">
            {{ extraWorkdaysUnlocked() | number: '1.0-0' }} days
          </p>
          <span class="font-mono text-label-sm text-on-warning-container tabular-nums">
            ~{{ speedMultiplier() | number: '1.1-1' }}x team capacity
          </span>
        </div>
      </div>

      <!-- Task-by-Task Monthly Comparison Breakdown -->
      <div class="flex flex-col gap-3">
        <h3 class="font-title text-title-md text-light-on-surface">{{ dict().teamBreakdownTitle }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          @for (row of taskBreakdown(); track row.id) {
            <div class="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <app-task-icon [taskId]="row.id" size="sm" />
                  <span class="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    #{{ row.id }}
                  </span>
                </div>
                <span class="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-label-sm tabular-nums">
                  -{{ row.savedHours | number: '1.0-0' }}h
                </span>
              </div>

              <p class="font-title text-label-lg text-light-on-surface leading-snug">
                {{ lang() === 'hi' ? row.titleHi : row.titleEn }}
              </p>

              <div class="flex flex-col gap-1.5 mt-auto">
                <div class="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  <span>Manual</span>
                  <span>{{ row.manualHours | number: '1.0-0' }}h</span>
                </div>
                <div class="h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div class="h-full rounded-full bg-light-outline" style="width: 100%"></div>
                </div>

                <div class="flex items-center justify-between font-mono text-label-sm text-success tabular-nums">
                  <span>AI</span>
                  <span>{{ row.aiHours | number: '1.0-0' }}h</span>
                </div>
                <div class="h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    class="h-full rounded-full bg-success transition-all duration-flow-pulse"
                    [style.width.%]="row.aiWidthPct"
                  ></div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class TeamProductivityComponent {
  readonly config = input.required<TeamProductivityConfig>();
  readonly tasks = input.required<NbfcTask[]>();
  readonly lang = input.required<LanguageCode>();
  readonly dict = input.required<I18nDictionary>();

  protected readonly teamSize = signal(10);
  protected readonly workingDays = signal(26);

  constructor() {
    effect(() => {
      const cfg = this.config();
      this.teamSize.set(cfg.defaultTeamSize);
      this.workingDays.set(cfg.defaultWorkingDays);
    });
  }

  protected readonly totalManualHoursMonth = computed(
    () => this.teamSize() * this.workingDays() * this.config().manualHoursPerPersonPerDay,
  );

  protected readonly totalAiHoursMonth = computed(
    () => this.teamSize() * this.workingDays() * this.config().aiHoursPerPersonPerDay,
  );

  protected readonly savedHoursMonth = computed(
    () => this.totalManualHoursMonth() - this.totalAiHoursMonth(),
  );

  protected readonly savingsPercent = computed(() => {
    const manual = this.totalManualHoursMonth();
    if (!manual) return 0;
    return (this.savedHoursMonth() / manual) * 100;
  });

  protected readonly extraWorkdaysUnlocked = computed(() =>
    Math.round(this.savedHoursMonth() / this.config().hoursPerWorkday),
  );

  protected readonly speedMultiplier = computed(() => {
    const ai = this.totalAiHoursMonth();
    if (!ai) return 1;
    return this.totalManualHoursMonth() / ai;
  });

  protected readonly taskBreakdown = computed(() => {
    const taskList = this.tasks();
    const totalManualMins = taskList.reduce((acc, t) => acc + t.manualMinutes, 0) || 1;
    const totalAiMins = taskList.reduce((acc, t) => acc + t.aiMinutes, 0) || 1;
    const manualMonth = this.totalManualHoursMonth();
    const aiMonth = this.totalAiHoursMonth();

    return taskList.map((t) => {
      const manualHours = (t.manualMinutes / totalManualMins) * manualMonth;
      const aiHours = (t.aiMinutes / totalAiMins) * aiMonth;
      const savedHours = Math.max(0, manualHours - aiHours);
      const aiWidthPct = manualHours > 0 ? Math.max(6, Math.round((aiHours / manualHours) * 100)) : 10;
      return {
        id: t.id,
        titleEn: t.titleEn,
        titleHi: t.titleHi,
        manualHours,
        aiHours,
        savedHours,
        aiWidthPct,
      };
    });
  });
}
