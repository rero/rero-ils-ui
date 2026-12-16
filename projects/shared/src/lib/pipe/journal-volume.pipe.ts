// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Pipe({ name: 'journalVolume' })
export class JournalVolumePipe implements PipeTransform {
  private transloco: TranslocoService = inject(TranslocoService);

  /**
   * Transform
   * @param journal - Object
   * @param separator - string
   * @return string
   */
  transform(journal: { journal_title?: string; volume?: string; number?: string }, separator = ' — '): string {
    const data = [];
    if ('volume' in journal) {
      data.push(this.transloco.translate('Vol. {{ volume }}', { volume: journal.volume }));
    }
    if ('number' in journal) {
      data.push(this.transloco.translate('n°. {{ number }}', { number: journal.number }));
    }
    return data.join(separator);
  }
}
