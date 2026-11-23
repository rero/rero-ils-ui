// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { CountryCodeTranslatePipe } from '@app/admin/pipe/country-code-translate.pipe';
import { TranslateService } from '@ngx-translate/core';
import { MessageService } from '@openng/optimus-ui/api';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { ApiService, RecordService, RecordUiService } from '@rero/ng-core';
import { AppStore } from '@rero/shared';

import { LibraryFormService } from './library-form.service';
import { LibraryComponent } from './library.component';
import { LibraryStore } from './library.store';

describe('LibraryComponent', () => {
  const location = { back: vi.fn() };
  const recordUiService = { leavePage: vi.fn() };

  afterEach(() => vi.resetAllMocks());

  /** Cancel the editor of a library (without pid: a new one), opened from a page of the app or from a link. */
  function cancel(pid: string | undefined, openedFrom: 'app' | 'link'): void {
    const unused = [
      ActivatedRoute,
      ApiService,
      AppStore,
      CountryCodeTranslatePipe,
      DialogService,
      LibraryFormService,
      MessageService,
      RecordService,
      TranslateService,
    ];
    const router = {
      lastSuccessfulNavigation: () => ({ previousNavigation: openedFrom === 'app' ? {} : null }),
      createUrlTree: (commands: string[]) => commands.join('/'),
    };
    TestBed.configureTestingModule({
      providers: [
        ...unused.map((provide) => ({ provide, useValue: {} })),
        { provide: LibraryStore, useValue: { library: () => ({ pid }) } },
        { provide: Location, useValue: location },
        { provide: RecordUiService, useValue: recordUiService },
        { provide: Router, useValue: router },
      ],
    });
    TestBed.runInInjectionContext(() => new LibraryComponent()).onCancel();
  }

  it('should go back to the previous page on cancel', () => {
    cancel('1', 'app');
    expect(location.back).toHaveBeenCalledOnce();
    expect(recordUiService.leavePage).not.toHaveBeenCalled();
  });

  it('should show the library on cancel when the editor was opened from a link', () => {
    cancel('1', 'link');
    expect(recordUiService.leavePage).toHaveBeenCalledWith('/records/libraries/detail/1');
  });

  it('should show the list on cancel when the creation was opened from a link', () => {
    cancel(undefined, 'link');
    expect(recordUiService.leavePage).toHaveBeenCalledWith('/records/libraries');
  });
});
