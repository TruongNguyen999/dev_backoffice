import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Site } from '@bepos/models-v1';
import { PaymentMethodService } from '@bo/core/services/data/payment-method.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { NzMessageService, NzModalRef } from 'ng-zorro-antd';

@Component({
  selector: 'app-payment-method-create',
  templateUrl: './payment-method-create.component.html',
  styleUrls: ['./payment-method-create.component.scss'],
})
export class PaymentMethodCreateComponent implements OnInit {
  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private paymentMethodService: PaymentMethodService,
    private modalRef: NzModalRef,
    private siteService: SiteService,
    private message: NzMessageService,
  ) {}
  siteList: Site[] = [];

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      applicable_sites: [[]],
      allow_on_pos: [true],
      use_as_record_payment: [false],
      notes: [''],
      type: [null],
    });
    this.loadSites();
  }
  loadSites() {
    const body = {
      limit: 50000, // hoặc tuỳ theo nhu cầu
      page: 1,
      search: '',
    };
    this.siteService.getAllSite(body).subscribe(res => {
      this.siteList = res.data.Sites || [];
    });
  }
  onSubmit(): void {
    if (this.form.valid) {
      const formValue = this.form.value;
      const extendedPayload = {
        ...formValue,
        is_default: false,
        is_electronic: false,
        is_integrated_payment: false,
        is_system: false,
      };

      switch (formValue.type) {
        case 'system':
          extendedPayload.is_system = true;
          break;
        case 'integrated':
          extendedPayload.is_integrated_payment = true;
          break;
        case 'custom':
          extendedPayload.is_default = true;
          break;
        case 'electronic':
          extendedPayload.is_electronic = true;
          break;
      }

      this.paymentMethodService.create(extendedPayload).subscribe(() => {
        this.message.success('Thêm mới phương thức thanh toán thành công');
        this.modalRef.close('success');
      });
    }
  }

  onCancel(): void {
    this.modalRef.close(); // đóng modal khi bấm bỏ qua
  }
}
