// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormGroup } from '@angular/forms';
import { HoldingPatronRequest } from '@app/public-search/classes/holdings';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { Button } from '@openng/optimus-ui/button';
import { Message } from '@openng/optimus-ui/message';
import { _ } from '@rero/ng-core';
import { Observable, of } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { HoldingsApiService } from '../../../api/holdings-api.service';
import { ItemApiService } from '../../../api/item-api.service';
import { LocationApiService } from '../../../api/location-api.service';

@Component({
  selector: 'public-search-pickup-location',
  templateUrl: './pickup-location.component.html',
  imports: [Message, FormsModule, ReactiveFormsModule, FormlyModule, Button, TranslocoPipe],
})
export class PickupLocationComponent implements OnInit {
  private locationApiService: LocationApiService = inject(LocationApiService);
  private itemApiService: ItemApiService = inject(ItemApiService);
  private holdingsApiService: HoldingsApiService = inject(HoldingsApiService);
  private transloco: TranslocoService = inject(TranslocoService);

  /** Record: item or holding */
  record = input.required<any>();

  /** Record type */
  recordType = input.required<string>();

  /** Item count */
  itemCount = input(0);

  /** Close request dialog event */
  closeEvent = output<boolean>();

  /** Form */
  form = new UntypedFormGroup({});
  readonly fields = signal<FormlyFieldConfig[]>([]);
  model: any = {};

  /** Show form */
  showForm = true;

  /** Request in progress */
  requestInProgress = false;

  /** Record requested */
  requested = false;

  /** Record API request */
  apiRequest?: Observable<HoldingPatronRequest>;

  /** User message */
  readonly requestMessage = signal<{ success: boolean; message: string } | null>(null);

  /** OnInit hook */
  ngOnInit(): void {
    this.locationApiService
      .getPickupLocationsByRecordId(this.recordType(), this.record()?.metadata?.pid)
      .subscribe((pickups: any) => {
        const options: { label: string; value: string }[] = [];
        pickups.forEach((pickup: any) => {
          options.push({ label: pickup.name, value: pickup.pid });
        });
        const newFields: FormlyFieldConfig[] = [];
        // Text area Year/Volume/Number/Pages
        if (this.recordType() === 'holding') {
          newFields.push({
            key: 'description',
            type: 'textarea',
            props: {
              label: this.transloco.translate('Collection or item year, volume, number, pages'),
              placeholder: this.transloco.translate('Year / Volume / Number / Pages'),
              maxLength: 100,
              required: true,
            },
          });
        }
        // Menu to select pickup location
        newFields.push({
          key: `pickup`,
          type: 'select',
          props: {
            label: this.transloco.translate('Pickup location'),
            filter: true,
            appendTo: 'body',
            required: true,
            // The select type of ng-core expects the options as an observable.
            options: of(options),
          },
        });
        this.fields.set(newFields);
      });
  }

  /** Close request dialog */
  closeDialog(): void {
    this.closeEvent.emit(true);
  }

  /** Submit form */
  submit() {
    this.requestInProgress = true;
    if (this.recordType() === 'holding') {
      this.apiRequest = this.holdingsApiService.request({
        holding_pid: this.record()?.metadata?.pid,
        pickup_location_pid: this.model.pickup,
        description: this.model.description,
      });
    } else if (this.recordType() === 'item') {
      this.apiRequest = this.itemApiService.request({
        item_pid: this.record()?.metadata?.pid,
        pickup_location_pid: this.model.pickup,
      });
    }

    if (this.apiRequest) {
      this.apiRequest
        .pipe(
          finalize(() => {
            this.showForm = false;
            this.requestInProgress = false;
            this.requested = true;
          }),
        )
        .subscribe({
          next: () => {
            this.requestMessage.set({
              success: true,
              message: this.transloco.translate('Your request has been placed.'),
            });
          },
          error: (err: HttpErrorResponse) => {
            const message = err.error?.message ? err.error.message : _('Error on this request.');
            this.requestMessage.set({
              success: false,
              message: this.transloco.translate(message),
            });
          },
        });
    }
  }
}
