import { Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ICustomerRequest } from '@bo/core/models/crm';
import { CustomerService } from '@bo/core/services/customer.service';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { switchMap } from 'rxjs/operators';

@Injectable()
export class CustomerDetailsService {

  customer: CustomerVM;
  firestoreCustomer: ICustomerRequest;

  constructor(
    private customerService: CustomerService,
    private route: ActivatedRoute,
  ) {
  }

  loadCustomer() {
    this.route.paramMap.pipe(
      switchMap(params => this.customerService.getCustomerDetail(params.get('customerId'))),
    ).subscribe((customer: ICustomerRequest) => {
      this.customer = CustomerVM.fromFirebaseModel(customer);
      this.firestoreCustomer = customer;
    });
  }
}
