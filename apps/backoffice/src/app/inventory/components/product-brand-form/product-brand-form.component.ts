import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BrandService } from '@bo/core/services/data';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { isEmpty } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-product-brand-form',
  templateUrl: './product-brand-form.component.html',
  styleUrls: ['./product-brand-form.component.scss'],
})
export class ProductBandFormComponent implements OnInit {
  @Input() isVisible = false;
  @Input() selectedBrand;
  @Output() onCancel = new EventEmitter();
  @Output() onSave = new EventEmitter();
  @Output() onAfterClose = new EventEmitter();

  isLoading = false;
  formBrandGroup: FormGroup;

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private brandService: BrandService,
  ) {
    this.formBrandGroup = this.fb.group({
      id: [null],
      name: ['', Validators.required],
      notes: [''],
      active: [1],
      available_at_sites: [null],
    });
  }
  ngOnInit(): void {}

  handleCancel() {
    this.onCancel.emit();
  }

  onAfterOpen() {
    if (this.selectedBrand && this.selectedBrand.id) {
      this.isLoading = true;
      this.brandService
        .getBrand({ id: this.selectedBrand.id })
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(res => {
          if (res && res.error === 0 && isNonEmptyData(res.data)) {
            const brand = res.data.Brand || {};
            this.formBrandGroup.patchValue({
              id: brand['id'],
              name: brand['name'],
              notes: brand['notes'],
              active: brand['active'],
              available_at_sites: brand['available_at_sites'],
            });
          } else if (res && res.error && res.msg) {
            this.message.error(this.transloco.translate(res.msg));
          }
        });
    } else {
      this.formBrandGroup.patchValue({
        id: '',
        name: '',
        notes: '',
        active: true,
        available_at_sites: [],
      });
    }
  }

  onSaveBrand() {
    if (this.formBrandGroup.invalid) return;
    this.isLoading = true;
    let body = this.formBrandGroup.value;
    body.available_at_all_sites = isEmpty(body.available_at_sites)
      ? true
      : false;
    if (this.selectedBrand && this.selectedBrand.id) {
      this.brandService
        .updateBrand(this.selectedBrand.id, body)
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(
          res => {
            if (res && res.error === 0 && isNonEmptyData(res.data)) {
              this.message.success(this.transloco.translate('update_success'));
              this.onSave.emit('success');
              this.onCancel.emit();
            } else if (res && res.error && res.msg) {
              this.message.error(this.transloco.translate(res.msg));
            }
          },
          () => {
            this.message.error(this.transloco.translate('update_failed'));
          },
        );
    } else {
      this.brandService
        .createBrand(body)
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(
          res => {
            if (res && res.error === 0 && isNonEmptyData(res.data)) {
              this.message.success(this.transloco.translate('create_success'));
              this.onSave.emit('success');
              this.onCancel.emit();
            } else if (res && res.error && res.msg) {
              this.message.error(this.transloco.translate(res.msg));
            }
          },
          () => {
            this.message.error(this.transloco.translate('update_failed'));
          },
        );
    }
  }
}
