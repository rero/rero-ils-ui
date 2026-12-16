// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideOptimus } from '@openng/optimus-ui/config';
import {
  CoreConfigService,
  optimusUIConfig,
  provideCore,
  TranslateLanguageService,
  TruncateTextPipe,
  withTranslations,
} from '@rero/ng-core';
import {
  APP_LANGUAGES,
  APP_LOCALES,
  AppStore,
  AppTranslateLanguageService,
  AppTranslateLoader,
  MainTitlePipe,
} from '@rero/shared';

import { AppConfigService } from './app-config.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    { provide: CoreConfigService, useExisting: AppConfigService },
    provideZonelessChangeDetection(),
    provideHttpClient(),
    provideCore(withTranslations({ availableLangs: APP_LANGUAGES, loader: AppTranslateLoader, locales: APP_LOCALES })),
    provideOptimus(optimusUIConfig),
    { provide: TranslateLanguageService, useExisting: AppTranslateLanguageService },
    provideAppInitializer(() => {
      return inject(AppStore).load();
    }),
    MainTitlePipe,
    TruncateTextPipe,
  ],
};
