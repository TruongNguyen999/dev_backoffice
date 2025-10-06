import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IUpdateSiteParams, Site } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-sites-create',
  templateUrl: './sites-create.component.html',
  styleUrls: ['./sites-create.component.scss']
})
export class SitesCreateComponent implements OnInit, OnChanges {

  @Input() isLoading = false;
  @Input() pendingValue;

  formGroup: FormGroup;
  get name() {
    return this.formGroup.get('name') as FormControl;
  }
  get id() {
    return this.formGroup.get('id') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private siteService: SiteService,
    private transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router
  ) {
    this.formGroup = this.fb.group({
      id: [null],

      name: [null, Validators.required],
      notes: [null],

      active: [1],
    });
  }

  ngOnInit() {
    if (this.id) {
      this.getSiteDetail();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if ('pendingValue' in changes) {
      this.patchPendingValue();
    }
  }

  patchPendingValue() {
    if (this.pendingValue) {
      this.formGroup.patchValue({
        id: this.pendingValue.id,

        name: this.pendingValue.name,
        notes: this.pendingValue.notes,

        active: this.pendingValue.active,
      });
    }
  }

  getSiteDetail() {
    this.siteService.getSiteDetail(this.id)
      .pipe(
        finalize(() => this.isLoading = false)
      ).subscribe(
        (site: any) => {
          this.formGroup.patchValue({
            id: site.id,
            name: site.name,
            notes: site.notes,
            active: site.active || 1,
          });
        },
      );
  }

  onSave() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { id, name, notes, active } = this.formGroup.getRawValue();

    const site = {
      name: name,
      notes: notes,
      active: active
    };

    this.isLoading = true;
    if (!!id) {
      this.siteService.updateSite(id, site)
        .pipe(
          finalize(() => this.isLoading = false)
        )
        .subscribe(res => {
          if (res && res['data'] && res && res['data']['newSites']) {
            this.router.navigateByUrl(`/settings/sites/${res['data']['newSites']['id']}`);
          }
        });
    } else {
      this.siteService.createSite(site)
        .pipe(
          finalize(() => this.isLoading = false)
        )
        .subscribe(res => {
          if (res && res['data'] && res && res['data']['newSites']) {
            this.router.navigateByUrl(`/settings/sites/${res['data']['newSites']['id']}`);
          } else {
            console.error('Không tìm thấy role hoặc có lỗi:', res['msg']);
          }
        });
    }
  }

  onDelete() {
    // this.isLoading = true;
    // this.siteService.removeSiteGroups.(this.id.value)
    //   .pipe(
    //     finalize(() => this.isLoading = false)
    //   )
    //   .subscribe({
    //     next: (value) => {
    //       console.log(value);
    //       this.router.navigateByUrl(`/staff/roles`);
    //     },
    //     error: ({ error }) => {
    //       this.message.error(error.message || error);
    //     }
    //   });
  }
}