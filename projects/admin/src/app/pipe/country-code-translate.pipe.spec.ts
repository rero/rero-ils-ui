// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { TestBed } from '@angular/core/testing';
import { provideCoreTranslateTesting } from '@rero/ng-core';

import { CountryCodeTranslatePipe } from './country-code-translate.pipe';

describe('CountryCodeTranslatePipe', () => {
  let pipe: CountryCodeTranslatePipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideCoreTranslateTesting({ fr: { country_ch: 'Suisse' } }, 'fr'), CountryCodeTranslatePipe],
    });

    pipe = TestBed.inject(CountryCodeTranslatePipe);
  });

  it('should be created', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return the name of the country according to the language', () => {
    expect(pipe.transform('ch')).toEqual('Suisse');
  });
});
