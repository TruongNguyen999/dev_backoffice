import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { StorageKey, StorageService } from '@bo/core/services';
import { AppContext } from '@bo/core/services/app-context.service';
import { WarehouseService } from '@bo/core/services/data';
import { Observable } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'be-warehouse-filter',
  templateUrl: './warehouse-filter.component.html',
  styleUrls: ['./warehouse-filter.component.scss']
})
export class WarehouseFilterComponent implements OnInit {

  @Input() control: FormControl;
  @Input() hasLabel = true;
  @Input() multiple = false;
  warehouseOptions$: Observable<{ key: string, label: string }[]>;

  constructor(
    private appContext: AppContext,
    private warehouseService: WarehouseService,
    private storage: StorageService,
  ) {
    this.warehouseOptions$ = this.appContext.companyId$.pipe(
      switchMap(companyId =>
        this.storage.get(StorageKey.CurrentSiteId).pipe(
          map(id => id ? String(id) : ''), // fallback rỗng nếu không có
          switchMap(siteId =>
            this.warehouseService.getWarehousesByCompany(companyId, siteId)
          )
        )
      ),
      map(warehouses =>
        (warehouses || []).map(warehouse => ({
          key: warehouse.id,
          label: warehouse.name +
            (warehouse.is_default && warehouse.site_name
              ? ` - Chi nhánh<${warehouse.site_name}>`
              : '')
        }))
      )
    );
  }

  ngOnInit() {
  }
}