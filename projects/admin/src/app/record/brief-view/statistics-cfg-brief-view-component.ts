// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { NgClass } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { TruncateTextPipe } from '@rero/ng-core';

@Component({
  selector: 'admin-statistics-cfg-brief-view',
  template: `
    <h5>
      <i
        class="fa-solid fa-circle"
        [title]="activeLabel"
        [ngClass]="{ 'text-success': record().metadata.is_active, 'text-error': !record().metadata.is_active }"></i
      >&nbsp;<a [routerLink]="[detailUrl().link]">{{ record().metadata.name }}</a>
    </h5>
    <div>
      @if (record().metadata.description) {
        <div [innerHTML]="record().metadata.description | truncateText: 30"></div>
      }
      <dl class="metadata">
        <dt>{{ 'Category' | transloco }}</dt>
        <dd>{{ record().metadata.category.type | transloco }}</dd>

        <dt>{{ 'Indicator' | transloco }}</dt>
        <dd>{{ record().metadata.category.indicator.type | transloco }}</dd>
      </dl>
    </div>
  `,
  imports: [NgClass, RouterLink, TruncateTextPipe, TranslocoPipe],
})
export class StatisticsCfgBriefViewComponent {
  private transloco: TranslocoService = inject(TranslocoService);

  /** Record data */
  record = input<any>();

  /** Resource type */
  type = input<string>();

  /** Detail URL to navigate to detail view */
  detailUrl = input<{ link: string; external: boolean }>();

  /**
   * Status of the configuration on bullet title
   * @returns string - status
   */
  get activeLabel() {
    return this.record().metadata.is_active ? this.transloco.translate('Active') : this.transloco.translate('Inactive');
  }
}
