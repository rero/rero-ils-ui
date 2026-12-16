// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later

import { NgClass } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'admin-budgets-brief-view',
  template: `
    <h5>
      <i
        class="fa-solid fa-circle ui:mr-2"
        [title]="title"
        [ngClass]="{ 'text-success': record().metadata.is_active, 'text-error': !record().metadata.is_active }"></i
      >&nbsp;
      <a [routerLink]="[detailUrl().link]">{{ record().metadata.name }}</a>
    </h5>
  `,
  imports: [NgClass, RouterLink],
})
export class BudgetsBriefViewComponent {
  private transloco: TranslocoService = inject(TranslocoService);

  /** The record to display */
  record = input<any>();
  /** The record type */
  type = input<string>();
  /** The URL to the detail view of the record */
  detailUrl = input<{ link: string; external: boolean }>();

  /**
   * Status of the budget on bullet title
   * @returns string - status
   */
  get title(): string {
    return this.record().metadata.is_active ? this.transloco.translate('Active') : this.transloco.translate('Inactive');
  }
}
