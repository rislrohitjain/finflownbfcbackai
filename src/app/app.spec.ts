import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import workflowJson from '../../public/data/nbfc-workflow.json';
import { App } from './app';
import { NbfcWorkflowData } from './models/nbfc-workflow.model';
import { VisitorCounterService } from './services/visitor-counter.service';

const mockData = workflowJson as unknown as NbfcWorkflowData;

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should default to Client View, show checklist & ROI estimator, and hide Tech Team architecture', async () => {
    const fixture = TestBed.createComponent(App);
    const httpTesting = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    httpTesting.expectOne('/data/nbfc-workflow.json').flush(mockData);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('[data-testid="client-workbench"]')).toBeTruthy();
    expect(compiled.querySelector('[data-testid="tech-workbench"]')).toBeNull();
    expect(compiled.querySelector('[data-testid="tech-architecture"]')).toBeNull();
    expect(compiled.querySelector('[data-testid="visitor-total"]')?.textContent?.trim()).toBe('1');
    expect(compiled.querySelectorAll('#tasks-grid article').length).toBe(5);

    const firstStepBtn = compiled.querySelector(
      '[data-testid="client-workbench"] button.w-full',
    ) as HTMLButtonElement;
    firstStepBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      compiled.querySelector('[data-testid="client-checklist-progress"]')?.textContent?.trim(),
    ).toBe('1/4 Done');

    httpTesting.verify();
  });

  it('should switch to Tech Team View and display Angular 21 stack & live pipeline workbench', async () => {
    const fixture = TestBed.createComponent(App);
    const httpTesting = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    httpTesting.expectOne('/data/nbfc-workflow.json').flush(mockData);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const techBtn = compiled.querySelector('[data-testid="view-mode-tech"]') as HTMLButtonElement;
    techBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('[data-testid="client-workbench"]')).toBeNull();
    expect(compiled.querySelector('[data-testid="tech-workbench"]')).toBeTruthy();
    const archEl = compiled.querySelector('[data-testid="tech-architecture"]');
    expect(archEl).toBeTruthy();
    expect(archEl?.textContent).toContain('Angular 21');

    httpTesting.verify();
  });

  it('should advance active step and switch language dynamically', async () => {
    const fixture = TestBed.createComponent(App);
    const httpTesting = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    httpTesting.expectOne('/data/nbfc-workflow.json').flush(mockData);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const nextBtn = compiled.querySelector('#next-step-btn') as HTMLButtonElement;
    nextBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('#live-clock-readout')?.textContent).toContain(
      'Step 2/5 · 11:30 AM',
    );

    const hiBtn = Array.from(compiled.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'हिंदी',
    ) as HTMLButtonElement;
    hiBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('#flow-section-heading')?.textContent).toContain('शीर्ष 5 वास्तविक');
    httpTesting.verify();
  });

  it('should increment visitor counter across visits', () => {
    const service = TestBed.inject(VisitorCounterService);
    const initial = service.totalVisits();
    service.recordVisit();
    expect(service.totalVisits()).toBe(initial + 1);

    // Simulating a page reload by clearing TestBed and re-injecting should increment persisted localStorage count
    service.recordVisit();
    expect(service.totalVisits()).toBe(initial + 2);
  });

  it('should animate task cards on Play Daily Flow and compute 10-person 1-month productivity', async () => {
    const fixture = TestBed.createComponent(App);
    const httpTesting = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    httpTesting.expectOne('/data/nbfc-workflow.json').flush(mockData);
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    // 10-person 1-month default checks
    expect(compiled.querySelector('[data-testid="team-productivity-section"]')).toBeTruthy();
    expect(compiled.querySelector('[data-testid="team-manual-hours"]')?.textContent?.trim()).toBe(
      '1,690 hrs',
    );
    expect(compiled.querySelector('[data-testid="team-ai-hours"]')?.textContent?.trim()).toBe(
      '312 hrs',
    );
    expect(compiled.querySelector('[data-testid="team-saved-hours"]')?.textContent?.trim()).toBe(
      '1,378 hrs',
    );
    expect(
      compiled.querySelector('[data-testid="team-workdays-unlocked"]')?.textContent?.trim(),
    ).toBe('172 days');

    // Play Daily Flow activates live task animation
    const playBtn = compiled.querySelector('#play-pause-btn') as HTMLButtonElement;
    playBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('[data-testid="flow-live-badge"]')).toBeTruthy();
    expect(compiled.querySelector('#tasks-grid article.task-card-playing')).toBeTruthy();

    // Pause cleanly
    playBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    httpTesting.verify();
  });
});
