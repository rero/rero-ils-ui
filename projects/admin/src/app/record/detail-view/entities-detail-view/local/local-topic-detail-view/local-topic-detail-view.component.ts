// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { EntitiesLocalGlobalComponent } from '../entities-local-global.component';

@Component({
  selector: 'admin-local-topic-detail-view',
  templateUrl: './local-topic-detail-view.component.html',
  imports: [TranslocoPipe, EntitiesLocalGlobalComponent, NgClass],
})
export class LocalTopicDetailViewComponent {
  /** the current record */
  record = input<any>();
}
