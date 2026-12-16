// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { Bind } from '@openng/optimus-ui/bind';
import { Card } from '@openng/optimus-ui/card';
import { Ripple } from '@openng/optimus-ui/ripple';
import { TieredMenu } from '@openng/optimus-ui/tieredmenu';
import { CoreLocaleService } from '@rero/ng-core';

import { MenuTranslateService } from '../service/menu-translate.service';
import { MenuStore } from '../store/menu.store';

@Component({
  selector: 'admin-menu-dashboard',
  templateUrl: './menu-dashboard.component.html',
  imports: [Bind, Card, Ripple, RouterLink, TieredMenu],
})
export class MenuDashboardComponent {
  private transloco: TranslocoService = inject(TranslocoService);
  private menuStore = inject(MenuStore);
  private menuTranslateService: MenuTranslateService = inject(MenuTranslateService);

  private readonly currentLanguage = inject(CoreLocaleService).lang;

  readonly items = computed(() => {
    this.currentLanguage();
    return this.menuTranslateService.process(this.menuStore.applicationMenuItems());
  });
}
