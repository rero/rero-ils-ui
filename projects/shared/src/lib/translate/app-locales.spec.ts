// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import localeDe from '@angular/common/locales/de';
import localeFr from '@angular/common/locales/fr';
import localeIt from '@angular/common/locales/it';
import { de } from '@openng/optimus-ui-locale/js/de.js';
import { fr } from '@openng/optimus-ui-locale/js/fr.js';
import { it as itLocale } from '@openng/optimus-ui-locale/js/it.js';

import { APP_LANGUAGES, APP_LOCALES } from './app-locales';

describe('APP_LOCALES', () => {
  it('should have locale data for each language but the bundled en', () => {
    expect(APP_LANGUAGES.filter((lang) => lang !== 'en' && !(lang in APP_LOCALES))).toEqual(['es', 'nl']);
  });

  it('should declare the locale data of de, fr and it', () => {
    expect(APP_LOCALES).toEqual({
      de: { angular: localeDe, optimusUI: de },
      fr: { angular: localeFr, optimusUI: fr },
      it: { angular: localeIt, optimusUI: itLocale },
    });
  });
});
