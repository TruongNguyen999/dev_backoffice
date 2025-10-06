import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IUpdateSiteParams, Site } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-site-groups-create',
  templateUrl: './site-groups-create.component.html',
  styleUrls: ['./site-groups-create.component.scss']
})
export class SiteGroupsCreateComponent implements OnInit, OnChanges {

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
    private header: HeaderService,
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
    this.header.title = 'site_groups';
    if (this.id) {
      this.getSiteGroupsDetail();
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

  getSiteGroupsDetail() {
      this.siteService.getSiteGroupDetail(this.id)
        .pipe(
          finalize(() => this.isLoading = false)
        ).subscribe(
          (sitegroups: any) => {
            this.formGroup.patchValue({
              id: sitegroups.id,
              name: sitegroups.name,
              notes: sitegroups.notes,
              active: sitegroups.active || 1,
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

    const sitegroups = {
      name: name,
      notes: notes,
      active: active
    };

    this.isLoading = true;
    if (!!id) {
      this.siteService.updateSiteGroup(id, sitegroups)
        .pipe(
          finalize(() => this.isLoading = false)
        )
        .subscribe(res => {
          if (res && res['data'] && res && res['data']['newSiteGroups']) {
            this.router.navigateByUrl(`/settings/site-groups/${res['data']['newSiteGroups']['id']}`);
          }
        });
    } else {
      this.siteService.createSiteGroup(sitegroups)
        .pipe(
          finalize(() => this.isLoading = false)
        )
        .subscribe(res => {
          if (res && res['data'] && res && res['data']['newSiteGroups']) {
            this.router.navigateByUrl(`/settings/site-groups/${res['data']['newSiteGroups']['id']}`);
          } else {
            console.error('Không tìm thấy role hoặc có lỗi:', res.msg);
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