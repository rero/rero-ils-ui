// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export class BaseRoute {
  protected transloco: TranslocoService = inject(TranslocoService);
}
