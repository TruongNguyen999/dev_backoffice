import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '@bo/core/services/data';
import { BarcodeTicketService } from '@bo/core/services/data/barcode-ticket.service';
import { NzModalRef } from 'ng-zorro-antd';
import { NzMessageService } from 'ng-zorro-antd/message';
import * as XLSX from 'xlsx';

@Component({
  selector: 'be-barcode-ticket-create',
  templateUrl: './barcode-ticket-create.component.html',
  styleUrls: ['./barcode-ticket-create.component.scss'],
})
export class BarcodeTicketCreateComponent {
  createForm: FormGroup;
  currentUserName = '';

  //phân trang & truyền dữ liệu
  rows: any[] = [];
  isAddProductModalVisible = false;
  searchKeyword = '';
  pageSize = 10;
  pageIndex = 1;
  total = 0;

  isLoading = false;

  sourceOptions = [
    { label: 'Lấy từ bảng giá', value: 'priceList' },
    { label: 'Lấy từ phiếu nhập mua', value: 'purchaseOrder' },
    { label: 'Lấy từ phiếu nhập kho', value: 'warehouseReceipt' },
  ];
  productList: any[] = [];

  @ViewChild('fileInput', { static: false }) fileInput: ElementRef<
    HTMLInputElement
  >;

  constructor(
    private fb: FormBuilder,
    private modalRef: NzModalRef,
    private message: NzMessageService,
    private productService: ProductService,
    private barcodeTicketService: BarcodeTicketService,
  ) {
    this.createForm = this.fb.group({
      createdBy: [{ value: '', disabled: true }],
      createdAt: [new Date(), Validators.required],
      note: [''],
      sourceType: [''],
    });
  }

  ngOnInit(): void {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        this.currentUserName = parsedUser.employee_name || '';
        this.createForm.get('createdBy').setValue(this.currentUserName);
      } catch (e) {
        console.error('Lỗi parse user data:', e);
      }
    }
  }
  getCurrentEmployeeId(): string {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        return parsed.employee_id || '';
      } catch {
        return '';
      }
    }
    return '';
  }

  onSubmit() {
    if (this.createForm.invalid || this.productList.length === 0) {
      this.message.warning(
        'Vui lòng điền đầy đủ thông tin và danh sách hàng hóa',
      );
      return;
    }

    const payload = {
      ...this.createForm.getRawValue(),
      product: this.productList,
      created_by_employee_id: this.getCurrentEmployeeId(), // bạn nên trích xuất từ localStorage
      status: 'active',
      source_type: this.createForm.get('sourceType').value,
    };
    this.barcodeTicketService.create(payload).subscribe(res => {
      console.log('Dữ liệu truyền vào:', payload);
      console.log('Dữ liệu trả về:', res);
      this.message.success('Thêm mới phương thức thanh toán thành công');
      this.modalRef.close('success');
    });
  }

  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }

  onExport() {
    const ws = XLSX.utils.json_to_sheet(this.productList);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'BarcodeData');
    XLSX.writeFile(wb, 'barcode_ticket.xlsx');
  }

  openAddProductModal(): void {
    this.isAddProductModalVisible = true;
    this.loadProductList();
  }

  addProductToList(p: any): void {
    const exists = this.productList.find(item => item.code === p.code);
    if (exists) {
      this.message.warning('Sản phẩm đã tồn tại trong danh sách.');
      return;
    }
    const quantity =
      p.stock_quantity && p.stock_quantity > 0 ? p.stock_quantity : 0;
    this.productList.push({
      name: p.name,
      unit: p.unit,
      barcode: p.barcode,
      price: p.sale_price || 0,
      quantity: quantity,
      note1: '',
      note2: '',
    });

    this.message.success(`Đã thêm sản phẩm: ${p.name}`);
  }

  onSearch(): void {
    this.pageIndex = 1;
    this.loadProductList();
  }
  trackByIndex(index: number): number {
    return index;
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadProductList();
  }

  loadProductList(): void {
    const body = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };

    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword;
    }

    this.productService.getAll(body, queryParams).subscribe({
      next: async res => {
        const methods = res.rows || [];
        const meta = res.meta || { total: 0, page: this.pageIndex };

        const mappedRows = await Promise.all(
          methods.map(async (item: any) => {
            const unit =
              item.product_units &&
              item.product_units.length > 0 &&
              item.product_units[0].name
                ? item.product_units[0].name
                : 'Chưa có đơn vị';
            return {
              id: item.id,
              code: item.code,
              barcode: item.barcode,
              name: item.name,
              unit: unit,
              stock_quantity: item.stock_quantity,
              sale_price: item.sale_price || 0,
            };
          }),
        );

        this.rows = mappedRows;
        this.total = meta.total;
        this.pageIndex = meta.page;
      },
    });
  }
}
