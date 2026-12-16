// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideCoreTranslateTesting } from '@rero/ng-core';

import { GetTranslatedLabelPipe } from './get-translated-label.pipe';

describe('GetTranslatedLabelPipe', () => {
  const entries = [
    { language: 'fr', label: 'mon étiquette' },
    { language: 'en', label: 'my label' },
    { language: 'it', label: 'la mia etichetta' },
  ];

  const entriesDefault = [{ language: 'default', label: 'on_shelf' }];

  let getTranslatedLabelPipe: GetTranslatedLabelPipe;
  let transloco: TranslocoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideCoreTranslateTesting({ en: {}, de: {}, fr: { on_shelf: 'en rayon' } }),
        GetTranslatedLabelPipe,
      ],
    });
    getTranslatedLabelPipe = TestBed.inject(GetTranslatedLabelPipe);
    transloco = TestBed.inject(TranslocoService);
  });

  it('found french label', () => {
    vi.spyOn(transloco, 'getActiveLang').mockReturnValue('fr');
    expect(getTranslatedLabelPipe.transform(entries)).toEqual('mon étiquette');
  });
  it('found english label', () => {
    vi.spyOn(transloco, 'getActiveLang').mockReturnValue('fr');
    expect(getTranslatedLabelPipe.transform(entries, 'en')).toEqual('my label');
  });
  it('found german label', () => {
    vi.spyOn(transloco, 'getActiveLang').mockReturnValue('de');
    expect(getTranslatedLabelPipe.transform(entries)).toEqual('mon étiquette');
  });
  it('found unknown label', () => {
    vi.spyOn(transloco, 'getActiveLang').mockReturnValue('fr');
    expect(getTranslatedLabelPipe.transform(undefined)).toEqual(null);
  });

  it('found default value', () => {
    transloco.setActiveLang('fr');
    expect(getTranslatedLabelPipe.transform(entriesDefault)).toEqual('en rayon');
  });
});
