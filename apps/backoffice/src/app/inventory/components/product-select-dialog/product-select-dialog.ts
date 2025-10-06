import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { ProductService } from '@bo/core/services/data';
import { IProductPriceFormValue } from '@bo/inventory/modals/prices-models';
import { PricesFormBuilder } from '@bo/inventory/prices-form-builder';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-product-select-dialog',
  templateUrl: './product-select-dialog.html',
  styleUrls: ['./product-select-dialog.scss'],
})
export class ProductSelectDialog extends PricesFormBuilder implements OnInit {
  isLoading = false;
  isEdit = false;
  @Input() resetNewForm: number;
  @Input() isVisible = false;

  private _defaultValue: IProductPriceFormValue = {
    product_id: null,
    originalPrice: 0,
    // price_before_tax: 0,
    // tax_value: 0,
    price: 0,
    name: null,
    image: null,
    notes: null,
  };

  @Output() onCancel = new EventEmitter();
  @Output() onSave = new EventEmitter<IProductPriceFormValue>();
  @Output() onAfterClose = new EventEmitter();

  editProductPriceForm: FormGroup;

  constructor(
    protected fb: FormBuilder,
    private appContext: AppContext,
    private productService: ProductService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
    super(fb);
    this.editProductPriceForm = this.productPriceToControl(this._defaultValue);
  }

  ngOnInit() {
    // this.editProductPriceForm = this.productPriceToControl(this._defaultValue);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isVisible'] && this.isVisible && this.editProductPriceForm) {
      this.editProductPriceForm.reset(this._defaultValue);
    }

    if (changes['resetNewForm'] && this.editProductPriceForm) {
      this.editProductPriceForm.reset(this._defaultValue);
    }
  }

  onSubmit() {
    this.editProductPriceForm.markAllAsTouched();
    if (!this.editProductPriceForm.valid) return;

    this.isLoading = true;
    const formValue = this.editProductPriceForm.value;
    this.productService
      .getProductDetail({
        id: formValue.product_id,
        site_id: this.appContext.user.company_id,
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const product = res.data.product || {};
          const product_units = product.product_units || [];
          const baseUnit = product_units.find(unit => unit.is_base_unit === true);
          const baseUnitName = baseUnit ? baseUnit.name : null;
          const productFormValue: any = {
            product_id: product.id,
            originalPrice: product.price || 0,
            image: product.image_url,
            name: product.name,
            // price_before_tax: formValue.price_before_tax || 0,
            // tax_value: formValue.tax_value || 0,
            unit: baseUnitName || '',
            price: formValue.price || 0,
            notes: formValue.notes,
          };

          this.onSave.emit(productFormValue);
          this.onCancel.emit();
        } else if (res && res.msg) {
          this.message.error(this.transloco.translate(res.msg));
        }
      });
  }
}
