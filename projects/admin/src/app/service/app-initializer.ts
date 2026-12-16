// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { inject } from '@angular/core';
import { getBrowserLang, TranslocoService } from '@jsverse/transloco';
import { AppStore, AppTranslateLanguageService, User } from '@rero/shared';
import { from, Observable } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

import { LibrarySwitchStorageService } from '../menu/service/library-switch-storage.service';
import { RemoteAutocompleteFactoryService } from '../record/editor/formly/primeng/remote-autocomplete/remote-autocomplete-factory.service';
import { AppConfigService } from './app-config.service';

export function initializeApp(): Observable<any> {
  const appStore = inject(AppStore);
  const appConfigService = inject(AppConfigService);
  const transloco = inject(TranslocoService);
  const translateLanguageService = inject(AppTranslateLanguageService);
  const remoteAutocompleteFactoryService = inject(RemoteAutocompleteFactoryService);
  const librarySwitchStorageService = inject(LibrarySwitchStorageService);

  return appStore.load().pipe(
    tap((user: User | null) => {
      remoteAutocompleteFactoryService.init();
      if (user?.hasAdminUiAccess) {
        const libraries = user.patronLibrarian?.libraries ?? [];
        const library = libraries[0];
        if (librarySwitchStorageService.has()) {
          const currentLibraryCache = librarySwitchStorageService.get()?.currentLibrary;
          const cachedLibraryExists = libraries.some((lib: { pid: string }) => lib.pid === currentLibraryCache);
          if (cachedLibraryExists) {
            appStore.setCurrentLibrary(currentLibraryCache);
          } else {
            librarySwitchStorageService.remove();
            appStore.setCurrentLibrary(library.pid);
          }
        } else {
          appStore.setCurrentLibrary(library.pid);
        }
        const organisationPid = user.patronLibrarian?.organisation?.pid;
        const budgetPid = user.patronLibrarian?.organisation?.budget?.pid;
        if (organisationPid) {
          appStore.setCurrentOrganisation(organisationPid);
        }
        if (budgetPid) {
          appStore.setCurrentBudget(budgetPid);
        }
      }
    }),
    switchMap(() => {
      let language = appStore.settings()?.language;
      if (language == null) {
        const browserLang = getBrowserLang();
        language =
          browserLang && appStore.availableLanguageCodes().includes(browserLang)
            ? browserLang
            : appConfigService.defaultLanguage;
      }
      return from(translateLanguageService.loadLanguageNow(language)).pipe(
        switchMap(() => transloco.load(language)),
        tap(() => transloco.setActiveLang(language)),
      );
    }),
  );
}
