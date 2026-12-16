// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { I18nPluralPipe, NgClass, ViewportScroller } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AcqOrderStatus, IAcqOrder } from '@app/admin/acquisition/classes/order';
import { NotesComponent } from '@app/admin/acquisition/components/notes/notes.component';
import { OrderEmailFormComponent } from '@app/admin/acquisition/components/order/order-email-form/order-email-form.component';
import { OrderSummaryComponent } from '@app/admin/acquisition/components/order/order-summary/order-summary.component';
import { ReceiptListComponent } from '@app/admin/acquisition/components/receipt/receipt-list/receipt-list.component';
import { NoteBadgeColorPipe } from '@app/admin/acquisition/pipes/note-badge-color.pipe';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from '@openng/optimus-ui/accordion';
import { SharedModule } from '@openng/optimus-ui/api';
import { Badge } from '@openng/optimus-ui/badge';
import { Bind } from '@openng/optimus-ui/bind';
import { Button } from '@openng/optimus-ui/button';
import { DialogService, DynamicDialogRef } from '@openng/optimus-ui/dynamicdialog';
import { Message } from '@openng/optimus-ui/message';
import { Ripple } from '@openng/optimus-ui/ripple';
import { SelectModule } from '@openng/optimus-ui/select';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@openng/optimus-ui/tabs';
import { Tag } from '@openng/optimus-ui/tag';
import { TooltipModule } from '@openng/optimus-ui/tooltip';
import { CoreLocaleService, extractIdOnRef, Nl2brPipe } from '@rero/ng-core';
import { fixOverlayTouchScroll } from '@rero/ng-core/editor';
import { map } from 'rxjs/operators';

import { OrderHistoryComponent } from './order-history/order-history.component';
import { OrderLinesComponent } from './order-lines/order-lines.component';
import { OrderDetailStore } from './store/order-detail.store';

type SortOption = {
  value: string;
  label: string;
  icon: string;
};

@Component({
  selector: 'admin-acquisition-order-detail-view',
  templateUrl: './order-detail-view.component.html',
  imports: [
    NgClass,
    Bind,
    Button,
    OrderSummaryComponent,
    Tag,
    Tabs,
    TabList,
    Ripple,
    Tab,
    TabPanels,
    TabPanel,
    Accordion,
    AccordionPanel,
    AccordionHeader,
    RouterLink,
    AccordionContent,
    OrderLinesComponent,
    OrderHistoryComponent,
    NotesComponent,
    ReceiptListComponent,
    I18nPluralPipe,
    Nl2brPipe,
    TranslocoPipe,
    NoteBadgeColorPipe,
    TooltipModule,
    Message,
    Badge,
    SharedModule,
    SelectModule,
    FormsModule,
  ],
  providers: [OrderDetailStore],
})
export class OrderDetailViewComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly scroller: ViewportScroller = inject(ViewportScroller);
  private readonly transloco: TranslocoService = inject(TranslocoService);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly router: Router = inject(Router);
  private readonly dialogService: DialogService = inject(DialogService);

  protected readonly store = inject(OrderDetailStore);

  // COMPONENT ATTRIBUTES =====================================================
  readonly record = input<any>();
  readonly type = input<string>('');

  notesCollapsed = true;
  acqOrderStatus = AcqOrderStatus;
  modalRef: DynamicDialogRef | null | undefined;

  readonly tabActiveIndex = toSignal(this.route.queryParamMap.pipe(map((params) => params.get('tab') || 'order')), {
    initialValue: 'order',
  });

  private readonly currentLanguage = inject(CoreLocaleService).lang;

  readonly sortingCriteria = computed<SortOption[]>(() => {
    this.currentLanguage();
    return [
      {
        value: 'documenttitle',
        label: this.transloco.translate('Title (A-Z)'),
        icon: 'fa-solid fa-arrow-down-a-z',
      },
      {
        value: '-priority',
        label: this.transloco.translate('Priority (highest)'),
        icon: 'fa-solid fa-arrow-down-9-1',
      },
      { value: 'status', label: this.transloco.translate('Status (A-Z)'), icon: 'fa-solid fa-arrow-down-a-z' },
      {
        value: 'created',
        label: this.transloco.translate('Created (oldest)'),
        icon: 'fa-solid fa-arrow-down-1-9',
      },
      {
        value: '-created',
        label: this.transloco.translate('Created (newest)'),
        icon: 'fa-solid fa-arrow-down-9-1',
      },
      {
        value: 'updated',
        label: this.transloco.translate('Updated (oldest)'),
        icon: 'fa-solid fa-arrow-down-1-9',
      },
      {
        value: '-updated',
        label: this.transloco.translate('Updated (newest)'),
        icon: 'fa-solid fa-arrow-down-9-1',
      },
    ];
  });

  constructor() {
    effect(() => this.store.setFromRecord(this.record()));
  }

  // COMPONENT FUNCTIONS =======================================================

  onTabChange(tab: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  scrollTo(e: Event, anchorId: string): void {
    e.preventDefault();
    this.scroller.scrollToAnchor(anchorId);
  }

  onSortSelectShow(): void {
    fixOverlayTouchScroll('.p-select-overlay');
  }

  placeOrderDialog(): void {
    this.modalRef = this.dialogService.open(OrderEmailFormComponent, {
      header: this.transloco.translate('Place order'),
      modal: true,
      focusOnShow: false,
      width: '60vw',
      data: { order: this.store.order() },
    });
    this.modalRef.onClose.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((order?: IAcqOrder) => {
      if (order) {
        if (order.vendor.$ref) {
          order.vendor.pid = extractIdOnRef(order.vendor.$ref);
        }
        this.store.updateOrder(order);
      }
    });
  }
}
