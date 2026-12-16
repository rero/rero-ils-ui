// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { TestBed } from '@angular/core/testing';
import { MenuItem } from '@openng/optimus-ui/api';
import { provideCoreTranslateTesting } from '@rero/ng-core';
import { AppStore } from '@rero/shared';

import { MenuTranslateService } from './menu-translate.service';

describe('MenuTranslateService', () => {
  let service: MenuTranslateService;

  const appStoreSpy = {
    currentLibraryPid: () => '1',
    currentOrganisationPid: () => '2',
    user: () => ({ symbolName: 'AM' }),
    currentBudgetPid: () => '1',
  } as any;

  const translations = {
    user: 'utilisateur',
  };

  const menuItems: MenuItem[] = [
    {
      label: '$symbolName',
      translateLabel: '$symbolName',
      items: [
        {
          label: 'user',
          translateLabel: 'user',
        },
        {
          label: 'my library',
          translateLabel: 'my library',
          routerLink: ['/', 'my-library', '$currentLibrary'],
        },
        {
          label: 'query params',
          translateLabel: 'query params',
          queryParams: {
            id: 1,
            organisation: '$currentOrganisation',
          },
        },
      ],
    },
  ];

  const menuItemsResult: MenuItem[] = [
    {
      label: 'AM',
      translateLabel: '$symbolName',
      items: [
        {
          label: 'utilisateur',
          translateLabel: 'user',
        },
        {
          label: 'my library',
          translateLabel: 'my library',
          routerLink: ['/', 'my-library', '1'],
        },
        {
          label: 'query params',
          translateLabel: 'query params',
          queryParams: {
            id: 1,
            organisation: '2',
          },
        },
      ],
    },
  ];

  const menuItemDateRange: MenuItem[] = [
    {
      label: 'date range',
      translateLabel: 'date range',
      queryParams: {
        range: '$currentDayRange',
      },
    },
  ];

  const menuLabelError: MenuItem[] = [
    {
      label: '$fooBar',
      translateLabel: '$fooBar',
    },
  ];

  const menuRouterLinkError: MenuItem[] = [
    {
      label: 'label',
      translateLabel: 'label',
      routerLink: ['/', '$fooBar'],
    },
  ];

  const menuQueryParamsError: MenuItem[] = [
    {
      label: 'label',
      translateLabel: 'label',
      queryParams: {
        id: '$fooBar',
      },
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideCoreTranslateTesting({ fr: translations }, 'fr'),
        { provide: AppStore, useValue: appStoreSpy },
      ],
    });
    service = TestBed.inject(MenuTranslateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the menu lines with the changes', () => {
    expect(service.process(menuItems)).toEqual(menuItemsResult);
  });

  it('should return the date range', () => {
    const { range } = service.process(menuItemDateRange)[0].queryParams;
    expect(range.includes('--')).toBe(true);
    const [timeA, timeB] = range.split('--');
    expect(/^\d+$/.test(timeA)).toBe(true);
    expect(/^\d+$/.test(timeB)).toBe(true);
  });

  it('should have an error if the variable does not exist for the label', () => {
    expect(function () {
      service.process(menuLabelError);
    }).toThrow(new EvalError('Label exception: This variable "$fooBar" is not available.'));
  });

  it('should have an error if the variable does not exist for the routerlink', () => {
    expect(function () {
      service.process(menuRouterLinkError);
    }).toThrow(new EvalError('RouterLink exception: This variable "$fooBar" is not available.'));
  });

  it('should have an error if the variable does not exist for the queryParams', () => {
    expect(function () {
      service.process(menuQueryParamsError);
    }).toThrow(new EvalError('Query Param exception: This variable "$fooBar" is not available.'));
  });
});
