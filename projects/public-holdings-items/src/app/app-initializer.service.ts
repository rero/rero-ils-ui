// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { inject, Injectable } from '@angular/core';
import { getBrowserLang, TranslocoService } from '@jsverse/transloco';
import { AppStore, AppTranslateLanguageService } from '@rero/shared';
import { from, Observable } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

import { AppConfigService } from './app-config-service.service';

@Injectable({
  providedIn: 'root',
})
export class AppInitializerService {
  private transloco = inject(TranslocoService);
  private appStore = inject<InstanceType<typeof AppStore>>(AppStore);
  private translateLanguageService = inject(AppTranslateLanguageService);
  private appConfigService = inject(AppConfigService);

  load(): Observable<any> {
    return this.appStore.load().pipe(switchMap(() => this.initTranslateService()));
  }

  private initTranslateService(): Observable<any> {
    let language = this.appStore.settings()?.language;
    if (language == null) {
      const browserLang = getBrowserLang();
      language =
        browserLang && this.appStore.availableLanguageCodes().includes(browserLang)
          ? browserLang
          : this.appConfigService.defaultLanguage;
    }
    return from(this.translateLanguageService.loadLanguageNow(language)).pipe(
      switchMap(() => this.transloco.load(language)),
      tap(() => this.transloco.setActiveLang(language)),
    );
  }
}
