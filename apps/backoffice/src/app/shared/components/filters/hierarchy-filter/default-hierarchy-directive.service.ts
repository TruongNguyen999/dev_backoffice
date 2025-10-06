import { Injectable } from '@angular/core';
import { AppContext } from '@bo/core/services/app-context.service';
import { IHierarchyDirective } from '@bo/shared/components/filters/hierarchy-filter/base-hierarchy';
import { flatten } from 'lodash-es';
import { NzTreeNodeOptions } from 'ng-zorro-antd';
import { Observable, pipe } from 'rxjs';
import { map } from 'rxjs/operators';

export const employeeSitesGroupToTreeNodes = () => pipe(
  map((data: any[] = []) => {
    return data.flatMap((g) => {
      // Sai đoạn này ==> Lấy ra danh sách SiteGroups ==> Cả Sites trong đó nữa
      const sites = Array.isArray(g.sites) ? g.sites : [];

      // Trường hợp không có group_id -> hiển thị trực tiếp danh sách site
      if (!g.id) {
        return sites.map((s): NzTreeNodeOptions => ({
          title: s.name,
          value: s.id,
          key: s.id,
          isLeaf: true
        }));

      }

      // Trường hợp có group -> group là cha, site là con
      return [{
        title: g.name || '-',
        value: g.id,
        key: g.id,
        children: sites.map((s): NzTreeNodeOptions => ({
          title: s.name,
          value: s.id,
          key: s.id,
          isLeaf: true
        }))

      }];
    })
  })
);


@Injectable()
export class DefaultHierarchyDirective implements IHierarchyDirective {
  options$: Observable<any[]> = this.appContext.employeeSitesGroup$.pipe(
    employeeSitesGroupToTreeNodes(),
  );

  constructor(
    private appContext: AppContext
  ) {
  }

  toOption(response: any) {
    const value = response.id || response.value;

    if (!value) return null;
    return {
      value: value,
      label: response.name || response.label,
    }
  }
}
