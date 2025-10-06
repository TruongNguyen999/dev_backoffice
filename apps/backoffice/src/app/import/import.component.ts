import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { IMPORT_STATUS, IMPORT_TYPES, IUploadProgress } from '@bepos/models-v1';
import { ImportService } from '@bo/core/services/data/import.service';
import { ToastService } from '@bo/shared/services/toast.service';
import { TranslocoService } from '@ngneat/transloco';
import { saveAs } from 'file-saver';
import { NzProgressStatusType } from 'ng-zorro-antd';
import { ConnectableObservable, Subject } from 'rxjs';
import {
  filter,
  finalize,
  first,
  publish,
  takeWhile,
  timeout,
} from 'rxjs/operators';

const MINUTES = 9;
const TIMEOUT_MS = MINUTES * 3600;

@Component({
  selector: 'be-import',
  templateUrl: './import.component.html',
  styleUrls: ['./import.component.scss'],
})
export class ImportComponent implements OnInit, OnDestroy {
  @Input() type: IMPORT_TYPES;
  @Input() templateTitle = '';
  @Input() title = '';

  IMPORT_STATUS = IMPORT_STATUS;

  isDownloadingTemplate = false;

  uploadButtonDisabled = false;
  showProgress = false;
  percent = 0;

  progressBarStatus: NzProgressStatusType = 'active';

  hasError = false;
  completed = false;

  status = IMPORT_STATUS.COMPLETED;
  error = 0;
  success = 0;
  errorMsg = '';
  feedback = '';

  destroyed$ = new Subject<void>();

  constructor(
    private importService: ImportService,
    private transloco: TranslocoService,
    private toast: ToastService,
  ) {}

  ngOnInit() {}

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  downloadTemplate() {
    this.isDownloadingTemplate = true;
    this.importService.downloadTemplate(this.type).subscribe(blob => {
      this.isDownloadingTemplate = false;
      saveAs(blob, `${this.transloco.translate('template.' + this.type)}.xlsx`);
    });
  }

  onChange($event: Event) {
    const element = $event.target as HTMLInputElement;
    const file = element.files[0];
    const acceptedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    this.showProgress = true;
    this.beforeUploading();

    const progress$ = this.importService.importData(file, this.type).pipe(
      filter(progress => progress != null),
      takeWhile(
        (progress: IUploadProgress) =>
          progress.status !== IMPORT_STATUS.COMPLETED,
        true,
      ),
      timeout(TIMEOUT_MS),
      finalize(() => (this.uploadButtonDisabled = false)),
      publish<IUploadProgress>(),
      // takeUntil(this.destroyed$)
    ) as ConnectableObservable<IUploadProgress>;

    const completed$ = progress$.pipe(
      first(progress => progress.status === IMPORT_STATUS.COMPLETED),
    );

    progress$.subscribe(progress => {
      const percent = parseFloat(
        (((progress.proceed || 0) * 100) / (progress.total || 1)).toFixed(0),
      );

      this.percent = percent === 100 ? 99 : percent;

      this.status = progress.status;
      this.error = progress.error;
      this.success = progress.success;
      this.errorMsg = progress.errMsg;
      this.feedback = progress.feedback;
    });

    completed$.subscribe(progress => {
      console.log(progress);
      this.completed = true;
      this.hasError = progress.error > 0;
      this.errorMsg = progress.errMsg;
      this.progressBarStatus =
        this.hasError || this.errorMsg ? 'exception' : 'success';
      this.percent = 100;
    });

    progress$.connect();
  }

  downloadErrorFile() {
    this.importService.downloadErrorFile(this.feedback);
  }

  beforeUploading() {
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
  }

  onUploadButtonClick(inputEl: HTMLInputElement) {
    inputEl.click();
  }
}
