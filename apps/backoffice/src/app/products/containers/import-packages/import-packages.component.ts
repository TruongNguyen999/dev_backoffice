import { Component, OnDestroy, OnInit } from '@angular/core';
import { IMPORT_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-import-package',
  templateUrl: './import-packages.component.html',
  styleUrls: ['./import-packages.component.scss']
})
export class ImportPackagesComponent implements OnInit, OnDestroy {
  type = IMPORT_TYPES.PACKAGES;

  constructor(
    private header: HeaderService
  ) {}

  ngOnInit(): void {
    this.header.title = 'import_packages';
  }

  ngOnDestroy(): void {
    this.header.title = '';
  }

}
