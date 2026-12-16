// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import localeDe from '@angular/common/locales/de';
import localeFr from '@angular/common/locales/fr';
import localeIt from '@angular/common/locales/it';
import { de } from '@openng/optimus-ui-locale/js/de.js';
import { fr } from '@openng/optimus-ui-locale/js/fr.js';
import { it } from '@openng/optimus-ui-locale/js/it.js';
import { Locales } from '@rero/ng-core';

/**
 * Languages of the translation catalogs. Transloco takes a language missing from its
 * available languages for a scope.
 */
export const APP_LANGUAGES = ['de', 'en', 'es', 'fr', 'it', 'nl'];

/** Angular locale data and Optimus UI translations of the languages added by rero-ils-ui. */
export const APP_LOCALES: Locales = {
  de: { angular: localeDe, optimusUI: de },
  fr: { angular: localeFr, optimusUI: fr },
  it: { angular: localeIt, optimusUI: it },
};
