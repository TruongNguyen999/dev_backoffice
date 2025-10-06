import { AgmCoreModule } from '@agm/core';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { NzBreadCrumbModule, NzIconModule } from 'ng-zorro-antd';
import { routes } from './constants/routes';
import { LocationMapsComponent } from './containers/location-maps/location-maps.component';

@NgModule({
  declarations: [LocationMapsComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    AgmCoreModule,
    TranslocoModule,
    NzBreadCrumbModule,
    NzIconModule
  ]
})
export class LocationMapsModule {
}
