// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { ExceptionDates, Library } from '@app/admin/classes/library';
import { TranslocoPipe } from '@jsverse/transloco';
import { DateTranslatePipe } from '@rero/ng-core';

@Component({
  selector: 'admin-exception-date',
  templateUrl: './exception-date.component.html',
  imports: [NgClass, TranslocoPipe, DateTranslatePipe],
})
export class ExceptionDateComponent {
  exception = input.required<ExceptionDates>();

  isOver(exception: ExceptionDates): boolean {
    return Library.isExceptionDateOver(exception);
  }
}
