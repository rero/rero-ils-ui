// SPDX-FileCopyrightText: Fondation RERO+
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Component, computed, DOCUMENT, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, UrlSegment } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import {
  buildSearchUrl,
  CoreLocaleService,
  SearchAutocompleteComponent,
  UpperCaseFirstPipe,
  type AutoCompleteData,
  type AutoCompleteRecordType,
} from '@rero/ng-core';
import { filter, Subscription } from 'rxjs';

import { AppStore } from '../../store/app.store';
import { RemoteSearchConfig } from './remote-search-config.service';
import { toSearchQuery } from './remote-search.utils';

@Component({
  selector: 'shared-remote-search',
  templateUrl: './remote-search.component.html',
  providers: [RemoteSearchConfig],
  imports: [SearchAutocompleteComponent, UpperCaseFirstPipe],
  // Hide the search area instead of removing it from the DOM: re-creating the
  // autocomplete would re-trigger its autofocus and steal the focus from the
  // search input of the page we navigate to. `visibility` (not `display`) keeps
  // the layout width the autocomplete uses to size its suggestion overlay, and
  // makes the input unfocusable while hidden.
  host: {
    '[style.visibility]': "hideSearchElement() ? 'hidden' : null",
  },
})
export class RemoteSearchComponent implements OnInit, OnDestroy {
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private remoteSearchBarConfig: RemoteSearchConfig = inject(RemoteSearchConfig);
  private document: Document = inject(DOCUMENT);
  private appStore = inject(AppStore);
  private transloco: TranslocoService = inject(TranslocoService);
  private localeService = inject(CoreLocaleService);

  // You must use lowercase variable names for this to work in a web component.
  // Use @Input in this case, as the web component does not work with input (signal).
  readonly maxlengthsuggestion = input<number | string>(100);
  readonly placeholder = input('search');
  readonly viewcode = input<string | undefined>(undefined);
  readonly language = input(undefined);
  readonly inputstyleclass = input<string | undefined>();
  readonly styleclass = input<string | undefined>(undefined);
  readonly internalRoutingBaseURL = input<string | undefined>(undefined);

  /**
   * The placeholder can be provided as a translation key (the default `search`
   * used in the admin view) or as an already-localized string coming from the DB
   * (public homepage config). `translate()` handles both: known keys are translated,
   * unknown strings are returned verbatim. Reading `lang()` translates again once the
   * translations of a new language are loaded.
   */
  readonly translatedPlaceholder = computed(() => {
    this.localeService.lang();
    const value = this.placeholder();
    return value ? this.transloco.translate(value) : value;
  });

  admin = false;
  hideSearchElement = signal(false);
  recordTypes: AutoCompleteRecordType[] = [];
  value = signal<string | undefined>(undefined);

  /** Resources involved in hiding the search area */
  private hideSearchResources = ['documents'];

  private subscription: Subscription = new Subscription();

  ngOnInit(): void {
    const language = this.language();
    if (language) {
      this.transloco.setActiveLang(language);
    }
    this.admin = Boolean(this.internalRoutingBaseURL());
    this.subscription.add(
      this.route.queryParamMap.subscribe((params: any) => this.value.set(params.get('q') ?? undefined)),
    );
    this.recordTypes = this.remoteSearchBarConfig.getConfig(this.viewcode(), +this.maxlengthsuggestion());
    this.hideSearchElement.set(this.hideSearchInput());
    this.subscription.add(
      this.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => this.hideSearchElement.set(this.hideSearchInput())),
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onSearch(query: string | AutoCompleteData): void {
    const q = toSearchQuery(query);
    const internalRoutingBaseURL = this.internalRoutingBaseURL();
    if (internalRoutingBaseURL) {
      this.router.navigate([internalRoutingBaseURL], {
        queryParams: {
          page: '1',
          size: '10',
          organisation: this.appStore.currentOrganisationPid(),
          q,
          simple: 1,
        },
      });
    } else {
      this.document.location.href = buildSearchUrl(`/${this.viewcode()}/search/documents`, {
        q,
        page: 1,
        size: 10,
        sort: 'bestmatch',
      });
    }
  }

  private hideSearchInput(): boolean {
    if (!this.admin) {
      return false;
    }
    const paths: string[] = [];
    this.router
      .parseUrl(this.router.url)
      .root.children.primary?.segments.forEach((segment: UrlSegment) => paths.push(segment.path));
    const resourceFlag = paths.some((path: string) => this.hideSearchResources.includes(path));
    if (!resourceFlag) {
      return false;
    }
    const detailFlag = paths.includes('detail') || paths.includes('new');
    return !(resourceFlag && detailFlag);
  }
}
