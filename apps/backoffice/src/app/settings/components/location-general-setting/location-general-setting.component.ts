import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { SiteService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { ImageService } from '@bo/core/services/image.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService, UploadFile } from 'ng-zorro-antd';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-location-general-setting',
  templateUrl: './location-general-setting.component.html',
  styleUrls: ['./location-general-setting.component.scss'],
})
export class LocationGeneralSettingComponent implements OnInit, OnDestroy {

  isLoading = false;
  destroyed$ = new Subject<void>();

  @Input() set site(v) {
    this._site = v;
    if (this.locationForm) {
      this.locationForm.patchValue({
        site_group_id: v.site_group_id,
        name: v.name,
        address: v.address,
        phone: v.contact_phone,
        fax: v.contact_fax,
        email: v.contact_email,
        ...(v.logo_url && {
          logoUrl: v.logo_url,
        }),
      });
    }
  }

  get site() {
    return this._site;
  }

  _site;
  siteGroupsOptions: any[] = [];

  isUploading = this.imageService.isUploading;
  isSubmitting = false;
  locationForm: FormGroup;

  constructor(
    private imageService: ImageService,
    private fb: FormBuilder,
    private headerService: HeaderService,
    private siteService: SiteService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  get logoControl() {
    return this.locationForm.get('logoUrl');
  }

  ngOnInit() {
    this.headerService.title = 'settings.location';
    this.locationForm = this.fb.group({
      logoUrl: '',
      site_group_id: '',
      name: '',
      address: '',
      phone: '',
      fax: '',
      email: '',
    });

    this.siteService.getAllSiteGroup({ page: 1, limit: 10000 })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => this.isLoading = false)
      )
      .subscribe(res => {
        if (res && res['data']) {
          const { siteGroups: rows = [] } = res['data'] || {};
          if (rows && Array.isArray(rows)) {
            this.siteGroupsOptions = rows;
          }
        }
      });
  }

  ngOnDestroy() {
    this.headerService.title = '';
  }

  beforeUploadLogo = (file: UploadFile) => {
    this.onChangeLogo(file);
    return false;
  };

  onChangeLogo = async (file) => {
    const { url, id } = await this.imageService.uploadImage(file);
    this.logoControl.patchValue(url);
  };

  onSubmit() {
    const formValue = this.locationForm.value;
    this.isSubmitting = true;
    console.log('this.site.id=',this.site.id);
    this.siteService.updateSite(this.site.id, {
      //id: this.site.id,
      site_group_id: formValue.site_group_id,
      name: formValue.name,
      address: formValue.address,
      contact_email: formValue.email,
      contact_phone: formValue.phone,
      contact_fax: formValue.fax,
      logo_url: formValue.logoUrl,
    }).pipe(
      finalize(() => {
        this.isSubmitting = false;
      }),
    ).subscribe((res) => {
      if(res && res.data){
        this.message.success(this.transloco.translate('update_success'));
      } else if(res && res.error && res.msg){
        this.message.error(this.transloco.translate(res.msg));
      }
    }, () => {
      this.message.error(this.transloco.translate('error.save_failed'));
    });
  }
}
