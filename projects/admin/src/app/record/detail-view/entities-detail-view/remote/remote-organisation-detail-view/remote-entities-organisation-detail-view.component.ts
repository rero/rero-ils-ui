// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'admin-remote-entities-organisation-detail-view',
  templateUrl: './remote-entities-organisation-detail-view.component.html',
  imports: [TranslocoPipe],
})
export class RemoteEntitiesOrganisationDetailViewComponent {
  /** Record metadata */
  record = input<any>();

  /** Record source */
  source = input<string>();

  /** Disabled source link */
  disabledSourceLink = ['rero'];

  /**
   * Disabled link
   * @param source - string
   * @returns boolean
   */
  disabledLink(source: string) {
    return !this.disabledSourceLink.includes(source);
  }
}
