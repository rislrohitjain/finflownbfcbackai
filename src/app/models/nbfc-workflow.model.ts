export type LanguageCode = 'both' | 'en' | 'hi';

export type ViewMode = 'client' | 'tech';

export type ModalTab = 'ops' | 'ai';

export interface WorkflowMeta {
  title: string;
  appTitle: string;
  organizationBadge: string;
  executiveName: string;
  executiveInitials?: string;
  executiveRole: string;
  shiftWindow: string;
  headerIcon: string;
}

export interface KpiCard {
  value: string;
  labelKey: keyof I18nDictionary;
  subKey: keyof I18nDictionary;
}

export interface ArchitectureLayer {
  number: string;
  icon: string;
  tone: 'primary' | 'secondary' | 'success';
  titleKey: keyof I18nDictionary;
  descKey: keyof I18nDictionary;
  stack: string[];
}

export interface TaskSubstep {
  en: string;
  hi: string;
}

export interface AiPipelineStage {
  stage: string;
  desc: string;
}

export interface NbfcTask {
  id: number;
  time: string;
  titleEn: string;
  titleHi: string;
  shortEn: string;
  shortHi: string;
  clientOutcomeEn: string;
  clientOutcomeHi: string;
  manualMinutes: number;
  aiMinutes: number;
  tools: string[];
  aiBadge: string;
  sla: string;
  opsSummaryEn: string;
  opsSummaryHi: string;
  substeps: TaskSubstep[];
  bottleneck: string;
  aiSummaryEn: string;
  aiSummaryHi: string;
  aiPipeline: AiPipelineStage[];
  aiStack: string[];
  snippet: string;
}

export interface I18nDictionary {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  kpiManualLabel: string;
  kpiManualSub: string;
  kpiAiLabel: string;
  kpiAiSub: string;
  resetLabel: string;
  playLabel: string;
  pauseLabel: string;
  activeLabel: string;
  flowHeading: string;
  flowSubheading: string;
  inspectActive: string;
  archHeading: string;
  archSubheading: string;
  layer1Title: string;
  layer1Desc: string;
  layer2Title: string;
  layer2Desc: string;
  layer3Title: string;
  layer3Desc: string;
  layer4Title: string;
  layer4Desc: string;
  tabOps: string;
  tabAi: string;
  modalRespHeading: string;
  modalStepsHeading: string;
  modalToolsHeading: string;
  modalRiskHeading: string;
  modalAiGoalHeading: string;
  modalPipelineHeading: string;
  modalStackHeading: string;
  prevStep: string;
  nextStep: string;
  readMore: string;
  runAiSim: string;
  runningAiSim: string;
  visitorLabel: string;
  todayLabel: string;
  liveLabel: string;
  clientViewBtn: string;
  techViewBtn: string;
  clientViewBadge: string;
  techViewBadge: string;
  clientChecklistTitle: string;
  clientBenefitTitle: string;
  roiTitle: string;
  roiFilesLabel: string;
  roiSavedLabel: string;
  techWorkbenchTitle: string;
  copySnippet: string;
  copiedSnippet: string;
  livePlayingTask: string;
  teamSectionBadge: string;
  teamSectionHeading: string;
  teamSectionSubheading: string;
  teamSizeLabel: string;
  teamDaysLabel: string;
  teamManualMonthLabel: string;
  teamAiMonthLabel: string;
  teamSavedMonthLabel: string;
  teamDaysUnlockedLabel: string;
  teamBreakdownTitle: string;
  teamThroughputSuffix: string;
}

export interface TeamProductivityConfig {
  defaultTeamSize: number;
  defaultWorkingDays: number;
  manualHoursPerPersonPerDay: number;
  aiHoursPerPersonPerDay: number;
  hoursPerWorkday: number;
  teamPresets: number[];
  workingDayPresets: number[];
}

export interface NbfcWorkflowData {
  meta: WorkflowMeta;
  kpis: {
    manual: KpiCard;
    ai: KpiCard;
  };
  flowConfig: {
    speeds: number[];
    intervalsMs: Record<string, number>;
    defaultLang: LanguageCode;
    defaultViewMode?: ViewMode;
  };
  teamProductivity: TeamProductivityConfig;
  architecture: {
    badge: string;
    badgeIcon: string;
    layers: ArchitectureLayer[];
  };
  tasks: NbfcTask[];
  i18n: Record<LanguageCode, I18nDictionary>;
}
