import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HeaderService } from '@bo/core/services/header.service';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

@Component({
  selector: 'app-report-control-list',
  templateUrl: './report-control-list.component.html',
  styleUrls: ['./report-control-list.component.scss'],
})
export class ReportControlListComponent implements OnInit {
  filterForm: FormGroup;
  reportData: any[] = [];
  isModalVisible = false;
  branches = [
    { id: 'b1', name: 'Chi nhánh A' },
    { id: 'b2', name: 'Chi nhánh B' },
  ];
  warehouses = [{ id: 'w1', name: 'Kho A1' }, { id: 'w2', name: 'Kho B1' }];
  productGroups = [
    { id: 'g1', name: 'Nhóm điện tử' },
    { id: 'g2', name: 'Nhóm gia dụng' },
  ];
  products = [{ id: 'p1', name: 'Laptop Dell' }, { id: 'p2', name: 'Bếp từ' }];

  constructor(private fb: FormBuilder, private header: HeaderService) {}

  ngOnInit(): void {
    this.header.title =
      'INVENTORY – KHO & NHẬP XUẤT TỒN / Điều phối kho / Báo cáo điều chỉnh';
    this.filterForm = this.fb.group({
      dateRange: [[]],
      branchOut: [[]],
      warehouseOut: [[]],
      branchIn: [[]],
      warehouseIn: [[]],
      productGroup: [[]],
      product: [[]],
    });
    this.loadReport();
  }

  loadReport(): void {
    this.reportData = [
      {
        branchOutName: 'Chi nhánh A',
        warehouseOutName: 'Kho A1',
        branchInName: 'Chi nhánh B',
        warehouseInName: 'Kho B1',
        productCode: 'SP001',
        productName: 'Laptop Dell',
        productGroupName: 'Nhóm điện tử',
        unit: 'Cái',
        quantityOut: 10,
        quantityIn: 9,
      },
      {
        branchOutName: 'Chi nhánh B',
        warehouseOutName: 'Kho B1',
        branchInName: 'Chi nhánh A',
        warehouseInName: 'Kho A1',
        productCode: 'SP002',
        productName: 'Bếp từ',
        productGroupName: 'Nhóm gia dụng',
        unit: 'Cái',
        quantityOut: 5,
        quantityIn: 5,
      },
    ];
  }
  showModal(): void {
    this.loadReport();
    this.isModalVisible = true;
  }

  handleCancel(): void {
    this.isModalVisible = false;
  }
  exportReport(): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(
      this.reportData.map(item => ({
        'Chi nhánh xuất': item.branchOutName,
        'Kho xuất': item.warehouseOutName,
        'Chi nhánh nhận': item.branchInName,
        'Kho nhận': item.warehouseInName,
        'Mã hàng': item.productCode,
        'Tên hàng': item.productName,
        'Nhóm hàng': item.productGroupName,
        'Đơn vị tính': item.unit,
        'Số lượng xuất': item.quantityOut,
        'Số lượng nhập': item.quantityIn,
        'Chênh lệch': item.quantityIn - item.quantityOut,
      })),
    );

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Báo cáo điều chuyển');

    const excelBuffer: any = XLSX.write(wb, {
      bookType: 'xlsx',
      type: 'array',
    });
    const blob: Blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });
    FileSaver.saveAs(blob, 'bao_cao_dieu_chuyen_kho.xlsx');
  }
}
