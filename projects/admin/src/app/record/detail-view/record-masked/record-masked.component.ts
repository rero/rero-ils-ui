// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { KeyExistsPipe } from '@rero/shared';

@Component({
  selector: 'admin-record-masked',
  template: `
    @if (record().metadata | keyExists: '_masked') {
      <i
        class="fa-solid"
        aria-hidden="true"
        title="{{ (record().metadata._masked ? 'Masked' : 'No masked') | transloco }}"
        [ngClass]="{
          'fa-eye-slash text-error': record().metadata._masked,
          'fa-eye text-success': !record().metadata._masked,
        }"></i>
      @if (withLabel()) {
        <span class="ui:ml-1">{{ (record().metadata._masked ? 'Masked' : 'No masked') | transloco }}</span>
      }
    } @else {
      <i class="fa-solid fa-eye text-success" title="No masked" aria-hidden="true"></i>
      @if (withLabel()) {
        <span class="ui:ml-1">{{ 'No masked' | transloco }}</span>
      }
    }
  `,
  imports: [NgClass, TranslocoPipe, KeyExistsPipe],
})
export class RecordMaskedComponent {
  /** Record */
  record = input<any>();

  /** Label for bullet context */
  withLabel = input(false);
}
