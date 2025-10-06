import { Component, OnDestroy, OnInit } from '@angular/core';
import { IMPORT_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-import-staffs',
  templateUrl: './import-staffs.component.html',
  styleUrls: ['./import-staffs.component.scss']
})
export class ImportStaffsComponent implements OnInit, OnDestroy {

  type = IMPORT_TYPES.STAFF;

  constructor(private header: HeaderService) { }

  ngOnInit(): void {
    this.header.title = 'import_staffs';
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }
}
