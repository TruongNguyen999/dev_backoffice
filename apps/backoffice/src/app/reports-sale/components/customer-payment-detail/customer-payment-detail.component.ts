import { Component, OnInit } from '@angular/core';
import { IPaidByCustomerReportBody } from '@bepos/models-v1';
import { SaleService } from '@bo/core/services/data';
import { PaymentMethodService } from '@bo/core/services/data/payment-method.service';
import { groupBy } from 'lodash-es';
import { finalize } from 'rxjs/operators';

export interface IPaidByCustomerDetail {
  order_id: null | string;
  sale_no: null | string;
  sale_date: null | string;
  method_id: null | string;
  method_name: null | string;
  created_at: null | string;
  amount: string;
}
@Component({
  selector: 'be-customer-payment-detail',
  templateUrl: './customer-payment-detail.component.html',
  styleUrls: ['./customer-payment-detail.component.scss'],
})
export class CustomerPaymentDetailComponent implements OnInit {
  loadingSpin = false;

  paidByCustomerData: IPaidByCustomerDetail[] = [];
  groupByMethodName = [];

  constructor(
    private saleService: SaleService,
    private paymentMethod: PaymentMethodService,
  ) {}

  ngOnInit() {
    this.getPaidByCustomer(
      this.paymentMethod.customerId,
      this.paymentMethod.bodyRequest,
    );
  }

  getPaidByCustomer(customerId, request) {
    this.loadingSpin = true;
    const body = {
      customer_id: customerId,
      sites: request.sites,
      from: request.from,
      to: request.to,
      page: 1,
      size: 100000,
    } as IPaidByCustomerReportBody;
    this.saleService
      .retrievePaidByCustomer(body)
      .pipe(finalize(() => (this.loadingSpin = false)))
      .subscribe(
        item => {
          const paidByCustomerData = item.rows.map(rowItem => ({
            order_id: rowItem._order_id,
            sale_no: rowItem._sale_no,
            sale_date: rowItem._sale_date,
            method_id: rowItem._method_id,
            method_name: rowItem._method_name,
            created_at: rowItem._created_at,
            amount: rowItem._amount,
          }));
          this.groupByMethodName = this.groupData(paidByCustomerData);
        },
        () => {
          console.log('Having error when get list of payment detail !');
          this.loadingSpin = false;
        },
      );
  }

  groupData(array: any) {
    const sortArray = groupBy(array, i => i.method_name);
    const result = Object.entries(sortArray).map(([key, value]) => {
      return {
        methodName: key,
        value: value,
        total_amount: value.reduce((total, num) => {
          return total + parseFloat(num.amount);
        }, 0),
      };
    });
    return result;
  }
}
