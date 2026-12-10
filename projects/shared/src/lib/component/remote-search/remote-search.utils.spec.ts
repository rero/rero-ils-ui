// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { toSearchQuery } from './remote-search.utils';

describe('toSearchQuery', () => {
  it('should keep a typed text as is', () => {
    expect(toSearchQuery('title:orcs AND gobelins')).toBe('title:orcs AND gobelins');
  });

  it('should search a selected suggestion as a phrase', () => {
    const suggestion = { label: '<b>Orcs</b> & Gobelins', originalLabel: 'Orcs & "Gobelins"' };
    expect(toSearchQuery(suggestion)).toBe('"Orcs & \\"Gobelins\\""');
  });

  it('should fall back on the value without original label', () => {
    expect(toSearchQuery({ label: '<b>Orcs</b> & Gobelins', value: 'Orcs & Gobelins' })).toBe('"Orcs & Gobelins"');
  });

  it('should fall back on the label without its HTML tags', () => {
    expect(toSearchQuery({ label: '<b>Orcs</b> & Gobelins' })).toBe('"Orcs & Gobelins"');
  });
});
