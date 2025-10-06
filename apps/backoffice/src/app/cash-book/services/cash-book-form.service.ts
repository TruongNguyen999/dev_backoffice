import { Injectable } from '@angular/core';
import { ICashBookVoucher, TransSource, VoucherState } from '@bepos/models-v1';
import { format } from 'date-fns';
import { IVoucherForm } from '../models/voucher';

@Injectable({
  providedIn: 'root',
})
export class CashBookFormService {
  constructor() {}

  toVoucher(params: {
    formValue: IVoucherForm;
    id?: string;
  }): ICashBookVoucher {
    const { id, formValue } = params;

    return {
      ...(id ? { id } : {}),

      takings_id: formValue.takings_id,
      name: formValue.name,
      type: formValue.type,
      amount: formValue.amount,
      notes: formValue.notes,
      status: formValue.status,
      site_id: formValue.site_id,
      is_new: formValue.is_new,
      active: formValue.active,
      dateTime: formValue.dateTime,
      paymentMethod: formValue.paymentMethod
    };
  }

  cashBookToForm(params: { cashbook: ICashBookVoucher }): IVoucherForm {
    const { cashbook } = params;

    return {
      takings_id: cashbook.takings_id,
      name: cashbook.name,
      type: cashbook.type,
      site_id: cashbook.site_id,
      amount: cashbook.amount,
      notes: cashbook.notes,
      status: cashbook.status,
      is_new: cashbook.is_new,
      active: cashbook.active,
      dateTime: cashbook.dateTime,
      paymentMethod: cashbook.paymentMethod
    };
  }

  generateTransNo(): string {
    return (
      //format(new Date(), 'yyMMddHHSS') + Math.floor(Math.random() * 99) + 1
      format(new Date(), 'dHHSS') + Math.floor(Math.random() * 99) + 1
    );
  }
}
