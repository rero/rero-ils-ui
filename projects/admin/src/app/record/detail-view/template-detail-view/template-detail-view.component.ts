// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { AsyncPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { GetRecordPipe, Nl2brPipe } from '@rero/ng-core';

@Component({
  selector: 'admin-template-detail-view',
  templateUrl: './template-detail-view.component.html',
  imports: [TranslocoPipe, AsyncPipe, GetRecordPipe, Nl2brPipe],
})
export class TemplateDetailViewComponent {
  private route: ActivatedRoute = inject(ActivatedRoute);

  readonly record = input<any>();
  readonly type = input<string>('');
}
