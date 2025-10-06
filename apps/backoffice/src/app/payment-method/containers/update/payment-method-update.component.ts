import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { PaymentMethodService } from '@bo/core/services/data/payment-method.service';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { Site } from '@bepos/models-v1';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'app-payment-method-update',
  templateUrl: './payment-method-update.component.html',
  styleUrls: ['./payment-method-update.component.scss'],
})
export class PaymentMethodUpdateComponent implements OnInit {
  @Input() paymentMethodId: string;
  form: FormGroup;
  loading = false;
  siteList: Site[] = [];

  constructor(
    private fb: FormBuilder,
    private modalRef: NzModalRef,
    private paymentMethodService: PaymentMethodService,
    private siteService: SiteService,
    private message: NzMessageService,
  ) {
    this.form = this.fb.group({
      name: [''],
      notes: [''],
      allow_on_pos: [false],
      ignore_counting_when_reconciling: [false],
      use_as_record_payment: [false],
      active: [false],
      type: ['custom'],
      applicable_sites: [[]],
      can_refund: [false],
      can_partial_refund: [false],
      allow_for_delivery: [false],
      available_for_platform: [false], // custom tạm để map từ "available_for_platform": "all"
    });
  }

  ngOnInit(): void {
    if (this.paymentMethodId) {
      this.loadSites(() => this.loadPaymentMethod(this.paymentMethodId));
    }
  }

  loadSites(callback?: () => void): void {
    const body = { limit: 1000, page: 1 };
    this.siteService.getAllSite(body).subscribe({
      next: res => {
        this.siteList = res && res.data && res.data.Sites ? res.data.Sites : [];
        if (callback) callback();
      },
    });
  }

  loadPaymentMethod(id: string): void {
    this.loading = true;
    this.paymentMethodService.findOne(id).subscribe({
      next: method => {
        if (method) {
          this.form.patchValue({
            name: method.name,
            notes: method.notes,
            allow_on_pos: method.allow_on_pos,
            ignore_counting_when_reconciling:
              method.ignore_counting_when_reconciling,
            use_as_record_payment: method.use_as_record_payment || false,
            active: method.active,
            type: method.type || 'custom',
            applicable_sites: method.applicable_sites || [],
            can_refund: method.can_refund,
            can_partial_refund: method.can_partial_refund,
            allow_for_delivery: method.allow_for_delivery,
          });
        }
        this.loading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formValue = this.form.value;

      const extendedData = {
        ...formValue,
        available_for_platform: formValue.available_for_platform_all
          ? 'all'
          : 'pos_only',

        // default các giá trị boolean
        is_default: false,
        is_electronic: false,
        is_integrated_payment: false,
        is_system: false,
      };

      // Mapping từ type sang các flag boolean
      switch (formValue.type) {
        case 'system':
          extendedData.is_system = true;
          break;
        case 'integrated':
          extendedData.is_integrated_payment = true;
          break;
        case 'custom':
          extendedData.is_default = true;
          break;
        case 'electronic':
          extendedData.is_electronic = true;
          break;
      }
      this.paymentMethodService
        .update(this.paymentMethodId, extendedData)
        .subscribe({
          next: () => {
            this.message.success('Chỉnh sửa phương thức thanh toán thành công');
            this.modalRef.close('success');
          },
        });
    }
  }

  onCancel(): void {
    this.modalRef.destroy();
  }
}
