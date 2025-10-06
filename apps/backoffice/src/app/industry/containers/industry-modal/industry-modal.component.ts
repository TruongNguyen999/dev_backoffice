import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NzModalRef } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-industry-modal',
  templateUrl: './industry-modal.component.html',
  styleUrls: ['./industry-modal.component.scss']
})

export class IndustryModalComponent {
  @Input() types: string = '';
  @Input() codes: CodeItem[] = [];
  @Output() onClose = new EventEmitter<void>();

  constructor(private modalRef: NzModalRef) {}

  close(): void {
    this.onClose.emit();
    this.modalRef.close();
  }
}

export interface CodeItem {
  sku: string;
  barcode:string,
  name: string;
  code?:string;
}
