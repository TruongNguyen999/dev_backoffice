import { Component, OnInit } from '@angular/core';
import { IMPORT_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-import-update-service',
  templateUrl: './import-update-service.component.html',
  styleUrls: ['./import-update-service.component.scss']
})
export class ImportUpdateServiceComponent implements OnInit {
  type = IMPORT_TYPES.UPDATE_SERVICES;

  constructor(private header: HeaderService) {}
    
  ngOnInit(): void {
    this.header.title = 'update_services';
  }

  ngOnDestroy(): void {
    this.header.title = ''
  }
}
