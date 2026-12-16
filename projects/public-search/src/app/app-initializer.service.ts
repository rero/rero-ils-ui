// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { inject, Injectable } from '@angular/core';
import { getBrowserLang, Translation, TranslocoService } from '@jsverse/transloco';
import { AppStore, AppTranslateLanguageService } from '@rero/shared';
import { from, Observable } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

import { AppConfigService } from './app-config.service';

@Injectable({
  providedIn: 'root',
})
export class AppInitializerService {
  private appStore = inject(AppStore);
  private transloco = inject(TranslocoService);
  private translateLanguageService = inject(AppTranslateLanguageService);
  private appConfigService = inject(AppConfigService);

  load(): Observable<Translation> {
    return this.appStore.load().pipe(switchMap(() => this.initTranslateService()));
  }

  private initTranslateService(): Observable<Translation> {
    let language = this.appStore.settings()?.language;
    if (language == null) {
      language = this.appConfigService.defaultLanguage;
      const browserLang = getBrowserLang();
      if (browserLang) {
        language = this.appStore.availableLanguageCodes().includes(browserLang)
          ? browserLang
          : this.appConfigService.defaultLanguage;
      }
    }
    return from(this.translateLanguageService.loadLanguageNow(language)).pipe(
      switchMap(() => this.transloco.load(language)),
      tap(() => this.transloco.setActiveLang(language)),
    );
  }
}
