// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Component, computed, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Button } from '@openng/optimus-ui/button';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { CoreLocaleService } from '@rero/ng-core';
import { AppStore } from '@rero/shared';
import { take } from 'rxjs';

import { TransactionsHistoryComponent } from '../transactions-history/transactions-history.component';

@Component({
  selector: 'admin-transactions-history-dialog',
  imports: [Button],
  templateUrl: './transactions-history-dialog.component.html',
})
export class TransactionsHistoryDialogComponent {
  private dialogService = inject(DialogService);
  private transloco = inject(TranslocoService);
  private appStoreUser = inject(AppStore).user();

  /** Current language, to rebuild the label when the language changes. */
  private currentLanguage = inject(CoreLocaleService).lang;

  protected label = computed(() => {
    this.currentLanguage();
    return this.transloco.translate('Operation history') + ' (' + this.appStoreUser.fullname + ')';
  });

  openDialog(): void {
    const dialogRef = this.dialogService.open(TransactionsHistoryComponent, {
      header: this.label(),
      modal: true,
      closable: true,
      width: '60vw',
      contentStyle: { 'min-height': '10rem' },
      position: 'top',
    });

    dialogRef?.onChildComponentLoaded.pipe(take(1)).subscribe((component: TransactionsHistoryComponent) => {
      component.closeRequested.subscribe(() => dialogRef.close());
    });
  }
}
