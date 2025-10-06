import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ProductInfo } from '../common-product-info/common-product-info.component';

@Component({
  selector: 'be-add-item-dialog',
  templateUrl: './add-item-dialog.component.html',
  styleUrls: ['./add-item-dialog.component.scss']
})
export class AddItemDialogComponent implements OnInit {
  @Input() showReason = false;
  @Input() minimumQuantity = 0;

  get product(): ProductInfo {
    return this._product;
  }
  @Input() set product(value: ProductInfo) {
    this._product = value;
    if (this.formGroup) {
      this.formGroup.patchValue(value);
    }
  }
  private _product: ProductInfo;

  formGroup: FormGroup;

  get value() {
    return this.formGroup.value;
  }

  set value({ quantity }) {
    if (this.formGroup) {
      this.formGroup.patchValue({
        quantity
      });
    }
  }

  constructor(
    private fb: FormBuilder,
  ) {
    this.formGroup = this.createForm();
  }

  ngOnInit() {}

  createForm() {
    return this.fb.group({
      quantity: 1,
      supplyPrice: 0,
      saveSupplyPrice: true,
      action: 'newstock'
    });
  }

}
