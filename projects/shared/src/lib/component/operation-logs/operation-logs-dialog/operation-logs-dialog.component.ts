// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component, inject, input } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Bind } from '@openng/optimus-ui/bind';
import { Button } from '@openng/optimus-ui/button';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { _ } from '@rero/ng-core';

import { PermissionsDirective } from '../../../directive/permissions.directive';
import { IPermissions, PERMISSIONS } from '../../../util/permissions';
import { OperationLogsComponent, sortOptionType } from '../operation-logs.component';

@Component({
  selector: 'shared-operation-logs-dialog',
  templateUrl: './operation-logs-dialog.component.html',
  imports: [Bind, Button, PermissionsDirective, TranslocoPipe],
})
export class OperationLogsDialogComponent {
  private dialogService: DialogService = inject(DialogService);
  private transloco: TranslocoService = inject(TranslocoService);

  /** Resource type */
  readonly resourceType = input<string>();

  /** Resource pid */
  readonly resourcePid = input<string>();

  readonly sortCriteria = input<string>('mostrecent');

  readonly sortOptions = input<sortOptionType[]>([
    { value: 'mostrecent', label: _('Date (newest)'), icon: 'fa fa-sort-amount-desc' },
    { value: 'created', label: _('Date (oldest)'), icon: 'fa fa-sort-amount-asc' },
  ]);

  /** return all permissions */
  permissions: IPermissions = PERMISSIONS;

  /** Open operation logs dialog */
  openDialog(): void {
    this.dialogService.open(OperationLogsComponent, {
      header: this.transloco.translate('Operation history'),
      modal: true,
      closable: true,
      width: '60vw',
      contentStyle: { 'min-height': '10rem' },
      position: 'top',
      data: {
        resourceType: this.resourceType(),
        resourcePid: this.resourcePid(),
        sortCriteria: this.sortCriteria(),
        sortOptions: this.sortOptions(),
      },
    });
  }
}
