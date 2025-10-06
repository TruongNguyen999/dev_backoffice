import { Component, Input, OnInit } from '@angular/core';
import { IPackageVM, PackageItemUnlimitedQtyStr, PackageStatus } from '@bepos/models-v1';

@Component({
  selector: 'be-package-details',
  templateUrl: './package-details.component.html',
  styleUrls: ['./package-details.component.scss']
})
export class PackageDetailsComponent implements OnInit {
  PackageItemUnlimitedQtyStr = PackageItemUnlimitedQtyStr;
  PackageStatus = PackageStatus;

  @Input() pkg: IPackageVM;
  constructor() { }

  ngOnInit() {
  }

}
