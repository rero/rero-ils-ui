// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later
import { toLucenePhrase, type AutoCompleteData } from '@rero/ng-core';

/**
 * Build the query of the search run from the search bar.
 *
 * A selected suggestion is searched as a phrase, so that a title or a name
 * holding Lucene operators still matches. A typed text is kept as is, as it
 * may hold Lucene operators on purpose.
 *
 * @param query - typed text, or selected suggestion
 * @returns the query
 */
export function toSearchQuery(query: string | AutoCompleteData): string {
  if (typeof query === 'string') {
    return query;
  }
  // The label holds the highlighted HTML of the suggestion: strip its tags.
  return toLucenePhrase(query.originalLabel ?? query.value ?? query.label.replace(/<[^>]*>/g, ''));
}
