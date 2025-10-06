import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SiteService } from '@bo/core/services/data';
import { ZoneService } from '@bo/core/services/data/zone';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-zone-create',
  templateUrl: './zone-create.component.html',
  styleUrls: ['./zone-create.component.scss'],
})
export class ZoneCreateComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue?: Partial<any>;
  branchList: { id: string; name: string }[] = [];
  formGroup: FormGroup;

  constructor(
    private fb: FormBuilder,
    private zoneService: ZoneService,
    private siteService: SiteService,

    private transloco: TranslocoService,
    private message: NzMessageService,
    private router: Router
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      // branchId: [null, Validators.required],
      // areaCode: [null, Validators.required],
      name: [null, Validators.required],
      active: [true],
    });
  }

  ngOnInit(): void {
    this.loadBranches();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('pendingValue' in changes && this.pendingValue) {
      this.patchPendingValue();
    }
  }

  loadBranches(): void {
    const request = {
      search_text: '',
      type: '',
      channels: [],
    };

    this.siteService.getAllSite(request).subscribe({
      next: (res) => {

        const sites: any[] = res.data.Sites || [];
        this.branchList = sites.map((site) => ({
          id: site.id,
          name: site.name,
        }));
        if (this.branchList.length > 0) {
          this.formGroup.patchValue({ branchId: this.branchList[0].id });
        }
      },
      error: () => {
        this.message.error(this.transloco.translate('errors.branch_load_failed'));
      },
    });
  }

  patchPendingValue(): void {
    if (this.pendingValue) {
      this.formGroup.patchValue({
        id: this.pendingValue.id,
        // branchId: this.pendingValue.branchId,
        // areaCode: this.pendingValue.areaCode,
        name: this.pendingValue.name,
        active: this.pendingValue.active || true, // Replaced ?? with ||
      });
    }
  }

  onSave(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { id, branchId, areaCode, name, active } = this.formGroup.getRawValue();
    const site = {
      // branchId,
      // areaCode,
      name,
      active,
    };

    this.isLoading = true;
    const operation = id
      ? this.zoneService.updateSite(id, site)
      : this.zoneService.createSite(site);

    operation
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (res: any) => {
          // Replaced res?.data?.newSites?.id with explicit checks
          const siteId = id ? id : (res && res.data && res.data.newSites && res.data.newSites.id) || null;
          if (siteId) {
            this.message.success(
              this.transloco.translate(id ? 'site.updated' : 'site.created')
            );
            this.router.navigateByUrl(`/settings/sites/${siteId}`);
          } else {
            this.message.error(this.transloco.translate('errors.unexpected_response'));
          }
        },
        error: (error) => {
          this.message.error(
            this.transloco.translate('errors.save_failed', { message: error.message })
          );
        },
      });
  }

  onCancel(): void {
    this.router.navigateByUrl('/settings/sites');
  }
}