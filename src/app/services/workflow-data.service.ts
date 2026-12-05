import { httpResource } from '@angular/common/http';
import { Injectable, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NbfcWorkflowData } from '../models/nbfc-workflow.model';

@Injectable({ providedIn: 'root' })
export class WorkflowDataService {
  private readonly titleService = inject(Title);

  /** Reactive Angular 21 httpResource loading all workflow & i18n data from JSON */
  readonly workflowResource = httpResource<NbfcWorkflowData>(() => '/data/nbfc-workflow.json');

  constructor() {
    effect(() => {
      const data = this.workflowResource.value();
      if (data?.meta.title) {
        this.titleService.setTitle(data.meta.title);
      }
    });
  }
}
