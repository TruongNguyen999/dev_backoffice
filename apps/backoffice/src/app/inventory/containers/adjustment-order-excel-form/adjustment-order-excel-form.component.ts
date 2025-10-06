import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IMPORT_STATUS, IMPORT_TYPES, IStockOrderDetailsResponse, IUploadProgress } from '@bepos/models-v1';
import { StockOrderService } from '@bo/core/services/data';
import { ImportService } from '@bo/core/services/data/import.service';
import { generatePushId, hashStrFromPushId } from '@bo/core/utils';
import { TranslocoService } from '@ngneat/transloco';
import { saveAs } from 'file-saver';
import { NzProgressStatusType } from 'ng-zorro-antd';
import { ConnectableObservable } from 'rxjs';
import { filter, finalize, first, publish, takeWhile, timeout } from 'rxjs/operators';

@Component({
  selector: 'be-adjustment-order-excel-form',
  templateUrl: './adjustment-order-excel-form.component.html',
  styleUrls: ['./adjustment-order-excel-form.component.scss'],
})
export class AdjustmentOrderExcelFormComponent implements OnInit {
  adjustmentForm: FormGroup;
  IMPORT_STATUS = IMPORT_STATUS;

  order: IStockOrderDetailsResponse;
  isLoading = false;
  showProgress = false;

  progressBarStatus: NzProgressStatusType = 'active';

  isDownloadingTemplate = false;
  uploadButtonDisabled = false;
  percent = 0;
  hasError = false;
  completed = false;

  status = IMPORT_STATUS.COMPLETED;
  error = 0;
  success = 0;
  errorMsg = '';
  feedback = '';

  constructor(
    private fb: FormBuilder,
    private stockOrderService: StockOrderService,
    private importService: ImportService,
    private transloco: TranslocoService,
    private router: Router,
  ) {
  }

  ngOnInit() {
    const hashedString = hashStrFromPushId(generatePushId());

    this.adjustmentForm = this.fb.group({
      orderNo: [{ value: `AO-${hashedString}`, disabled: true }, Validators.required],
      name: [null, Validators.required],
      site: [null, Validators.required],
    });
  }

  onSubmit() {
    this.isLoading = true;
    this.adjustmentForm.markAllAsTouched();
    const formValue = this.adjustmentForm.getRawValue();
    this.stockOrderService.createAdjustmentOrder({
      order_no: formValue.orderNo,
      to_site_id: formValue.site,
      from_site_id: formValue.site,
      ref: formValue.name,
      deliver_due: new Date().getTime(),
    }).subscribe(res => {
      this.fetchOrder(res.id);
    });
  }

  onNext(e) {
    e.preventDefault();

    this.router.navigate(['/inventory/adjustment-orders/detail', this.order.id]);
  }

  downloadTemplate() {
    this.isDownloadingTemplate = true;
    this.importService.downloadTemplate(IMPORT_TYPES.ADJUSTMENT_ORDER, `/${this.order.id}`).subscribe((blob) => {
      this.isDownloadingTemplate = false;
      saveAs(blob, `${this.transloco.translate('template.adjustment_order')}.xlsx`);
    });
  }

  onChangeFile = (file) => {
    this.showProgress = true;
    this.percent = 0;
    this.hasError = false;
    this.completed = false;
    this.uploadButtonDisabled = true;
    this.progressBarStatus = 'active';

    this.status = IMPORT_STATUS.PENDING;
    this.error = 0;
    this.success = 0;
    this.errorMsg = '';
    this.feedback = '';

    const MINUTES = 9;
    const TIMEOUT_MS = MINUTES * 3600;
    const progress$ = this.importService.importData(file, IMPORT_TYPES.ADJUSTMENT_ORDER, this.order.id).pipe(
      filter(progress => progress != null),
      takeWhile((progress: IUploadProgress) => progress.status !== IMPORT_STATUS.COMPLETED, true),
      timeout(TIMEOUT_MS),
      finalize(() => this.uploadButtonDisabled = false),
      publish<IUploadProgress>(),
      // takeUntil(this.destroyed$)
    ) as ConnectableObservable<IUploadProgress>;

    const completed$ = progress$.pipe(first(progress => progress.status === IMPORT_STATUS.COMPLETED));

    progress$.subscribe(progress => {
      const percent = parseFloat(
        ((progress.proceed || 0) * 100 / (progress.total || 1)).toFixed(0),
      );

      this.percent = percent === 100 ? 99 : percent;

      this.status = progress.status;
      this.error = progress.error;
      this.success = progress.success;
      this.errorMsg = progress.errMsg;
      this.feedback = progress.feedback;
    });

    completed$.subscribe(progress => {
      this.completed = true;
      this.hasError = progress.error > 0;
      this.progressBarStatus = this.hasError ? 'exception' : 'success';
      this.percent = 100;
    });

    progress$.connect();

    return false;
  };

  downloadErrorFile() {
    this.importService.downloadErrorFile(this.feedback);
  }

  fetchOrder(id: string) {
    this.stockOrderService
      .getOrderDetails({ id: id })
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe(order => {
        this.order = order;
        this.adjustmentForm.disable();
      });
  }
}
