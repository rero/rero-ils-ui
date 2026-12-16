// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-FileCopyrightText: UCLouvain
// SPDX-License-Identifier: AGPL-3.0-or-later
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideCoreTranslateTesting } from '@rero/ng-core';

import { EntityLabelPipe } from './entity-label.pipe';

describe('EntityLabelPipe', () => {
  let entityLabelPipe: EntityLabelPipe;
  let transloco: TranslocoService;

  const entities = [
    {
      authorized_access_point_de: 'Schweizerischer Fischereiverein',
      authorized_access_point_en: 'Swiss Fishing Federation',
      authorized_access_point_fr: 'Fédération suisse de pêche',
      authorized_access_point_it: 'Federazione svizzera della pesca',
    },
    {
      authorized_access_point: 'Undefined person',
      authorized_access_point_de: 'German name person',
      authorized_access_point_en: 'English name person',
      authorized_access_point_fr: 'French name person',
      authorized_access_point_it: 'Italian name person',
    },
    {
      authorized_access_point: 'Local entity',
    },
    {
      dummy_access_point_key: 'No data',
      subdivisions: [
        { entity: { authorized_access_point: 'part1', type: 'bf:Topic', genreForm: true } },
        { entity: { authorized_access_point: 'part2', type: 'bf:Place' } },
      ],
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideCoreTranslateTesting(), EntityLabelPipe, TranslocoService],
    });
    entityLabelPipe = TestBed.inject(EntityLabelPipe);
    transloco = TestBed.inject(TranslocoService);
  });

  it('create an instance', () => {
    expect(entityLabelPipe).toBeTruthy();
  });

  it('Test normal transformation behavior', () => {
    transloco.setActiveLang('fr');
    expect(entityLabelPipe.transform(entities[0])).toEqual('Fédération suisse de pêche');
    expect(entityLabelPipe.transform(entities[1])).toEqual('French name person');

    transloco.setActiveLang('en');
    expect(entityLabelPipe.transform(entities[0])).toEqual('Swiss Fishing Federation');
    expect(entityLabelPipe.transform(entities[1])).toEqual('English name person');
  });

  it('Test transformation behavior when translations are undefined', () => {
    transloco.setActiveLang('it');
    expect(entityLabelPipe.transform(entities[0])).toEqual('Federazione svizzera della pesca');
    expect(entityLabelPipe.transform(entities[1])).toEqual('Italian name person');
    expect(entityLabelPipe.transform(entities[2])).toEqual('Local entity');
    expect(entityLabelPipe.transform(entities[3])).toEqual('part1 - part2');
  });

  it('Test transformation behavior when language in unknown', () => {
    transloco.setActiveLang('ru');
    expect(entityLabelPipe.transform(entities[0])).toEqual('Swiss Fishing Federation');
    expect(entityLabelPipe.transform(entities[1])).toEqual('English name person');
    expect(entityLabelPipe.transform(entities[2])).toEqual('Local entity');
    expect(entityLabelPipe.transform(entities[3])).toEqual('part1 - part2');
  });
});
