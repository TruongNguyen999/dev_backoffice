import { Component, Input, OnInit } from '@angular/core';
import { CustomerPhotoVM } from '@bo/customers/models/customer-photo-vm';
import { CustomerVM } from '@bo/customers/models/customer-vm';

@Component({
  selector: 'be-customer-gallery',
  templateUrl: './customer-gallery.component.html',
  styleUrls: ['./customer-gallery.component.scss'],
})
export class CustomerGalleryComponent implements OnInit {

  @Input() customer: CustomerVM;

  isModelVisible: boolean;
  activePhoto: CustomerPhotoVM = null;

  constructor() { }

  ngOnInit() {
  }

  openModal(photo: CustomerPhotoVM) {
    this.isModelVisible = true;
    this.activePhoto = photo;
  }

  onModalClose() {
    this.activePhoto = null;
  }

  onCancel() {
    this.isModelVisible = false;
  }
}
