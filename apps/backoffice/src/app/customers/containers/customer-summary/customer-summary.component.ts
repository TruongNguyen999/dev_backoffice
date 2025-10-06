import { Component, Input, OnInit } from '@angular/core';
import { ICustomerRequest } from '@bo/core/models/crm';
import { CustomerDetailsService } from '@bo/customers/services/customer-details.service';
import { CustomerVM } from '../../models/customer-vm';

@Component({
  selector: 'be-customer-summary',
  templateUrl: './customer-summary.component.html',
  styleUrls: ['./customer-summary.component.scss']
})
export class CustomerSummaryComponent implements OnInit {

  @Input() firestoreCustomer: ICustomerRequest;

  @Input()
  get customer(): CustomerVM {
    return this._customer;
  }
  set customer(value: CustomerVM) {
    this._customer = value;
  }
  private _customer: CustomerVM;

  visibleCustomerModal = false;

  constructor(
    // private modalService: NzModalService,
    // private transloco: TranslocoService,
    // private injector: Injector,
    // private customerService: CustomerService,
    private detailsService: CustomerDetailsService,
    // private appContext: AppContext,
    // private authService: AuthService,
  ) { }

  ngOnInit() {}

  onEditClick() {
    this.visibleCustomerModal = true;

    // this.modalService.create({
    //   nzTitle: this.transloco.translate('edit'),
    //   nzContent: CustomerFormComponent,
    //   nzComponentParams: {
    //     customerId: this.customer.original.id,
    //     customer: this.customer.original,
    //     injector: this.injector,
    //   },
    //   nzOkText: this.transloco.translate('save'),
    //   nzOnOk: (instance: CustomerFormComponent) => {
    //     const formValue = instance.formGroup.value;
    //     const customerData = {
    //       ...formValue,
    //       dob: formValue.dob ? formValue.dob.getTime() : null,
    //     };
    //
    //     this.appContext.user$.pipe(
    //       switchMap(info => {
    //         return this.customerService.update(
    //           this.customer.id,
    //           customerData,
    //           info.employee_id,
    //           this.authService.user.uid,
    //         )
    //       }),
    //       tap(() => this.detailsService.loadCustomer())
    //     ).subscribe();
    //   }
    // })
  }

  onCloseModal() {
    this.visibleCustomerModal = false;
    this.detailsService.loadCustomer()
  }
}
