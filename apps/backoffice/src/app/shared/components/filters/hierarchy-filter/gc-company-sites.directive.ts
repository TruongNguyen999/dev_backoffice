import { Directive } from '@angular/core';
import { ReferenceService } from '@bo/core/services/data';
import { flatten } from 'lodash-es';
import { NzTreeNodeOptions } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { HierarchyDirective, IHierarchyDirective } from './base-hierarchy';

@Directive({
  selector: '[beGcCompanySites]',
  providers: [
    {
      provide: HierarchyDirective,
      useExisting: GcCompanySitesDirective,
    }
  ]
})
export class GcCompanySitesDirective implements IHierarchyDirective {

  constructor(
    private refService: ReferenceService
  ) { }

  options$: Observable<NzTreeNodeOptions[]> = this.refService.getGCCompanySitesHierarchy()
    .pipe(
      map(data => flatten(data.map<NzTreeNodeOptions[]>(g => {
        return [{
          title: g._name,
          value: g._id,
          key: g._id,
          children: g._sites.map(s => ({
            title: s.name,
            value: s.id,
            key: s.id,
            isLeaf: true
          }))
        }];
      }))),
      startWith([])
    );

}
