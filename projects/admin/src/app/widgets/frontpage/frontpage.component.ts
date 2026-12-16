// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { MenuDashboardComponent } from '../../menu/menu-dashboard/menu-dashboard.component';

@Component({
  selector: 'admin-frontpage',
  templateUrl: './frontpage.component.html',
  imports: [TranslocoPipe, MenuDashboardComponent],
})
export class FrontpageComponent {}
