import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SiteService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-site-groups-detail',
  templateUrl: './site-groups-detail.component.html',
  styleUrls: ['./site-groups-detail.component.scss']
})
export class SiteGroupsDetailComponent implements OnInit, OnChanges {

  get id() {
    return this.activatedRoute.snapshot.paramMap.get('id');
  }

  @Input() isLoading = false;
  @Input() pendingValue;

  formGroup: FormGroup;
  get name() {
    return this.formGroup.get('name') as FormControl;
  }


  constructor(
    private fb: FormBuilder,
    private header: HeaderService,
    private activatedRoute: ActivatedRoute,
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
    this.isLoading = true;
    this.getSiteGroupsDetail();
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
        (res: any) => {
          const { siteGroup = {} } = res['data'] || {};
          this.formGroup.patchValue({
            name: siteGroup.name,
            notes: siteGroup.notes,
            active: siteGroup.active || 1,
          });
        },
      );
  }

  onSave() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { name, notes, active } = this.formGroup.getRawValue();

    const sitegroups = {
      name: name,
      notes: notes,
      active: active
    };

    this.isLoading = true;
    if (!!this.id) {
      this.siteService.updateSiteGroup(this.id, sitegroups)
        .pipe(
          finalize(() => this.isLoading = false)
        )
        .subscribe(res => {
          if (res && res['data'] && res && res['data']['newSiteGroups']) {
            this.message.success(this.transloco.translate('update_success'));
            this.router.navigateByUrl(`/settings/site-groups/${res['data']['updatedSiteGroup']['id']}`);
          }
        });
    }
  }

  onDelete() {
    this.isLoading = true;
    this.siteService.removeSiteGroup(this.id)
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (value) => {
          this.router.navigateByUrl(`/settings/site-groups`);
        },
        error: ({ error }) => {
          this.message.error(error.message || error);
        }
      });
  }
}
