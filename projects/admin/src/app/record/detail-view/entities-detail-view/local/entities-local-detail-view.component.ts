// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Bind } from '@openng/optimus-ui/bind';
import { Panel } from '@openng/optimus-ui/panel';
import { Tag } from '@openng/optimus-ui/tag';
import { AppStore, Entity, EntityType, EntityTypeIcon } from '@rero/shared';

import { LocalOrganisationDetailViewComponent } from './local-organisation-detail-view/local-organisation-detail-view.component';
import { LocalPersonDetailViewComponent } from './local-person-detail-view/local-person-detail-view.component';
import { LocalPlaceDetailViewComponent } from './local-place-detail-view/local-place-detail-view.component';
import { LocalTopicDetailViewComponent } from './local-topic-detail-view/local-topic-detail-view.component';
import { LocalWorkDetailViewComponent } from './local-work-detail-view/local-work-detail-view.component';

@Component({
  selector: 'admin-entities-local-detail-view',
  templateUrl: './entities-local-detail-view.component.html',
  imports: [
    Bind,
    Tag,
    Panel,
    LocalOrganisationDetailViewComponent,
    LocalPersonDetailViewComponent,
    LocalPlaceDetailViewComponent,
    LocalTopicDetailViewComponent,
    LocalWorkDetailViewComponent,
    TranslocoPipe,
  ],
})
export class EntitiesLocalDetailViewComponent {
  private transloco: TranslocoService = inject(TranslocoService);
  private router: Router = inject(Router);
  protected appStore = inject(AppStore);

  readonly record = input<any>();

  /** Resource type */
  readonly type = input<string>('');

  /** Enum of type of Entity */
  entityType = EntityType;

  /**
   * Icon
   * @param type - type of contribution
   * @return object
   */
  icon(type: string): { class: string; title: string } {
    switch (type) {
      case EntityType.ORGANISATION:
        return { class: EntityTypeIcon.ORGANISATION, title: this.transloco.translate('Organisation') };
      case EntityType.PERSON:
        return { class: EntityTypeIcon.PERSON, title: this.transloco.translate('Person') };
      case EntityType.PLACE:
        return { class: EntityTypeIcon.PLACE, title: this.transloco.translate('Place') };
      case EntityType.TEMPORAL:
        return { class: EntityTypeIcon.TEMPORAL, title: this.transloco.translate('Temporal') };
      case EntityType.TOPIC:
        return { class: EntityTypeIcon.TOPIC, title: this.transloco.translate('Topic') };
      case EntityType.WORK:
        return { class: EntityTypeIcon.WORK, title: this.transloco.translate('Work') };
      default:
        return { class: 'fa-solid fa-question', title: this.transloco.translate('Missing type') };
    }
  }

  /**
   * Launch an expert search on the document view.
   * @param metadata - the record metadata
   */
  search(metadata: any): void {
    this.router.navigate(['/records', 'documents'], {
      queryParams: { q: Entity.generateSearchQuery(metadata.type, 'local', metadata.pid), simple: '0' },
      skipLocationChange: true,
    });
  }
}
