import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TransType } from '@bepos/models-v1';
import { CashBookService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';
import { IVoucherForm } from '../../models/voucher';
import { CashBookFormService } from '../../services/cash-book-form.service';

const DEFAULT_PREFIX = {
  [TransType.Debit]: 'PT',
  [TransType.Credit]: 'PC',
};

const acceptableTypes = Object.values(TransType) as TransType[];

@Component({
  selector: 'be-create-cashbook-form',
  templateUrl: './create-cashbook-form.component.html',
  styleUrls: ['./create-cashbook-form.component.scss'],
})
export class CreateCashbookFormComponent implements OnInit, OnDestroy {
  isLoading = false;

  transNo = `${
    DEFAULT_PREFIX[this.transType]
  }-${this.formService.generateTransNo()}`;

  isCreating = false;
  canAddItem: boolean;

  get transType(): TransType {
    return this.route.snapshot.paramMap.get('type') as TransType;
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private formService: CashBookFormService,
    private cashbookService: CashBookService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private header: HeaderService,
  ) {}

  ngOnInit() {
    if (!acceptableTypes.includes(this.transType)) {
      return this.router.navigate(['/cash-book']);
    }

    // this.appContext.companySettings$.pipe(
    //   map(settings => settings.allow_add_product_to_cashbook),
    // ).subscribe(canAddProduct => {
    //   if (this.transType === TransType.Credit) {
    //     this.header.title = 'receipt-cashbook';
    //     return this.canAddItem = false;
    //   }
    //   this.header.title = 'payment-cashbook';
    //   return this.canAddItem = canAddProduct;
    // });
    if (this.transType === TransType.Credit) {
      this.header.title = 'receipt-cashbook';
      return (this.canAddItem = false);
    }
    this.header.title = 'payment-cashbook';
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  onSaveClick(formValue: IVoucherForm) {
    const cashbook = this.formService.toVoucher({
      formValue: formValue,
    });

    this.isCreating = true;
    this.cashbookService
      .createCashBook(cashbook)
      .pipe(finalize(() => (this.isCreating = false)))
      .subscribe(
        res => {
          if (res && res.data && res.data.newCashMovement) {
            this.message.success(this.transloco.translate('update_success'));
            this.router.navigate(['/cash-book/cashbook/edit', res.data.newCashMovement['id']]);
          } else if (res && res.error && res.msg) {
            this.message.error(this.transloco.translate(res.msg));
          }
        },
        err => {
          this.message.error(this.transloco.translate(err));
        },
      );
  }

  onCancelClick() {
    this.backToMain();
  }

  private backToMain() {
    return this.router.navigate(['/cash-book']);
  }
}
