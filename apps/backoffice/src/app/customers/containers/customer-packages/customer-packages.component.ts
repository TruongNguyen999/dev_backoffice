import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { IPackageVM, PackageStatus, StatusOrderMapping } from '@bepos/models-v1';
import { CustomerService } from '@bo/core/services/customer.service';
import { CustomerVM } from '@bo/customers/models/customer-vm';
import { groupBy } from 'lodash-es';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

function compareByStatus(status: string, targetStatus: string) {
  return StatusOrderMapping[status] - StatusOrderMapping[targetStatus];
}

@Component({
  selector: 'be-customer-packages',
  templateUrl: './customer-packages.component.html',
  styleUrls: ['./customer-packages.component.scss']
})
export class CustomerPackagesComponent implements OnInit, OnDestroy {
  @Input()
  get customer(): CustomerVM {
    return this._customer;
  }
  set customer(value: CustomerVM) {
    this._customer = value;
    this.getPackagesByCustomer()
  }
  private _customer: CustomerVM;

  packages: IPackageVM[] = [];
  groupedPackages: { name: string; packages: IPackageVM[] }[];
  isLoading = false;

  statuses = {
    [PackageStatus.InProgress]: 'package_in_progress',
    [PackageStatus.Pending]: 'package_pending',
    [PackageStatus.Completed]: 'package_completed',
    [PackageStatus.Deactivate]: 'package_deactivated',
    [PackageStatus.Expired]: 'package_expired'
  };

  private destroyed$ = new Subject<void>();

  constructor(private customerService: CustomerService) {}

  ngOnInit() {
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private getPackagesByCustomer() {
    const id = this._customer.id;
    this.isLoading = true;
    this.customerService.retrievePackagesByCustomer(id).pipe(
      takeUntil(this.destroyed$),
      finalize(() => this.isLoading = false)
    ).subscribe(packages => {
      this.packages = packages;
      const grouped = groupBy(packages, '_status');
      this.groupedPackages = Object.entries(grouped)
        .sort((a, b) => compareByStatus(a[0], b[0]))
        .map(entries => ({
        name: this.statuses[entries[0]],
        packages: entries[1]
      }));
    });
  }
}
