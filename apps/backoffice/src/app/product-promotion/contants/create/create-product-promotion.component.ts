import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ViewChild,
  Input,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PromotionGiftService } from '@bo/core/services/data/promotion-gift.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { ProductService } from '@bo/core/services/data';
import { Subject } from 'rxjs';
import * as XLSX from 'xlsx';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

interface PromotionProduct {
  id?: string;
  product_id?: string;
  code: string;
  name: string;
  unit: string;
  quantity: number;
  note?: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  unit: string;
  stock_quantity: string;
}

@Component({
  selector: 'app-create-product-promotion',
  templateUrl: './create-product-promotion.component.html',
  styleUrls: ['./create-product-promotion.component.scss'],
})
export class CreateProductPromotionComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  products: PromotionProduct[] = [];
  rows: Product[] = [];
  saving = false;
  companyId: string;
  user: any;
  isAddProductModalVisible = false;
  searchKeyword = '';
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  private searchSubject = new Subject<string>();
  @ViewChild('fileInput', { static: false }) fileInput!: any;
  @Input() id?: string;

  constructor(
    private fb: FormBuilder,
    private msg: NzMessageService,
    private modal: NzModalService,
    private promotionGiftService: PromotionGiftService,
    private productService: ProductService,
    private cdr: ChangeDetectorRef,
    private modalRef: NzModalRef,
  ) {}

  ngOnInit(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.user = JSON.parse(storedUser);
      this.companyId = this.user.company_id;
    }

    this.form = this.fb.group({
      code: [null, [Validators.required, Validators.maxLength(50)]],
      name: [null, [Validators.required, Validators.maxLength(255)]],
      note: [null],
      apply_by_type: [null],
      start_date: [null],
      end_date: [null],
      status: [true],
    });

    this.setupSearch();
    this.loadProductList();

    // 🔄 Load dữ liệu khi chỉnh sửa
    if (this.id) {
      this.loadPromotionGiftList(this.id);
    }
  }
  loadPromotionGiftList(id: string): void {
    this.promotionGiftService.findOne(id).subscribe(data => {
      if (data) {
        this.form.patchValue({
          code: data.code,
          name: data.name,
          notes: data.notes,
          apply_by_type: data.apply_by_type,
          start_date: data.start_date,
          end_date: data.end_date,
          total_quantity: data.total_quantity,
          status: data.status,
        });
        this.products =
          data.products.map(p => ({
            product_id: p.product_id,
            code: p.code,
            name: p.name,
            unit: p.unit,
            quantity: p.quantity,
            note: p.note || '',
          })) || [];
      }
    });
  }

  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    const reader: FileReader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: '', // tránh undefined
      });

      if (!jsonData || jsonData.length === 0) {
        this.msg.error('File Excel không có dữ liệu.');
        return;
      }

      // Kiểm tra tiêu đề
      const expectedHeader = [
        'STT',
        'Mã hàng hoá',
        'Hàng hóa',
        'Đơn vị',
        'SL giới hạn',
      ];
      const actualHeader = jsonData[0].map(h => (h ? h.toString().trim() : ''));

      const isValidHeader =
        expectedHeader.length === actualHeader.length &&
        expectedHeader.every((v, i) => v === actualHeader[i]);

      if (!isValidHeader) {
        this.msg.error(
          'File Excel không đúng định dạng. Vui lòng dùng đúng mẫu: STT, Mã hàng hoá, Hàng hóa, Đơn vị, SL giới hạn.',
        );
        return;
      }

      const rows = jsonData.slice(1); // bỏ header

      const importedProducts = rows
        .map((row, index) => {
          const [stt, code, name, unit, quantity] = row;

          if (!code || !name || !unit || !quantity) {
            this.msg.warning(`Dòng ${index + 2} thiếu dữ liệu. Bỏ qua.`);
            return null;
          }

          return {
            product_id: uuidv4(),
            code: code.toString(),
            name: name.toString(),
            unit: unit.toString(),
            quantity: Number(quantity),
            note: '',
          };
        })
        .filter(p => p !== null);

      if (importedProducts.length === 0) {
        this.msg.error('Không có sản phẩm hợp lệ để thêm.');
        return;
      }

      for (const product of importedProducts) {
        const exists = this.products.find(p => p.code === product.code);
        if (exists) continue;
        this.products.push(product);
      }

      this.msg.success(`Đã nhập ${importedProducts.length} sản phẩm từ file.`);
      this.cdr.detectChanges();
    };

    reader.readAsArrayBuffer(file);
    event.target.value = null;
  }

  setupSearch(): void {
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
      )
      .subscribe(searchText => {
        this.searchKeyword = searchText;
        this.pageIndex = 1;
        this.loadProductList();
      });
  }

  onSearch(): void {
    this.searchSubject.next(this.searchKeyword);
  }

  openAddProductModal(): void {
    this.isAddProductModalVisible = true;
  }

  addProductToList(p: any): void {
    const exists = this.products.find(prod => prod.id === p.id);
    if (exists) {
      this.msg.warning('Sản phẩm đã có trong danh sách');
      return;
    }
    this.products.push({
      id: p.id,
      product_id: p.product_id,
      code: p.code,
      name: p.name,
      unit: p.unit_name || p.unit,
      quantity: 1,
      note: '',
    });
    this.msg.success(`Đã thêm sản phẩm ${p.name}`);
    this.cdr.detectChanges();
  }

  get totalQuantity(): number {
    return this.products.reduce((acc, cur) => acc + cur.quantity, 0);
  }

  editProduct(p: PromotionProduct, index: number): void {
    this.msg.info(`Edit product at row ${index + 1}`);
  }

  removeProduct(index: number): void {
    this.products.splice(index, 1);
    this.cdr.detectChanges();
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
              name: item.name,
              unit: unit,
              stock_quantity: item.stock_quantity,
            };
          }),
        );
        this.rows = mappedRows;
        this.total = meta.total;
        this.pageIndex = meta.page;
        this.cdr.detectChanges();
      },
    });
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadProductList();
  }

  onSave(): void {
    if (this.form.invalid) {
      this.msg.error('Vui lòng điền đầy đủ thông tin hợp lệ.');
      return;
    }
    const formValue = this.form.value;
    const payload = {
      code: formValue.code,
      name: formValue.name,
      notes: formValue.note,
      apply_by_type: formValue.apply_by_type,
      start_date: formValue.start_date,
      end_date: formValue.end_date,
      total_quantity: this.totalQuantity,
      status: formValue.status,
      product: this.products.map(p => ({
        product_id: p.id,
        name: p.name,
        code: p.code,
        unit: p.unit,
        quantity: p.quantity,
        note: p.note || '',
      })),
      company_id: this.companyId,
    };

    this.saving = true;

    const request$ = this.id
      ? this.promotionGiftService.update(this.id, payload)
      : this.promotionGiftService.create(payload);

    request$.subscribe({
      next: res => {
        console.log('Dữ liệu trả về :', res);
        this.saving = false;
        if (res && res.msg && res.msg.indexOf('thành công') !== -1) {
          this.msg.success(
            this.id ? 'Cập nhật thành công!' : 'Tạo mới thành công!',
          );
          this.modalRef.close('success');
        } else {
          this.msg.error(res.msg || 'Thao tác thất bại');
        }
      },
    });
  }

  // onCancel(): void {
  //   if (this.form.dirty || this.products.length) {
  //     this.modal.confirm({
  //       nzTitle: 'Bạn có chắc muốn bỏ qua? Các thay đổi sẽ mất.',
  //       nzOnOk: () => {
  //         this.modalRef.close();
  //       },
  //     });
  //   } else {
  //     this.modalRef.close();
  //   }
  // }

  ngOnDestroy(): void {
    this.searchSubject.complete();
  }
}
