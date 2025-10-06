import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DualBoxModule } from '@bepos/web-ui';
import { ChangePasswordModalComponent } from '@bo/change-password/change-password-modal.component';
import { ChangePasswordModalModule } from '@bo/change-password/change-password-modal.module';
import { TranslocoModule } from '@ngneat/transloco';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { AccountInformationComponent } from './account_information.component';
import { routes } from './constants/routes';

@NgModule({
  imports: [
    CommonModule,
    DualBoxModule,
    NzBreadCrumbModule,
    NzButtonModule,
    NzCardModule,
    NzFormModule,
    NzIconModule,
    NzInputModule,
    NzModalModule,
    NzSpinModule,
    NzSwitchModule,
    NzTabsModule,
    NzUploadModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    TranslocoModule,
    ChangePasswordModalModule,
  ],
  declarations: [AccountInformationComponent], //, ChangePasswordModalComponent],
  entryComponents: [
    ChangePasswordModalComponent, // Required for dynamic components in older Angular versions
  ],
})
export class AccountInformationModule {}
