import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { IBookingItem, PackageStatus } from '@bepos/models-v1';
import { ScheduleService } from '@bo/core/services/data/schedule.service';
import { find, findIndex } from 'lodash-es';
import { ReplaySubject, Subject } from 'rxjs';
import { finalize, take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-select-booking-services-from-package',
  templateUrl: './select-booking-services-from-package.component.html',
  styleUrls: ['./select-booking-services-from-package.component.scss'],
})
export class SelectBookingServicesFromPackageComponent implements OnInit, OnDestroy {

  @Input() formGroup: FormGroup;
  @Input() bookingItems: IBookingItem[];
  @Input() disabledRemoveService = false;

  get customer_id() {
    return this.formGroup.get('customer_id') as FormControl;
  }
  get site_id() {
    return this.formGroup.get('site_id') as FormControl;
  }
  get start_date() {
    return this.formGroup.get('start_date') as FormControl;
  }

  get packageId() {
    return this.packageForm.get('id') as FormControl;
  }

  alreadyPackages$ = new ReplaySubject(1);
  destroyed$ = new Subject<void>();

  isLoading = false;

  customerPackages = [];

  packageForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private scheduleService: ScheduleService
  ) {
  }

  ngOnInit(): void {
    this.packageForm = this.fb.group({
      id: this.bookingItems.length ? this.bookingItems[0].redeem_with_package_id : null
    });
    this.onInitial();
    this.onCustomerChange();
    this.onPackageChange();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onInitial() {
    this.getCustomerPackages(this.customer_id.value);
    this.getPackageItems(this.packageId.value);
  }

  onCustomerChange() {
    this.customer_id.valueChanges.subscribe(() => {
      this.getCustomerPackages(this.customer_id.value);
    });
  }

  onPackageChange() {
    this.packageId.valueChanges
      .pipe(
        takeUntil(this.destroyed$)
      )
      .subscribe(id => {
        this.bookingItems.splice(0, this.bookingItems.length);
        this.getPackageItems(id);
      });
  }

  getCustomerPackages(customer_id: string) {
    if (!customer_id) return;
    this.isLoading = true;
    this.scheduleService.getCustomerPackages({ customer_id })
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => this.isLoading = false)
      )
      .subscribe(({ rows }) => {
        this.customerPackages = rows.filter(i => i._status === PackageStatus.InProgress || i._status === PackageStatus.Pending);
        this.alreadyPackages$.next(true);
      });
  }

  getPackageItems(package_id: string) {
    this.alreadyPackages$
      .pipe(
        take(1),
        takeUntil(this.destroyed$)
      )
      .subscribe(() => {
        const pkg = find(this.customerPackages, p => p._id === package_id);
        const pkgItems = pkg ? pkg._items || [] : [];

        const _bookingItems = this.bookingItems;

        pkgItems.forEach((item, index) => {
          const bookingItem = find(_bookingItems, bi => bi.product_id === item.id);
          const tmpItem = {
            ...(bookingItem || {}),
            ...item,
            product_id: bookingItem ? bookingItem.product_id : item.id,
            checked: !!bookingItem,
            employee_id: bookingItem ? bookingItem.employee_id : null,
            staff: bookingItem ? bookingItem.staff || [] : [],
            redeem_with_package_id: package_id,
            redeem_with_package_item_id: item.id,
            __is_new: !!!bookingItem,
            id: bookingItem ? bookingItem.id || null : null,
          };
          if (this.bookingItems[index]) {
            this.bookingItems[index] = tmpItem;
          } else {
            this.bookingItems.push(tmpItem);
          }
        });
      });
  }

  onToggleCheckBox(product_id: string) {
    const index = findIndex(this.bookingItems, bi => bi.product_id === product_id);
    if (index === -1) return;
    const checked = this.bookingItems[index].checked;
    this.bookingItems[index].checked = !checked;
  }
}
