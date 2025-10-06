import { Component, OnDestroy, OnInit } from '@angular/core';
import { IMPORT_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-import-services',
  templateUrl: './import-services.component.html',
  styleUrls: ['./import-services.component.scss'],
})
export class ImportServicesComponent implements OnInit, OnDestroy {
  type = IMPORT_TYPES.PRODUCT_SERVICES;

  constructor( private header: HeaderService) {}

  ngOnInit(): void {
    this.header.title = 'import_services';
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }
}
