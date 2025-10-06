import { InjectionToken } from '@angular/core';
import { NzTreeNodeOptions } from 'ng-zorro-antd';
import { Observable } from 'rxjs';

export interface IHierarchyDirective {
  options$: Observable<NzTreeNodeOptions[]>;
}

export const HierarchyDirective = new InjectionToken('HierarchyDirective');
