import { Component, OnDestroy, OnInit } from '@angular/core';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-inventory-groups',
  templateUrl: './inventory-groups.component.html',
  styleUrls: ['./inventory-groups.component.scss']
})
export class InventoryGroupsComponent implements OnInit, OnDestroy {

  constructor(
    private header: HeaderService,
  ) { }

  ngOnInit() {
    this.header.title = 'inventory';
  }

  ngOnDestroy() {
    this.header.title = '';
  }
}
