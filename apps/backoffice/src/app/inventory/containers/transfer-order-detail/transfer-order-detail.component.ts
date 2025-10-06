import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IStockOrderDetailItem, STOCK_STATUS_LABELS } from '@bepos/models-v1';
import { StockItemsTableColumnDef } from '@bo/inventory/components/stock-items-table';
import { StockOrderForm } from '@bo/inventory/modals/stock-order-vm';
import { TABLE_DATA_TYPES } from '@bo/shared/models/table';
import { ActivatedRoute, Router } from '@angular/router';
import { AppContext } from '@bo/core/services/app-context.service';
import { InventoryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { isNonEmptyData } from '@bo/shared/utils/strings';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-transfer-order-detail',
  templateUrl: './transfer-order-detail.component.html',
  styleUrls: ['./transfer-order-detail.component.scss'],
})
export class TransferOrderDetailComponent implements OnInit {
  isLoading = false;
  transfer_id: string;
  fromPage: string = '';
  stock_transaction: any = {};

  stockOrderOthers: any[] = [];
  stockItems: IStockOrderDetailItem[] = [];
  stockOrderForm: FormGroup;

  columns: StockItemsTableColumnDef[] = [
    {
      title: 'inventory.received',
      key: 'received',
      defaultShow: true,
      dataType: TABLE_DATA_TYPES.NUMBER,
    },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private header: HeaderService,
    private appContext: AppContext,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private inventoryService: InventoryService,
  ) {
    this.activatedRoute.queryParams.subscribe(params => {
      if ('frompage' in params) {
        this.fromPage = params['frompage'];
      }
    });
  }

  ngOnInit() {
    this.header.title = 'inventory.purchase_transfers.title';
    this.transfer_id = this.activatedRoute.snapshot.paramMap.get('transferId');
    this.createOrderInfoForm();
    if (this.transfer_id) {
      this.getPurchaseInfo();
    }
  }

  private createOrderInfoForm() {
    this.stockOrderForm = this.fb.group({
      reference_code: [{ value: null, disabled: true }],
      name: [{ value: null, disabled: true }],
      note: [{ value: null, disabled: true }],
      transaction_category: [{ value: null, disabled: true }],
      transaction_type: [{ value: null, disabled: true }],
      transaction_date: [{ value: null, disabled: true }],

      supplier_id: [{ value: null, disabled: true }],
      supplier_name: [{ value: null, disabled: true }],
      supplier_pay: [{ value: null, disabled: true }],
      pay_supplier_money: [{ value: null, disabled: true }],
      pay_supplier: [{ value: null, disabled: true }],
      expected_delivery_date: [{ value: null, disabled: true }],

      warehouse_id: [{ value: null, disabled: true }],
      warehouse_name: [{ value: null, disabled: true }],
      to_warehouse_id: [{ value: null, disabled: true }],
      to_warehouse_name: [{ value: null, disabled: true }],

      total: [{ value: 0, disabled: true }],
      discount_value: [{ value: 0, disabled: true }],
      has_vat: { value: false, disabled: true },
      vat: [{ value: 0, disabled: true }],
      import_cost: [{ value: 0, disabled: true }],
      other_costs: [{ value: 0, disabled: true }],

      status: [{ value: null, disabled: true }],
      status_name: [{ value: null, disabled: true }],
    } as StockOrderForm);
  }

  private getPurchaseInfo() {
    this.inventoryService
      .getStockOrderDetail(this.transfer_id)
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const purchase = res.data.stock_transactions || {};
          this.stock_transaction = purchase;
          this.stockOrderForm.patchValue({
            id: purchase.id,
            parent_id: purchase.parent_id,
            parent_code: purchase.parent_code,
            reference_code: purchase.reference_code,
            name: purchase.name,
            note: purchase.note,
            transaction_category: purchase.transaction_category,
            transaction_type: purchase.transaction_type,
            transaction_date: purchase.transaction_date,

            supplier_id: purchase.supplier_id,
            supplier_name: purchase.supplier_name,
            supplier_pay: purchase.supplier_pay,
            pay_supplier_money: purchase.pay_supplier_money,
            pay_supplier: purchase.pay_supplier,
            expected_delivery_date: purchase.expected_delivery_date,

            warehouse_id: purchase.warehouse_id,
            warehouse_name: purchase.warehouse_name,
            to_warehouse_id: purchase.to_warehouse_id,
            to_warehouse_name: purchase.to_warehouse_name,

            total: purchase.total || 0,
            discount_value: purchase.discount_value || 0,
            has_vat: purchase.has_vat || false,
            vat: purchase.vat || 0,
            import_cost: purchase.import_cost || 0,
            other_costs: purchase.other_costs || 0,

            status: purchase.status,
            status_name: STOCK_STATUS_LABELS[purchase.status],
          });
          // Items trong Purchase
          this.stockItems = purchase.items.map(item => {
            return {
              id: item.id,
              product_id: item.product_variant_id,
              product_name: item.name,
              product_code: item.code,
              unit: item.unit,
              type: item.type,
              note: item.note,
              custom_quantity: item.custom_quantity || 0,
              cost_price: item.cost_price || 0,
              discount: item.discount || 0,
              vat: item.vat || 0,
              transaction_id: item.transaction_id,
            } as IStockOrderDetailItem;
          });

          // Childs
          this.stockOrderOthers = purchase.childs || [];
        } else if (res && res.msg) {
          this.message.error(this.transloco.translate(res.msg));
        }
      });
  }

  onCancel() {
    let backLink = `/inventory/transfer-orders`;
    if (this.fromPage && this.fromPage != '')
      backLink = backLink + '/' + this.fromPage;
    this.router.navigate([backLink]);
  }

  onEdit() {
    const detailLink = `/inventory/transfer-orders/update/`;
    const extras = this.fromPage ? { queryParams: { frompage: this.fromPage } } : {};
    this.router.navigate([detailLink + this.transfer_id], extras);
  }

  //   draft: 'Phiếu nháp',
  //   confirmed: 'Phiếu đã xác nhận',
  //   completed: 'Phiếu đã hoàn thành',
  //   cancelled: 'Phiếu đã bị hủy',
  //   returned: 'Phiếu đã trả lại',
  //   partially_fulfilled: 'Phiếu hoàn thành một phần',
  //   pending: 'Phiếu đang chờ xử lý',
  //   in_progress: 'Phiếu đang được xử lý',
  onUpdateStatus(newstatus) {
    const {
      parent_code,
      name,
      warehouse_name,
      to_warehouse_name,
      supplier_name,
      status,
      childs,
      ...rawdata
    } = this.stock_transaction;
    if (!rawdata) {
      this.message.warning(this.transloco.translate('inventory.error.update'));
      return;
    }
    // Convert items
    const cleanedItems = (rawdata.items || []).map(item => {
      const { custom_quantity, discount, ...rest } = item;
      return {
        ...rest,
        quantity: custom_quantity,
        discount_per_unit: discount,
      };
    });

    // Final data to send
    const newdata = {
      ...rawdata,
      status: newstatus,
      items: cleanedItems,
    };
    this.inventoryService
      .updateStockOrder(this.transfer_id, newdata)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe(res => {
        if (
          res &&
          res.error === 0 &&
          isNonEmptyData(res.data) &&
          isNonEmptyData(res.data.updatedStockTransaction)
        ) {
          this.stock_transaction = res.data.updatedStockTransaction;
          this.message.success(this.transloco.translate('update_success'));
        } else if (res && res.error && res.msg) {
          this.message.warning(this.transloco.translate(res.msg));
        }
      });
  }
}
