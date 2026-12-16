// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'public-search-main',
  template: `
    <div class="ui:mt-2 ui:p-20 ui:bg-surface-50">
      <h1 class="ui:text-center">{{ 'Public search' | transloco }}</h1>
    </div>
  `,
  imports: [TranslocoPipe],
})
export class MainComponent {}
