import { Directive, Input } from '@angular/core';
import { Site, SiteHierarchy } from '@bepos/models-v1';
import { AppContext } from '@bo/core/services/app-context.service';
import {
  HierarchyDirective,
  IHierarchyDirective,
} from '@bo/shared/components/filters/hierarchy-filter/base-hierarchy';
import { employeeSitesGroupToTreeNodes } from '@bo/shared/components/filters/hierarchy-filter/default-hierarchy-directive.service';
import { compact } from 'lodash-es';
import { NzTreeNodeOptions } from 'ng-zorro-antd';
import { BehaviorSubject } from 'rxjs';
import { first, map } from 'rxjs/operators';

@Directive({
  selector: '[beSiteTree]',
  providers: [
    {
      provide: HierarchyDirective,
      useExisting: SiteTreeDirective,
    },
  ],
})
export class SiteTreeDirective implements IHierarchyDirective {
  options$ = new BehaviorSubject<NzTreeNodeOptions[]>([]);

  @Input()
  set excludeSiteIds(ids: string[]) {
    ids = compact(ids || []);
    this.appContext.employeeSitesGroup$
      .pipe(
        map(groups => withoutSites(groups, ids)),
        employeeSitesGroupToTreeNodes(),
        first(),
      )
      .subscribe(value => this.options$.next(value));
  }

  constructor(private appContext: AppContext) {
    this.appContext.employeeSitesGroup$
      .pipe(
        employeeSitesGroupToTreeNodes(),
        first(),
      )
      .subscribe(value => this.options$.next(value));
  }
}

function withoutSites(hierarchies: SiteHierarchy[], siteIds: string[]) {
  const groupMap = new Map<Site[], SiteHierarchy>();
  hierarchies.forEach(group => groupMap.set(group._sites, group));

  const result: SiteHierarchy[] = [];

  const sitesIterator = groupMap.keys();
  let iteratorResult = sitesIterator.next();
  while (!iteratorResult.done) {
    const currentSites = iteratorResult.value;
    const hierarchy = groupMap.get(currentSites);

    const nextSites = currentSites.filter(s => !siteIds.includes(s.id));
    if (nextSites.length) {
      result.push({ ...hierarchy, _sites: nextSites });
    }

    iteratorResult = sitesIterator.next();
  }

  return result;
}
