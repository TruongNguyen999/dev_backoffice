import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IVoucherForm } from '@bo/cash-book/models/voucher';
import { CashBookFormService } from '@bo/cash-book/services/cash-book-form.service';
import { AppContext } from '@bo/core/services/app-context.service';
import { CashBookService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-edit-cashbook-form',
  templateUrl: './edit-cashbook-form.component.html',
  styleUrls: ['./edit-cashbook-form.component.scss'],
})
export class EditCashbookFormComponent implements OnInit, OnDestroy {
  cashbook: IVoucherForm;

  isUpdating = false;
  isFormDisabled: boolean;
  canAddItem: boolean;

  get id(): string {
    return this.route.snapshot.paramMap.get('id');
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cashbookService: CashBookService,
    private formService: CashBookFormService,
    private appContext: AppContext,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private header: HeaderService,
  ) {}

  ngOnInit() {
    if (!this.id) {
      return this.backToMain();
    }
    this.header.title = 'edit_cashbook';
    this.cashbookService
      .retrieveCashBookDetail({
        id: this.id,
      })
      .subscribe(
        res => {
          if (res && res.data && res.data.ProductCategory) {
            const values = res.data.ProductCategory || {};
            this.cashbook = this.formService.cashBookToForm({
              cashbook: values as any,
            });
          } else if (res && res.error && res.msg) {
            this.message.error(this.transloco.translate(res.msg));
          }
        },
        err => {
          this.message.error(this.transloco.translate(err));
        },
      );
  }

  ngOnDestroy() {
    this.header.title = '';
  }

  onSaveClick(formValue: IVoucherForm) {
    const cashbook = this.formService.toVoucher({
      formValue: formValue,
      id: this.id,
    });

    this.isUpdating = true;
    this.cashbookService
      .updateCashBook(this.id, cashbook)
      .pipe(finalize(() => (this.isUpdating = false)))
      .subscribe(
        res => {
          if (res && res.data && res.data.updateCashMovement) {
            this.message.success(this.transloco.translate('update_success'));
            this.router.navigate([
              '/cash-book/cashbook/edit',
              res.data.updateCashMovement['id'],
            ]);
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
