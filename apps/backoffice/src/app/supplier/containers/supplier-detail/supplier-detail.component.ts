import {
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { SupplierService } from '@bo/core/services/data/supplier.service';
import { NzMessageService } from 'ng-zorro-antd';

@Component({
  selector: 'be-supplier-detail',
  templateUrl: './supplier-detail.component.html',
  styleUrls: ['./supplier-detail.component.scss'],
})
export class SupplierDetailComponent
  implements OnInit {
  @Input() supplier: any; // Data passed from parent component
  activeTab = 'info'; // Default tab
  purchaseHistory: any[] = [];
  soldProducts: any[] = [];
  isLoadingHistory = false;
  isLoadingProducts = false;

  constructor(
    private supplierService: SupplierService,
    private message: NzMessageService
  ) { }

  ngOnInit(): void {
    this.loadPurchaseHistory();
    this.loadSoldProducts();
  }

  loadPurchaseHistory(): void {
    // this.isLoadingHistory = true;
    // this.supplierService
    //   .getPurchaseHistory(this.supplier.id)
    //   .subscribe(
    //     (data) => {
    //       this.purchaseHistory = data;
    //       this.isLoadingHistory = false;
    //     },
    //     () => {
    //       this.message.error('Failed to load purchase history');
    //       this.isLoadingHistory = false;
    //     }
    //   );
  }

  loadSoldProducts(): void {
    // this.isLoadingProducts = true;
    // this.supplierService
    //   .getSoldProducts(this.supplier.id)
    //   .subscribe(
    //     (data) => {
    //       this.soldProducts = data;
    //       this.isLoadingProducts = false;
    //     },
    //     () => {
    //       this.message.error('Failed to load sold products');
    //       this.isLoadingProducts = false;
    //     }
    //   );
  }
}
