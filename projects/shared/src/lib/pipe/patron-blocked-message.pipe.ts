// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Pipe({ name: 'patronBlockedMessage' })
export class PatronBlockedMessagePipe implements PipeTransform {
  protected transloco: TranslocoService = inject(TranslocoService);

  /**
   * Display a message if patron is blocked
   * @param patron - Patron object
   */
  transform(patron: any): any {
    if (patron == null || patron.patron == null || patron.patron.blocked !== true) {
      return null;
    }
    return `${this.transloco.translate('This patron is currently blocked.')} ${this.transloco.translate('Reason')}: ${patron.patron.blocked_note}`;
  }
}
