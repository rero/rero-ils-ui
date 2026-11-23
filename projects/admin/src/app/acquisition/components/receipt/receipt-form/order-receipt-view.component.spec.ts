// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { MessageService } from '@openng/optimus-ui/api';
import { ApiService, HttpPendingService, RecordUiService } from '@rero/ng-core';
import { of } from 'rxjs';

import { AcqReceiptApiService } from '../../../api/acq-receipt-api.service';
import { OrderReceipt } from './order-receipt';
import { OrderReceiptForm } from './order-receipt-form';
import { OrderReceiptViewComponent } from './order-receipt-view.component';

describe('OrderReceiptViewComponent', () => {
  it("should leave the form for the order's reception tab", () => {
    const leavePage = vi.fn();
    const unused = [
      AcqReceiptApiService,
      ApiService,
      HttpPendingService,
      MessageService,
      OrderReceipt,
      OrderReceiptForm,
      TranslateService,
    ];
    TestBed.configureTestingModule({
      providers: [
        ...unused.map((provide) => ({ provide, useValue: {} })),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ pid: '1' })), queryParamMap: of(convertToParamMap({})) },
        },
        { provide: RecordUiService, useValue: { leavePage } },
      ],
    });

    TestBed.runInInjectionContext(() => new OrderReceiptViewComponent()).redirectToOrder();

    expect(leavePage.mock.calls[0][0].toString()).toBe('/acquisition/records/acq_orders/detail/1?tab=reception');
  });
});
