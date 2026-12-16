// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { KeyValuePipe, NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { IPatronPermission } from '@app/admin/api/permission-api.service';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'admin-patron-permission',
  templateUrl: './patron-permission.component.html',
  imports: [NgClass, KeyValuePipe, TranslocoPipe],
})
export class PatronPermissionComponent {
  // COMPONENT ATTRIBUTES =====================================================
  /** User permission */
  permission = input<IPatronPermission>();
  /** Hide reasons */
  isCollapsed = true;
}
