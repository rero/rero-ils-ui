// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { RecordSearchComponent, RecordService } from '@rero/ng-core';
import { of } from 'rxjs';

import { DocumentRecordSearchComponent } from './document-record-search.component';

// eslint-disable-next-line @angular-eslint/component-selector
@Component({ selector: 'ng-core-record-search', template: '<ng-content />' })
class MockRecordSearchComponent {}

describe('DocumentRecordSearchComponent', () => {
  const recordService = { getRecords: vi.fn() };
  let harness: RouterTestingHarness;

  /** Open the search page at `searchPageUrl`, with a search returning `total` records. */
  const openSearch = async (searchPageUrl: string, total: number): Promise<DocumentRecordSearchComponent> => {
    recordService.getRecords.mockReturnValue(of({ aggregations: {}, hits: { hits: [], total } }));
    harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(searchPageUrl, DocumentRecordSearchComponent);
    await harness.fixture.whenStable();
    return component;
  };

  const globalViewLink = (): HTMLAnchorElement | null => harness.routeNativeElement.querySelector('a');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: ':viewcode/search/:type',
            data: { types: [{ key: 'documents' }, { key: 'entities' }] },
            children: [{ path: '', component: DocumentRecordSearchComponent }],
          },
        ]),
        provideTranslateService(),
        { provide: RecordService, useValue: recordService },
      ],
    }).overrideComponent(DocumentRecordSearchComponent, {
      remove: { imports: [RecordSearchComponent] },
      add: { imports: [MockRecordSearchComponent] },
    });
  });

  afterEach(() => vi.resetAllMocks());

  it('should link to the query alone in the global view when no document is found', async () => {
    await openSearch('/rbnj/search/documents?q=michel%20r%C3%A9demption&page=3&online=true&library=1', 0);
    expect(globalViewLink().textContent.trim()).toBe('Expand to all RERO ILS');
    expect(globalViewLink().getAttribute('href')).toBe('/global/search/documents?q=michel%20r%C3%A9demption');
  });

  it('should update the link when the search changes', async () => {
    const component = await openSearch('/rbnj/search/documents?q=redemption', 0);
    component.store.updateQuery('salvation');
    await harness.fixture.whenStable();
    expect(globalViewLink().getAttribute('href')).toBe('/global/search/documents?q=salvation');
  });

  it.each([
    ['documents are found', '/rbnj/search/documents?q=redemption', 1],
    ['no query is entered', '/rbnj/search/documents', 0],
    ['the search is in the global view', '/global/search/documents?q=redemption', 0],
    ['the search is not about documents', '/rbnj/search/entities?q=redemption', 0],
  ])('should not link to the global view when %s', async (_, searchPageUrl, total) => {
    await openSearch(searchPageUrl, total);
    expect(globalViewLink()).toBeNull();
  });
});
