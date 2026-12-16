// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideLoadingBar } from '@ngx-loading-bar/core';
import { provideLoadingBarInterceptor } from '@ngx-loading-bar/http-client';
import { provideOptimus } from '@openng/optimus-ui/config';
import {
  CoreConfigService,
  optimusUIConfig,
  provideCore,
  TranslateLanguageService,
  withTranslations,
} from '@rero/ng-core';
import { provideCoreFormly } from '@rero/ng-core/editor';
import { APP_LANGUAGES, APP_LOCALES, AppTranslateLanguageService, AppTranslateLoader } from '@rero/shared';

import { AppConfigService } from './app-config-service.service';
import { AppInitializerService } from './app-initializer.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter([]),
    provideHttpClient(withInterceptorsFromDi()),
    provideOptimus(optimusUIConfig),
    provideLoadingBar({}),
    provideLoadingBarInterceptor(),
    provideAppInitializer(() => {
      const appInitializerService = inject(AppInitializerService);
      return appInitializerService.load();
    }),
    provideCore(withTranslations({ availableLangs: APP_LANGUAGES, loader: AppTranslateLoader, locales: APP_LOCALES })),
    // The request form of the document detail view uses the Formly types of ng-core.
    provideCoreFormly(),
    { provide: CoreConfigService, useExisting: AppConfigService },
    { provide: TranslateLanguageService, useExisting: AppTranslateLanguageService },
  ],
};
