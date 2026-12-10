// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { NgClass } from '@angular/common';
import { Component, computed, input, linkedSignal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'shared-thumbnail',
  templateUrl: './thumbnail.component.html',
  imports: [NgClass, TranslatePipe],
})
export class ThumbnailComponent {
  /** Record to display */
  readonly record = input<{
    metadata: {
      type: { main_type: string; subtype?: string }[];
      electronicLocator?: { content?: string; type: string; url: string }[];
    };
  }>();

  /** Style for image container */
  readonly styleClass = input('ui:w-24');

  /** Set when the cover image cannot be loaded; reset when the record changes */
  readonly coverFailed = linkedSignal({ source: this.record, computation: () => false });

  readonly coverUrl = computed(() => {
    const record = this.record();
    if (!record?.metadata) return undefined;
    const cover = record.metadata.electronicLocator?.find(
      (e: { content?: string; type: string; url: string }) =>
        e.content === 'coverImage' && e.type === 'relatedResource',
    );
    if (cover?.url && !this.coverFailed()) {
      return cover.url;
    }
    return `/static/images/icon_${record.metadata.type[0].main_type}.svg`;
  });
}
