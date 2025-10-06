import { Component, OnDestroy, OnInit } from '@angular/core';
import { ICustomerRequest } from '@bo/core/models/crm';
import { HeaderService } from '@bo/core/services/header.service';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { CustomerDetailsService } from '../../services/customer-details.service';

@Component({
  selector: 'be-customer-details',
  templateUrl: './customer-details.component.html',
  styleUrls: ['./customer-details.component.scss'],
  providers: [
    CustomerDetailsService,
  ]
})
export class CustomerDetailsComponent implements OnInit, OnDestroy {

  activeTab = 0;

  tabs = [
    'crm.tabs.summary',
    'crm.tabs.top_ten',
    'crm.tabs.packages',
    'crm.tabs.appointments_history',
    'crm.tabs.sales_history',
  ];

  get customer(): CustomerVM {
    return this.detailsService.customer;
  }
  get firestoreCustomer(): ICustomerRequest {
    return this.detailsService.firestoreCustomer;
  }

  constructor(
    private detailsService: CustomerDetailsService,
    private header: HeaderService,
  ) { }

  ngOnInit() {
    this.detailsService.loadCustomer();
    this.header.title = 'customer_detail';
  }

  ngOnDestroy() {
    this.header.title = '';
  }

}
