// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { provideHttpClient, withInterceptors, withInterceptorsFromDi } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { provideLoadingBarInterceptor } from '@ngx-loading-bar/http-client';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { provideOptimus } from '@openng/optimus-ui/config';
import {
  CoreConfigService,
  httpPendingInterceptor,
  optimusUIConfig,
  provideCore,
  TranslateLanguageService,
  TruncateTextPipe,
  withTranslations,
} from '@rero/ng-core';
import {
  APP_LANGUAGES,
  APP_LOCALES,
  AppTranslateLanguageService,
  AppTranslateLoader,
  MainTitlePipe,
} from '@rero/shared';

import { AppConfigService } from './app-config.service';
import { AppInitializerService } from './app-initializer.service';
import { APP_ROUTES } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(APP_ROUTES),
    provideHttpClient(withInterceptors([httpPendingInterceptor]), withInterceptorsFromDi()),
    provideLoadingBarInterceptor(),
    provideCore(withTranslations({ availableLangs: APP_LANGUAGES, loader: AppTranslateLoader, locales: APP_LOCALES })),
    provideOptimus(optimusUIConfig),
    provideAppInitializer(() => {
      const appInitializerService = inject(AppInitializerService);
      return appInitializerService.load();
    }),
    { provide: CoreConfigService, useExisting: AppConfigService },
    { provide: TranslateLanguageService, useExisting: AppTranslateLanguageService },
    {
      provide: LOCALE_ID,
      useFactory: (transloco: TranslocoService) => transloco.getActiveLang(),
      deps: [TranslocoService],
    },
    MainTitlePipe,
    TruncateTextPipe,
    ConfirmationService,
    MessageService,
  ],
};
