import { Injectable, Injector } from '@angular/core';
import { ICashBookDetail, TransType, UserInfo } from '@bepos/models-v1';
import { BasePrinter } from '@bo/core/services/printers/base-printer';

@Injectable()
export class CashBookPrinterService extends BasePrinter {

  constructor(
    private injector: Injector,
  ) {
    super(injector);
  }

  async open(object: ICashBookDetail, userInfo: UserInfo) {
    const content = [];

    content.push({
      columns: [
        {
          width: '*',
          text: [
            `${userInfo.company_name} - ${object.site_name}`, '\n',
            `${object.site_address}`,
          ],
          style: 'leftText'
        },
        {
          width: '*',
          text: [
            { text: 'Mẫu số 01 - TT', style: { bold: true, fontSize: 10 }}, '\n',
            '(Ban hành theo TT số: 200/2014/QĐ-BTC ngày 20/3/2006 của Bộ trưởng BTC)'
          ],
          style: 'centerText'
        },
      ],
      columnGap: 10
    });
    content.push('\n');
    content.push({ text: this.t(object.trans_type === TransType.Debit ? 'payment_voucher' : 'receipt_voucher'), style: 'title' });
    content.push({ text: this.d(object.trans_date), style: 'subTitle' });
    content.push({
      columns: [
        { width: '*', text: '' },
        {
          width: '25%',
          text: [
            'Quyển số:', '\n',
            'Sổ:', '\n',
            'Nợ:', '\n',
            'Có:', '\n',
          ],
          style: 'leftText'
        }
      ],
      columnGap: 10
    });
    content.push('\n');
    content.push({
      columns: [
        {
          width: '*',
          text: [
            { text: `${this.t('voucher_no')}: ` }, { text: object.trans_no, style: 'boldText' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('description')}: ` }, { text: object.trans_desc, style: 'boldText' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('payment_method')}: ` }, { text: object.payment_method, style: 'boldText' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('location')}: ` }, { text: object.site_name, style: 'boldText' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('paid_by')}: ` }, { text: object.trans_type === TransType.Debit ? object.employee_name : object.person_in_charge, style: 'boldText' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('received_by')}: ` }, { text: object.trans_type === TransType.Debit ? object.person_in_charge : object.employee_name, style: 'boldText' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('total_amount')}: ` }, { text: this.c(object.trans_amount), style: 'boldText' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('address')}: ` }, { text: '' },
            { text: '\n' }, { text: '\n' },
            { text: `${this.t('notes')}: ` }, { text: object.notes, style: 'boldText' },
            { text: '\n' }, { text: '\n' },
          ]
        }
      ],
    });
    content.push('\n');
    content.push({
      columns: [
        {
          width: '*',
          text: [
            { text: `${this.t('director')}\n` },
            { text: `(${this.t('signature')}, ${this.t('stamp')})`, style: 'centerItalicText' }
          ],
          style: 'centerText'
        },
        {
          width: '*',
          text: [
            { text: `${this.t('chief_accountant')}\n` },
            { text: `(${this.t('signature')})`, style: 'centerItalicText' }
          ],
          style: 'centerText'
        },
        {
          width: '*',
          text: [
            { text: `${this.t('chief_officer')}\n` },
            { text: `(${this.t('signature')})`, style: 'centerItalicText' }
          ],
          style: 'centerText'
        },
        {
          width: '*',
          text: [
            { text: `${this.t('voucher_creator')}\n` },
            { text: `(${this.t('signature')})`, style: 'centerItalicText' }
          ],
          style: 'centerText'
        },
        {
          width: '*',
          text: [
            { text: `${this.t('receiver')}\n` },
            { text: `(${this.t('signature')})`, style: 'centerItalicText' }
          ],
          style: 'centerText'
        }
      ],
      columnGap: 10
    });

    const doc = {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [80, 40, 80, 40],
      defaultStyle: {
        font: 'IBM',
      },
      content,
      styles: {
        rightText: { alignment: 'right', fontSize: 10 },
        leftText: { fontSize: 10 },
        boldText: { bold: true },
        centerText: { alignment: 'center', fontSize: 10 },
        centerItalicText: { alignment: 'center', italic: true, fontSize: 7 },
        title: { bold: true, fontSize: 15, alignment: 'center' },
        subTitle: { fontSize: 10, alignment: 'center' }
      }
    };

    const { pdfMake } = await import('@bo/core/pdfmake');
    pdfMake.createPdf(doc).open();
  }
}
