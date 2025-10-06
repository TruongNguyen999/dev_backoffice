import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { SettingService } from '@bo/core/services/data';
import { TranslocoService } from '@ngneat/transloco';
import { get } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'be-report-settings',
  templateUrl: './report-settings.component.html',
  styleUrls: ['./report-settings.component.scss'],
})
export class ReportSettingsComponent implements OnInit {
  isSubmitting: false;
  reportSettingForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private settingService: SettingService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private appContext: AppContext,
  ) {
  }

  ngOnInit() {
    this.reportSettingForm = this.fb.group({
      showAsHierarchy: false,
    });
    this.settingService.getSetting().subscribe(setting => {
      this.reportSettingForm.patchValue({
        showAsHierarchy: get(setting, 'report_settings.sale_category.show_as_hierarchy', false),
      });
    });
  }

  onSubmit() {
    const value = this.reportSettingForm.value;
    this.settingService.setSetting({
      report_settings: {
        sale_category: {
          show_as_hierarchy: value.showAsHierarchy,
        },
      },
    })
      .subscribe(() => {
        this.message.success(this.transloco.translate('update_success'));
      }, () => {
        this.message.error(this.transloco.translate('error.save_failed'));
      });
  }

}
