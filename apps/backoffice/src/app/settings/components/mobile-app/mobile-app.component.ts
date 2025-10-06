import { Component, OnInit } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/storage';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { SettingService } from '@bo/core/services/data';
import { AppointmentService } from '@bo/core/services/data/appointment.service';
import { HeaderService } from '@bo/core/services/header.service';
import { boolToNumber } from '@bo/shared/utils/converter';
import { TranslocoService } from '@ngneat/transloco';
import { get } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'be-mobile-app',
  templateUrl: './mobile-app.component.html',
  styleUrls: ['./mobile-app.component.scss'],
})
export class MobileAppComponent implements OnInit {
  isSubmitting: false;
  mobileSettingForm: FormGroup;

  get headerColors(): FormArray {
    return this.mobileSettingForm.get('headerColors') as FormArray;
  }

  get primaryColor(): FormControl {
    return this.mobileSettingForm.get('primaryColor') as FormControl;
  }

  get accentColor(): FormControl {
    return this.mobileSettingForm.get('accentColor') as FormControl;
  }

  get headerColorsLinearStyle() {
    const colors = this.headerColors.value;
    return `linear-gradient(90deg, ${colors[0]} 0%, ${colors[1]} 100%)`;
  }

  constructor(
    private fb: FormBuilder,
    private settingService: SettingService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  ngOnInit() {
    this.mobileSettingForm = this.fb.group({
      enableOnlineOrder: false,
      enableBookingService: false,
      primaryColor: '#dc2c77',
      accentColor: '#dc2c77',
      headerColors: this.fb.array(['#e070bc', '#82a6d2']),
      newsTabUrl: '',
    });

    this.getSetting();
  }

  getSetting() {
    this.settingService.getMobileSetting()
      .subscribe(
        (setting) => {
          this.mobileSettingForm.patchValue({
            enableOnlineOrder: setting.booking_allow_products === 1,
            enableBookingService: setting.booking_allow_services === 1,
            primaryColor: get(setting, 'be_connect_theme.primary_color', '#dc2c77'),
            accentColor: get(setting, 'be_connect_theme.accent_color', '#dc2c77'),
            headerColors: get(setting, 'be_connect_theme.header_colors', ['#e070bc', '#82a6d2']),
            newsTabUrl: setting.news_url,
          });
        },
      );
  }

  onSubmit() {
    const value = this.mobileSettingForm.value;
    this.settingService.setMobileSetting({
      news_url: value.newsTabUrl,
      booking_allow_products: boolToNumber(value.enableOnlineOrder),
      booking_allow_services: boolToNumber(value.enableBookingService),
      be_connect_theme: {
        primary_color: value.primaryColor,
        accent_color: value.accentColor,
        header_colors: value.headerColors,
      },
    })
      .subscribe(() => {
        this.message.success(this.transloco.translate('update_success'));
      }, () => {
        this.message.error(this.transloco.translate('error.save_failed'));
      });
  }

}
