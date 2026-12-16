// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'admin-entities-local-global',
  template: `
    <dl class="metadata">
      <ng-content></ng-content>
      @if (record().source_catalog) {
        <dt>{{ 'Source catalog' | transloco }}</dt>
        <dd>{{ record().source_catalog }}</dd>
      }
      @if (record().identifier) {
        <dt>{{ 'Identifier' | transloco }}</dt>
        <dd>
          {{ record().identifier.type | transloco }} - {{ record().identifier.value }}
          @if (record().identifier.source) {
            ({{ record().identifier.source }})
          }
        </dd>
      }
    </dl>
  `,
  imports: [TranslocoPipe],
})
export class EntitiesLocalGlobalComponent {
  record = input<any>();
}
