// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AcqOrderApiService } from '@app/admin/acquisition/api/acq-order-api.service';
import { IAcqOrder } from '@app/admin/acquisition/classes/order';
import { Notification } from '@app/admin/classes/notification';
import {
  PreviewEmailComponent,
  RecipientType,
} from '@app/admin/shared/preview-email/component/preview-email/preview-email.component';
import { IPreview, ITypeEmail } from '@app/admin/shared/preview-email/IPreviewInterface';
import { Tools } from '@app/admin/shared/preview-email/utils/tools';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MessageService } from '@openng/optimus-ui/api';
import { DynamicDialogConfig, DynamicDialogRef } from '@openng/optimus-ui/dynamicdialog';
import { CONFIG } from '@rero/ng-core';
import { switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'admin-order-email-form',
  templateUrl: './order-email-form.component.html',
  imports: [TranslocoPipe, PreviewEmailComponent],
})
export class OrderEmailFormComponent {
  private messageService = inject(MessageService);
  private dynamicDialogConfig = inject(DynamicDialogConfig);
  private dynamicDialogRef = inject(DynamicDialogRef);
  private acqOrderApiService = inject(AcqOrderApiService);
  private transloco = inject(TranslocoService);

  readonly order: IAcqOrder = this.dynamicDialogConfig.data.order;

  readonly emailTypes: RecipientType[] = ['to', 'cc', 'bcc', 'reply_to'];
  readonly mandatoryEmailTypes: RecipientType[] = ['to', 'reply_to'];

  readonly response = toSignal<IPreview | undefined>(this.acqOrderApiService.getOrderPreview(this.order.pid!));

  readonly suggestions = computed(() => {
    const preview = this.response();
    return preview ? Tools.processRecipientSuggestions(preview.recipient_suggestions) : { emails: [], recipients: [] };
  });

  confirmOrder(recipients: ITypeEmail[]): void {
    this.acqOrderApiService
      .sendOrder(this.order.pid!, recipients)
      .pipe(
        tap((notification: Notification) => this.showOrderMessage(notification)),
        switchMap(() => this.acqOrderApiService.getOrder(this.order.pid!, 1)),
      )
      .subscribe({
        next: (order: IAcqOrder) => this.closeDialog(order),
        error: (err: HttpErrorResponse) =>
          this.messageService.add({
            severity: 'error',
            summary: this.transloco.translate('Error when placing an order !'),
            detail: err.error.message,
            sticky: true,
            closable: true,
          }),
      });
  }

  closeDialog(data?: IAcqOrder): void {
    this.dynamicDialogRef.close(data);
  }

  private showOrderMessage(notification: Notification): void {
    this.messageService.add(
      notification.notification_sent
        ? {
            severity: 'success',
            summary: this.transloco.translate('Order sent'),
            detail: this.transloco.translate('order has been sent'),
            life: CONFIG.MESSAGE_LIFE,
          }
        : {
            severity: 'warn',
            summary: this.transloco.translate('Order delayed'),
            detail: this.transloco.translate('order not yet send'),
            life: CONFIG.MESSAGE_LIFE,
          },
    );
  }
}
