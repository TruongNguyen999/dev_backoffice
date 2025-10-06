import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { IRowData } from '@bo/shared/models/table';
import { VoucherService } from '@bo/core/services/data';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef } from 'ng-zorro-antd';

@Component({
  selector: 'app-create-voucher',
  templateUrl: './create-voucher.component.html',
  styleUrls: ['./create-voucher.component.scss'],
})
export class CreateVoucherComponent implements OnInit {
  voucherForm!: FormGroup;
  isLoading = false;
  destroyed$ = new Subject<void>();
  rows: IRowData[] = [];
  branchList: { id: string; name: string }[] = [];
  formattedDiscountValue = '';

  constructor(
    private fb: FormBuilder,
    private voucherService: VoucherService,
    private message: NzMessageService,
    private modalRef: NzModalRef<CreateVoucherComponent>,
  ) {}
  onCancel(): void {
    this.modalRef.destroy(); // hoặc .close()
  }
  ngOnInit(): void {
    this.voucherForm = this.fb.group({
      code: [''],
      price: [0],
      discountValue: [0],
      type: ['discount'],
      discountType: ['percent'],
      startDate: [null],
      startTime: [null],
      endDate: [null],
      endTime: [null],
      note: [''],
      status: ['new'],
    });
  }
  onDiscountValueChange(value: string): void {
    // Bỏ hết ký tự không phải số
    const raw = value.replace(/\D/g, '');

    // Format hiển thị lại
    this.formattedDiscountValue = raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    // Cập nhật vào form với giá trị thật (number)
    this.voucherForm
      .get('discountValue')
      .setValue(Number(raw), { emitEvent: false });
  }

  onSubmit(): void {
    if (this.voucherForm.valid) {
      const raw = this.voucherForm.value;

      const start_on = this.combineDateTime(raw.startDate, raw.startTime);
      const end_on = this.combineDateTime(raw.endDate, raw.endTime);

      if (!start_on || !end_on) {
        this.message.warning(
          'Vui lòng chọn đầy đủ thời gian bắt đầu và kết thúc.',
        );
        return;
      }
      if (raw.discountType === 'percent' && raw.discountValue > 100) {
        this.message.warning(
          'Giá trị giảm giá theo phần trăm không được lớn hơn 100%.',
        );
        return;
      }
      const body: any = {
        code: raw.code,
        type: raw.type,
        discount_type: raw.discountType,
        start_on,
        end_on,
        note: raw.note,
        status: raw.status,
      };

      // ✅ Luôn lưu discount_value, bất kể discountType
      body.discount_value = raw.discountValue;

      if (raw.discountType === 'amount') {
        body.price = raw.discountValue; // Giá trị giảm trực tiếp
      } else {
        body.price = raw.price; // Giá trị gốc (khi giảm theo phần trăm)
      }

      this.voucherService.createVoucher(body).subscribe({
        next: res => {
          console.log('Respone :', res);
          if (res.error) {
            this.message.error(res.msg);
            return;
          }
          this.message.success('Tạo voucher thành công!');
          this.modalRef.close(true);
        },
        error: err => {
          this.message.error('Tạo voucher thất bại. Vui lòng thử lại.');
          console.error('❌ Create voucher error:', err);
        },
      });
    } else {
      this.message.warning('Vui lòng nhập đầy đủ thông tin hợp lệ.');
    }
  }

  private combineDateTime(date: any, time: any): string | null {
    if (!date || !time) return null;

    const d = new Date(date);
    const t = new Date(time);

    d.setHours(t.getHours());
    d.setMinutes(t.getMinutes());
    d.setSeconds(0);

    return d.toISOString();
  }
}
