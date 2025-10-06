import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { CompanyService } from '@bo/core/services/data/company.service';
import { BkavEnvoiceService } from '@bo/core/services/data/bkav-envoice.service'; // đảm bảo import
import { NzMessageService, NzModalRef } from 'ng-zorro-antd';

interface EInvoiceConfig {
  id: string;
  taxCode: string;
  configId: string;
  serialNo: string;
  templateCode: string;
}

@Component({
  selector: 'detail-bkav-envoice',
  templateUrl: './detail-bkav-envoice.component.html',
  styleUrls: ['./detail-bkav-envoice.component.scss'],
})
export class DetailBkavEnvoiceComponent implements OnInit {
  rows: EInvoiceConfig[] = [];
  selectedTaxCode: string = '';
  selectedConfigId: string = '';
  selectedTemplateCode: string = '';
  selectedSerialNo: string = '';
  selectedRowId: string = ''; // để gọi update

  @Input() companyId!: string;

  constructor(
    private modalRef: NzModalRef,
    private message: NzMessageService,
    private companyService: CompanyService,
    private bkavEnvoiceService: BkavEnvoiceService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadEInvoiceConfig();
  }

  loadEInvoiceConfig(): void {
    this.companyService.getConfigBkavFromCurrentUser().subscribe({
      next: async res => {
        const mappedRow = {
          id: res.id,
          taxCode: res.e_invoice_config.tax_code,
          configId: res.e_invoice_config.config_id,
          serialNo: res.e_invoice_config.serial_no,
          templateCode: res.e_invoice_config.template_code,
        };

        this.rows = [mappedRow];
      },
    });
  }

  onSave(): void {
    if (!this.selectedRowId) {
      this.message.error('Không tìm thấy dòng cần cập nhật!');
      return;
    }

    const body = {
      e_invoice_config: {
        tax_code: this.selectedTaxCode,
        config_id: this.selectedConfigId,
        template_code: this.selectedTemplateCode,
        serial_no: this.selectedSerialNo,
      },
    };

    this.companyService.update(this.selectedRowId, body).subscribe({
      next: () => {
        this.message.success('Cập nhật cấu hình hóa đơn thành công!');
        this.modalRef.close();
      },
      error: () => {
        this.message.error('Cập nhật thất bại!');
      },
    });
  }
}
