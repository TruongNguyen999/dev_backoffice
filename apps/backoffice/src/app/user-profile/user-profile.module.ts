import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DualBoxModule } from '@bepos/web-ui';
import { TranslocoModule } from '@ngneat/transloco';
import { NzCardModule } from 'ng-zorro-antd';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { routes } from './constants/routes';
import { UserProfileComponent } from './user-profile.component';

@NgModule({
  imports: [
    CommonModule,
    DualBoxModule,
    RouterModule.forChild(routes),
    NzCardModule,
    TranslocoModule,
    NzBreadCrumbModule,
    NzIconModule,
    NzTabsModule,
    NzSwitchModule,
    NzUploadModule,
    NzButtonModule,
    NzInputModule,
    NzSpinModule,
    ReactiveFormsModule
  ],
  declarations: [
    UserProfileComponent,
  ],
})
export class UserProfileModule { }
