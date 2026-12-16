// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { _ } from '@rero/ng-core';

/**
 * Receipt Quantity Max Validator
 * @param control - AbstractControl
 * @returns object or null
 */
export function receiptQuantityMaxValidator(control: AbstractControl): ValidationErrors {
  const fields = control.value;
  if (fields.quantityMax >= fields.quantity) {
    return null;
  }
  return { receiptQuantityMax: {} };
}

/**
 * Register Formly Extension
 * @param transloco - TranslocoService
 * @returns Object
 */
export function registerFormlyExtension(transloco: TranslocoService) {
  return {
    validators: [{ name: 'receiveQuantityMax', validation: receiptQuantityMaxValidator }],
    validationMessages: [
      {
        name: 'receiptQuantityMax',
        message: (err, field: FormlyFieldConfig) =>
          transloco.selectTranslate(_('Max. quantity: {{ max }}'), { max: field.parent.formControl.value.quantityMax }),
      },
    ],
  };
}
