import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { StorageKey, StorageService } from '@bo/core/services';
import { LabelPrinterService } from '@bo/core/services/label-printers/label-printer.service';
import { LABEL_TYPES } from '@bo/core/services/label-printers/shared';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { startWith } from 'rxjs/operators';
import { IProductInfo } from './models/product-info';

@Component({
  selector: 'be-label-printer',
  templateUrl: './label-printer.component.html',
  styleUrls: ['./label-printer.component.scss'],
  providers: [LabelPrinterService],
})
export class LabelPrinterComponent implements OnInit {
  private _productInfo: IProductInfo | null;
  private productInfo$ = new BehaviorSubject<IProductInfo | null>(null);
  @Input() visible = false;
  @Input()
  set productInfo(v: IProductInfo | null) {
    this._productInfo = v;
    this.productInfo$.next(v);
  }
  get productInfo() {
    return this._productInfo;
  }
  @Output() cancel = new EventEmitter();

  disablePrint = false;

  printForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private i18nCurrency: I18nCurrencyPipe,
    private labelPrinterService: LabelPrinterService,
    private storage: StorageService,
  ) {}

  ngOnInit() {
    this.printForm = this.fb.group({
      quantity: 1,
      labelTemplate: LABEL_TYPES.TSC31,
    });
    this.setLabelTemplateValidators();

    this.storage.get(StorageKey.PrintLabelTemplate).subscribe(template => {
      this.printForm.patchValue({
        labelTemplate: template || LABEL_TYPES.TSC31,
      });
    });
  }

  setLabelTemplateValidators() {
    const templateControl = this.printForm.get('labelTemplate') as FormControl;
    const control$ = templateControl.valueChanges.pipe(
      startWith<string, string>(null)
    );
    combineLatest([control$, this.productInfo$]).subscribe(
      ([template, productInfo]) => {
        this.disablePrint =
          template === LABEL_TYPES.JEWELRY &&
          productInfo &&
          (productInfo.bar_code || '').length > 8;
      },
    );
  }

  onCloseModal() {
    this.printForm.patchValue({ quantity: 1 });
    this.cancel.emit();
  }

  async onPrintBarCode() {
    if (this.disablePrint) {
      return;
    }

    const { quantity, labelTemplate } = this.printForm.value;
    if (!quantity) {
      return;
    }

    this.storage.set(StorageKey.PrintLabelTemplate, labelTemplate).subscribe();
    await this.labelPrinterService.open(
      {
        name: this.productInfo.name,
        barcode: this.productInfo.bar_code,
        attributes: this.productInfo.variant || '',
        price: this.productInfo.price
          ? this.i18nCurrency.transform(+this.productInfo.price)
          : '',
        numberOfBarcode: quantity,
      },
      labelTemplate,
    );

    this.onCloseModal();
  }
}
