// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { formatDate } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_LOADER } from '@jsverse/transloco';
import { ConfigOption, FORMLY_CONFIG } from '@ngx-formly/core';
import { CoreConfigService, CoreLocaleService, provideCoreTranslateTesting } from '@rero/ng-core';
import { AppTranslateLoader } from '@rero/shared';
import { of } from 'rxjs';

import { AppConfigService } from './app-config-service.service';
import { AppInitializerService } from './app-initializer.service';
import { appConfig } from './app.config';

describe('appConfig', () => {
  it('should register the Formly types of the request form', () => {
    // The root-provided services of ng-core resolve TranslocoService from the root injector.
    TestBed.configureTestingModule({ providers: [provideCoreTranslateTesting()] });
    const injector = createEnvironmentInjector(appConfig.providers, TestBed.inject(EnvironmentInjector));
    // A FORMLY_CONFIG entry is a config or an array of configs.
    const configs = (injector.get(FORMLY_CONFIG, []) as (ConfigOption | ConfigOption[])[]).flat();
    const types = configs.flatMap((config) => (config.types ?? []).map((type) => type.name));

    expect(types).toContain('select');
    expect(types).toContain('textarea');
    injector.destroy();
  });

  describe('in the root injector', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          ...appConfig.providers,
          provideHttpClientTesting(),
          { provide: AppInitializerService, useValue: { load: vi.fn().mockReturnValue(of(null)) } },
        ],
      });
    });

    it('should load the translations with the application loader', () => {
      expect(TestBed.inject(TRANSLOCO_LOADER)).toBeInstanceOf(AppTranslateLoader);
    });

    it('should share the AppConfigService instance as CoreConfigService', () => {
      expect(TestBed.inject(CoreConfigService)).toBe(TestBed.inject(AppConfigService));
    });

    it('should register the locale data of the application languages', () => {
      TestBed.inject(CoreLocaleService).apply('fr');
      expect(formatDate('2026-11-16T22:58:59.963520+00:00', 'shortDate', 'fr', 'UTC')).toBe('16/11/2026');
    });
  });
});
