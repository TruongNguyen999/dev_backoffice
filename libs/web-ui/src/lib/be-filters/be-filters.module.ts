import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { NzIconModule, NzInputModule, NzSelectModule, NzTreeModule, NzTreeSelectModule } from 'ng-zorro-antd';
import { HierarchyFilterComponent } from './components/hierarchy-filter/hierarchy-filter.component';
import { TreeNodesPipe } from './pipes/tree-nodes.pipe';

const COMPONENTS = [HierarchyFilterComponent];
const PIPES = [TreeNodesPipe];

@NgModule({
  declarations: [...COMPONENTS, ...PIPES],
  exports: [...COMPONENTS],
  imports: [
    CommonModule,
    NzTreeSelectModule,
    ReactiveFormsModule,
    TranslocoModule,
    NzSelectModule,
    NzTreeModule,
    NzInputModule,
    NzIconModule,
  ],
})
export class BeFiltersModule {}
