import { Directive } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { flatten } from 'lodash-es';
import { NzTreeNodeOptions } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { HierarchyDirective, IHierarchyDirective } from './base-hierarchy';

@Directive({
  selector: '[beSiteHierarchyV1]',
  providers: [
    {
      provide: HierarchyDirective,
      useExisting: SiteHierarchyV1Directive,
    }
  ]
})
export class SiteHierarchyV1Directive implements IHierarchyDirective {

  options$: Observable<NzTreeNodeOptions[]> = this.appContext.employeeSitesGroup$.pipe(
    map(data => flatten(data.map<NzTreeNodeOptions[]>(g => {
      if (!g._group_id) {
        return g._sites.map<NzTreeNodeOptions>(s => ({
          title: s.name,
          value: s.id,
          key: s.id,
          isLeaf: true,
        }));
      }

      return [{
        title: g._group_name || '-',
        value: g._group_id,
        key: g._group_id,
        children: g._sites.map(s => ({
          title: s.name,
          value: s.id,
          key: s.id,
          isLeaf: true
        }))
      }];
    }))),
    startWith([]),
  );

  constructor(
    private appContext: AppContext,
  ) {
  }

}

