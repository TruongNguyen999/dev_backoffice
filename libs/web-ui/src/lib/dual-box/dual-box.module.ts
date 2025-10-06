import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { NzButtonModule, NzCardModule, NzIconModule } from 'ng-zorro-antd';
import { DualBoxComponent } from './dual-box.component';

const COMPS = [DualBoxComponent];

@NgModule({
  declarations: [...COMPS],
  imports: [CommonModule, DragDropModule, NzButtonModule, NzIconModule, NzCardModule],
  exports: [...COMPS]
})
export class DualBoxModule {}
