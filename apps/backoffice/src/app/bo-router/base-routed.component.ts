import { Location } from '@angular/common';
import { OnInit } from '@angular/core';
import { ActivatedRoute, convertToParamMap, NavigationExtras, ParamMap, Params, Router } from '@angular/router';
import { asapScheduler, combineLatest, zip } from 'rxjs';
import { observeOn } from 'rxjs/operators';

export interface IRouterState {
  activatedRoute: ActivatedRoute;
  query?: Params;
  queryParamMap?: ParamMap;
  params?: Params;
  paramMap?: ParamMap;
}

export interface BrOnInit {
  brOnInit(): void;
}

export interface BrOnSameNavigation {
  brOnSameNavigation(): void;
}

export interface BrAfterParseLocation {
  brAfterParseLocation(args: IRouterState): void;
}

export abstract class BaseRoutedComponent implements OnInit {
  routerState: IRouterState = {
    activatedRoute: this.activatedRoute,
    query: {},
    queryParamMap: convertToParamMap({}),
    params: {},
    paramMap: convertToParamMap({})
  };

  protected constructor(
    protected router: Router,
    protected activatedRoute: ActivatedRoute,
    protected location: Location
  ) {
  }

  brOnInit?(): void;

  brOnSameNavigation?(): void;

  brAfterParseLocation?(args: IRouterState): void;

  ngOnInit(): void {
    const query$ = zip(
      this.activatedRoute.queryParams,
      this.activatedRoute.queryParamMap
    );
    const params$ = zip(
      this.activatedRoute.params,
      this.activatedRoute.paramMap
    );
    combineLatest([query$, params$])
      .pipe(observeOn(asapScheduler))
      .subscribe(([[query, queryParamMap], [params, paramMap]]) => {
        this.routerState = {
          ...this.routerState,
          query: {
            ...query // add ability to modify object
          },
          queryParamMap,
          params: {
            ...params
          },
          paramMap
        };
        if (typeof this.brAfterParseLocation === 'function') {
          this.brAfterParseLocation(this.routerState);
        }
      });
    // after onInit => call brOnInit
    if (typeof this.brOnInit === 'function') {
      this.brOnInit();
    }
  }

  /**
   * Update current page URL query
   * @param extras
   * @param updateQueryState
   */
  updateCurrentLocation(extras?: NavigationExtras, updateQueryState = true) {
    extras = {
      queryParams: this.routerState.query,
      replaceUrl: true,
      ...extras
    };
    if (updateQueryState) {
      let query = {};
      if (extras && extras.queryParams) {
        query = extras.queryParams;
      }
      this.updateQueryState(query);
    }
    return this.router.navigate([], extras).then(success => {
      if (!success && typeof this.brOnSameNavigation === 'function') {
        this.brOnSameNavigation();
      }
      return success;
    });
  }

  mergeQuery(target: Params, keys?: string[], config?: {
    includeNullOrUndefined?: boolean;
    onlyInKeys?: boolean;
    convertUndefinedToNull?: boolean;
  } | boolean) {
    let includeNullOrUndefined = true;
    let onlyInKeys = false;
    let convertUndefinedToNull = false;
    if (typeof config === 'boolean') {
      includeNullOrUndefined = config;
    } else if (typeof config === 'object' && config != null) {
      includeNullOrUndefined = config.includeNullOrUndefined != null ? !!config.includeNullOrUndefined : true;
      onlyInKeys = config.onlyInKeys != null ? !!config.onlyInKeys : false;
      convertUndefinedToNull = !!config.convertUndefinedToNull;
    }
    const currentQueries = onlyInKeys ? {} : {
      ...this.routerState.query
    };
    if (!(keys && Array.isArray(keys))) {
      return {
        ...currentQueries,
        ...target
      };
    }
    keys.forEach(key => {
      if (includeNullOrUndefined || target[key] != null) {
        if (target[key] === undefined && convertUndefinedToNull) {
          currentQueries[key] = null;
        } else {
          currentQueries[key] = target[key];
        }
      }
    });
    return currentQueries;
  }

  updateQueryState(query: Params = {}) {
    this.routerState = {
      ...this.routerState,
      query: {
        ...query
      },
      queryParamMap: convertToParamMap(query)
    };
  }

  getCurrentQueries(keys?: string[]) {
    const currentQueries = this.routerState.query || {};
    if (!(keys && Array.isArray(keys))) {
      return {
        ...currentQueries
      };
    }
    const queries: any = {};
    keys.forEach(key => {
      if (currentQueries[key] != null) {
        queries[key] = currentQueries[key];
      }
    });
    return queries;
  }

  goBack() {
    this.location.back();
  }
}
