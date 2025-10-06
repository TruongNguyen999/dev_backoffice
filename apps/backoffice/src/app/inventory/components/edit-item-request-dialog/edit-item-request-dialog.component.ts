import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ProductInfo } from '../common-product-info/common-product-info.component';

@Component({
  selector: 'be-edit-item-request-dialog',
  templateUrl: './edit-item-request-dialog.component.html',
  styleUrls: ['./edit-item-request-dialog.component.scss']
})
export class EditItemRequestDialogComponent implements OnInit {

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

  constructor(
    private fb: FormBuilder,
  ) {
    this.formGroup = this.createForm();
  }

  ngOnInit() {
  }

  createForm() {
    return this.fb.group({
      quantity: 1,
    });
  }

}
