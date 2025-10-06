import { Component, OnInit } from '@angular/core';
import { Site } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data/sitev2.service';
import { ProductService } from '@bo/core/services/data/product.service';
import { HeaderService } from '@bo/core/services/header.service';

interface EcomProducts {
  name: string;
  code: string;
  ecomStatus: string;
  posStatus: string;
  checked?: boolean;
}
@Component({
  selector: 'app-product-ecom',
  templateUrl: './product-ecom.component.html',
  styleUrls: ['./product-ecom.component.scss'],
})
export class ProductEcomComponent implements OnInit {
  filters = {
    name: '',
    code: '',
    syncDate: null,
  };
  rows: EcomProducts[] = [];
  filteredRows: EcomProducts[] = [];
  siteList: Site[] = [];
  selectedSiteId: string = '';
  products: any[] = [];
  filteredProducts: any[] = [];
  pageSize = 10;
  pageIndex = 1;
  total = 0;
  searchKeyword = '';

  constructor(
    private header: HeaderService,
    private siteService: SiteService,
    private productService: ProductService,
  ) {}

  ngOnInit(): void {
    this.header.title =
      'Cấu hình hệ thống / Công cụ quản trị / Hóa đơn điện tử';
    this.loadSites();
  }

  loadSites(): void {
    const body = { limit: 1000, page: 1, search: '' };
    this.siteService.getAllSite(body).subscribe(res => {
      this.siteList = res.data.Sites || [];

      if (this.siteList.length > 0) {
        this.selectedSiteId = this.siteList[0].id;
        this.loadOrder();
      }
    });
  }

  onSiteChange(): void {
    if (this.selectedSiteId) {
      this.loadOrder();
    } else {
      this.products = [];
      this.filteredProducts = [];
    }
  }

  loadOrder(): void {
    const requestBody = {};
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }
    this.productService
      .getList(requestBody, this.selectedSiteId, queryParams)
      .subscribe({
        next: async res => {
          const methods = res.rows || [];
          const meta = res.meta || { total: 0, page: this.pageIndex };

          // Xử lý lấy thông tin site cho mỗi phương thức
          const mappedRows = await Promise.all(
            methods.map(async (p: any) => {
              return {
                code: p.code,
                name: p.name,
                ecomStatus: p.stock_quantity > 0 ? 'Đang bán' : 'Hết hàng',
                posStatus:
                  typeof p.ecom_id === 'number' && p.ecom_id !== 0
                    ? 'Đã đồng bộ'
                    : 'Chưa đồng bộ',
              };
            }),
          );

          this.rows = mappedRows;
          this.filteredRows = [...mappedRows];
          this.total = meta.total;
          this.pageIndex = meta.page;
        },
      });
  }
  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }
  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadOrder();
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadOrder();
  }
  reload(): void {
    this.filters = { name: '', code: '', syncDate: null };
    this.loadOrder();
  }
}
