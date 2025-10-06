import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { SiteService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { ImageService } from '@bo/core/services/image.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, UploadFile } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-location-mobile-app-setting',
  templateUrl: './location-mobile-app-setting.component.html',
  styleUrls: ['./location-mobile-app-setting.component.scss'],
})
export class LocationMobileAppSettingComponent implements OnInit, OnDestroy {

  @Input() set site(v) {
    this._site = v;
    if (this.formGroup) {
      (v.inapp_banners || []).forEach(i => {
        this.banners.push(this.fb.control(i));
      });
    }
  }

  get site() {
    return this._site;
  }

  _site;
  formGroup: FormGroup;
  isSubmitting = false;

  get isUploading() {
    return this.imageService.isUploading;
  }

  constructor(
    private imageService: ImageService,
    private fb: FormBuilder,
    private headerService: HeaderService,
    private siteService: SiteService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  get banners() {
    return this.formGroup.get('banners') as FormArray;
  }

  ngOnInit() {
    this.headerService.title = 'settings.location';
    this.formGroup = this.fb.group({
      banners: this.fb.array([]),
    });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  beforeUploadBanner = (file: UploadFile) => {
    if (this.banners.value.length >= 5) {
      this.message.error(this.transloco.translate('location.exceed_max_banners'));
      return false;
    }
    this.onChangeBanner(file);
    return false;
  };

  onChangeBanner = async (file) => {
    const { url, id } = await this.imageService.uploadImage(file);
    this.banners.push(this.fb.control(url));
  };

  onDeleteBanner(index) {
    if (this.isUploading) return;

    this.banners.removeAt(index);
  }

  onSubmit() {
    this.isSubmitting = true;

    const valid = this.formGroup.valid;
    if (!valid) return;

    const formValue = this.formGroup.value;
    this.siteService.updateSite(this.site.id, {
      id: this.site.id,
      inapp_banners: formValue.banners,
    }).pipe(
      finalize(() => {
        this.isSubmitting = false;
      }),
    ).subscribe(() => {
      this.message.success(this.transloco.translate('update_success'));
    }, () => {
      this.message.error(this.transloco.translate('error.save_failed'));
    });
  }
}
