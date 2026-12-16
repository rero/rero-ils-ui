// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { I18nPluralPipe, NgLocaleLocalization } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';

import { RecordPermissions } from '../classes/permissions';

@Injectable({
  providedIn: 'root',
})
export class RecordPermissionService {
  private httpClient: HttpClient = inject(HttpClient);
  private transloco: TranslocoService = inject(TranslocoService);

  /** http client options */
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
    }),
  };

  /**
   * Get Permission by resource with pid
   * @param resource - string : the resource type
   * @param pid - string : the resource pid (optional)
   * @return Return an observable of RecordPermissions
   */
  getPermission(resource: string, pid?: string): Observable<RecordPermissions> {
    const url = pid == null ? `/api/permissions/${resource}` : `/api/permissions/${resource}/${pid}`;
    return this.httpClient.get<RecordPermissions>(url, this.httpOptions);
  }

  /**
   * Get roles that the current user can manage
   * @return an observable on allowed roles management
   */
  getRolesManagementPermissions(): Observable<any> {
    return this.httpClient.get('api/patrons/roles_management_permissions', this.httpOptions);
  }

  /**
   * Generate tooltip messages for record not editable, deletable, etc.
   * @param reasons - Object with reasons to insert into the tooltip
   * @param type - The type of message to display ('delete', 'request', etc.)
   * @return string - The message to display
   */
  generateTooltipMessage(reasons: any, type: string): string {
    const translatePlural = new I18nPluralPipe(new NgLocaleLocalization(this.transloco.getActiveLang()));
    const messages = [];

    if (reasons) {
      // Links
      if ('links' in reasons) {
        const pluralDict = this.pluralLinksMessages();
        Object.keys(reasons.links).forEach((link) => {
          const message =
            link in pluralDict
              ? translatePlural.transform(reasons.links[link], pluralDict[link], this.transloco.getActiveLang())
              : `${reasons.links[link]} ${link}`;
          messages.push('- ' + message);
        });
      }
      // Others
      if ('others' in reasons) {
        const pluralDict = this.othersMessages();
        Object.keys(reasons.others).forEach((other) => {
          const message = other in pluralDict ? pluralDict[other] : other;
          messages.push('- ' + message);
        });
      }
    }

    if (messages.length > 0) {
      switch (type) {
        case 'delete':
          messages.unshift(
            messages.length === 1
              ? this.transloco.translate('You cannot delete the record for the following reason:')
              : this.transloco.translate('You cannot delete the record for the following reasons:'),
          );
          break;
        case 'request':
          messages.unshift(
            messages.length === 1
              ? this.transloco.translate('You cannot request the record for the following reason:')
              : this.transloco.translate('You cannot request the record for the following reasons:'),
          );
          break;
        default:
          messages.unshift(
            messages.length === 1
              ? this.transloco.translate('You cannot operate the record for the following reason:')
              : this.transloco.translate('You cannot operate the record for the following reasons:'),
          );
      }
    }
    return messages.join('<br>');
  }

  /**
   * Membership
   * @param currentLibraryPid - string
   * @param libraryPid - string
   * @param permission - any
   * @param membership - Check record ownership
   * @returns permissions of current record
   */
  membership(currentLibraryPid: string | null, libraryPid: string, permission: any, membership = true): any {
    if (membership && currentLibraryPid !== libraryPid) {
      const membershipExcludePermission = {
        update: { can: false },
        delete: { can: false, reasons: { others: { record_not_in_current_library: '' } } },
      };
      permission = { ...permission, ...membershipExcludePermission };
    }
    return permission;
  }

  /**
   * Plural links messages
   * @return array
   */
  private pluralLinksMessages() {
    return {
      acq_order_lines: {
        '=1': this.transloco.translate('1 acquisition order line attached.'),
        other: this.transloco.translate('# acquisition order lines attached.'),
      },
      acq_orders: {
        '=1': this.transloco.translate('1 acquisition order attached.'),
        other: this.transloco.translate('# acquisition orders attached.'),
      },
      acq_receipt_lines: {
        '=1': this.transloco.translate('1 acquisition receipt line attached.'),
        other: this.transloco.translate('# acquisition receipts lines attached.'),
      },
      acq_receipts: {
        '=1': this.transloco.translate('1 acquisition receipt attached.'),
        other: this.transloco.translate('# acquisition receipts attached.'),
      },
      acq_accounts: {
        '=1': this.transloco.translate('1 acquisition account attached.'),
        other: this.transloco.translate('# acquisition accounts attached.'),
      },
      circ_policies: {
        '=1': this.transloco.translate('1 circulation policy attached.'),
        other: this.transloco.translate('# circulation policies attached.'),
      },
      collections: {
        '=1': this.transloco.translate('1 exhibition/course attached.'),
        other: this.transloco.translate('# exhibitions/courses attached.'),
      },
      documents: {
        '=1': this.transloco.translate('1 document attached.'),
        other: this.transloco.translate('# documents attached.'),
      },
      fees: {
        '=1': this.transloco.translate('1 fee attached.'),
        other: this.transloco.translate('# fees attached.'),
      },
      files: {
        '=1': this.transloco.translate('1 file repository attached.'),
        other: this.transloco.translate('# file repositories attached.'),
      },
      holdings: {
        '=1': this.transloco.translate('1 holding attached.'),
        other: this.transloco.translate('# holdings attached.'),
      },
      ill_requests: {
        '=1': this.transloco.translate('1 ILL request attached.'),
        other: this.transloco.translate('# ILL requests attached.'),
      },
      items: {
        '=1': this.transloco.translate('1 item attached.'),
        other: this.transloco.translate('# items attached.'),
      },
      items_with_loans_or_fees: {
        '=1': this.transloco.translate('1 item with active loans/fees attached.'),
        other: this.transloco.translate('# items with active loans/fees attached.'),
      },
      libraries: {
        '=1': this.transloco.translate('1 library attached.'),
        other: this.transloco.translate('# libraries attached.'),
      },
      loans: {
        '=1': this.transloco.translate('1 loan attached.'),
        other: this.transloco.translate('# loans attached.'),
      },
      locations: {
        '=1': this.transloco.translate('1 location attached.'),
        other: this.transloco.translate('# locations attached.'),
      },
      migrations: {
        '=1': this.transloco.translate('1 migration attached.'),
        other: this.transloco.translate('# migrations attached.'),
      },
      patrons: {
        '=1': this.transloco.translate('1 patron attached.'),
        other: this.transloco.translate('# patrons attached.'),
      },
      reports: {
        '=1': this.transloco.translate('1 report attached.'),
        other: this.transloco.translate('# reports attached.'),
      },
      rolled_over: {
        other: this.transloco.translate('Fiscal year closed'),
      },
      stats_cfg: {
        '=1': this.transloco.translate('1 statistics configuration attached.'),
        other: this.transloco.translate('# statistics configurations attached.'),
      },
      templates: {
        '=1': this.transloco.translate('1 template attached.'),
        other: this.transloco.translate('# templates attached.'),
      },
      transactions: {
        '=1': this.transloco.translate('1 transaction attached.'),
        other: this.transloco.translate('# transactions attached.'),
      },
    };
  }

  /**
   * Others messages
   * @return array
   */
  private othersMessages() {
    return {
      is_default: this.transloco.translate('The record is set as the default one.'),
      has_settings: this.transloco.translate('The record contains settings.'),
      harvested: this.transloco.translate('The record has been harvested.'),
      regular_issue_cannot_be_deleted: this.transloco.translate('A regular issue cannot be deleted.'),
      record_not_in_current_library: this.transloco.translate('The record does not belong to the current library.'),
      order_fully_received: this.transloco.translate('The order is fully received.'),
      order_already_sent: this.transloco.translate('Order already sent.'),
      order_has_active_status: this.transloco.translate('Order has an active status.'),
      order_not_in_reception: this.transloco.translate('Order not in reception.'),
    };
  }
}
