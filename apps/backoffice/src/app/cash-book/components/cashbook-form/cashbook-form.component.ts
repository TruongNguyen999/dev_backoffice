import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TransType } from '@bepos/models-v1';
import { TranslocoService } from '@ngneat/transloco';
import { endOfToday } from 'date-fns';
import { IVoucherForm } from '../../models/voucher';

type ValuesAreAny<T> = {
  [p in keyof T]: any;
};

@Component({
  selector: 'be-cashbook-form',
  templateUrl: './cashbook-form.component.html',
  styleUrls: ['./cashbook-form.component.scss'],
})
export class CashbookFormComponent implements OnInit, OnDestroy {
  pendingValue = [];

  @Input() transactionNumber: string;
  @Input() transactionType: TransType;

  @Input() saveButton = 'save';
  @Input() isSaving = false;

  @Input()
  get disabled(): boolean {
    return this._disabled;
  }

  set disabled(value: boolean) {
    this._disabled = value;

    if (this.form) {
      const fn = !!value ? this.form.disable : this.form.enable;
      fn.call(this.form);
      this.form.get('type').disable();
      this.cdr.detectChanges();
    }
  }

  private _disabled = false;

  @Input()
  get cashbook(): IVoucherForm {
    return this._cashbook;
  }

  set cashbook(value: IVoucherForm) {
    this._cashbook = value;
    if (this.form && !!value) {
      this.form.patchValue({
        takings_id: value.takings_id,
        type: value.type,
        amount: value.amount,
        name: value.name,
        paymentMethod: value.paymentMethod,
        dateTime: value.dateTime,
        notes: value.notes,
        status: value.status,
        site_id: value.site_id,
        is_new: value.is_new,
        active: value.active,
      });
    }
  }

  private _cashbook: IVoucherForm;
  @Input() isLoading = false;

  @Output() save = new EventEmitter<IVoucherForm>();
  @Output() cancel = new EventEmitter();

  TransType = TransType;

  form: FormGroup;

  get transType(): FormControl {
    return this.form.get('type') as FormControl;
  }

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private transloco: TranslocoService,
  ) {
  }

  ngOnInit() {
    this.form = this.createFormGroup();
  }

  ngOnDestroy(): void {
  }

  tryParseJson(value: string) {
    try {
      return JSON.parse(value);
    } catch (e) {
      return value;
    }
  }

  isFuture = (date: Date) => {
    if (!date) {
      return false;
    }

    return !(
      date <= endOfToday()
    );
  };

  onSaveClick() {
    if (this.form.invalid) {
      return this.form.markAllAsTouched();
    }

    this.save.emit(this.form.getRawValue());
  }

  private createFormGroup() {
    return this.fb.group({
      takings_id: [{ value: this.transactionNumber, disabled: false }],
      dateTime: [null],
      name: [null],
      paymentMethod: [null],
      //type: [{ value: this.transloco.translate(this.transactionType), disabled: true }],
      type: [{ value: this.transactionType, disabled: true }],
      site_id: [null],
      status: [null],
      notes: [null],
      active: [null],
      is_new: [null],
      amount: [0, Validators.required],
    });
  }
}
