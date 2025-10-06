import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InternalTrainingComponent } from './internal-training.component';
import { RouterModule } from '@angular/router';
import { routes } from './constants/routes';



@NgModule({
  declarations: [InternalTrainingComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
  ]
})
export class InternalTrainingModule { }
