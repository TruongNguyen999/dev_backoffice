import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { WarehouseService } from '@bo/core/services/data/warehouse.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { finalize } from 'rxjs/operators';

interface WarehouseItem {
  variant_id: string;
  product_id: string;
  name: string;
  code: string;
  quantity: number;
  slDangDatNcc?: number;
  slDaDat?: number;
  tonKhoToiThieu?: number;
  duyTriTon?: number;
  lotDate?: string;
}

interface WarehouseResponse {
  error: number;
  msg: string;
  data: {
    warehouses?: {
      id: string;
      name: string;
      code: string;
      is_active: boolean;
      is_default: boolean;
      location: string | null;
      priority: number;
      products: WarehouseItem[];
    };
    Warehouse?: {
      id: string;
      name: string;
      code: string;
      is_active: boolean;
      is_default: boolean;
      location: string | null;
      priority: number;
      products: WarehouseItem[];
    };
  };
}

@Component({
  selector: 'be-warehouse-details',
  templateUrl: './warehouse-details.component.html',
  styleUrls: ['./warehouse-details.component.scss'],
})
export class WarehouseDetailComponent implements OnInit {
  isLoading = false;
  warehouseItems: WarehouseItem[] = [];
  warehouseId: string | null = null;
  warehouseName: string | null = null;

  constructor(
    private warehouseService: WarehouseService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.warehouseId = this.route.snapshot.paramMap.get('id');
    console.log('Warehouse ID from route:', this.warehouseId);
    if (this.warehouseId) {
      this.loadWarehouseItems();
    } else {
      this.message.error(this.transloco.translate('errors.invalid_warehouse_id'));
      this.router.navigateByUrl('/warehouse');
    }
  }

  loadWarehouseItems(): void {
    this.isLoading = true;
    this.warehouseService.getWarehouseDetail(this.warehouseId!)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(
        (res: any) => {
          const response = res as WarehouseResponse;
          console.log('API Response:', response);
          if (response.error === 0 && response.data && response.data.warehouses) {
            this.warehouseName = response.data.warehouses.name;
            this.warehouseItems = response.data.warehouses.products.map(item => ({
              variant_id: item.variant_id,
              product_id: item.product_id,
              name: item.name,
              code: item.code,
              quantity: item.quantity,
              slDangDatNcc: 0,
              slDaDat: 0,
              tonKhoToiThieu: 0,
              duyTriTon: 0,
              lotDate: '-',
            }));
            console.log('Mapped warehouseItems:', this.warehouseItems);
          } else {
            this.message.error(this.transloco.translate('errors.fetch_failed'));
          }
        },
        (err) => {
          console.error('API Error:', err);
          this.message.error(this.transloco.translate('errors.fetch_failed'));
        }
      );
  }
}