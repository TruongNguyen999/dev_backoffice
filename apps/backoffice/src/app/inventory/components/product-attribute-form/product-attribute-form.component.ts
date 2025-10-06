import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '@bo/core/services/data';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-product-attribute-form',
  templateUrl: './product-attribute-form.component.html',
  styleUrls: ['./product-attribute-form.component.scss'],
})
export class ProductAttributeFormComponent implements OnInit {
  @Input() isVisible = false;
  @Input() selectedAttribute;
  @Output() onCancel = new EventEmitter();
  @Output() onSave = new EventEmitter();
  @Output() onAfterClose = new EventEmitter();

  isLoading = false;
  formAttributeGroup: FormGroup;
  originalValuesMap = {};

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private productService: ProductService,
  ) {
    this.formAttributeGroup = this.fb.group({
      id: [null],
      name: ['', Validators.required],
      values: [''],
      filter_on_pos: [1],
      // filter_on_pos: [true],
    });
  }
  ngOnInit(): void {}

  handleCancel() {
    this.onCancel.emit();
  }

  onAfterOpen() {
    if (this.selectedAttribute && this.selectedAttribute.id) {
      this.isLoading = true;
      this.productService
        .getProductAttributesDetail(this.selectedAttribute.id)
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe(res => {
          if (res && res.error === 0 && isNonEmptyData(res.data)) {
            const attribute = res.data.ProductAttribute || {};
            this.originalValuesMap = attribute.values;
            attribute.values.forEach(function(item) {
              this.originalValuesMap[item.value.trim()] = item.id;
            }, this);

            const values =
              attribute.values.map(item => item.value).join(', ') || '';
            this.formAttributeGroup.patchValue({
              id: attribute['id'],
              name: attribute['name'],
              values: values,
              filter_on_pos: attribute['filter_on_pos'],
              // available_at_sites: attribute['available_at_sites'],
            });
          } else if (res && res.error && res.msg) {
            this.message.error(this.transloco.translate(res.msg));
          }
        });
    } else {
      this.formAttributeGroup.patchValue({
        id: '',
        name: '',
        values: '',
        filter_on_pos: '',
      });
    }
  }

  convertStringToArrayObjects(inputString: string): any[] {
    const result = [];
    if (!inputString) return result;

    const parts = inputString.split(/[\n,]+/);
    for (let i = 0; i < parts.length; i++) {
      const value = parts[i].trim();
      if (!value) continue;

      const existingId =
        this.originalValuesMap && this.originalValuesMap[value];
      result.push({
        id: existingId || '',
        value: value,
      });
    }
    return result;
  }

  onSaveAttribute() {
    if (this.formAttributeGroup.invalid) return;
    this.isLoading = true;
    const formValue = this.formAttributeGroup.value;
    if (this.selectedAttribute && this.selectedAttribute.id) {
      if (formValue.values) {
        const processedValues = this.convertStringToArrayObjects(
          formValue.values,
        );
        formValue.values = processedValues;
      } else {
        formValue.values = [];
      }

      this.productService
        .updateProductAttributes(this.selectedAttribute.id, formValue)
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
      const valuesArray = formValue.values
        ? formValue.values
            .split(',')
            .map(item => item.trim())
            .filter(item => item)
        : [];
      formValue.values = valuesArray;
      this.productService
        .createProductAttributes(formValue)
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
