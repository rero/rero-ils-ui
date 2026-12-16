// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideCoreTranslateTesting } from '@rero/ng-core';

import { ArrayTranslatePipe } from './array-translate.pipe';

describe('ArrayTranslatePipe', () => {
  let pipe: ArrayTranslatePipe;

  const translateServiceSpy = { translate: vi.fn().mockReturnValue('foobar') };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideCoreTranslateTesting(),
        ArrayTranslatePipe,
        { provide: TranslocoService, useValue: translateServiceSpy },
      ],
    });
    pipe = TestBed.inject(ArrayTranslatePipe);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should translate the strings in the array', () => {
    expect(pipe.transform(['foo', 'bar'])).toEqual(['foobar', 'foobar']);
  });
});
