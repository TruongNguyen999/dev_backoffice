import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { HeaderService } from '@bo/core/services/header.service';
import { SettingService } from '@bo/core/services/data';
import { IAddons } from '@bepos/models-v1';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'be-report-groups',
  templateUrl: './report-groups.component.html',
  styleUrls: ['./report-groups.component.scss'],
})
export class ReportGroupsComponent implements OnInit, OnDestroy {
  addons: IAddons = {
    booking: true,
    giftcard: true,
    voucher: true,
    package: true,
    layby: true,
    onaccount: true,
  };

  isLoading: boolean = false;

  constructor(
    private header: HeaderService,
    private settingService: SettingService,
  ) { }

  ngOnInit() {
    this.header.title = 'reports';
    this.isLoading = true;

    // Sử dụng dữ liệu giả thay vì gọi API
    of({
      data: {
        addons: {
          booking: true,
          giftcard: true,
          voucher: true,
          package: false,
          layby: false,
          onaccount: true,
        },
      },
    }).pipe(
      tap(res => {
        console.log('setting=', res);
        if (res && res.data) {
          this.addons = {
            booking: res.data.addons.booking,
            giftcard: res.data.addons.giftcard,
            voucher: res.data.addons.voucher,
            package: res.data.addons.package,
            layby: res.data.addons.layby,
            onaccount: res.data.addons.onaccount,
          };
        }
        this.isLoading = false;
      })
    ).subscribe();
  }

  ngOnDestroy() {
    this.header.title = '';
  }
}