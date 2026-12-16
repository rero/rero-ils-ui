// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideCoreTranslateTesting } from '@rero/ng-core';

import { ThumbnailComponent } from './thumbnail.component';

describe('ThumbnailComponent', () => {
  let component: ThumbnailComponent;
  let fixture: ComponentFixture<ThumbnailComponent>;

  const coverUrl = 'https://example.com/cover.jpg';
  const placeholderUrl = '/static/images/icon_docmaintype_book.svg';
  const record = (url = coverUrl) => ({
    metadata: {
      type: [{ main_type: 'docmaintype_book' }],
      electronicLocator: [{ content: 'coverImage', type: 'relatedResource', url }],
    },
  });

  const img = (): HTMLImageElement => fixture.nativeElement.querySelector('img');

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ThumbnailComponent],
      providers: [provideHttpClient(), provideCoreTranslateTesting()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ThumbnailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the placeholder when there is no cover', () => {
    fixture.componentRef.setInput('record', { metadata: { type: [{ main_type: 'docmaintype_book' }] } });
    fixture.detectChanges();
    expect(img().getAttribute('src')).toBe(placeholderUrl);
  });

  it('should fall back to the placeholder when the cover cannot be loaded', () => {
    fixture.componentRef.setInput('record', record());
    fixture.detectChanges();
    expect(img().getAttribute('src')).toBe(coverUrl);

    img().dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(img().getAttribute('src')).toBe(placeholderUrl);
  });

  it('should try the cover again when the record changes', () => {
    fixture.componentRef.setInput('record', record());
    fixture.detectChanges();
    img().dispatchEvent(new Event('error'));
    fixture.detectChanges();

    const otherUrl = 'https://example.com/other.jpg';
    fixture.componentRef.setInput('record', record(otherUrl));
    fixture.detectChanges();
    expect(img().getAttribute('src')).toBe(otherUrl);
  });
});
