// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component, input } from '@angular/core';
import { ItemNote } from '@app/admin/classes/items';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'admin-holding-item-note',
  template: `
    @if (note()) {
      <dl class="metadata">
        <dt>{{ note().type.toString() | transloco }}</dt>
        <dd [innerHTML]="note().content"></dd>
      </dl>
    }
  `,
  imports: [TranslocoPipe],
})
export class HoldingItemNoteComponent {
  /** the item note */
  note = input<ItemNote>();
}
