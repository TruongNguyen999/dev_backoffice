import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { StockOrderService } from '@bo/core/services/data';
import { generatePushId, hashStrFromPushId } from '@bo/core/utils';

@Component({
  selector: 'be-adjustment-order-barcode-form',
  templateUrl: './adjustment-order-barcode-form.component.html',
  styleUrls: ['./adjustment-order-barcode-form.component.scss'],
})
export class AdjustmentOrderBarcodeFormComponent implements OnInit {

  adjustmentForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private stockOrderService: StockOrderService,
    private router: Router,
  ) {
  }

  onSubmit() {
    this.adjustmentForm.markAllAsTouched();
    const formValue = this.adjustmentForm.getRawValue();
    console.log(formValue.orderNo);
    this.stockOrderService.createAdjustmentOrder({
      order_no: formValue.orderNo,
      to_site_id: formValue.site,
      from_site_id: formValue.site,
      ref: formValue.name,
      deliver_due: new Date().getTime(),
    }).subscribe(res => {
      this.router.navigate(['/inventory/adjustment-orders/detail', res.id]);
    });
  }

  ngOnInit() {
    const hashedString = hashStrFromPushId(generatePushId());

    this.adjustmentForm = this.fb.group({
      orderNo: [{ value: `AO-${hashedString}`, disabled: true }, Validators.required],
      name: [null, Validators.required],
      site: [null, Validators.required],
    });
  }

}
