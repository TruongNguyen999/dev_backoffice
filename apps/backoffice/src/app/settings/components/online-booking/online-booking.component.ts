import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { AppContext } from '@bo/core/services/app-context.service';
import { encrypted } from '@bo/core/utils';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { combineLatest } from 'rxjs';
import { startWith } from 'rxjs/operators';

@Component({
  selector: 'be-online-booking',
  templateUrl: './online-booking.component.html',
  styleUrls: ['./online-booking.component.scss'],
})
export class OnlineBookingComponent implements OnInit {

  selectedBookingColor = '#FC287A';
  selectedOrderColor = '#FC287A';
  bookingButtonText = 'Book now';
  orderButtonText = 'Order now';
  bookingButtonPreview = '';
  orderButtonPreview = '';
  onlineBookingLink: string;
  onlineOrderLink = '';

  rootUrl = location.protocol + '//' + location.host;

  bookingWidgetForm: FormGroup;
  get bookingWidgetScript(): FormControl {
    return this.bookingWidgetForm.get('bookingScript') as FormControl;
  }

  get orderWidgetScript(): FormControl {
    return this.bookingWidgetForm.get('orderScript') as FormControl;
  }

  constructor(
    private message: NzMessageService,
    private transloco: TranslocoService,
    private appContext: AppContext,
    private fb: FormBuilder,
  ) {
  }

  ngOnInit() {
    this.bookingWidgetForm = this.fb.group({
      language: 'vi',
      elementId: '',
      bookingScript: '',
      orderScript: '',
    });

    this.bookingWidgetScript.disable();
    this.orderWidgetScript.disable();

    this.watchWidgetFormChange();
    this.watchLangAndCompanyIdChange();

  }

  watchLangAndCompanyIdChange() {
    combineLatest([
      this.appContext.companyId$,
      this.transloco.langChanges$,
    ]).subscribe(([companyId, lang]) => {
      this.onlineBookingLink = `${this.rootUrl}/online-booking?id=${encrypted(companyId)}&lang=${lang}&flow=booking`;
      this.onlineOrderLink = `${this.rootUrl}/online-booking?id=${encrypted(companyId)}&lang=${lang}&flow=order`;
      this.setBookingButtonReview();
      this.setOrderButtonReview();
    });
  }

  watchWidgetFormChange() {
    combineLatest([
      this.appContext.companyId$,
      this.bookingWidgetForm.get('language').valueChanges.pipe(startWith('vi')),
      this.bookingWidgetForm.get('elementId').valueChanges.pipe(startWith('')),
    ]).subscribe(([companyId, language, elementId]) => {
      this.bookingWidgetForm.get('bookingScript').patchValue(
        `<link rel="stylesheet" href="${this.rootUrl}/assets/booking-widget/styles.css">
<script src="${this.rootUrl}/booking-widget.js"></script>
<script src="${this.rootUrl}/booking-widget-es5.js" nomodule defer></script>
<be-online-booking id="${encrypted(companyId)}" lang="${language}" flow="booking" fullscreen="${false}" ></be-online-booking>`,
      );

      this.bookingWidgetForm.get('orderScript').patchValue(
        `<link rel="stylesheet" href="${this.rootUrl}/assets/booking-widget/styles.css">
<script src="${this.rootUrl}/booking-widget.js"></script>
<script src="${this.rootUrl}/booking-widget-es5.js" nomodule defer></script>
<be-online-booking id="${encrypted(companyId)}" lang="${language}" flow="order" fullscreen="${false}" ></be-online-booking>`,
      );
    });
  }

  onCopyLink(link: string) {
    const selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    selBox.value = link;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);

    this.message.success(this.transloco.translate('online_booking.copied'));
  }

  onBookingTextChange(text: string) {
    this.bookingButtonText = text;
    this.setBookingButtonReview();
  }

  setBookingButtonReview() {
    this.bookingButtonPreview = `<a style="background-color: ${this.selectedBookingColor}; border: none; color: white; padding: 8px 12px; text-align: center; text-decoration: none; display: inline-block; font-size: 14px; cursor: pointer; border-radius: 3px; -webkit-appearance: none; box-shadow: none; word-break: break-all;" target="_blank" href="${this.onlineBookingLink}">${this.bookingButtonText}</a>`;
  }

  onSelectBookingColor(color: string) {
    this.selectedBookingColor = color;
    this.setBookingButtonReview();
  }

  onOrderTextChange(text: string) {
    this.orderButtonText = text;
    this.setOrderButtonReview();
  }

  setOrderButtonReview() {
    this.orderButtonPreview = `<a style="background-color: ${this.selectedOrderColor}; border: none; color: white; padding: 8px 12px; text-align: center; text-decoration: none; display: inline-block; font-size: 14px; cursor: pointer; border-radius: 3px; -webkit-appearance: none; box-shadow: none; word-break: break-all;" target="_blank" href="${this.onlineOrderLink}">${this.orderButtonText}</a>`;
  }

  onSelectOrderColor(color: string) {
    this.selectedOrderColor = color;
    this.setOrderButtonReview();
  }
}
