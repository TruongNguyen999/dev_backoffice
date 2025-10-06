import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BkavEnvoiceComponent } from './bkav-envoice.component';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';

import { BKAV_EIVOICE_ROUTER } from './constants/bkav-envoice.router';
import { NzModalModule, NzRadioModule } from 'ng-zorro-antd';
import { DetailBkavEnvoiceComponent } from './containers/detail-bkav-envoice/detail-bkav-envoice.component';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  declarations: [BkavEnvoiceComponent, DetailBkavEnvoiceComponent],
  entryComponents: [BkavEnvoiceComponent, DetailBkavEnvoiceComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(BKAV_EIVOICE_ROUTER),
    NzButtonModule,
    NzRadioModule,
    NzTableModule,
    NzIconModule,
    NzInputModule,
    NzSelectModule,
    NzModalModule,
    TranslocoModule,
  ],
  exports: [BkavEnvoiceComponent, DetailBkavEnvoiceComponent],
})
export class BkavEnvoiceModule {}
