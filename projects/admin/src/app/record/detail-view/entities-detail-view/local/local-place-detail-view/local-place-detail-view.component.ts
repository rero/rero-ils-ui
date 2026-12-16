// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { EntitiesLocalGlobalComponent } from '../entities-local-global.component';

@Component({
  selector: 'admin-local-place-detail-view',
  templateUrl: './local-place-detail-view.component.html',
  imports: [TranslocoPipe, EntitiesLocalGlobalComponent],
})
export class LocalPlaceDetailViewComponent {
  /** the current record */
  record = input<any>();
}
