// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { APP_BASE_HREF, PlatformLocation } from '@angular/common';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { patronProfileRoutes } from '@app/public-search/routes/patron-profile-routes';
import { TranslocoService } from '@jsverse/transloco';
import { provideLoadingBarInterceptor } from '@ngx-loading-bar/http-client';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { provideOptimus } from '@openng/optimus-ui/config';
import {
  CoreConfigService,
  optimusUIConfig,
  provideCore,
  TranslateLanguageService,
  withTranslations,
} from '@rero/ng-core';
import { APP_LANGUAGES, APP_LOCALES, AppTranslateLanguageService, AppTranslateLoader } from '@rero/shared';

import { AppConfigService } from './app-config-service.service';
import { AppInitializerService } from './app-initializer.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(patronProfileRoutes),
    provideHttpClient(withInterceptorsFromDi()),
    provideCore(withTranslations({ availableLangs: APP_LANGUAGES, loader: AppTranslateLoader, locales: APP_LOCALES })),
    provideOptimus(optimusUIConfig),
    { provide: TranslateLanguageService, useExisting: AppTranslateLanguageService },
    provideLoadingBarInterceptor(),
    provideAppInitializer(() => {
      const appInitializerService = inject(AppInitializerService);
      return appInitializerService.load();
    }),
    {
      provide: APP_BASE_HREF,
      useFactory: (s: PlatformLocation) => s.getBaseHrefFromDOM(),
      deps: [PlatformLocation],
    },
    {
      provide: LOCALE_ID,
      useFactory: (transloco: TranslocoService) => transloco.getActiveLang(),
      deps: [TranslocoService],
    },
    { provide: CoreConfigService, useExisting: AppConfigService },
    ConfirmationService,
    MessageService,
  ],
};
