// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Component, computed, inject, Signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { RecordSearchComponent, RecordSearchPageComponent, RecordSearchStore } from '@rero/ng-core';

import { AppConfigService } from '../app-config.service';

@Component({
  selector: 'public-search-document-record-search',
  templateUrl: './document-record-search.component.html',
  imports: [TranslatePipe, RecordSearchComponent],
  providers: [RecordSearchStore],
})
export class DocumentRecordSearchComponent extends RecordSearchPageComponent {
  private readonly appConfigService = inject(AppConfigService);
  private readonly viewcode: string = inject(ActivatedRoute).snapshot.paramMap.get('viewcode');

  /** Show a link to the search in global if the organisation search has no result. */
  readonly showLink: Signal<boolean> = computed(
    () =>
      this.viewcode !== this.appConfigService.globalViewName &&
      this.store.currentType() === 'documents' &&
      !!this.store.q() &&
      this.store.esResult() !== null &&
      !this.store.isLoading() &&
      this.store.total() === 0,
  );

  /** The current query in the global view. */
  readonly globalViewUrl: Signal<string> = computed(
    () => `/${this.appConfigService.globalViewName}/search/documents?q=${encodeURIComponent(this.store.q())}`,
  );
}
