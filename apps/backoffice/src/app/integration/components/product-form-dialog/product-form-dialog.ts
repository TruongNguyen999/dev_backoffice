import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InventoryService, ReferenceService } from '@bo/core/services/data';
import { IntegrationFormBuilder } from '@bo/integration/form-builder';
import { IProductFormValue } from '@bo/integration/models/section';
import { combineLatest } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-product-form-dialog',
  templateUrl: './product-form-dialog.html',
  styleUrls: ['./product-form-dialog.scss'],
})
export class ProductFormDialog extends IntegrationFormBuilder
  implements OnInit {
  isLoading = false;
  isEdit = false;
  @Input() isVisible = false;

  @Input() get defaultValue() {
    return this._defaultValue;
  }

  set defaultValue(value: IProductFormValue) {
    this._defaultValue = value;
    this.isEdit = !!value.id;
    if (this.form) {
      this.form = this.productToControl(value);
    }
  }

  private _defaultValue: IProductFormValue = {
    id: null,
    available: false,
    price: 0,
    originalPrice: 0,
    name: null,
    image: null,
    optionGroups: [],
    suggestedProductIds: [],
  };

  @Output() onCancel = new EventEmitter();
  @Output() onSave = new EventEmitter<IProductFormValue>();
  @Output() onAfterClose = new EventEmitter();

  form: FormGroup;

  defaultOptionGroupFormGroup = this.fb.group({
    id: null,
  });

  get optionGroupsFormArray() {
    return this.form.get('optionGroups') as FormArray;
  }

  constructor(
    protected fb: FormBuilder,
    private refService: ReferenceService,
    private inventoryService: InventoryService,
  ) {
    super(fb);
  }

  ngOnInit() {
    this.form = this.productToControl(this.defaultValue);
  }

  onSubmit() {
    this.form.markAllAsTouched();
    if (!this.form.valid) return;

    this.isLoading = true;
    const formValue = this.form.value;
    const optionGroupIds = formValue.optionGroups
      .map(o => o.id)
      .filter(id => id);
    this.inventoryService
      .getProductsWithOptGroups({
        product_id: formValue.id,
        opt_group_ids: optionGroupIds,
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(({ product, optGroups }) => {
        const productFormValue: IProductFormValue = {
          id: product.id,
          price: product.price || 0,
          originalPrice: product.price || 0,
          image: product.image_url,
          name: product.name,
          available: true,
          suggestedProductIds: this.defaultValue.suggestedProductIds,
          optionGroups: optGroups.map(og => {
            const optionGroup = this.defaultValue.optionGroups.find(
              i => i.id === og.id,
            ) || { name: null, modifiers: [] };
            return {
              id: og.id,
              name: optionGroup.name || og.name,
              modifiers: og.items.map(item => {
                const modifier = (optionGroup.modifiers || []).find(
                  i => i.id === item.id,
                ) || {
                  id: null,
                  price: null,
                  name: null,
                  image: null,
                };
                return {
                  id: modifier.id || item.id,
                  price: modifier.price || item.price || 0,
                  name: modifier.name || item.name,
                  image: modifier.image || item.image_url,
                  available: true,
                };
              }),
            };
          }),
        };

        this.onSave.emit(productFormValue);
        this.onCancel.emit();
      });
  }
}
